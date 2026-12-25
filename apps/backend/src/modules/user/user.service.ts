import httpStatus from 'http-status';
import AppError from '../../builder/app-error';
import { TJwtPayload, TRole } from '../../types/jsonwebtoken.type';
import { deleteFiles } from '../../utils/delete-files';
import * as UserRepository from './user.repository';
import { TUser } from './user.type';

export const getUser = async (id: string): Promise<TUser> => {
  const result = await UserRepository.findById(id);
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }
  return result;
};

export const getWritersUsers = async (
  query: Record<string, unknown>,
): Promise<{
  data: TUser[];
  meta: { total: number; page: number; limit: number };
}> => {
  const result = await UserRepository.findWritersPaginated(query);
  return result;
};

export const getUsers = async (
  query: Record<string, unknown>,
): Promise<{
  data: TUser[];
  meta: { total: number; page: number; limit: number };
}> => {
  const result = await UserRepository.findPaginated(query);
  return result;
};

export const updateSelf = async (
  user: TJwtPayload,
  payload: Partial<Pick<TUser, 'name' | 'email' | 'image'>>,
): Promise<TUser> => {
  const data = await UserRepository.findById(user._id);
  if (!data) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  if (payload.email && data.email !== payload.email) {
    const emailExists = await UserRepository.findByEmail(payload.email);
    if (emailExists) {
      throw new AppError(httpStatus.CONFLICT, 'Email already exists');
    }
  }

  // Google accounts keep the full URL of the picture, which is not our file
  if (payload.image && data.image && !data.image.startsWith('http')) {
    deleteFiles(data.image, 'users');
  }

  const emailChanged = !!payload.email && payload.email !== data.email;
  const result = await UserRepository.updateById(user._id, {
    ...payload,
    ...(emailChanged && { is_verified: false }),
  });

  return result!;
};

/** Access rights changed, so the sessions that carry the old ones must end. */
const endSessions = { $inc: { token_version: 1 } };

/** Admins manage users. Only a super-admin manages admins. */
const assertCanManage = (
  users: TUser[],
  actor_role: TRole | undefined,
  new_role?: TRole,
) => {
  if (users.some((user) => user.role === 'super-admin')) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      'A super-admin account cannot be changed here',
    );
  }
  if (
    actor_role !== 'super-admin' &&
    (new_role === 'admin' || users.some((user) => user.role === 'admin'))
  ) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      'Only a super-admin can manage admin accounts',
    );
  }
};

export const updateUser = async (
  id: string,
  payload: Partial<
    Pick<TUser, 'name' | 'email' | 'role' | 'status' | 'is_verified'>
  >,
  actor_role: TRole | undefined,
): Promise<TUser> => {
  const data = await UserRepository.findById(id);
  if (!data) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  assertCanManage([data], actor_role, payload.role);

  const accessChanged =
    (payload.role && payload.role !== data.role) ||
    (payload.status && payload.status !== data.status);

  const updatedUser = await UserRepository.updateById(id, {
    ...payload,
    ...(accessChanged && endSessions),
  });

  return updatedUser!;
};

export const updateUsers = async (
  ids: string[],
  payload: Partial<Pick<TUser, 'role' | 'status' | 'is_verified'>>,
  actor_role: TRole | undefined,
): Promise<{
  count: number;
  not_found_ids: string[];
}> => {
  const users = await UserRepository.findMany(ids);
  const foundIds = users.map((user) => user._id.toString());
  const notFoundIds = ids.filter((id) => !foundIds.includes(id));
  assertCanManage(users, actor_role, payload.role);

  const result = await UserRepository.updateManyByIds(foundIds, {
    ...payload,
    ...((payload.role || payload.status) && endSessions),
  });

  return {
    count: result.modifiedCount,
    not_found_ids: notFoundIds,
  };
};

export const deleteUser = async (
  id: string,
  actor_role: TRole | undefined,
): Promise<void> => {
  const user = await UserRepository.findById(id);
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  assertCanManage([user], actor_role);

  await UserRepository.softDeleteById(id);
};

export const deleteUserPermanent = async (
  id: string,
  actor_role: TRole | undefined,
): Promise<void> => {
  const user = await UserRepository.findByIdWithDeleted(id);
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  assertCanManage([user], actor_role);

  await UserRepository.hardDeleteById(id);
};

export const deleteUsers = async (
  ids: string[],
  actor_role: TRole | undefined,
): Promise<{
  count: number;
  not_found_ids: string[];
}> => {
  const users = await UserRepository.findMany(ids);
  const foundIds = users.map((user) => user._id.toString());
  const notFoundIds = ids.filter((id) => !foundIds.includes(id));

  assertCanManage(users, actor_role);

  await UserRepository.softDeleteManyByIds(foundIds);

  return {
    count: foundIds.length,
    not_found_ids: notFoundIds,
  };
};

export const deleteUsersPermanent = async (
  ids: string[],
  actor_role: TRole | undefined,
): Promise<{
  count: number;
  not_found_ids: string[];
}> => {
  const users = await UserRepository.findManyWithDeleted(ids);
  const foundIds = users.map((user) => user._id.toString());
  const notFoundIds = ids.filter((id) => !foundIds.includes(id));

  assertCanManage(users, actor_role);

  await UserRepository.hardDeleteManyByIds(foundIds);

  return {
    count: foundIds.length,
    not_found_ids: notFoundIds,
  };
};

export const restoreUser = async (id: string): Promise<TUser> => {
  const user = await UserRepository.restoreById(id);

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found or not deleted');
  }

  return user;
};

export const restoreUsers = async (
  ids: string[],
): Promise<{
  count: number;
  not_found_ids: string[];
}> => {
  const result = await UserRepository.restoreManyByIds(ids);

  const restoredUsers = await UserRepository.findMany(ids);
  const restoredIds = restoredUsers.map((user) => user._id.toString());
  const notFoundIds = ids.filter((id) => !restoredIds.includes(id));

  return {
    count: result.modifiedCount,
    not_found_ids: notFoundIds,
  };
};
