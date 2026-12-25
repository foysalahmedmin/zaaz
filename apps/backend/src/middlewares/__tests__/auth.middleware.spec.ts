import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import config from '../../config/env';
import { TRole } from '../../types/jsonwebtoken.type';
import auth from '../auth.middleware';

const _id = '507f1f77bcf86cd799439011';

const run = async (
  account: Record<string, unknown> | null,
  roles: (TRole | 'guest')[],
  claims: Record<string, unknown> = {},
) => {
  jest.spyOn(mongoose.connection, 'collection').mockReturnValue({
    findOne: jest.fn().mockResolvedValue(account),
  } as any);
  const token = jwt.sign(
    { _id, token_version: 1, ...claims },
    config.jwt_access_secret,
  );
  const req = { headers: { authorization: `Bearer ${token}` } } as Request;
  const next = jest.fn();

  auth(...roles)(req, {} as Response, next);
  await new Promise(setImmediate);
  return { status: next.mock.calls[0][0]?.status, req };
};

describe('auth middleware', () => {
  const account = { token_version: 1, status: 'in-progress', role: 'user' };

  it('treats a super-admin as an admin and every role as a user', async () => {
    const as = (role: TRole) => ({ ...account, role });

    expect((await run(as('super-admin'), ['admin'])).status).toBeUndefined();
    expect((await run(as('author'), ['user'])).status).toBeUndefined();
    expect((await run(as('admin'), ['super-admin'])).status).toBe(403);
    expect((await run(as('user'), ['admin'])).status).toBe(403);
  });

  it('trusts the account, not the role in the token', async () => {
    const { status } = await run(account, ['admin'], { role: 'admin' });
    expect(status).toBe(403);
  });

  it('answers 401 when the session has ended', async () => {
    expect((await run(null, ['user'])).status).toBe(401);
    expect(
      (await run({ ...account, status: 'blocked' }, ['user'])).status,
    ).toBe(401);
    expect((await run({ ...account, token_version: 2 }, ['user'])).status).toBe(
      401,
    );
  });

  it('accepts a token from the same second as the password', async () => {
    const { status } = await run(
      { ...account, password_changed_at: new Date() },
      ['user'],
    );
    expect(status).toBeUndefined();
  });
});
