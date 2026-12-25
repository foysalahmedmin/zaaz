import { format } from "date-fns";

export const formatNumber = (value?: number | null): string =>
  (value ?? 0).toLocaleString("en-US", { maximumFractionDigits: 2 });

export const formatPrice = (
  amount: number | null | undefined,
  currency: string = "USD",
): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: (amount ?? 0) % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

/** Money taken in two currencies: "$20 + ৳2,400". */
export const formatRevenue = ({
  USD,
  BDT,
}: {
  USD: number;
  BDT: number;
}): string =>
  [USD && formatPrice(USD), BDT && formatPrice(BDT, "BDT")]
    .filter(Boolean)
    .join(" + ") || formatPrice(0);

export const formatDate = (date?: string | Date | null): string =>
  date ? format(new Date(date), "d MMM yyyy") : "—";

export const formatDateTime = (date?: string | Date | null): string =>
  date ? format(new Date(date), "d MMM yyyy, h:mm a") : "—";

const UNITS: Record<number, string> = {
  1: "day",
  7: "week",
  30: "month",
  365: "year",
};

/** Billing period for a price: "month", or "45 days" for unusual lengths. */
export const formatPeriod = (days: number): string =>
  UNITS[days] ?? `${days} days`;

const TOKENS = 1_000_000;

/** The API keeps the price of one token, people compare the price of a million. */
export const toMillionPrice = (tokenPrice?: number | null): number =>
  Number(((tokenPrice ?? 0) * TOKENS).toPrecision(12));

export const toTokenPrice = (millionPrice: number): number =>
  Number((millionPrice / TOKENS).toPrecision(12));

export const formatTokenPrice = (tokenPrice?: number | null): string =>
  `$${toMillionPrice(tokenPrice).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  })}`;

export const formatFileSize = (bytes?: number | null): string => {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes ?? 0;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${formatNumber(size)} ${units[unit]}`;
};
