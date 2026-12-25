import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CalendarX, CircleCheck, ShoppingBag, Ticket } from "lucide-react";

const CouponsStatisticsSection = ({ meta }: { meta?: TStatisticsMeta }) => (
  <StatisticsGrid
    items={[
      { title: "Coupons", value: meta?.total, icon: Ticket },
      { title: "Active", value: meta?.statistics?.active, icon: CircleCheck },
      { title: "Expired", value: meta?.statistics?.expired, icon: CalendarX },
      {
        title: "Times used",
        value: meta?.statistics?.total_usage,
        icon: ShoppingBag,
      },
    ]}
  />
);

export default CouponsStatisticsSection;
