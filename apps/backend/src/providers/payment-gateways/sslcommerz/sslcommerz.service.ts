import axios from 'axios';
import https from 'https';
import { TPaymentMethod } from '../../../modules/payment-method/payment-method.type';
import {
  IPaymentGateway,
  InitiatePaymentData,
  PaymentResponse,
  PaymentVerificationResponse,
  RefundResponse,
} from '../index';

export class SSLCommerzService implements IPaymentGateway {
  private readonly storeId: string;
  private readonly storePassword: string;
  private readonly baseUrl: string;
  private readonly isTestMode: boolean;
  private readonly httpsAgent: https.Agent;

  constructor(paymentMethod: TPaymentMethod) {
    // Parse credentials from secret (format: storeId:storePassword)
    const { storeId, storePassword } = paymentMethod?.config || {};

    this.isTestMode = paymentMethod?.is_test || false;

    this.storeId = this.isTestMode
      ? storeId?.trim() || process.env.SSLCOMMERZ_STORE_ID_TEST || ''
      : storeId?.trim() || process.env.SSLCOMMERZ_STORE_ID || '';

    this.storePassword = this.isTestMode
      ? storePassword?.trim() ||
        process.env.SSLCOMMERZ_STORE_PASSWORD_TEST ||
        ''
      : storePassword?.trim() || process.env.SSLCOMMERZ_STORE_PASSWORD || '';

    // Use environment variable or default to sandbox
    this.baseUrl = this.isTestMode
      ? process.env.SSLCOMMERZ_BASE_URL_TEST || 'https://sandbox.sslcommerz.com'
      : process.env.SSLCOMMERZ_BASE_URL || 'https://securepay.sslcommerz.com';

    // Configure HTTPS agent based on environment
    // In test/sandbox mode, relax SSL verification to handle incomplete certificate chains
    // In production, maintain strict SSL verification for security
    this.httpsAgent = new https.Agent({
      rejectUnauthorized: !this.isTestMode, // false for test mode, true for production
    });
  }

  async initiatePayment(data: InitiatePaymentData): Promise<PaymentResponse> {
    try {
      // Validate required fields
      if (!data.amount || data.amount <= 0) {
        throw new Error('Invalid amount: Amount must be greater than 0');
      }

      if (!data.currency) {
        throw new Error('Currency is required');
      }

      if (!data.returnUrl || !data.cancelUrl) {
        throw new Error('Return URL and Cancel URL are required');
      }

      const transactionId = `TXN${Date.now()}${Math.random()
        .toString(36)
        .substring(2, 11)}`;

      const postData: any = {
        store_id: this.storeId,
        store_passwd: this.storePassword,
        total_amount: data.amount.toFixed(2), // Ensure proper decimal format
        currency: data.currency,
        tran_id: transactionId,
        success_url: data.returnUrl,
        fail_url: data.cancelUrl,
        cancel_url: data.cancelUrl,
        cus_name: data.customerName || 'Customer',
        cus_email: data.customerEmail || 'customer@example.com',
        cus_phone: data.customerPhone || '01700000000', // Required by SSLCommerz, default to Bangladesh format
        cus_add1: 'Address',
        cus_city: 'City',
        cus_country: 'Bangladesh',
        shipping_method: 'NO',
        product_name: 'Package Purchase',
        product_category: 'Package',
        product_profile: 'general',
        value_a: data.userId,
        value_b: data.userWalletId,
        value_c: data.packageId,
      };

      // Add IPN URL if provided (for SSLCommerz webhook notifications)
      if (data.ipnUrl) {
        postData.ipn_url = data.ipnUrl;
      }

      const response = await axios.post(
        `${this.baseUrl}/gwprocess/v4/api.php`,
        postData,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          httpsAgent: this.httpsAgent, // Use configured HTTPS agent for SSL handling
        },
      );

      // SSL Commerz returns HTML or JSON based on response
      if (typeof response.data === 'string') {
        // Check for error messages in HTML response
        const errorRegex = /(?:error|failed|status)[\s:=]+['"]?([^'"]+)['"]?/i;
        const errorMatch = errorRegex.exec(response.data);

        if (
          errorMatch &&
          errorMatch[1] &&
          !errorMatch[1].toLowerCase().includes('success')
        ) {
          const errorMessage = errorMatch[1];
          throw new Error(
            `SSL Commerz payment initiation failed: ${errorMessage}`,
          );
        }

        // Parse HTML response to extract GatewayPageURL
        const urlRegex = /GatewayPageURL['"]?\s*[:=]\s*['"]([^'"]+)['"]/i;
        const urlMatch = urlRegex.exec(response.data);
        if (urlMatch?.[1]) {
          return {
            success: true,
            gatewayTransactionId: transactionId,
            redirectUrl: urlMatch[1],
          };
        }
      }

      // Handle JSON response
      if (response.data && typeof response.data === 'object') {
        // Check for success response
        if (
          response.data.status === 'SUCCESS' &&
          response.data.GatewayPageURL
        ) {
          return {
            success: true,
            gatewayTransactionId: transactionId,
            redirectUrl: response.data.GatewayPageURL,
          };
        }

        // Extract error message from JSON response
        // SSLCommerz typically returns: { status: 'FAILED', failedreason: 'Error message' }
        const errorMessage =
          response.data.failedreason ||
          response.data.error ||
          response.data.message ||
          response.data.status ||
          'Unknown error';

        // Log full response for debugging (without sensitive data)
        console.error('[SSLCommerz] Payment initiation failed:', {
          status: response.data.status,
          failedreason: response.data.failedreason,
          error: response.data.error,
          message: response.data.message,
        });

        throw new Error(
          `SSL Commerz payment initiation failed: ${errorMessage}`,
        );
      }

      // If we reach here, response format is unexpected
      console.error('[SSLCommerz] Unexpected response format:', {
        type: typeof response.data,
        data:
          typeof response.data === 'string'
            ? response.data.substring(0, 200)
            : response.data,
      });

      throw new Error(
        `SSL Commerz payment initiation failed: Unexpected response format`,
      );
    } catch (error: any) {
      throw new Error(
        `SSL Commerz payment initiation failed: ${error.message}`,
      );
    }
  }

  private async callValidator(params: Record<string, string>) {
    const { data } = await axios.get(
      `${this.baseUrl}/validator/api/merchantTransIDvalidationAPI.php`,
      {
        params: {
          store_id: this.storeId,
          store_passwd: this.storePassword,
          format: 'json',
          v: 1,
          ...params,
        },
        httpsAgent: this.httpsAgent, // Use configured HTTPS agent for SSL handling
      },
    );
    if (data?.APIConnect !== 'DONE') {
      throw new Error(`API connection ${data?.APIConnect || 'failed'}`);
    }
    return data;
  }

  /** One transaction id can hold several attempts: the paid one counts. */
  private async findAttempt(transactionId: string) {
    const data = await this.callValidator({ tran_id: transactionId });
    const attempts: any[] = Array.isArray(data.element) ? data.element : [];
    const paid = attempts.find((attempt) =>
      ['VALID', 'VALIDATED'].includes(attempt.status),
    );
    return { attempts, paid };
  }

  async verifyPayment(
    transactionId: string,
  ): Promise<PaymentVerificationResponse> {
    try {
      const { attempts, paid } = await this.findAttempt(transactionId);

      return {
        success: !!paid,
        failed:
          attempts.length > 0 &&
          attempts.every((attempt) => attempt.status === 'FAILED'),
        status: paid?.status || attempts[0]?.status || 'NOT_FOUND',
        // currency_* is what we asked for, amount is its value in BDT
        amount: Number.parseFloat(paid?.currency_amount || '0'),
        currency: paid?.currency_type || 'BDT',
      };
    } catch (error: any) {
      throw new Error(
        `SSL Commerz payment verification failed: ${error.message}`,
      );
    }
  }

  async handleWebhook(payload: any): Promise<string | undefined> {
    return payload?.tran_id;
  }

  async refund(
    transactionId: string,
    amount: number,
    currency: string,
  ): Promise<RefundResponse> {
    try {
      const { paid } = await this.findAttempt(transactionId);
      if (!paid?.bank_tran_id) {
        throw new Error('No paid transaction found at the gateway');
      }

      const data = await this.callValidator({
        bank_tran_id: paid.bank_tran_id,
        refund_trans_id: `RF${Date.now()}`,
        // The full payment, in the currency it was settled in (BDT)
        refund_amount: Number(paid.amount).toFixed(2),
        refund_remarks: 'Refund requested by admin',
        refe_id: transactionId,
      });

      // "processing" means that this refund had already been requested
      if (!['success', 'processing'].includes(data.status)) {
        throw new Error(data.errorReason || 'Refund request rejected');
      }

      return {
        success: true,
        refund_id: data.refund_ref_id || transactionId,
        amount,
        currency,
      };
    } catch (error: any) {
      throw new Error(`SSLCommerz refund failed: ${error.message}`);
    }
  }
}
