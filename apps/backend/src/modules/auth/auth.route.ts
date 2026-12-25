import express from 'express';
import auth from '../../middlewares/auth.middleware';
import file from '../../middlewares/file.middleware';
import { createCustomRateLimiter } from '../../middlewares/rate-limit.middleware';
import validation from '../../middlewares/validation.middleware';
import * as AuthControllers from './auth.controller';
import * as AuthValidations from './auth.validator';

const authRateLimiter = createCustomRateLimiter({
  name: 'auth',
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
});

const sensitiveRateLimiter = createCustomRateLimiter({
  name: 'auth_failures',
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: 'Too many attempts, please try again after 15 minutes',
  failuresOnly: true,
});

// Successful requests send an email too, so every request counts
const emailRateLimiter = createCustomRateLimiter({
  name: 'auth_emails',
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many emails requested, please try again after 15 minutes',
});

const router = express.Router();

router.use(authRateLimiter);

router.post(
  '/signin',
  sensitiveRateLimiter,
  validation(AuthValidations.signinValidationSchema),
  AuthControllers.signin,
);

router.post(
  '/google-signin',
  sensitiveRateLimiter,
  validation(AuthValidations.googleSigninValidationSchema),
  AuthControllers.googleSignin,
);

router.post(
  '/signup',
  sensitiveRateLimiter,
  file({
    name: 'image',
    folder: '/users',
    size: 5_000_000,
    maxCount: 1,
    allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  }),
  validation(AuthValidations.signupValidationSchema),
  AuthControllers.signup,
);

router.post(
  '/refresh-token',
  validation(AuthValidations.refreshTokenValidationSchema),
  AuthControllers.refreshToken,
);

router.patch(
  '/change-password',
  sensitiveRateLimiter,
  auth('user'),
  validation(AuthValidations.changePasswordValidationSchema),
  AuthControllers.changePassword,
);

router.post('/logout', AuthControllers.logout);

router.post('/logout-all', auth('user'), AuthControllers.logoutAllSessions);

router.post(
  '/forget-password',
  emailRateLimiter,
  validation(AuthValidations.forgetPasswordValidationSchema),
  AuthControllers.forgetPassword,
);

router.patch(
  '/reset-password',
  sensitiveRateLimiter,
  validation(AuthValidations.resetPasswordValidationSchema),
  AuthControllers.resetPassword,
);

router.post(
  '/email-verification-source',
  emailRateLimiter,
  auth('user'),
  AuthControllers.emailVerificationSource,
);

router.post('/email-verification', AuthControllers.emailVerification);

const AuthRoutes = router;

export default AuthRoutes;
