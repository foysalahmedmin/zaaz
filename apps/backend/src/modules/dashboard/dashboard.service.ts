import config from '../../config/env';
import { withCache } from '../../utils/cache.utils';
import * as DashboardRepository from './dashboard.repository';
import {
  TDashboardAiModelUsage,
  TDashboardCreditsFlow,
  TDashboardFeaturePerformance,
  TDashboardPackageAssignments,
  TDashboardPackagePerformance,
  TDashboardPaymentMethod,
  TDashboardRevenueData,
  TDashboardStatistics,
  TDashboardTransactionStatus,
  TDashboardUserGrowth,
  TrendType,
} from './dashboard.type';

const calculateTrend = (
  current: number,
  previous: number,
): { type: TrendType; percentage: number } => {
  if (previous === 0) {
    return current > 0
      ? { type: 'up', percentage: 100 }
      : { type: 'neutral', percentage: 0 };
  }
  const percentage = ((current - previous) / previous) * 100;
  if (percentage > 0) return { type: 'up', percentage: Math.abs(percentage) };
  if (percentage < 0) return { type: 'down', percentage: Math.abs(percentage) };
  return { type: 'neutral', percentage: 0 };
};

const getDateRange = (period: string = '30d') => {
  const now = new Date();
  let days = 30;
  if (period === '7d') days = 7;
  else if (period === '90d') days = 90;
  else if (period === '1y') days = 365;
  // The queries group by UTC day, so the range has to start at one
  const startDate = new Date(now);
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));
  return { startDate, endDate: now };
};

/** Adds the days without any record, which the queries leave out. */
const fillDays = <T extends { date: string }>(
  { startDate, endDate }: { startDate: Date; endDate: Date },
  rows: T[],
  empty: Omit<T, 'date'>,
): T[] => {
  const byDate = new Map(rows.map((row) => [row.date, row]));
  const days: T[] = [];
  for (
    const day = new Date(startDate);
    day <= endDate;
    day.setUTCDate(day.getUTCDate() + 1)
  ) {
    const date = day.toISOString().slice(0, 10);
    days.push(byDate.get(date) ?? ({ date, ...empty } as T));
  }
  return days;
};

/** This month so far, and the same stretch of the month before it. */
const getMonthRange = () => {
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const elapsed = now.getTime() - currentMonthStart.getTime();
  const previousMonthEnd = new Date(
    Math.min(
      previousMonthStart.getTime() + elapsed,
      currentMonthStart.getTime() - 1,
    ),
  );
  return { currentMonthStart, previousMonthStart, previousMonthEnd };
};

const CACHE_TTL = 300; // 5 minutes

const toUsdEquivalent = ({ USD, BDT }: { USD: number; BDT: number }) =>
  USD + BDT / config.exchange_rates.BDT;

export const getDashboardStatistics =
  async (): Promise<TDashboardStatistics> => {
    return withCache('dashboard:statistics', CACHE_TTL, async () => {
      const { currentMonthStart, previousMonthStart, previousMonthEnd } =
        getMonthRange();

      const [
        currentRevenueResult,
        previousRevenueResult,
        totalUsers,
        currentMonthUsers,
        previousMonthUsers,
        totalPaymentTransactions,
        currentMonthPaymentTx,
        previousMonthPaymentTx,
        totalPackageAssignments,
        currentMonthPackageAssignments,
        previousMonthPackageAssignments,
        totalCreditsInCirculation,
        currentMonthCreditsConsumed,
        previousMonthCreditsConsumed,
        activeSubscriptions,
      ] = await Promise.all([
        DashboardRepository.getRevenueByMonth({ startDate: currentMonthStart }),
        DashboardRepository.getRevenueByMonth({
          startDate: previousMonthStart,
          endDate: previousMonthEnd,
        }),
        DashboardRepository.countUsers({}),
        DashboardRepository.countUsers({
          created_at: { $gte: currentMonthStart },
        }),
        DashboardRepository.countUsers({
          created_at: { $gte: previousMonthStart, $lte: previousMonthEnd },
        }),
        DashboardRepository.countPaymentTransactions({}),
        DashboardRepository.countPaymentTransactions({
          created_at: { $gte: currentMonthStart },
        }),
        DashboardRepository.countPaymentTransactions({
          created_at: { $gte: previousMonthStart, $lte: previousMonthEnd },
        }),
        DashboardRepository.countPackageTransactions({}),
        DashboardRepository.countPackageTransactions({
          created_at: { $gte: currentMonthStart },
        }),
        DashboardRepository.countPackageTransactions({
          created_at: { $gte: previousMonthStart, $lte: previousMonthEnd },
        }),
        DashboardRepository.getTotalCredits(),
        DashboardRepository.getTotalCreditsConsumed(currentMonthStart),
        DashboardRepository.getTotalCreditsConsumed(
          previousMonthStart,
          previousMonthEnd,
        ),
        DashboardRepository.countActiveSubscriptions(),
      ]);

      const currentRevenue = {
        USD: currentRevenueResult.find((r) => r._id === 'USD')?.total || 0,
        BDT: currentRevenueResult.find((r) => r._id === 'BDT')?.total || 0,
      };
      const previousRevenue = {
        USD: previousRevenueResult.find((r) => r._id === 'USD')?.total || 0,
        BDT: previousRevenueResult.find((r) => r._id === 'BDT')?.total || 0,
      };

      const currentUsdEquivalent = toUsdEquivalent(currentRevenue);
      const previousUsdEquivalent = toUsdEquivalent(previousRevenue);

      return {
        monthly_revenue: {
          USD: currentRevenue.USD,
          BDT: currentRevenue.BDT,
          total_usd_equivalent: currentUsdEquivalent,
        },
        total_users: totalUsers,
        total_payment_transactions: totalPaymentTransactions,
        total_package_assignments: totalPackageAssignments,
        total_credits_in_circulation: totalCreditsInCirculation,
        monthly_credits_consumed: currentMonthCreditsConsumed,
        active_subscriptions: activeSubscriptions,
        trends: {
          revenue: calculateTrend(currentUsdEquivalent, previousUsdEquivalent),
          users: calculateTrend(currentMonthUsers, previousMonthUsers),
          payment_transactions: calculateTrend(
            currentMonthPaymentTx,
            previousMonthPaymentTx,
          ),
          package_assignments: calculateTrend(
            currentMonthPackageAssignments,
            previousMonthPackageAssignments,
          ),
          credits_consumed: calculateTrend(
            currentMonthCreditsConsumed,
            previousMonthCreditsConsumed,
          ),
        },
      };
    });
  };

export const getDashboardRevenue = async (
  period: string = '30d',
): Promise<TDashboardRevenueData> => {
  return withCache(`dashboard:revenue:${period}`, CACHE_TTL, async () => {
    const range = getDateRange(period);
    const result = await DashboardRepository.getRevenueByPeriod(
      range.startDate,
      range.endDate,
    );

    const rows = result.map((item) => {
      const amountIn = (currency: string): number =>
        item.amounts.find((a: any) => a.currency === currency)?.amount || 0;
      const revenue = { USD: amountIn('USD'), BDT: amountIn('BDT') };
      return {
        date: item._id as string,
        ...revenue,
        total_usd_equivalent: toUsdEquivalent(revenue),
      };
    });
    return fillDays(range, rows, { USD: 0, BDT: 0, total_usd_equivalent: 0 });
  });
};

export const getDashboardTransactions =
  async (): Promise<TDashboardTransactionStatus> => {
    return withCache('dashboard:transactions', CACHE_TTL, async () => {
      const [statusResult, total] = await Promise.all([
        DashboardRepository.getTransactionStatusBreakdown(),
        DashboardRepository.getTransactionTotal(),
      ]);

      return statusResult.map((item) => ({
        status: item._id,
        count: item.count,
        percentage: total > 0 ? (item.count / total) * 100 : 0,
      }));
    });
  };

export const getDashboardPaymentMethods =
  async (): Promise<TDashboardPaymentMethod> => {
    return withCache('dashboard:payment_methods', CACHE_TTL, async () => {
      const result = await DashboardRepository.getPaymentMethodBreakdown();

      return result.map((item) => ({
        method_name: item.method_name || 'Unknown',
        transaction_count: item.transaction_count,
        revenue: {
          USD: item.revenue.USD || 0,
          BDT: item.revenue.BDT || 0,
        },
      }));
    });
  };

export const getDashboardCreditsFlow = async (
  period: string = '30d',
): Promise<TDashboardCreditsFlow> => {
  return withCache(`dashboard:credits_flow:${period}`, CACHE_TTL, async () => {
    const range = getDateRange(period);
    const result = await DashboardRepository.getCreditsFlowByPeriod(
      range.startDate,
      range.endDate,
    );

    const rows = result.map((item) => ({
      date: item._id as string,
      increase:
        item.flows.find((f: any) => f.type === 'increase')?.credits || 0,
      decrease:
        item.flows.find((f: any) => f.type === 'decrease')?.credits || 0,
    }));
    return fillDays(range, rows, { increase: 0, decrease: 0 });
  });
};

export const getDashboardUserGrowth = async (
  period: string = '30d',
): Promise<TDashboardUserGrowth> => {
  return withCache(`dashboard:user_growth:${period}`, CACHE_TTL, async () => {
    const range = getDateRange(period);
    const result = await DashboardRepository.getUserGrowthByPeriod(
      range.startDate,
      range.endDate,
    );
    const rows = result.map((item) => ({ date: item._id, count: item.count }));
    return fillDays(range, rows, { count: 0 });
  });
};

export const getDashboardPackages =
  async (): Promise<TDashboardPackagePerformance> => {
    return withCache('dashboard:packages', CACHE_TTL, async () => {
      const result = await DashboardRepository.getPackagePerformance();

      return result.map((item) => ({
        package_name: item.package_name || 'Unknown',
        purchase_count: item.purchase_count,
        revenue: {
          USD: item.revenue.USD || 0,
          BDT: item.revenue.BDT || 0,
        },
      }));
    });
  };

export const getDashboardFeatures =
  async (): Promise<TDashboardFeaturePerformance> => {
    return withCache('dashboard:features', CACHE_TTL, async () => {
      const result = await DashboardRepository.getFeaturePerformance();

      return result.map((item) => ({
        feature_name: item.feature_name || 'Unknown',
        usage_count: item.usage_count || 0,
        total_credits_used: item.total_credits_used || 0,
      }));
    });
  };

export const getDashboardAiModels =
  async (): Promise<TDashboardAiModelUsage> => {
    return withCache('dashboard:ai_models', CACHE_TTL, async () => {
      const result = await DashboardRepository.getAiModelUsage();

      return result.map((item) => ({
        model_name: item.model_name || 'Unknown',
        provider: item.provider || 'Unknown',
        usage_count: item.usage_count || 0,
        total_tokens_used: item.total_tokens_used || 0,
        total_credits_charged: item.total_credits_charged || 0,
      }));
    });
  };

export const getDashboardPackageAssignments = async (
  period: string = '30d',
): Promise<TDashboardPackageAssignments> => {
  return withCache(
    `dashboard:package_assignments:${period}`,
    CACHE_TTL,
    async () => {
      const range = getDateRange(period);
      const result = await DashboardRepository.getPackageAssignmentsByPeriod(
        range.startDate,
        range.endDate,
      );
      const rows = result.map((item) => ({
        date: item._id,
        count: item.count,
      }));
      return fillDays(range, rows, { count: 0 });
    },
  );
};
