import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { AppWindow, CircleCheck, CircleX, Clock, Repeat } from "lucide-react";

const FeaturePopupsStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => (
  <StatisticsGrid
    items={[
      { title: "Popups", value: meta?.total, icon: AppWindow },
      { title: "Active", value: meta?.statistics?.active, icon: CircleCheck },
      { title: "Inactive", value: meta?.statistics?.inactive, icon: CircleX },
      {
        title: "Shown once",
        value: meta?.statistics?.single_time,
        icon: Clock,
      },
      {
        title: "Shown every time",
        value: meta?.statistics?.multi_time,
        icon: Repeat,
      },
    ]}
  />
);

export default FeaturePopupsStatisticsSection;
