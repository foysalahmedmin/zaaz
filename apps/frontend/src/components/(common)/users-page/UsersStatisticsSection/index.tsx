import {
  StatisticsGrid,
  type TStatisticsMeta,
} from "@/components/cards/StatisticCard";
import { ShieldCheck, UserCheck, UserX, Users } from "lucide-react";

const UsersStatisticsSection = ({ meta }: { meta?: TStatisticsMeta }) => (
  <StatisticsGrid
    items={[
      { title: "Users", value: meta?.total, icon: Users },
      {
        title: "Active",
        value: meta?.statistics?.["in-progress"],
        icon: UserCheck,
      },
      { title: "Blocked", value: meta?.statistics?.blocked, icon: UserX },
      { title: "Admins", value: meta?.statistics?.admin, icon: ShieldCheck },
    ]}
  />
);

export default UsersStatisticsSection;
