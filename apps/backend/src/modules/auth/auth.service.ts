import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import httpStatus from 'http-status';
import AppError from '../../builder/app-error';
import config from '../../config/env';
import { TJwtPayload } from '../../types/jsonwebtoken.type';
import { sendEmail } from '../../utils/send-email';
import * as UserWalletServices from '../user-wallet/user-wallet.service';
import { TUser } from '../user/user.type';
import * as AuthRepository from './auth.repository';
import {
  TChangePassword,
  TForgetPassword,
  TGoogleSignin,
  TResetPassword,
  TSignin,
  TSignup,
} from './auth.type';
import { createToken, verifyToken } from './auth.util';

const client = new OAuth2Client(config.google_client_id as string);

const toJwtPayload = (user: TUser): TJwtPayload => ({
  _id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role || 'user',
  is_verified: user.is_verified || false,
  auth_source: user.auth_source,
  token_version: user.token_version,
  ...(user.image && { image: user.image }),
});

const createAccessToken = (payload: TJwtPayload) =>
  createToken(
    payload,
    config.jwt_access_secret,
    config.jwt_access_secret_expires_in,
  );

const createSession = (user: TUser) => {
  const info = toJwtPayload(user);

  return {
    access_token: createAccessToken(info),
    refresh_token: createToken(
      info,
      config.jwt_refresh_secret,
      config.jwt_refresh_secret_expires_in,
    ),
    info,
  };
};

const assertUsable = (user: TUser | null): TUser => {
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  if (user.is_deleted) {
    throw new AppError(httpStatus.FORBIDDEN, 'User is deleted!');
  }

  if (user.status === 'blocked') {
    throw new AppError(httpStatus.FORBIDDEN, 'User is blocked!');
  }

  return user;
};

const sendVerificationEmail = async (user: TUser) => {
  const token = createToken(
    toJwtPayload(user),
    config.jwt_email_verification_secret,
    config.jwt_email_verification_secret_expires_in || '30m',
  );
  const link = `${config.email_verification_ui_link}?token=${token}`;

  await sendEmail({
    to: user.email,
    subject: 'Verify your email address',
    text: `Verify your email address: ${link}`,
    html: `<p>Welcome to ZaaZ!</p><p><a href="${link}">Verify your email address</a> to finish setting up your account.</p><p>If you did not create this account, you can ignore this email.</p>`,
  });
};

/**
 * Side effect of verifying an email address: it must never fail the request
 * that triggered it. The wallet service gives the package only once per user.
 */
const giveInitialPackage = (user: TUser) =>
  UserWalletServices.giveInitialPackage(
    user._id.toString(),
    undefined,
    user.email,
  ).catch((error) =>
    console.warn(
      `[Auth] Initial package not given to ${user._id}: ${error.message}`,
    ),
  );

export const googleSignin = async (payload: TGoogleSignin) => {
  const ticket = await client
    .verifyIdToken({
      idToken: payload.id_token,
      audience: config.google_client_id as string,
    })
    .catch(() => null);
  const googleUser = ticket?.getPayload();

  if (!googleUser?.email || !googleUser.email_verified) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Invalid Google token!');
  }

  const { email, name, picture: image, sub: google_id } = googleUser;

  let user: TUser | null =
    (await AuthRepository.findByGoogleId(google_id)) ||
    (await AuthRepository.findByEmail(email));

  if (!user) {
    user = (await AuthRepository.createUser({
      name: name || email.split('@')[0],
      email,
      image,
      role: 'user',
      auth_source: 'google',
      google_id,
      is_verified: true,
      status: 'in-progress',
    })) as TUser;
    await giveInitialPackage(user);
  } else if (!user.google_id) {
    assertUsable(user);
    user = (await AuthRepository.updateById(user._id, {
      google_id,
      // Nobody proved to own this address before, so whoever set the current
      // password must not keep access to the account.
      ...(!user.is_verified && {
        auth_source: 'google',
        is_verified: true,
        $unset: { password: 1 },
        $inc: { token_version: 1 },
      }),
    })) as TUser;
    await giveInitialPackage(user);
  }

  return createSession(assertUsable(user));
};

export const signin = async (payload: TSignin) => {
  const user = await AuthRepository.findByEmail(payload.email);

  // One message for both cases, so that it does not tell who has an account
  if (
    !user?.password ||
    !(await bcrypt.compare(payload.password, user.password))
  ) {
    throw new AppError(httpStatus.FORBIDDEN, 'Email or password is incorrect!');
  }

  return createSession(assertUsable(user));
};

export const signup = async (payload: TSignup) => {
  const isExist = await AuthRepository.findByEmail(payload.email);
  if (isExist) {
    throw new AppError(httpStatus.CONFLICT, 'User already exists!');
  }

  const user = await AuthRepository.createUser(payload);

  // The account exists now; the user can ask for the email again
  sendVerificationEmail(user).catch((error) =>
    console.error('[Auth] Verification email failed:', error.message),
  );

  return createSession(user);
};

export const refreshToken = async (token: string) => {
  const { _id, token_version } = verifyToken(token, config.jwt_refresh_secret);

  const user = assertUsable(await AuthRepository.findById(_id));

  // Signing out everywhere and changing the password both raise the version
  if (user.token_version !== token_version) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Session expired. Please login again.',
    );
  }

  const info = toJwtPayload(user);
  return { access_token: createAccessToken(info), info };
};

const setPassword = async (id: string, password: string) => {
  await AuthRepository.updateById(id, {
    password: await bcrypt.hash(password, Number(config.bcrypt_salt_rounds)),
    password_changed_at: new Date(),
    $inc: { token_version: 1 },
  });

  return createSession(assertUsable(await AuthRepository.findById(id)));
};

/** Ends every other session and returns a new one for the current device. */
export const changePassword = async (
  { _id }: TJwtPayload,
  payload: TChangePassword,
) => {
  const user = assertUsable(await AuthRepository.findById(_id));

  if (!user.password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Google users cannot change password manually.',
    );
  }

  if (!(await bcrypt.compare(payload.current_password, user.password))) {
    throw new AppError(httpStatus.FORBIDDEN, 'Current password is incorrect!');
  }

  return setPassword(_id, payload.new_password);
};

export const forgetPassword = async (payload: TForgetPassword) => {
  const user = await AuthRepository.findByEmail(payload.email);

  // Say nothing about whether the account exists
  if (!user?.password || user.status === 'blocked') return;

  const token = createToken(
    toJwtPayload(user),
    config.jwt_reset_password_secret,
    config.jwt_reset_password_secret_expires_in || '10m',
  );
  const link = `${config.reset_password_ui_link}?token=${token}`;

  await sendEmail({
    to: user.email,
    subject: 'Reset your password',
    text: `Reset your password: ${link}`,
    html: `<p><a href="${link}">Reset your password</a>. The link works once and expires soon.</p><p>If you did not ask for this, you can ignore this email.</p>`,
  });
};

export const resetPassword = async (payload: TResetPassword, token: string) => {
  const { _id, token_version } = verifyToken(
    token,
    config.jwt_reset_password_secret,
  );

  const user = assertUsable(await AuthRepository.findById(_id));

  if (user.token_version !== token_version) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'This reset link has already been used.',
    );
  }

  await setPassword(_id, payload.password);
};

export const emailVerificationSource = async ({ _id }: TJwtPayload) => {
  const user = assertUsable(await AuthRepository.findById(_id));

  if (user.is_verified) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Email is already verified.');
  }

  await sendVerificationEmail(user);
};

export const emailVerification = async (token: string) => {
  const { _id, email } = verifyToken(
    token,
    config.jwt_email_verification_secret,
  );

  const user = assertUsable(await AuthRepository.findById(_id));

  if (user.email !== email) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'This link belongs to a previous email address.',
    );
  }

  const result = await AuthRepository.updateById(_id, { is_verified: true });
  await giveInitialPackage(user);

  return result;
};

export const logoutAllSessions = async (user: TJwtPayload) => {
  const result = await AuthRepository.updateById(user._id, {
    $inc: { token_version: 1 },
  });

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }
};
