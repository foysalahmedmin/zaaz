import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CalendarDays, CircleCheck, CircleX } from "lucide-react";

const IntervalsStatisticsSection = ({ meta }: { meta?: TStatisticsMeta }) => (
  <StatisticsGrid
    items={[
      { title: "Intervals", value: meta?.total, icon: CalendarDays },
      { title: "Active", value: meta?.statistics?.active, icon: CircleCheck },
      { title: "Inactive", value: meta?.statistics?.inactive, icon: CircleX },
    ]}
  />
);

export default IntervalsStatisticsSection;
