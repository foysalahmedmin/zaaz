import { CookieOptions, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../utils/catch-async';
import responseFormatter from '../../utils/response-formatter';
import * as AuthServices from './auth.service';

const COOKIE_NAME = 'refresh_token';
const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};
const COOKIE_MAX_AGE = 1000 * 60 * 60 * 24 * 365;

type TSession = Awaited<ReturnType<typeof AuthServices.signin>>;

const sendSession = (res: Response, message: string, session: TSession) => {
  res.cookie(COOKIE_NAME, session.refresh_token, {
    ...COOKIE_OPTIONS,
    maxAge: COOKIE_MAX_AGE,
  });

  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message,
    data: {
      token: session.access_token,
      info: session.info,
    },
  });
};

/** Links in our emails carry the token; the frontend sends it as Bearer. */
const bearerToken = (header = '') => header.replace(/^Bearer\s+/i, '');

export const signin = catchAsync(async (req, res) => {
  const session = await AuthServices.signin(req.body);
  sendSession(res, 'User is signed in successfully!', session);
});

export const googleSignin = catchAsync(async (req, res) => {
  const session = await AuthServices.googleSignin(req.body);
  sendSession(res, 'User is signed in successfully with Google!', session);
});

export const signup = catchAsync(async (req, res) => {
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  const session = await AuthServices.signup({
    ...req.body,
    role: 'user',
    image: files?.image?.[0]?.filename || '',
  });
  sendSession(res, 'User is signed up successfully!', session);
});

export const refreshToken = catchAsync(async (req, res) => {
  const { refresh_token } = req.cookies;
  const { access_token, info } = await AuthServices.refreshToken(refresh_token);

  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Access token is retrieved successfully!',
    data: {
      token: access_token,
      info: info,
    },
  });
});

export const changePassword = catchAsync(async (req, res) => {
  const session = await AuthServices.changePassword(req.user, req.body);
  sendSession(res, 'Password is changed successfully!', session);
});

export const forgetPassword = catchAsync(async (req, res) => {
  const result = await AuthServices.forgetPassword(req.body);

  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'If the account exists, a password reset link has been sent.',
    data: result,
  });
});

export const resetPassword = catchAsync(async (req, res) => {
  const token = bearerToken(req.headers.authorization);
  const result = await AuthServices.resetPassword(req.body, token);
  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Password is reset successfully!',
    data: result,
  });
});

export const emailVerificationSource = catchAsync(async (req, res) => {
  const result = await AuthServices.emailVerificationSource(req.user);
  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Email verification link is sent successfully! Check your email.',
    data: result,
  });
});

export const emailVerification = catchAsync(async (req, res) => {
  const token = bearerToken(req.headers.authorization);
  const result = await AuthServices.emailVerification(token);
  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Email is verified successfully!',
    data: result,
  });
});

export const logoutAllSessions = catchAsync(async (req, res) => {
  const result = await AuthServices.logoutAllSessions(req.user);

  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Logged out from all devices successfully!',
    data: result,
  });
});

export const logout = catchAsync(async (_req, res) => {
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Logged out successfully!',
    data: null,
  });
});
