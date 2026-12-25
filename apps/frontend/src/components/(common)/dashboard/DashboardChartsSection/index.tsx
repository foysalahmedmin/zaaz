"use client";

import {
  fetchDashboardAiModels,
  fetchDashboardCreditsFlow,
  fetchDashboardFeatures,
  fetchDashboardPackageAssignments,
  fetchDashboardPackages,
  fetchDashboardPaymentMethods,
  fetchDashboardRevenue,
  fetchDashboardTransactions,
  fetchDashboardUserGrowth,
} from "@/services/dashboard.service";
import { formatNumber, formatRevenue } from "@/utils/format";
import ChartCard from "../charts/ChartCard";
import DailyChart from "../charts/DailyChart";
import RankedBars from "../charts/RankedBars";

type DashboardChartsSectionProps = {
  period: string;
  /** How the period reads in a sentence: "30 days". */
  periodLabel: string;
};

const DashboardChartsSection = ({
  period,
  periodLabel,
}: DashboardChartsSectionProps) => (
  <div className="grid gap-4 lg:grid-cols-2">
    <ChartCard
      className="lg:col-span-2"
      title="Revenue"
      description={`Per day in the last ${periodLabel}, in USD`}
      queryKey={["revenue", period]}
      queryFn={() => fetchDashboardRevenue(period)}
    >
      {(data) => (
        <DailyChart
          data={data}
          series={[{ key: "total_usd_equivalent", label: "Revenue in USD" }]}
          getNote={formatRevenue}
        />
      )}
    </ChartCard>

    <ChartCard
      title="New users"
      description={`Per day in the last ${periodLabel}`}
      queryKey={["user-growth", period]}
      queryFn={() => fetchDashboardUserGrowth(period)}
    >
      {(data) => (
        <DailyChart data={data} series={[{ key: "count", label: "Users" }]} />
      )}
    </ChartCard>

    <ChartCard
      title="Packages given"
      description={`Per day in the last ${periodLabel}, bought or assigned`}
      queryKey={["package-assignments", period]}
      queryFn={() => fetchDashboardPackageAssignments(period)}
    >
      {(data) => (
        <DailyChart
          data={data}
          series={[{ key: "count", label: "Packages" }]}
        />
      )}
    </ChartCard>

    <ChartCard
      title="Credits"
      description={`Per day in the last ${periodLabel}`}
      queryKey={["credits-flow", period]}
      queryFn={() => fetchDashboardCreditsFlow(period)}
    >
      {(data) => (
        <DailyChart
          data={data}
          series={[
            { key: "increase", label: "Added" },
            { key: "decrease", label: "Used" },
          ]}
        />
      )}
    </ChartCard>

    <ChartCard
      title="Packages sold"
      description="Paid purchases of all time"
      queryKey={["packages"]}
      queryFn={fetchDashboardPackages}
    >
      {(data) => (
        <RankedBars
          items={data.map((item) => ({
            name: item.package_name,
            value: item.purchase_count,
            note: formatRevenue(item.revenue),
          }))}
        />
      )}
    </ChartCard>

    <ChartCard
      title="Payments by status"
      description="All payments"
      queryKey={["transactions"]}
      queryFn={fetchDashboardTransactions}
    >
      {(data) => (
        <RankedBars
          items={data
            .map((item) => ({
              name: item.status.charAt(0).toUpperCase() + item.status.slice(1),
              value: item.count,
              note: `${formatNumber(Math.round(item.percentage))}%`,
            }))
            .sort((a, b) => b.value - a.value)}
        />
      )}
    </ChartCard>

    <ChartCard
      title="Payments by method"
      description="All payments, with the revenue of the paid ones"
      queryKey={["payment-methods"]}
      queryFn={fetchDashboardPaymentMethods}
    >
      {(data) => (
        <RankedBars
          items={data.map((item) => ({
            name: item.method_name,
            value: item.transaction_count,
            note: formatRevenue(item.revenue),
          }))}
        />
      )}
    </ChartCard>

    <ChartCard
      title="Features"
      description="The 10 most used of all time"
      queryKey={["features"]}
      queryFn={fetchDashboardFeatures}
    >
      {(data) => (
        <RankedBars
          items={data
            .filter((item) => item.usage_count > 0)
            .map((item) => ({
              name: item.feature_name,
              value: item.usage_count,
              note: `${formatNumber(item.total_credits_used)} credits`,
            }))}
        />
      )}
    </ChartCard>

    <ChartCard
      title="AI models"
      description="The 10 most called of all time"
      queryKey={["ai-models"]}
      queryFn={fetchDashboardAiModels}
    >
      {(data) => (
        <RankedBars
          items={data.map((item) => ({
            name: item.model_name,
            value: item.usage_count,
            note: `${formatNumber(item.total_credits_charged)} credits`,
          }))}
        />
      )}
    </ChartCard>
  </div>
);

export default DashboardChartsSection;
