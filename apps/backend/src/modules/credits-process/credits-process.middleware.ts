import { NextFunction, Request, Response } from 'express';
import { createLimiter } from '../../middlewares/rate-limit.middleware';

const limiter = createLimiter({
  keyPrefix: 'credits_rl',
  points: 100,
  duration: 60,
});

/**
 * Limits how often one user can start a paid feature. Ending is not limited:
 * a refused "end" would be work that is never charged.
 */
export const creditsRateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await limiter.consume(req.body.user_id);
  } catch {
    res.status(429).json({
      success: false,
      status: 429,
      message: 'Too many requests. Please try again later.',
    });
    return;
  }
  next();
};
