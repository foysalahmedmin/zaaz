// src/middlewares/auth.ts
import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import jwt, { JwtPayload, TokenExpiredError } from 'jsonwebtoken';
import mongoose from 'mongoose';
import AppError from '../builder/app-error';
import config from '../config/env';
import { TJwtPayload, TRole } from '../types/jsonwebtoken.type';
import { authUserCacheKey, withCache } from '../utils/cache.utils';
import catchAsync from '../utils/catch-async';

const DEFAULT_ROLE = 'user';

const getUser = (_id: string) =>
  withCache(authUserCacheKey(_id), 30 * 60, () =>
    mongoose.connection.collection('users').findOne(
      { _id: new mongoose.Types.ObjectId(_id) },
      {
        projection: {
          role: 1,
          status: 1,
          is_verified: 1,
          is_deleted: 1,
          token_version: 1,
          password_changed_at: 1,
        },
      },
    ),
  );

/**
 * Every role is at least a user, and a super-admin is at least an admin.
 */
const isAllowed = (role: TRole, roles: (TRole | 'guest')[]) =>
  roles.includes(role) ||
  roles.includes('user') ||
  (role === 'super-admin' && roles.includes('admin'));

const auth = (...roles: (TRole | 'guest')[]) => {
  return catchAsync(
    async (req: Request, _res: Response, next: NextFunction) => {
      const authorization = req.headers.authorization;
      const token = authorization?.split(' ')?.[1];

      if (roles.includes('guest') && !token) {
        return next();
      }

      if (!token) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'No token provided.');
      }

      let decoded: JwtPayload;
      try {
        decoded = jwt.verify(
          token,
          config.jwt_access_secret as string,
        ) as JwtPayload;
      } catch (err) {
        if (err instanceof TokenExpiredError) {
          throw new AppError(httpStatus.UNAUTHORIZED, 'Token expired');
        }
        throw new AppError(httpStatus.UNAUTHORIZED, 'Invalid token');
      }

      const { _id, iat } = decoded;

      if (!_id || typeof iat !== 'number') {
        throw new AppError(httpStatus.UNAUTHORIZED, 'Invalid token.');
      }

      const user = await getUser(_id);
      if (!user) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'User not found');
      }

      const userRole = user.role || DEFAULT_ROLE;

      if (user.is_deleted) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'User is deleted');
      }

      if (user.status === 'blocked') {
        throw new AppError(httpStatus.UNAUTHORIZED, 'User is blocked');
      }

      // Token Versioning check
      if (
        user.token_version !== undefined &&
        decoded.token_version !== undefined
      ) {
        if (user.token_version !== decoded.token_version) {
          throw new AppError(
            httpStatus.UNAUTHORIZED,
            'Session expired due to security changes. Please login again.',
          );
        }
      }

      // Legacy Password Change check
      if (user.password_changed_at) {
        // iat has no milliseconds; comparing them would reject a token that was
        // issued in the same second as the password, such as after signup
        const passwordChangedAt = Math.floor(
          new Date(user.password_changed_at).getTime() / 1000,
        );

        if (passwordChangedAt > iat) {
          throw new AppError(
            httpStatus.UNAUTHORIZED,
            'Password recently changed. Please login again.',
          );
        }
      }

      if (!isAllowed(userRole, roles)) {
        throw new AppError(httpStatus.FORBIDDEN, 'Access denied');
      }

      // The token can be older than the account, so the account wins
      req.user = {
        ...decoded,
        role: userRole,
        is_verified: !!user.is_verified,
      } as JwtPayload & TJwtPayload;
      next();
    },
  );
};

export default auth;
