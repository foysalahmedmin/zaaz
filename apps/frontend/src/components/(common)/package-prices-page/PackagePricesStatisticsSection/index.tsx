import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CircleCheck, CircleX, Tag } from "lucide-react";

const PackagePricesStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => (
  <StatisticsGrid
    items={[
      { title: "Prices", value: meta?.total, icon: Tag },
      { title: "Active", value: meta?.statistics?.active, icon: CircleCheck },
      { title: "Inactive", value: meta?.statistics?.inactive, icon: CircleX },
    ]}
  />
);

export default PackagePricesStatisticsSection;
