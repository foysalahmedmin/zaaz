import * as AuthRepository from '../auth.repository';
import * as AuthServices from '../auth.service';
import httpStatus from 'http-status';
import AppError from '../../../builder/app-error';
import bcrypt from 'bcrypt';
import config from '../../../config/env';
import { sendEmail } from '../../../utils/send-email';
import { giveInitialPackage } from '../../user-wallet/user-wallet.service';
import { createToken } from '../auth.util';

jest.mock('../auth.repository');
jest.mock('bcrypt');
jest.mock('../../../utils/send-email', () => ({
  sendEmail: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../../user-wallet/user-wallet.service', () => ({
  giveInitialPackage: jest.fn().mockResolvedValue(undefined),
}));

describe('Auth Service Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signin', () => {
    it('should return tokens if credentials are valid', async () => {
      const mockUser = {
        _id: 'user-id',
        email: 'test@example.com',
        password: 'hashed-password',
        name: 'Test User',
        role: 'user',
        token_version: 1,
        auth_source: 'email',
        is_deleted: false,
        status: 'active',
      };

      (AuthRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await AuthServices.signin({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
      expect(result.info.email).toBe(mockUser.email);
    });

    it('should throw 403 if password does not match', async () => {
      const mockUser = {
        _id: 'user-id',
        email: 'test@example.com',
        password: 'hashed-password',
        is_deleted: false,
        status: 'active',
      };

      (AuthRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        AuthServices.signin({ email: 'test@example.com', password: 'wrong' }),
      ).rejects.toThrow(
        new AppError(httpStatus.FORBIDDEN, 'Email or password is incorrect!'),
      );
    });
  });

  describe('signup', () => {
    it('should create a user and return tokens', async () => {
      (AuthRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      const newUser = {
        _id: 'new-user-id',
        name: 'New User',
        email: 'new@example.com',
        role: 'user',
        token_version: 1,
        auth_source: 'email',
      };
      (AuthRepository.createUser as jest.Mock).mockResolvedValue(newUser);

      const result = await AuthServices.signup({
        name: 'New User',
        email: 'new@example.com',
        password: 'password123',
      });

      expect(result).toHaveProperty('access_token');
      expect(AuthRepository.createUser).toHaveBeenCalled();
    });
  });

  describe('links sent by email', () => {
    const user = {
      _id: 'user-id',
      email: 'test@example.com',
      password: 'hashed-password',
      name: 'Test User',
      role: 'user',
      token_version: 2,
      status: 'in-progress',
    };

    beforeAll(() => {
      config.jwt_reset_password_secret = 'reset';
      config.jwt_email_verification_secret = 'verify';
    });
    beforeEach(() => {
      (AuthRepository.findById as jest.Mock).mockResolvedValue(user);
    });

    it('should reset the password only once per link', async () => {
      const payload = { password: 'new-password' };
      const current = createToken(
        { _id: 'user-id', token_version: 2 },
        'reset',
        '1m',
      );
      const used = createToken(
        { _id: 'user-id', token_version: 1 },
        'reset',
        '1m',
      );

      await expect(AuthServices.resetPassword(payload, used)).rejects.toThrow(
        'already been used',
      );
      expect(AuthRepository.updateById).not.toHaveBeenCalled();

      await AuthServices.resetPassword(payload, current);
      expect(AuthRepository.updateById).toHaveBeenCalledTimes(1);
    });

    it('should not tell whether an account exists', async () => {
      (AuthRepository.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(
        AuthServices.forgetPassword({ email: 'nobody@example.com' }),
      ).resolves.toBeUndefined();
      expect(sendEmail).not.toHaveBeenCalled();
    });

    it('should verify the address that got the link, then give the package', async () => {
      const tokenFor = (email: string) =>
        createToken({ _id: 'user-id', email }, 'verify', '1m');

      await expect(
        AuthServices.emailVerification(tokenFor('old@example.com')),
      ).rejects.toThrow('previous email address');

      await AuthServices.emailVerification(tokenFor('test@example.com'));
      expect(AuthRepository.updateById).toHaveBeenCalledWith('user-id', {
        is_verified: true,
      });
      expect(giveInitialPackage).toHaveBeenCalled();
    });
  });
});
