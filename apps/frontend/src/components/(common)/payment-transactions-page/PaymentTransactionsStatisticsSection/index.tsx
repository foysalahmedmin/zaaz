import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import {
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  RotateCcw,
} from "lucide-react";

const PaymentTransactionsStatisticsSection = ({
  meta,
}: {
  meta?: TStatisticsMeta;
}) => (
  <StatisticsGrid
    items={[
      { title: "Payments", value: meta?.total, icon: CreditCard },
      {
        title: "Successful",
        value: meta?.statistics?.success,
        icon: CircleCheck,
      },
      { title: "Pending", value: meta?.statistics?.pending, icon: Clock },
      { title: "Failed", value: meta?.statistics?.failed, icon: CircleX },
      { title: "Refunded", value: meta?.statistics?.refunded, icon: RotateCcw },
    ]}
  />
);

export default PaymentTransactionsStatisticsSection;
