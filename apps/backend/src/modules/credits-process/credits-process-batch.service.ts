import AppError from '../../builder/app-error';
import config from '../../config/env';
import { RabbitMQ } from '../../config/rabbitmq';
import { emitToUser } from '../../config/socket';
import { createCreditsBreaker } from './credits-process.breaker';
import { creditsBatchSize } from './credits-process.metrics';
import { TCreditsProcessEndMultimodelPayload } from './credits-process.type';
import * as CreditsProcessWorker from './credits-process.worker';

export const CREDITS_PROCESS_BATCH_QUEUE = 'credits_process_batch_queue';

/** The payloads of each user, by user id */
export type TCreditsBatches = [string, TCreditsProcessEndMultimodelPayload[]][];

/**
 * Charges every payload in a database transaction of its own, so that one bad
 * payload cannot undo the others. Throws when a payload is worth another try:
 * its usage key makes sure that the ones already charged are skipped then.
 */
export const processBatches = async (
  batches: TCreditsBatches,
): Promise<void> => {
  const errors: unknown[] = [];

  await Promise.all(
    batches.map(async ([user_id, payloads]) => {
      let credits: number | undefined;
      let cost_credits = 0;

      for (const payload of payloads) {
        try {
          const response = await CreditsProcessWorker.executeCreditsProcessEnd(
            payload,
            { skipEmit: true },
          );
          credits = response.credits;
          for (const detail of response.details || []) {
            cost_credits += detail.credits;
          }
        } catch (error) {
          console.error(
            '[Credits Batch] Failed to charge:',
            JSON.stringify(payload),
            error,
          );
          // An AppError (unknown endpoint or wallet) fails the same way again
          if (!(error instanceof AppError)) errors.push(error);
        }
      }

      if (credits !== undefined) {
        emitToUser(user_id, 'wallet:credits-updated', {
          credits,
          cost_credits,
          timestamp: new Date().toISOString(),
        });
      }
    }),
  );

  if (errors.length > 0) throw errors[0];
};

/**
 * Batch Aggregator for Credits Processing
 * Collects requests for a short moment and hands them to RabbitMQ in one
 * message. Without RabbitMQ it charges them itself.
 */
class CreditsBatchAggregator {
  private batch: Map<string, TCreditsProcessEndMultimodelPayload[]> = new Map();
  private size = 0;
  private batchTimer: NodeJS.Timeout | null = null;

  private readonly MAX_BATCH_SIZE = 50;
  private readonly MAX_BATCH_WAIT_MS = 100;

  private readonly rabbitBreaker = createCreditsBreaker(
    (batches: TCreditsBatches) =>
      RabbitMQ.publishToQueue(CREDITS_PROCESS_BATCH_QUEUE, {
        batches,
        timestamp: Date.now(),
      }),
    'rabbitmq_batch_publish',
  );

  constructor() {
    this.rabbitBreaker.fallback(processBatches);
  }

  /**
   * Add a payload to the batch queue
   */
  async addToBatch(
    payload: TCreditsProcessEndMultimodelPayload,
  ): Promise<void> {
    const payloads = this.batch.get(payload.user_id);
    if (payloads) payloads.push(payload);
    else this.batch.set(payload.user_id, [payload]);
    this.size++;

    if (this.size >= this.MAX_BATCH_SIZE) {
      await this.flush();
    } else if (!this.batchTimer) {
      this.batchTimer = setTimeout(() => {
        // Already logged with its payload
        this.flush().catch(() => undefined);
      }, this.MAX_BATCH_WAIT_MS);
    }
  }

  /** Processes what was collected so far. Also called before a shutdown. */
  async flush(): Promise<void> {
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }
    if (this.size === 0) return;

    const batches: TCreditsBatches = [...this.batch];
    creditsBatchSize.observe(this.size);
    this.batch = new Map();
    this.size = 0;

    if (config.rabbitmq_enabled) await this.rabbitBreaker.fire(batches);
    else await processBatches(batches);
  }
}

export const batchAggregator = new CreditsBatchAggregator();
