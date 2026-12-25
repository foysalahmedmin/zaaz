import { NextFunction, Request, Response } from 'express';
import { RateLimiterMemory, RateLimiterRedis } from 'rate-limiter-flexible';
import config from '../config/env';
import { cacheClient } from '../config/redis';

type TLimiterOptions = {
  keyPrefix: string;
  points: number;
  duration: number; // in seconds
};

/**
 * Skip rate limiting for microservice requests that provide a valid server API key.
 */
const skipServerRequests = (req: Request) => {
  const serverApiKey = req.headers['x-server-api-key'];
  return !!serverApiKey && serverApiKey === config.server_api_key;
};

export const createLimiter = (options: TLimiterOptions) => {
  const memoryLimiter = new RateLimiterMemory(options);
  if (!config.redis_enabled) return memoryLimiter;

  return new RateLimiterRedis({
    ...options,
    storeClient: cacheClient,
    useRedisPackage: true, // node-redis client, not ioredis
    // Redis being down must not block every request
    rejectIfRedisNotReady: true,
    insuranceLimiter: memoryLimiter,
  });
};

const createMiddleware = (
  limiter: RateLimiterRedis | RateLimiterMemory,
  message: string,
  failuresOnly = false,
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (skipServerRequests(req)) {
      return next();
    }

    const key = req.ip!;
    try {
      await limiter.consume(key);
    } catch {
      res.status(429).json({ success: false, status: 429, message });
      return;
    }

    if (failuresOnly) {
      res.on('finish', () => {
        if (res.statusCode < 400) limiter.reward(key).catch(() => undefined);
      });
    }
    next();
  };
};

export const globalRateLimiter = createMiddleware(
  createLimiter({ keyPrefix: 'rl_global', points: 1000, duration: 900 }),
  'Too many requests from this IP, please try again after 15 minutes',
);

/**
 * Factory to create custom rate limiters as Express middleware.
 */
export const createCustomRateLimiter = (options: {
  name: string; // unique, shared by every process through Redis
  windowMs: number; // in milliseconds
  max: number; // number of requests
  message?: string;
  failuresOnly?: boolean; // give the point back when the request succeeds
}) => {
  return createMiddleware(
    createLimiter({
      keyPrefix: `rl_${options.name}`,
      points: options.max,
      duration: Math.ceil(options.windowMs / 1000),
    }),
    options.message || 'Too many requests, please try again later.',
    options.failuresOnly,
  );
};
