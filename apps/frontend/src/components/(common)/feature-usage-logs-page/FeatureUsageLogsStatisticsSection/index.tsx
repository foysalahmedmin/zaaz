import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CircleCheck, CircleX, FileText } from "lucide-react";

const FeatureUsageLogsStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => (
  <StatisticsGrid
    items={[
      { title: "Usage logs", value: meta?.total, icon: FileText },
      {
        title: "Succeeded",
        value: meta?.statistics?.success,
        icon: CircleCheck,
      },
      { title: "Failed", value: meta?.statistics?.failed, icon: CircleX },
    ]}
  />
);

export default FeatureUsageLogsStatisticsSection;
