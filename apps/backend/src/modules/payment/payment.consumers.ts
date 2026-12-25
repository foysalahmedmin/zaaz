import mongoose from 'mongoose';
import { Coupon } from '../coupon/coupon.model';
import {
  assignPackage,
  clearUserWalletCache,
} from '../user-wallet/user-wallet.service';
import { PaymentTransaction } from '../payment-transaction/payment-transaction.model';
import { sendPaymentNotificationEmail } from './payment.util';

/** Gives the customer what they paid for. Safe to call more than once. */
export const handlePaymentCompleted = async (
  transaction_id: string,
): Promise<void> => {
  const session = await mongoose.startSession();
  let user_id: string | undefined;

  try {
    await session.withTransaction(async () => {
      user_id = undefined;
      // Taking the flag first means that only one caller gets past this point
      const transaction = await PaymentTransaction.findOneAndUpdate(
        {
          _id: transaction_id,
          status: 'success',
          consumer_processed: { $ne: true },
        },
        { consumer_processed: true },
        { session },
      ).lean();
      if (!transaction) return;

      await assignPackage(
        {
          user_id: transaction.user.toString(),
          package_id: transaction.package.toString(),
          interval_id: transaction.interval.toString(),
          price_id: transaction.price?.toString(),
          increase_source: 'payment',
          payment_transaction_id: transaction_id,
          email: transaction.email,
        },
        session,
      );

      if (transaction.coupon) {
        await Coupon.findByIdAndUpdate(
          transaction.coupon,
          { $inc: { usage_count: 1 } },
          { session },
        );
      }
      user_id = transaction.user.toString();
    });
  } catch (error) {
    console.error(
      `[PaymentConsumer] Failed to complete transaction ${transaction_id}:`,
      error,
    );
    throw error;
  } finally {
    await session.endSession();
  }

  if (!user_id) return;
  // A read during the transaction can have cached the old balance
  await clearUserWalletCache(user_id);

  const transaction = await PaymentTransaction.findById(transaction_id)
    .populate('package interval price')
    .lean();
  if (transaction) {
    sendPaymentNotificationEmail(
      'success',
      transaction as any,
      transaction.price,
    );
  }
};

export const retryUnprocessedPaymentConsumers = async (): Promise<void> => {
  const transactions = await PaymentTransaction.find({
    status: 'success',
    consumer_processed: { $ne: true },
  })
    .select('_id')
    .lean();

  if (transactions.length === 0) return;

  console.log(
    `[ConsumerRetry] Found ${transactions.length} unprocessed success transaction(s)`,
  );

  for (const { _id } of transactions) {
    try {
      await handlePaymentCompleted(_id!.toString());
      console.log(`[ConsumerRetry] Processed transaction ${_id}`);
    } catch {
      // Already logged. Tried again on the next run.
    }
  }
};
