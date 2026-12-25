import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CircleCheck, CircleX, FolderTree, Zap } from "lucide-react";

const FeaturesStatisticsSection = ({ meta }: { meta?: TStatisticsMeta }) => (
  <StatisticsGrid
    items={[
      { title: "Features", value: meta?.total, icon: Zap },
      { title: "Active", value: meta?.statistics?.active, icon: CircleCheck },
      { title: "Inactive", value: meta?.statistics?.inactive, icon: CircleX },
      {
        title: "Inside another feature",
        value: meta?.statistics?.with_parent,
        icon: FolderTree,
      },
    ]}
  />
);

export default FeaturesStatisticsSection;
