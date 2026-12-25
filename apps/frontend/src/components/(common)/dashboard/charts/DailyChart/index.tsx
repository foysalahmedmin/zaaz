"use client";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/Chart";
import { formatNumber } from "@/utils/format";
import { format, parseISO } from "date-fns";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

const COLORS = ["var(--chart-1)", "var(--chart-2)"];

const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

type DailyChartProps<T extends { date: string }> = {
  data: T[];
  /** At most two lines, in one unit: they share the axis. */
  series: { key: keyof T & string; label: string }[];
  /** Added to the date in the tooltip. */
  getNote?: (day: T) => string;
};

const DailyChart = <T extends { date: string }>({
  data,
  series,
  getNote,
}: DailyChartProps<T>) => {
  const config: ChartConfig = Object.fromEntries(
    series.map(({ key, label }, index) => [
      key,
      { label, color: COLORS[index] },
    ]),
  );

  if (!data.some((day) => series.some(({ key }) => Number(day[key]) > 0))) {
    return (
      <p className="text-muted-foreground flex h-64 items-center justify-center text-sm">
        Nothing in this period
      </p>
    );
  }

  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
          tickFormatter={(date) => format(parseISO(date), "d MMM")}
        />
        <YAxis
          width={44}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tickFormatter={(value) =>
            value < 10000 ? formatNumber(value) : compact.format(value)
          }
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, [item]) => (
                <>
                  {format(parseISO(item.payload.date), "d MMM yyyy")}
                  {getNote && (
                    <span className="text-muted-foreground block font-normal">
                      {getNote(item.payload)}
                    </span>
                  )}
                </>
              )}
            />
          }
        />
        {series.length > 1 && (
          <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
        )}
        {series.map(({ key }) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key as string}
            stroke={`var(--color-${key})`}
            strokeWidth={2}
            fill={`var(--color-${key})`}
            fillOpacity={0.1}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ChartContainer>
  );
};

export default DailyChart;
