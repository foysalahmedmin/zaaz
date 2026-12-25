import { TPaymentMethod } from '../../modules/payment-method/payment-method.type';
import { BkashService } from './bkash/bkash.service';
import { SSLCommerzService } from './sslcommerz/sslcommerz.service';
import { StripeService } from './stripe/stripe.service';

export interface InitiatePaymentData {
  amount: number;
  currency: string;
  packageId: string;
  userId: string;
  userWalletId: string;
  returnUrl: string;
  cancelUrl: string;
  ipnUrl?: string;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
}

export interface PaymentResponse {
  success: boolean;
  gatewayTransactionId: string;
  redirectUrl?: string;
  paymentUrl?: string;
  clientSecret?: string; // For Stripe
}

export interface PaymentVerificationResponse {
  success: boolean; // The customer has paid
  failed: boolean; // Final: this payment can no longer succeed
  status: string; // The gateway's own word for it
  amount: number;
  currency: string;
}

export interface RefundResponse {
  success: boolean;
  refund_id: string;
  amount: number;
  currency: string;
}

export interface IPaymentGateway {
  initiatePayment(data: InitiatePaymentData): Promise<PaymentResponse>;
  /** Asks the gateway itself. This is the only proof that a payment was made. */
  verifyPayment(transactionId: string): Promise<PaymentVerificationResponse>;
  /** Returns the id of the payment that a webhook is about, if there is one */
  handleWebhook(payload: any, signature: string): Promise<string | undefined>;
  /** bKash takes the money only after this call, once the customer has agreed */
  executePayment?(transactionId: string): Promise<void>;
  refund(
    transactionId: string,
    amount: number,
    currency: string,
  ): Promise<RefundResponse>;
}

export class PaymentGatewayFactory {
  static create(paymentMethod: TPaymentMethod): IPaymentGateway {
    const method = paymentMethod.value.toLowerCase().trim();

    switch (method) {
      case 'stripe':
        return new StripeService(paymentMethod);
      case 'sslcommerz':
        return new SSLCommerzService(paymentMethod);
      case 'bkash':
        return new BkashService(paymentMethod);
      default:
        throw new Error(`Unsupported payment method: ${paymentMethod.value}`);
    }
  }
}
