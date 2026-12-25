import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/utils/format";
import { Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";

export type TStatisticsMeta = {
  total?: number;
  statistics?: Record<string, number>;
};

export type TStatistic = {
  title: string;
  /** A dash is shown until there is a value. */
  value?: string | number;
  icon: LucideIcon;
  caption?: string;
  trend?: { type: "up" | "down" | "neutral"; value: string; label: string };
};

const TRENDS = {
  up: { icon: TrendingUp, className: "text-success" },
  down: { icon: TrendingDown, className: "text-destructive" },
  neutral: { icon: Minus, className: "text-muted-foreground" },
};

const Trend = ({ type, value, label }: NonNullable<TStatistic["trend"]>) => {
  const { icon: TrendIcon, className } = TRENDS[type];

  return (
    <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
      <span className={cn("flex items-center gap-1 font-medium", className)}>
        <TrendIcon className="size-3.5" />
        {value}
      </span>
      {label}
    </p>
  );
};

export const StatisticCard = ({
  title,
  value,
  icon: StatisticIcon,
  caption,
  trend,
}: TStatistic) => (
  <Card className="space-y-2 p-4 md:p-5">
    <div className="text-muted-foreground flex justify-between gap-2">
      <p className="text-sm">{title}</p>
      <StatisticIcon className="mt-0.5 size-4 shrink-0" />
    </div>
    <p className="truncate text-xl font-semibold tabular-nums md:text-2xl">
      {typeof value === "number" ? formatNumber(value) : (value ?? "–")}
    </p>
    {caption && (
      <p className="text-muted-foreground truncate text-xs">{caption}</p>
    )}
    {trend && <Trend {...trend} />}
  </Card>
);

export const StatisticsGrid = ({ items }: { items: TStatistic[] }) => (
  <div
    className={cn(
      "grid grid-cols-2 gap-4",
      items.length > 5
        ? "md:grid-cols-4"
        : "md:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]",
    )}
  >
    {items.map((item) => (
      <StatisticCard key={item.title} {...item} />
    ))}
  </div>
);
