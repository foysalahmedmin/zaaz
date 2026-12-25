import httpStatus from 'http-status';
import mongoose from 'mongoose';
import AppError from '../../builder/app-error';
import { adjustWalletCredits } from '../user-wallet/user-wallet.service';
import * as PackageTransactionRepository from './package-transaction.repository';
import { TPackageTransaction } from './package-transaction.type';

export const createPackageTransaction = async (
  data: TPackageTransaction,
  session?: mongoose.ClientSession,
): Promise<TPackageTransaction> => {
  return await PackageTransactionRepository.create(data, session);
};

export const getPackageTransactions = async (
  query_params: Record<string, unknown>,
): Promise<{ data: TPackageTransaction[]; meta: any }> => {
  const { user, package: packageId, interval, ...rest } = query_params;
  const filter: Record<string, unknown> = {};
  if (user) filter.user = new mongoose.Types.ObjectId(user as string);
  if (packageId)
    filter.package = new mongoose.Types.ObjectId(packageId as string);
  if (interval)
    filter.interval = new mongoose.Types.ObjectId(interval as string);

  return await PackageTransactionRepository.findPaginated(rest, filter, [
    { key: 'payment', filter: { increase_source: 'payment' } },
    { key: 'bonus', filter: { increase_source: 'bonus' } },
  ]);
};

export const getPackageTransactionById = async (
  id: string,
): Promise<TPackageTransaction | null> => {
  return await PackageTransactionRepository.findByIdPopulated(id);
};

export const deletePackageTransaction = async (id: string): Promise<void> => {
  const transaction = await PackageTransactionRepository.findById(id);
  if (!transaction) {
    throw new AppError(httpStatus.NOT_FOUND, 'Package transaction not found');
  }

  await adjustWalletCredits(transaction.user_wallet, -transaction.credits);
  await PackageTransactionRepository.softDeleteById(id);
};

export const deletePackageTransactionPermanent = async (
  id: string,
): Promise<void> => {
  const transaction = await PackageTransactionRepository.findById(id, true);
  if (!transaction) {
    throw new AppError(httpStatus.NOT_FOUND, 'Package transaction not found');
  }

  // The soft delete took the credits back already
  if (!transaction.is_deleted) {
    await adjustWalletCredits(transaction.user_wallet, -transaction.credits);
  }
  await PackageTransactionRepository.permanentDeleteById(id);
};

export const deletePackageTransactions = async (
  ids: string[],
): Promise<{ count: number; not_found_ids: string[] }> => {
  const transactions = await PackageTransactionRepository.findMany({
    _id: { $in: ids },
  });
  const foundIds = transactions.map((t) => (t as any)._id.toString());
  const notFoundIds = ids.filter((id) => !foundIds.includes(id));

  for (const transaction of transactions) {
    await adjustWalletCredits(transaction.user_wallet, -transaction.credits);
  }

  await PackageTransactionRepository.updateMany(
    { _id: { $in: foundIds } },
    { is_deleted: true },
  );
  return { count: foundIds.length, not_found_ids: notFoundIds };
};

export const deletePackageTransactionsPermanent = async (
  ids: string[],
): Promise<{ count: number; not_found_ids: string[] }> => {
  const transactions = await PackageTransactionRepository.findMany(
    { _id: { $in: ids } },
    true,
  );
  const foundIds = transactions.map((t) => (t as any)._id.toString());
  const notFoundIds = ids.filter((id) => !foundIds.includes(id));

  for (const transaction of transactions) {
    if (transaction.is_deleted) continue; // taken back by the soft delete
    await adjustWalletCredits(transaction.user_wallet, -transaction.credits);
  }

  await PackageTransactionRepository.permanentDeleteMany({
    _id: { $in: foundIds },
  });
  return { count: foundIds.length, not_found_ids: notFoundIds };
};

export const restorePackageTransaction = async (
  id: string,
): Promise<TPackageTransaction> => {
  const transaction = await PackageTransactionRepository.findOneAndRestore({
    _id: id,
    is_deleted: true,
  });
  if (!transaction) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'Package transaction not found or not deleted',
    );
  }

  await adjustWalletCredits(transaction.user_wallet, transaction.credits);

  return transaction as TPackageTransaction;
};

export const restorePackageTransactions = async (
  ids: string[],
): Promise<{ count: number; not_found_ids: string[] }> => {
  // Only the deleted ones: the others never lost their credits
  const transactions = await PackageTransactionRepository.findMany({
    _id: { $in: ids },
    is_deleted: true,
  });
  const foundIds = transactions.map((t) => (t as any)._id.toString());

  await PackageTransactionRepository.restoreMany({ _id: { $in: foundIds } });
  for (const transaction of transactions) {
    await adjustWalletCredits(transaction.user_wallet, transaction.credits);
  }

  return {
    count: foundIds.length,
    not_found_ids: ids.filter((id) => !foundIds.includes(id)),
  };
};
