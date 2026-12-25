"use client";

import DashboardChartsSection from "@/components/(common)/dashboard/DashboardChartsSection";
import DashboardStatisticsSection from "@/components/(common)/dashboard/DashboardStatisticsSection";
import PageHeader from "@/components/sections/PageHeader";
import { cn } from "@/lib/utils";
import { fetchDashboardStatistics } from "@/services/dashboard.service";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

const PERIODS = [
  { value: "7d", short: "7D", label: "7 days" },
  { value: "30d", short: "30D", label: "30 days" },
  { value: "90d", short: "90D", label: "90 days" },
  { value: "1y", short: "1Y", label: "year" },
];

const Dashboard = () => {
  const [period, setPeriod] = useState(PERIODS[1]);

  const { data } = useQuery({
    queryKey: ["dashboard", "statistics"],
    queryFn: fetchDashboardStatistics,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        name="Dashboard"
        slot={
          <div
            role="group"
            aria-label="Period of the charts"
            className="bg-card flex items-center gap-1 rounded-md border p-1"
          >
            {PERIODS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-label={`Last ${option.label}`}
                aria-pressed={option.value === period.value}
                onClick={() => setPeriod(option)}
                className={cn(
                  "text-muted-foreground hover:text-foreground h-8 cursor-pointer rounded px-3 text-sm font-medium transition-colors",
                  option.value === period.value &&
                    "bg-accent text-accent-foreground hover:text-accent-foreground",
                )}
              >
                {option.short}
              </button>
            ))}
          </div>
        }
      />

      <DashboardStatisticsSection data={data?.data} />
      <DashboardChartsSection
        period={period.value}
        periodLabel={period.label}
      />
    </div>
  );
};

export default Dashboard;
