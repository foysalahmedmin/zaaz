import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { ArrowDown, ArrowUp, Coins, CreditCard, Gift } from "lucide-react";

const CreditsTransactionsStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => (
  <StatisticsGrid
    items={[
      { title: "Transactions", value: meta?.total, icon: Coins },
      { title: "Added", value: meta?.statistics?.increase, icon: ArrowUp },
      { title: "Spent", value: meta?.statistics?.decrease, icon: ArrowDown },
      {
        title: "From payments",
        value: meta?.statistics?.from_payment,
        icon: CreditCard,
      },
      {
        title: "From bonuses",
        value: meta?.statistics?.from_bonus,
        icon: Gift,
      },
    ]}
  />
);

export default CreditsTransactionsStatisticsSection;
