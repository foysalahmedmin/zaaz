import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { CircleOff, Coins, Wallet } from "lucide-react";

const UserWalletsStatisticsSection = ({ meta }: { meta?: TStatisticsMeta }) => (
  <StatisticsGrid
    items={[
      { title: "Wallets", value: meta?.total, icon: Wallet },
      { title: "With credits", value: meta?.statistics?.funded, icon: Coins },
      { title: "Empty", value: meta?.statistics?.empty, icon: CircleOff },
    ]}
  />
);

export default UserWalletsStatisticsSection;
