"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useUser from "@/hooks/states/useUser";
import { cn } from "@/lib/utils";
import type { TPackage } from "@/types/package.type";
import { formatNumber, formatPeriod, formatPrice } from "@/utils/format";
import { Check } from "lucide-react";
import Link from "next/link";
import React from "react";

// More names than this make the card a wall of text
const MAX_TOOLS = 4;

type PricingCardProps = {
  package: TPackage;
  intervalId?: string;
  isBangladesh: boolean;
};

export const PricingCard: React.FC<PricingCardProps> = ({
  package: pkg,
  intervalId,
  isBangladesh,
}) => {
  const { user } = useUser();

  // The main price: for a package that has none for the chosen interval, and
  // for the free one, because that is what a new account is given
  const main = pkg.prices.find(({ is_initial }) => is_initial) ?? pkg.prices[0];
  const price =
    (!pkg.is_initial &&
      pkg.prices.find(({ interval }) => interval._id === intervalId)) ||
    main;

  if (!price) return null;

  const { price: usd, price_bdt, previous_price, credits, interval } = price;
  const inBdt = isBangladesh && price_bdt !== undefined;
  const oldPrice = previous_price && previous_price > usd ? previous_price : 0;
  // Same exchange rate as the current price
  const inCurrency = (amount: number) =>
    inBdt
      ? formatPrice(usd ? Math.round((amount * price_bdt) / usd) : 0, "BDT")
      : formatPrice(amount);

  // Less per credit than the main price: what a longer period saves
  const saving =
    main !== price && main.price && main.credits && credits
      ? Math.floor(
          (1 - usd / credits / (main.price / main.credits)) * 100 + 1e-9,
        )
      : 0;

  const tools = pkg.features
    .filter(({ is_active, is_deleted }) => is_active && !is_deleted)
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
    .map(({ name }) => name);
  const toolNames =
    tools.length > MAX_TOOLS
      ? [
          ...tools.slice(0, MAX_TOOLS - 1),
          `${tools.length - MAX_TOOLS + 1} more`,
        ]
      : tools;

  return (
    <Card className={cn("flex flex-col", pkg.badge && "border-accent")}>
      <Card.Content className="flex flex-1 flex-col gap-6">
        <div className="space-y-2">
          <div className="flex min-h-6 items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{pkg.name}</h2>
            {pkg.badge && (
              <span className="bg-primary text-primary-foreground rounded-full px-3 py-1 text-xs font-medium">
                {pkg.badge}
              </span>
            )}
          </div>
          {pkg.description && (
            <p className="text-muted-foreground text-sm">{pkg.description}</p>
          )}
        </div>

        <div>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-4xl font-bold tabular-nums">
              {inCurrency(usd)}
            </span>
            {/* The free package is given once, not every month */}
            {!pkg.is_initial && (
              <span className="text-muted-foreground text-sm">
                / {formatPeriod(interval.duration)}
              </span>
            )}
            {oldPrice > 0 && (
              <s className="text-muted-foreground text-sm">
                {inCurrency(oldPrice)}
              </s>
            )}
          </p>
          <p className="mt-2 text-sm font-medium">
            {formatNumber(credits)} credits
            {saving > 0 && (
              <span className="text-muted-foreground font-normal">
                {" "}
                · {saving}% less per credit than{" "}
                {main.interval.name.toLowerCase()}
              </span>
            )}
          </p>
          {toolNames.length > 0 && (
            <p className="text-muted-foreground mt-1 text-sm text-pretty">
              For {new Intl.ListFormat("en").format(toolNames)}
            </p>
          )}
        </div>

        {pkg.points && pkg.points.length > 0 && (
          <ul className="space-y-2 border-t pt-6 text-sm">
            {pkg.points.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto">
          {!pkg.is_initial ? (
            <Button
              asChild
              size="lg"
              variant={pkg.badge ? "default" : "outline"}
              className="w-full"
            >
              <Link
                href={`/checkout?package_id=${pkg._id}&interval_id=${interval._id}`}
              >
                Choose {pkg.name}
              </Link>
            </Button>
          ) : user.info ? (
            <p className="text-muted-foreground flex h-12 items-center justify-center text-sm">
              Comes with every new account
            </p>
          ) : (
            <Button asChild size="lg" variant="outline" className="w-full">
              <Link href="/signup">Create account</Link>
            </Button>
          )}
        </div>
      </Card.Content>
    </Card>
  );
};
