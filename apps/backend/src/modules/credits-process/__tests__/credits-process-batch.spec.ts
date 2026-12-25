jest.mock('../../../config/env', () => ({
  __esModule: true,
  default: { rabbitmq_enabled: false },
}));
jest.mock('../../../config/rabbitmq', () => ({ RabbitMQ: {} }));
jest.mock('../../../config/socket', () => ({ emitToUser: jest.fn() }));
jest.mock('../credits-process.worker', () => ({
  executeCreditsProcessEnd: jest.fn(),
}));

import AppError from '../../../builder/app-error';
import { emitToUser } from '../../../config/socket';
import { processBatches } from '../credits-process-batch.service';
import { calculateAuditCredits } from '../credits-process.util';
import { executeCreditsProcessEnd } from '../credits-process.worker';

const execute = executeCreditsProcessEnd as jest.Mock;
const usage = (usage_key: string) => ({ user_id: 'user-1', usage_key });

describe('processBatches', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    execute.mockResolvedValue({ credits: 90, details: [{ credits: 10 }] });
  });

  it('charges the other payloads when one can never succeed', async () => {
    execute.mockRejectedValueOnce(new AppError(404, 'Endpoint not found'));

    await processBatches([['user-1', [usage('a'), usage('b')]]]);

    expect(execute).toHaveBeenCalledTimes(2);
    expect(emitToUser).toHaveBeenCalledWith(
      'user-1',
      'wallet:credits-updated',
      expect.objectContaining({ credits: 90, cost_credits: 10 }),
    );
  });

  it('reports a database error, so that the batch is not lost', async () => {
    execute.mockRejectedValueOnce(new Error('Connection lost'));

    await expect(
      processBatches([['user-1', [usage('a'), usage('b')]]]),
    ).rejects.toThrow('Connection lost');
    expect(execute).toHaveBeenCalledTimes(2);
  });
});

describe('calculateAuditCredits', () => {
  it('rounds a real fraction up, but not a float error', () => {
    expect(calculateAuditCredits(30.2, 0, 1).final_total_credits).toBe(31);
    expect(
      calculateAuditCredits(30.000000000000004, 0, 1).final_total_credits,
    ).toBe(30);
  });
});
