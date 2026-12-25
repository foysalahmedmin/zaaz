jest.mock('../dashboard.repository', () => ({
  getRevenueByMonth: jest.fn(),
  countUsers: jest.fn(),
  countPaymentTransactions: jest.fn(),
  countPackageTransactions: jest.fn(),
  getTotalCredits: jest.fn(),
  getTotalCreditsConsumed: jest.fn(),
  countActiveSubscriptions: jest.fn(),
  getCreditsIncreaseByMonth: jest.fn(),
  getRevenueByPeriod: jest.fn(),
  getTransactionStatusBreakdown: jest.fn(),
  getTransactionTotal: jest.fn(),
  getPaymentMethodBreakdown: jest.fn(),
  getCreditsFlowByPeriod: jest.fn(),
  getUserGrowthByPeriod: jest.fn(),
  getPackagePerformance: jest.fn(),
  getFeaturePerformance: jest.fn(),
  getAiModelUsage: jest.fn(),
  getPackageAssignmentsByPeriod: jest.fn(),
}));
jest.mock('../../../utils/cache.utils', () => ({
  withCache: jest
    .fn()
    .mockImplementation((_key: any, _ttl: any, fn: any) => fn()),
}));

import config from '../../../config/env';
import * as DashboardRepository from '../dashboard.repository';
import * as DashboardService from '../dashboard.service';

describe('Dashboard Service Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers({ now: new Date('2026-04-02T10:00:00Z') });
  });
  afterEach(() => jest.useRealTimers());

  describe('getDashboardStatistics', () => {
    it('should return dashboard statistics', async () => {
      (DashboardRepository.getRevenueByMonth as jest.Mock).mockResolvedValue([
        { _id: 'USD', total: 1000 },
        { _id: 'BDT', total: 11000 },
      ]);
      (DashboardRepository.countUsers as jest.Mock).mockResolvedValue(50);
      (
        DashboardRepository.countPaymentTransactions as jest.Mock
      ).mockResolvedValue(20);
      (
        DashboardRepository.countPackageTransactions as jest.Mock
      ).mockResolvedValue(10);
      (DashboardRepository.getTotalCredits as jest.Mock).mockResolvedValue(
        5000,
      );
      (
        DashboardRepository.getTotalCreditsConsumed as jest.Mock
      ).mockResolvedValue(500);
      (
        DashboardRepository.countActiveSubscriptions as jest.Mock
      ).mockResolvedValue(8);

      const result = await DashboardService.getDashboardStatistics();

      expect(result).toHaveProperty('monthly_revenue');
      expect(result).toHaveProperty('total_users');
      expect(result).toHaveProperty('total_payment_transactions');
      expect(result).toHaveProperty('total_package_assignments');
      expect(result).toHaveProperty('total_credits_in_circulation');
      expect(result).toHaveProperty('monthly_credits_consumed');
      expect(result).toHaveProperty('active_subscriptions');
      expect(result).toHaveProperty('trends');
      expect(result.monthly_revenue.USD).toBe(1000);
      expect(result.monthly_revenue.total_usd_equivalent).toBeCloseTo(
        1000 + 11000 / config.exchange_rates.BDT,
      );

      // 1 day and some hours into April is compared with the same of March
      const [previous] = (DashboardRepository.getRevenueByMonth as jest.Mock)
        .mock.calls[1];
      expect(previous.startDate).toEqual(new Date(2026, 2, 1));
      expect(previous.endDate.getTime() - previous.startDate.getTime()).toBe(
        Date.now() - new Date(2026, 3, 1).getTime(),
      );
    });
  });

  describe('getDashboardRevenue', () => {
    it('should return revenue data for period', async () => {
      (DashboardRepository.getRevenueByPeriod as jest.Mock).mockResolvedValue([
        {
          _id: '2026-04-01',
          amounts: [
            { currency: 'USD', amount: 500 },
            { currency: 'BDT', amount: 2000 },
          ],
        },
      ]);

      const result = await DashboardService.getDashboardRevenue('30d');
      expect(result).toHaveLength(30);
      expect(result[28]).toEqual({
        date: '2026-04-01',
        USD: 500,
        BDT: 2000,
        total_usd_equivalent: 500 + 2000 / config.exchange_rates.BDT,
      });
    });
  });

  describe('getDashboardUserGrowth', () => {
    it('should return every day of the period, also the empty ones', async () => {
      (
        DashboardRepository.getUserGrowthByPeriod as jest.Mock
      ).mockResolvedValue([
        { _id: '2026-04-01', count: 5 },
        { _id: '2026-04-02', count: 8 },
      ]);

      const result = await DashboardService.getDashboardUserGrowth('7d');
      expect(result).toHaveLength(7);
      expect(result[0]).toEqual({ date: '2026-03-27', count: 0 });
      expect(result[5]).toEqual({ date: '2026-04-01', count: 5 });
      expect(result[6]).toEqual({ date: '2026-04-02', count: 8 });
    });
  });

  describe('getDashboardFeatures', () => {
    it('should return feature performance data', async () => {
      (
        DashboardRepository.getFeaturePerformance as jest.Mock
      ).mockResolvedValue([
        {
          feature_name: 'AI Generator',
          usage_count: 100,
          total_credits_used: 500,
        },
      ]);

      const result = await DashboardService.getDashboardFeatures();
      expect(result).toHaveLength(1);
      expect(result[0].feature_name).toBe('AI Generator');
    });
  });
});
