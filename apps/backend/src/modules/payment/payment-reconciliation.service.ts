import { PaymentTransaction } from '../payment-transaction/payment-transaction.model';
import {
  settlePayment,
  updatePaymentTransactionStatus,
} from './payment.service';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** Settles payments whose redirect and webhook never arrived */
export const reconcilePendingTransactions = async () => {
  const now = Date.now();

  const transactions = await PaymentTransaction.find({
    status: 'pending',
    created_at: {
      $lte: new Date(now - 15 * MINUTE),
      $gte: new Date(now - 7 * DAY),
    },
    gateway_transaction_id: { $nin: ['', null] },
  }).lean();

  const stats = {
    total: transactions.length,
    success: 0,
    failed: 0,
    error: 0,
    skipped: 0,
  };

  for (const transaction of transactions) {
    try {
      let { status } = await settlePayment(transaction, 'RECONCILIATION_JOB');

      // Checkout pages are closed after a day at the latest
      const { created_at } = transaction as unknown as { created_at: Date };
      if (status === 'pending' && created_at.getTime() < now - DAY) {
        const expired = await updatePaymentTransactionStatus(
          transaction._id.toString(),
          'failed',
          undefined,
          { source: 'RECONCILIATION_JOB', reason: 'No payment within a day' },
          { failure_reason: 'The payment was not completed in time' },
        );
        status = expired.status;
      }

      if (status === 'success' || status === 'failed') stats[status]++;
      else stats.skipped++;
    } catch (error: any) {
      stats.error++;
      console.error(
        `[Reconciliation] Transaction ${transaction._id}:`,
        error.message,
      );
    }
  }

  return stats;
};
