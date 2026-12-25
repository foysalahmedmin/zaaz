import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CircleCheck, CircleX, Percent } from "lucide-react";

const CreditsProfitsStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => (
  <StatisticsGrid
    items={[
      { title: "Profit rates", value: meta?.total, icon: Percent },
      { title: "Active", value: meta?.statistics?.active, icon: CircleCheck },
      { title: "Inactive", value: meta?.statistics?.inactive, icon: CircleX },
    ]}
  />
);

export default CreditsProfitsStatisticsSection;
