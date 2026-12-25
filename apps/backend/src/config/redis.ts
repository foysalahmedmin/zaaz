import { createClient, RedisClientOptions } from 'redis';
import config from './env';

const host = config.redis_host || 'localhost';
const port = Number(config.redis_port || '6379');

let hasConnected = false;

// Redis client options with timeout and retry settings
const redisOptions: RedisClientOptions = {
  socket: {
    host: host,
    port: port,
    connectTimeout: 5000, // 5 seconds timeout
    reconnectStrategy: (retries: number) => {
      // Give up quickly at startup, but keep trying after a running
      // connection drops
      if (!hasConnected && retries >= 3) return false;
      return Math.min(retries * 100, 3000);
    },
  },
};

if (config.redis_password) {
  redisOptions.password = config.redis_password;
}

// Create clients with improved error handling
const cacheClient = createClient({
  ...redisOptions,
  disableOfflineQueue: true, // fail fast to the database while Redis is down
});
const pubClient = createClient(redisOptions);
const subClient = pubClient.duplicate();

// Redis client event listeners
(function () {
  if (!config.redis_enabled) {
    console.log('🔕 Redis disabled by configuration');
    return;
  }

  const clients = [
    { client: cacheClient, name: 'CacheClient' },
    { client: pubClient, name: 'PubClient' },
    { client: subClient, name: 'SubClient' },
  ];

  clients.forEach(({ client, name }) => {
    client.on('error', (err) => {
      console.warn(`⚠️ ${name} Redis error:`, err.message);
    });

    client.on('connect', () => {
      console.log(`✅ ${name} Redis connected`);
    });

    client.on('ready', () => {
      console.log(`🟢 ${name} Redis ready`);
    });

    client.on('end', () => {
      console.log(`🔴 ${name} Redis connection ended`);
    });
  });
})();

// Helper function to safely connect Redis
export const connectRedis = async () => {
  if (!config.redis_enabled) {
    console.log('🔕 Redis disabled by configuration');
    return false;
  }

  try {
    // Connect Cache Client
    if (!cacheClient.isOpen) {
      await cacheClient.connect();
    }
    // Connect Pub Client
    if (!pubClient.isOpen) {
      await pubClient.connect();
    }
    // Connect Sub Client
    if (!subClient.isOpen) {
      await subClient.connect();
    }
    hasConnected = true;
    return true;
  } catch (error) {
    console.warn('⚠️ Redis connection failed:', error);
    return false;
  }
};

// Helper function to check Redis connectivity
export const checkRedis = async (): Promise<boolean> => {
  if (!config.redis_enabled) {
    console.log('🔕 Redis disabled by configuration');
    return false;
  }

  try {
    await cacheClient.ping();
    return true;
  } catch (error) {
    console.warn('⚠️ Redis ping failed:', error);
    return false;
  }
};

export const initializeRedis = async () => {
  if (!config.redis_enabled) {
    console.log('🔕 Redis disabled by configuration');
    return;
  }

  const redisConnected = await connectRedis();
  if (redisConnected) {
    const isHealthy = await checkRedis();
    if (isHealthy) {
      console.log(
        `✅ Redis (cache) connected and healthy - PID: ${process.pid}`,
      );
    } else {
      console.warn(
        `⚠️ Redis connected but not responding - PID: ${process.pid}`,
      );
    }
  } else {
    console.warn(
      `⚠️ Redis not available, running without cache - PID: ${process.pid}`,
    );
  }
};

export const disconnectRedis = async (): Promise<void> => {
  for (const client of [cacheClient, pubClient, subClient]) {
    if (!client.isOpen) continue;
    // While Redis is down, quit() waits until it is back
    if (client.isReady) await client.quit();
    else client.destroy();
  }
};

export { cacheClient, pubClient, subClient };
