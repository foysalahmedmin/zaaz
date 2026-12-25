import Stripe from 'stripe';
import { TPaymentMethod } from '../../../modules/payment-method/payment-method.type';
import {
  IPaymentGateway,
  InitiatePaymentData,
  PaymentResponse,
  PaymentVerificationResponse,
  RefundResponse,
} from '../index';

export class StripeService implements IPaymentGateway {
  // private readonly publicKey?: string;
  private readonly secretKey?: string;
  private readonly webhookSecretKey?: string;
  private readonly stripe: Stripe;

  constructor(paymentMethod: TPaymentMethod) {
    const { secretKey, webhookSecretKey } = paymentMethod.config || {};

    // this.publicKey = paymentMethod?.is_test
    //   ? publicKey?.trim() || process.env.STRIPE_PUBLIC_KEY_TEST || ''
    //   : publicKey?.trim() || process.env.STRIPE_PUBLIC_KEY || '';

    this.secretKey = paymentMethod?.is_test
      ? secretKey?.trim() || process.env.STRIPE_SECRET_KEY_TEST || ''
      : secretKey?.trim() || process.env.STRIPE_SECRET_KEY || '';

    this.webhookSecretKey = paymentMethod?.is_test
      ? webhookSecretKey?.trim() ||
        process.env.STRIPE_WEBHOOK_SECRET_KEY_TEST ||
        ''
      : webhookSecretKey?.trim() || process.env.STRIPE_WEBHOOK_SECRET_KEY || '';

    if (!this.secretKey) {
      throw new Error('Stripe secret key not configured');
    }

    this.stripe = new Stripe(this.secretKey || '', {
      apiVersion: '2025-10-29.clover',
    });
    // Webhook secret key for signature verification
  }

  async initiatePayment(data: InitiatePaymentData): Promise<PaymentResponse> {
    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: data.currency.toLowerCase(),
              product_data: {
                name: `Package Purchase`,
                description: `Credits Package Purchase`,
              },
              unit_amount: Math.round(data.amount * 100), // Convert to cents
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: data.returnUrl,
        cancel_url: data.cancelUrl,
        metadata: {
          userId: data.userId,
          userWalletId: data.userWalletId,
          packageId: data.packageId,
        },
      });

      return {
        success: true,
        gatewayTransactionId: session.id, // Session ID is the transaction ID for checkout sessions
        redirectUrl: session.url || undefined,
      };
    } catch (error: any) {
      throw new Error(`Stripe payment initiation failed: ${error.message}`);
    }
  }

  async verifyPayment(
    transactionId: string,
  ): Promise<PaymentVerificationResponse> {
    try {
      const session =
        await this.stripe.checkout.sessions.retrieve(transactionId);

      return {
        success: session.payment_status === 'paid',
        failed: session.status === 'expired',
        status:
          session.status === 'expired' ? 'expired' : session.payment_status,
        amount: session.amount_total ? session.amount_total / 100 : 0,
        currency: session.currency?.toUpperCase() || 'USD',
      };
    } catch (error: any) {
      throw new Error(`Stripe payment verification failed: ${error.message}`);
    }
  }

  async handleWebhook(
    payload: any,
    signature: string,
  ): Promise<string | undefined> {
    if (!this.webhookSecretKey) {
      throw new Error('Webhook secret not configured');
    }

    // Stripe requires raw body buffer for signature verification
    const rawBody = Buffer.isBuffer(payload)
      ? payload
      : Buffer.from(JSON.stringify(payload));

    const event = this.stripe.webhooks.constructEvent(
      rawBody,
      signature,
      this.webhookSecretKey,
    );

    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.expired'
    ) {
      return event.data.object.id;
    }
    return undefined;
  }

  async refund(
    transactionId: string,
    amount: number,
    currency: string,
  ): Promise<RefundResponse> {
    try {
      const session =
        await this.stripe.checkout.sessions.retrieve(transactionId);
      const payment_intent_id =
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent?.id;

      if (!payment_intent_id) {
        throw new Error('No payment intent found for this session');
      }

      const refund = await this.stripe.refunds.create({
        payment_intent: payment_intent_id,
        amount: Math.round(amount * 100),
      });

      return {
        success: ['succeeded', 'pending'].includes(refund.status || ''),
        refund_id: refund.id,
        amount,
        currency: currency.toUpperCase(),
      };
    } catch (error: any) {
      throw new Error(`Stripe refund failed: ${error.message}`);
    }
  }
}
