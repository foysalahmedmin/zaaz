import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CreditCard, Gift, Package } from "lucide-react";

const PackageTransactionsStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => (
  <StatisticsGrid
    items={[
      { title: "Transactions", value: meta?.total, icon: Package },
      {
        title: "From payments",
        value: meta?.statistics?.payment,
        icon: CreditCard,
      },
      { title: "From bonuses", value: meta?.statistics?.bonus, icon: Gift },
    ]}
  />
);

export default PackageTransactionsStatisticsSection;
