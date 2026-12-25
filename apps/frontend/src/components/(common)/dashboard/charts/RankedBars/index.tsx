import { formatNumber } from "@/utils/format";

type RankedBarsProps = {
  items: { name: string; value: number; note?: string }[];
};

const RankedBars = ({ items }: RankedBarsProps) => {
  const highest = Math.max(...items.map(({ value }) => value));

  if (!items.length || highest <= 0) {
    return (
      <p className="text-muted-foreground flex h-40 items-center justify-center text-sm">
        Nothing yet
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {items.map(({ name, value, note }) => (
        <li key={name} className="space-y-1.5 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <span className="min-w-0 truncate">{name}</span>
            <span className="shrink-0 tabular-nums">
              {note && (
                <span className="text-muted-foreground me-2 text-xs">
                  {note}
                </span>
              )}
              <span className="font-medium">{formatNumber(value)}</span>
            </span>
          </div>
          <div
            aria-hidden
            className="bg-chart-1 h-2 min-w-0.5 rounded-e"
            style={{ width: `${(value / highest) * 100}%` }}
          />
        </li>
      ))}
    </ul>
  );
};

export default RankedBars;
