jest.mock('redis', () => {
  const createClient = () => ({
    isOpen: true,
    isReady: true,
    on: jest.fn(),
    quit: jest.fn().mockResolvedValue('OK'),
    destroy: jest.fn(),
    duplicate: createClient,
  });
  return { createClient };
});

import { cacheClient, disconnectRedis, pubClient, subClient } from '../redis';

describe('disconnectRedis', () => {
  it('should not wait for Redis to come back when it is down', async () => {
    // Lost the connection, still trying to reconnect
    Object.assign(pubClient, { isReady: false });
    // Never connected
    Object.assign(subClient, { isOpen: false, isReady: false });

    await disconnectRedis();

    expect(cacheClient.quit).toHaveBeenCalledTimes(1);
    expect(cacheClient.destroy).not.toHaveBeenCalled();
    expect(pubClient.quit).not.toHaveBeenCalled();
    expect(pubClient.destroy).toHaveBeenCalledTimes(1);
    expect(subClient.quit).not.toHaveBeenCalled();
    expect(subClient.destroy).not.toHaveBeenCalled();
  });
});
