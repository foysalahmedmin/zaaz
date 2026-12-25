import { RabbitMQ } from '../../config/rabbitmq';
import {
  CREDITS_PROCESS_BATCH_QUEUE,
  processBatches,
  TCreditsBatches,
} from './credits-process-batch.service';

/**
 * Setup consumer for batch credit processing.
 * A batch that throws goes to the dead letter queue and can be sent again.
 */
export const setupCreditsBatchConsumer = async () => {
  await RabbitMQ.consumeFromQueue(
    CREDITS_PROCESS_BATCH_QUEUE,
    async (data: { batches: TCreditsBatches }) => processBatches(data.batches),
    { prefetch: 5 },
  );
};
