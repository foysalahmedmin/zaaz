import {
  StatisticsGrid,
  type TStatistic,
} from "@/components/cards/StatisticCard";
import type { TDashboardStatistics, TTrend } from "@/types/dashboard.type";
import { formatPrice, formatRevenue } from "@/utils/format";
import {
  Coins,
  CreditCard,
  DollarSign,
  Package,
  Repeat,
  Users,
  Zap,
} from "lucide-react";

const toTrend = (trend?: TTrend): TStatistic["trend"] =>
  trend && {
    type: trend.type,
    value: `${trend.percentage.toFixed(1)}%`,
    label: "vs last month",
  };

const DashboardStatisticsSection = ({
  data,
}: {
  data?: TDashboardStatistics;
}) => {
  const revenue = data?.monthly_revenue;

  return (
    <StatisticsGrid
      items={[
        {
          title: "Revenue this month",
          value: revenue && formatPrice(revenue.total_usd_equivalent),
          caption: revenue && formatRevenue(revenue),
          icon: DollarSign,
          trend: toTrend(data?.trends.revenue),
        },
        {
          title: "Credits used this month",
          value: data?.monthly_credits_consumed,
          icon: Zap,
          trend: toTrend(data?.trends.credits_consumed),
        },
        {
          title: "Users",
          value: data?.total_users,
          icon: Users,
          trend: toTrend(data?.trends.users),
        },
        {
          title: "Payments",
          value: data?.total_payment_transactions,
          icon: CreditCard,
          trend: toTrend(data?.trends.payment_transactions),
        },
        {
          title: "Packages given",
          value: data?.total_package_assignments,
          icon: Package,
          trend: toTrend(data?.trends.package_assignments),
        },
        {
          title: "Active subscriptions",
          value: data?.active_subscriptions,
          icon: Repeat,
        },
        {
          title: "Credits in wallets",
          value: data?.total_credits_in_circulation,
          icon: Coins,
        },
      ]}
    />
  );
};

export default DashboardStatisticsSection;
