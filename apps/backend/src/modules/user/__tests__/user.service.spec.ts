import AppError from '../../../builder/app-error';
import * as UserRepository from '../user.repository';
import * as UserService from '../user.service';

// Mocking the entire UserRepository
jest.mock('../user.repository');

describe('User Service Unit Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUser', () => {
    it('should return a user if found', async () => {
      const mockUser = {
        _id: '1',
        name: 'John Doe',
        email: 'john@example.com',
      };
      (UserRepository.findById as jest.Mock).mockResolvedValue(mockUser);

      const result = await UserService.getUser('1');

      expect(result).toEqual(mockUser);
      expect(UserRepository.findById).toHaveBeenCalledWith('1');
    });

    it('should throw an error if user not found', async () => {
      (UserRepository.findById as jest.Mock).mockResolvedValue(null);

      await expect(UserService.getUser('1')).rejects.toThrow(AppError);
      await expect(UserService.getUser('1')).rejects.toThrow('User not found');
    });
  });

  describe('updateSelf', () => {
    it('should update the user without ending the session', async () => {
      const mockUser = { _id: '1', email: 'old@example.com', token_version: 1 };
      const payload = { name: 'New Name' };
      const mockUpdatedUser = { ...mockUser, ...payload };

      (UserRepository.findById as jest.Mock).mockResolvedValue(mockUser);
      (UserRepository.updateById as jest.Mock).mockResolvedValue(
        mockUpdatedUser,
      );

      const result = await UserService.updateSelf({ _id: '1' } as any, payload);

      expect(result).toEqual(mockUpdatedUser);
      expect(UserRepository.updateById).toHaveBeenCalledWith('1', payload);
    });

    it('should ask for verification again after an email change', async () => {
      (UserRepository.findById as jest.Mock).mockResolvedValue({
        _id: '1',
        email: 'old@example.com',
      });
      (UserRepository.findByEmail as jest.Mock).mockResolvedValue(null);

      await UserService.updateSelf({ _id: '1' } as any, {
        email: 'new@example.com',
      });

      expect(UserRepository.updateById).toHaveBeenCalledWith('1', {
        email: 'new@example.com',
        is_verified: false,
      });
    });

    it('should throw error if email already exists', async () => {
      const mockUser = { _id: '1', email: 'old@example.com' };
      const payload = { email: 'new@example.com' };

      (UserRepository.findById as jest.Mock).mockResolvedValue(mockUser);
      (UserRepository.findByEmail as jest.Mock).mockResolvedValue({
        _id: '2',
        email: 'new@example.com',
      });

      await expect(
        UserService.updateSelf({ _id: '1' } as any, payload),
      ).rejects.toThrow(AppError);
      await expect(
        UserService.updateSelf({ _id: '1' } as any, payload),
      ).rejects.toThrow('Email already exists');
    });
  });

  describe('updateUser', () => {
    it('should end the sessions only when access rights change', async () => {
      (UserRepository.findById as jest.Mock).mockResolvedValue({
        _id: '1',
        role: 'user',
        status: 'in-progress',
      });

      await UserService.updateUser('1', { name: 'New', role: 'user' }, 'admin');
      expect(UserRepository.updateById).toHaveBeenLastCalledWith('1', {
        name: 'New',
        role: 'user',
      });

      await UserService.updateUser('1', { status: 'blocked' }, 'admin');
      expect(UserRepository.updateById).toHaveBeenLastCalledWith('1', {
        status: 'blocked',
        $inc: { token_version: 1 },
      });
    });

    it('should not let anyone change or delete a super-admin', async () => {
      const root = { _id: '1', role: 'super-admin' };
      (UserRepository.findById as jest.Mock).mockResolvedValue(root);
      (UserRepository.findMany as jest.Mock).mockResolvedValue([root]);

      await expect(
        UserService.updateUser('1', { status: 'blocked' }, 'super-admin'),
      ).rejects.toThrow('super-admin');
      await expect(
        UserService.deleteUsers(['1'], 'super-admin'),
      ).rejects.toThrow('super-admin');
    });

    it('should let only a super-admin manage admins', async () => {
      const findById = UserRepository.findById as jest.Mock;

      findById.mockResolvedValue({ _id: '1', role: 'user' });
      await expect(
        UserService.updateUser('1', { role: 'admin' }, 'admin'),
      ).rejects.toThrow('Only a super-admin');
      await UserService.updateUser('1', { role: 'admin' }, 'super-admin');
      expect(UserRepository.updateById).toHaveBeenLastCalledWith('1', {
        role: 'admin',
        $inc: { token_version: 1 },
      });

      findById.mockResolvedValue({ _id: '1', role: 'admin' });
      await expect(UserService.deleteUser('1', 'admin')).rejects.toThrow(
        'Only a super-admin',
      );
    });
  });
});
