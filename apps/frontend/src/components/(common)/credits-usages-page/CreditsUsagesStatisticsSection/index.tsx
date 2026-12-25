import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { formatPrice } from "@/utils/format";
import { Activity, Banknote, Coins, Cpu, TrendingUp } from "lucide-react";

const CreditsUsagesStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => {
  const statistics = meta?.statistics;

  return (
    <StatisticsGrid
      items={[
        { title: "Usages", value: meta?.total, icon: Activity },
        {
          title: "Tokens",
          value:
            statistics &&
            statistics.total_input_tokens + statistics.total_output_tokens,
          icon: Cpu,
        },
        {
          title: "Credits charged",
          value: statistics?.total_credits,
          caption: statistics && `Worth ${formatPrice(statistics.total_price)}`,
          icon: Coins,
        },
        {
          title: "Cost in credits",
          // The backend counts the profit as a part of the cost
          value:
            statistics &&
            statistics.total_cost_credits - statistics.total_profit,
          icon: Banknote,
        },
        {
          title: "Profit in credits",
          value: statistics?.total_profit,
          icon: TrendingUp,
        },
      ]}
    />
  );
};

export default CreditsUsagesStatisticsSection;
