import httpStatus from 'http-status';
import mongoose from 'mongoose';
import AppError from '../../builder/app-error';
import config from '../../config/env';
import { RabbitMQ } from '../../config/rabbitmq';
import { PaymentGatewayFactory } from '../../providers/payment-gateways';
import { getPriceInCurrency } from '../../utils/currency.utils';
import { CouponServices } from '../coupon/coupon.service';
import { Interval } from '../interval/interval.model';
import { PackagePrice } from '../package-price/package-price.model';
import { Package } from '../package/package.model';
import { PaymentMethod } from '../payment-method/payment-method.model';
import * as PaymentTransactionRepository from '../payment-transaction/payment-transaction.repository';
import { TPaymentTransaction } from '../payment-transaction/payment-transaction.type';
import { UserWallet } from '../user-wallet/user-wallet.model';
import {
  clearUserWalletCache,
  revokePackageCredits,
} from '../user-wallet/user-wallet.service';
import { handlePaymentCompleted } from './payment.consumers';
import { PaymentEventPayload } from './payment.events';
import { PaymentStateMachine } from './payment-state-machine';
import { sendPaymentNotificationEmail } from './payment.util';

export const createPaymentTransaction = async (
  data: TPaymentTransaction,
  session?: mongoose.ClientSession,
): Promise<TPaymentTransaction> => {
  const package_data = await Package.findById(data.package)
    .session(session || null)
    .lean();
  if (!package_data) {
    throw new AppError(httpStatus.NOT_FOUND, 'Package not found');
  }

  const wallet = await UserWallet.findById(data.user_wallet)
    .session(session || null)
    .lean();
  if (!wallet) {
    throw new AppError(httpStatus.NOT_FOUND, 'User wallet not found');
  }

  if (!data.email && wallet.email) {
    data.email = wallet.email;
  }

  const result = await PaymentTransactionRepository.create([data], { session });
  return result[0];
};

/** The gateway of a payment method, with the credentials that the admin saved */
const getGateway = async (payment_method_id: mongoose.Types.ObjectId) => {
  const payment_method = await PaymentMethod.findById(payment_method_id)
    .select('+config')
    .setOptions({ bypassDeleted: true })
    .lean();
  if (!payment_method) {
    throw new AppError(httpStatus.NOT_FOUND, 'Payment method not found');
  }
  return PaymentGatewayFactory.create(payment_method);
};

const getGatewayPaymentId = (transaction: TPaymentTransaction) =>
  transaction.gateway_session_id || transaction.gateway_transaction_id;

export const updatePaymentTransactionStatus = async (
  id: string,
  status: TPaymentTransaction['status'],
  session?: mongoose.ClientSession,
  audit_metadata?: any,
  additional_updates?: Partial<TPaymentTransaction>,
): Promise<TPaymentTransaction> => {
  const transaction = await PaymentTransactionRepository.findByIdWithSession(
    id,
    session || null,
  );
  if (!transaction) {
    throw new AppError(httpStatus.NOT_FOUND, 'Payment transaction not found');
  }

  PaymentStateMachine.validate(transaction.status, status);

  const is_changed = transaction.status !== status;
  if (!is_changed && !Object.keys(additional_updates || {}).length) {
    return transaction;
  }

  const update_data: any = { status, ...additional_updates };

  if (is_changed) {
    if (status === 'success') update_data.paid_at = new Date();
    else if (status === 'failed') update_data.failed_at = new Date();
    else if (status === 'refunded') update_data.refunded_at = new Date();
  }

  const updated_transaction = await PaymentTransactionRepository.updateStatus(
    id,
    transaction.status,
    update_data,
    session || null,
  );
  if (!updated_transaction) {
    // A redirect, a webhook and the cron job can report the same payment at once
    const current = await PaymentTransactionRepository.findByIdWithSession(
      id,
      session || null,
    );
    if (current?.status === status) return current;
    throw new AppError(
      httpStatus.CONFLICT,
      'The transaction status was changed by another request',
    );
  }
  if (!is_changed) return updated_transaction;

  try {
    await PaymentTransactionRepository.createAuditLog(
      [
        {
          transactionId: id,
          previousStatus: transaction.status,
          newStatus: status,
          source: audit_metadata?.source || 'SYSTEM',
          metadata: audit_metadata?.metadata,
          reason: audit_metadata?.reason,
          performedBy: audit_metadata?.performed_by,
        },
      ],
      { session },
    );
  } catch (audit_error) {
    console.error('[PaymentService] Failed to write audit log:', audit_error);
  }

  if (status === 'success') {
    try {
      await handlePaymentCompleted(id);
    } catch {
      // Already logged. The cron job tries again until the package is given.
    }

    if (config.rabbitmq_enabled) {
      const event_payload: PaymentEventPayload = {
        transaction_id: id,
        user_id: updated_transaction.user.toString(),
        amount: updated_transaction.amount,
        currency: updated_transaction.currency,
        payment_method_id: updated_transaction.payment_method.toString(),
        package_id: updated_transaction.package.toString(),
        interval_id: updated_transaction.interval.toString(),
        timestamp: new Date(),
      };
      try {
        await RabbitMQ.publishToQueue('payment.completed', event_payload);
      } catch (mq_error) {
        console.error(
          '[PaymentService] Failed to publish to RabbitMQ:',
          mq_error,
        );
      }
    }
  } else if (status === 'failed') {
    sendPaymentNotificationEmail('failed', updated_transaction as any);
  }

  return updated_transaction;
};

/**
 * Asks the gateway what happened to a payment and records the answer.
 * Redirects and webhooks can be forged, so they only ever lead here.
 */
export const settlePayment = async (
  transaction: TPaymentTransaction,
  source: string,
): Promise<TPaymentTransaction> => {
  const payment_id = getGatewayPaymentId(transaction);
  if (!payment_id || ['success', 'refunded'].includes(transaction.status)) {
    return transaction;
  }

  const gateway = await getGateway(transaction.payment_method);
  const result = await gateway.verifyPayment(payment_id);
  const id = transaction._id!.toString();

  if (result.success) {
    const is_paid_in_full =
      result.currency === transaction.currency &&
      Math.round(result.amount * 100) >= Math.round(transaction.amount * 100);

    if (is_paid_in_full) {
      return await updatePaymentTransactionStatus(
        id,
        'success',
        undefined,
        { source, reason: 'Gateway confirmed the payment', metadata: result },
        { gateway_status: result.status },
      );
    }
    console.error(
      `[PaymentService] Transaction ${id}: expected ${transaction.amount} ${transaction.currency}, gateway has ${result.amount} ${result.currency}`,
    );
  }

  if (result.failed && transaction.status === 'pending') {
    return await updatePaymentTransactionStatus(
      id,
      'failed',
      undefined,
      { source, reason: 'Gateway reported a failure', metadata: result },
      {
        gateway_status: result.status,
        failure_reason: 'The payment was not completed',
      },
    );
  }

  const gateway_status = result.success ? 'AMOUNT_MISMATCH' : result.status;
  if (gateway_status !== transaction.gateway_status) {
    await PaymentTransactionRepository.updateById(id, { gateway_status });
  }
  return transaction;
};

export const initiatePayment = async (options: {
  user_id: string;
  package_id: string;
  interval_id: string;
  payment_method_id: string;
  return_url: string;
  cancel_url: string;
  customer_email?: string;
  customer_name?: string;
  customer_phone?: string;
  currency: 'USD' | 'BDT';
  coupon_code?: string;
  session?: mongoose.ClientSession;
}): Promise<{
  payment_transaction: TPaymentTransaction;
  redirect_url?: string;
  payment_url?: string;
}> => {
  const {
    user_id,
    package_id,
    interval_id,
    payment_method_id,
    return_url,
    cancel_url,
    customer_email,
    customer_name,
    customer_phone,
    currency,
    coupon_code,
    session,
  } = options;

  const is_own_page = (url: string) =>
    [config.website_url, config.adminpanel_url, ...config.cors_origins].some(
      (own_url) => own_url && new URL(own_url).origin === new URL(url).origin,
    );
  if (!is_own_page(return_url) || !is_own_page(cancel_url)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Return URL and Cancel URL must be on this website',
    );
  }

  const payment_method = await PaymentMethod.findById(payment_method_id)
    .select('+config')
    .session(session || null)
    .lean();
  if (!payment_method || !payment_method.is_active) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Payment method not available');
  }
  if (!payment_method.currencies.includes(currency)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Payment method ${payment_method.name} does not support ${currency}`,
    );
  }

  const package_data = await Package.findById(package_id)
    .session(session || null)
    .lean();
  if (!package_data || !package_data.is_active) {
    throw new AppError(httpStatus.NOT_FOUND, 'Package not found or inactive');
  }
  if (package_data.is_initial) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'This package comes free with a new account and cannot be bought',
    );
  }

  const interval = await Interval.findById(interval_id)
    .session(session || null)
    .lean();
  if (!interval || !interval.is_active) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Interval not found or not active',
    );
  }

  const package_price = await PackagePrice.findOne({
    package: package_id,
    interval: interval_id,
    is_active: true,
    is_deleted: { $ne: true },
  })
    .session(session || null)
    .lean();
  if (!package_price) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Package-price not found or not active for this package and interval combination',
    );
  }

  let wallet = await UserWallet.findOne({ user: user_id })
    .session(session || null)
    .lean();
  if (!wallet) {
    const new_wallet = await UserWallet.create(
      [{ user: user_id, email: customer_email, credits: 0 }],
      { session },
    );
    wallet = new_wallet[0].toObject() as NonNullable<typeof wallet>;
  }

  const gateway_amount = getPriceInCurrency(package_price.price, currency);

  let discount_amount = 0;
  let coupon_id: mongoose.Types.ObjectId | undefined;
  if (coupon_code) {
    const { coupon, discount_amount: disc } =
      await CouponServices.validateCoupon(
        coupon_code,
        package_id,
        interval_id,
        currency,
      );
    discount_amount = disc;
    coupon_id =
      typeof coupon._id === 'string'
        ? new mongoose.Types.ObjectId(coupon._id)
        : coupon._id;
  }

  const final_amount = Number((gateway_amount - discount_amount).toFixed(2));
  if (final_amount < 0) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Calculated payment amount cannot be negative',
    );
  }

  const payment_transaction = await PaymentTransactionRepository.create(
    [
      {
        user: new mongoose.Types.ObjectId(user_id),
        email: customer_email,
        user_wallet: wallet._id,
        status: 'pending',
        payment_method: new mongoose.Types.ObjectId(payment_method_id),
        gateway_transaction_id: '',
        package: new mongoose.Types.ObjectId(package_id),
        interval: new mongoose.Types.ObjectId(interval_id),
        price: package_price._id,
        coupon: coupon_id,
        discount_amount,
        amount: final_amount,
        currency,
        return_url,
        cancel_url,
        is_test: payment_method.is_test || false,
      },
    ],
    { session },
  );

  const transaction_id = payment_transaction[0]._id!.toString();

  // The coupon covers the full price: there is nothing to pay at a gateway
  if (final_amount === 0) {
    const completed = await updatePaymentTransactionStatus(
      transaction_id,
      'success',
      session,
      { source: 'SYSTEM', reason: 'Fully covered by a coupon' },
    );
    const url = new URL(return_url);
    url.searchParams.set('transaction_id', transaction_id);
    return { payment_transaction: completed, redirect_url: url.toString() };
  }

  try {
    const webhook_url = `${config.url}/api/payments/webhook/${payment_method_id}`;
    const server_return_url = `${config.url}/api/payments/redirect/${transaction_id}/success`;
    const server_cancel_url = `${config.url}/api/payments/redirect/${transaction_id}/cancel`;

    const gateway = PaymentGatewayFactory.create(payment_method);
    const payment_response = await gateway.initiatePayment({
      amount: final_amount,
      currency,
      packageId: package_id,
      userId: user_id,
      userWalletId: wallet._id.toString(),
      returnUrl: server_return_url,
      cancelUrl: server_cancel_url,
      ipnUrl: webhook_url,
      customerEmail: customer_email,
      customerName: customer_name,
      customerPhone: customer_phone,
    });

    await PaymentTransactionRepository.updateByIdWithSession(
      payment_transaction[0]._id!,
      {
        gateway_transaction_id: payment_response.gatewayTransactionId,
        gateway_session_id: payment_response.gatewayTransactionId,
        gateway_response: {
          redirect_url: payment_response.redirectUrl,
          payment_url: payment_response.paymentUrl,
          client_secret: payment_response.clientSecret,
        },
      },
      session || null,
    );

    return {
      payment_transaction: payment_transaction[0],
      redirect_url: payment_response.redirectUrl,
      payment_url: payment_response.paymentUrl,
    };
  } catch (error: any) {
    await PaymentTransactionRepository.updateByIdWithSession(
      payment_transaction[0]._id!,
      {
        status: 'failed',
        failure_reason: `Gateway initiation failed: ${error.message}`,
        failed_at: new Date(),
        gateway_response: { error: error.message },
      },
      session || null,
    );
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      `Payment gateway error: ${error.message}`,
    );
  }
};

export const verifyPayment = async (
  id: string,
  user_id?: string,
): Promise<{
  verified: boolean;
  status: string;
  transaction: TPaymentTransaction;
}> => {
  const transaction = await PaymentTransactionRepository.findById(id);
  if (!transaction) {
    throw new AppError(httpStatus.NOT_FOUND, 'Payment transaction not found');
  }

  if (user_id && transaction.user.toString() !== user_id.toString()) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      'You do not have permission to verify this payment transaction',
    );
  }

  let settled: TPaymentTransaction;
  try {
    settled = await settlePayment(transaction, 'MANUAL_VERIFICATION');
  } catch (error: any) {
    if (error instanceof AppError) throw error;
    throw new AppError(httpStatus.BAD_GATEWAY, error.message);
  }

  return {
    verified: settled.status === 'success',
    status: settled.status,
    transaction: settled,
  };
};

/** Returns the frontend page to send the customer to */
export const handlePaymentRedirect = async (
  transaction_id: string,
  is_cancelled: boolean,
): Promise<string> => {
  const transaction =
    await PaymentTransactionRepository.findById(transaction_id);
  if (!transaction) {
    throw new AppError(httpStatus.NOT_FOUND, 'Payment transaction not found');
  }

  let status = transaction.status;
  try {
    const payment_id = getGatewayPaymentId(transaction);
    if (!is_cancelled && status === 'pending' && payment_id) {
      const gateway = await getGateway(transaction.payment_method);
      await gateway.executePayment?.(payment_id).catch((error: Error) => {
        // The answer can get lost after the money was taken: ask below
        console.error('[PaymentService] Execute failed:', error.message);
      });
    }

    status = (await settlePayment(transaction, 'REDIRECT')).status;

    if (is_cancelled && status === 'pending') {
      const cancelled = await updatePaymentTransactionStatus(
        transaction_id,
        'failed',
        undefined,
        { source: 'REDIRECT', reason: 'Cancelled by the customer' },
        { failure_reason: 'Cancelled by the customer' },
      );
      status = cancelled.status;
    }
  } catch (error: any) {
    // The transaction stays pending: the webhook or the cron job settles it
    console.error('[PaymentService] Redirect failed:', error.message);
  }

  const is_failed =
    status === 'failed' || (is_cancelled && status === 'pending');
  const url = new URL(
    (is_failed ? transaction.cancel_url : transaction.return_url) ||
      config.website_url,
  );
  url.searchParams.set('transaction_id', transaction_id);
  return url.toString();
};

export const handlePaymentWebhook = async (
  payment_method_id: string,
  payload: any,
  signature: string,
): Promise<void> => {
  const gateway = await getGateway(
    new mongoose.Types.ObjectId(payment_method_id),
  );

  let payment_id: string | undefined;
  try {
    payment_id = await gateway.handleWebhook(payload, signature);
  } catch (error: any) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Webhook processing failed: ${error.message}`,
    );
  }
  if (typeof payment_id !== 'string' || !payment_id) return;

  const transaction =
    await PaymentTransactionRepository.PaymentTransaction.findOne({
      payment_method: payment_method_id,
      $or: [
        { gateway_session_id: payment_id },
        { gateway_transaction_id: payment_id },
      ],
    }).lean();
  if (!transaction) return;

  await settlePayment(transaction, 'WEBHOOK');
};

export const initiateRefund = async (
  id: string,
  admin_note?: string,
  admin_id?: string,
): Promise<TPaymentTransaction> => {
  const transaction = await PaymentTransactionRepository.findById(id);

  if (!transaction) {
    throw new AppError(httpStatus.NOT_FOUND, 'Payment transaction not found');
  }

  if (transaction.status !== 'success') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Cannot refund a transaction with status '${transaction.status}'. Only 'success' transactions can be refunded`,
    );
  }

  const payment_id = getGatewayPaymentId(transaction);
  let refund_id: string | undefined;

  // A coupon can cover the full price: then no money was taken
  if (transaction.amount > 0) {
    if (!payment_id) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        'No gateway transaction ID found — cannot process refund',
      );
    }
    const gateway = await getGateway(transaction.payment_method);
    try {
      const refund_response = await gateway.refund(
        payment_id,
        transaction.amount,
        transaction.currency,
      );
      if (!refund_response.success) throw new Error('Gateway refund failed');
      refund_id = refund_response.refund_id;
    } catch (error: any) {
      throw new AppError(httpStatus.BAD_GATEWAY, error.message);
    }
  }

  const session = await mongoose.startSession();
  try {
    let updated_transaction = transaction;
    await session.withTransaction(async () => {
      await revokePackageCredits(id, session);
      updated_transaction = await updatePaymentTransactionStatus(
        id,
        'refunded',
        session,
        {
          source: 'ADMIN_REFUND',
          reason: admin_note || 'Admin initiated refund',
          performed_by: admin_id,
        },
        { refund_id },
      );
    });
    await clearUserWalletCache(transaction.user.toString());
    return updated_transaction;
  } catch (error) {
    console.error(
      `[PaymentService] Transaction ${id} was refunded at the gateway (${refund_id}) but not saved here:`,
      error,
    );
    throw error;
  } finally {
    await session.endSession();
  }
};
