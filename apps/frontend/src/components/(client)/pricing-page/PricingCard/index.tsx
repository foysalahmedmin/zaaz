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

  // A package without a price for the chosen interval shows its main one
  const price =
    pkg.prices.find(({ interval }) => interval._id === intervalId) ??
    pkg.prices.find(({ is_initial }) => is_initial) ??
    pkg.prices[0];

  if (!price) return null;

  const { price: usd, price_bdt, previous_price, credits, interval } = price;
  const inBdt = isBangladesh && price_bdt !== undefined;
  const oldPrice = previous_price && previous_price > usd ? previous_price : 0;
  // Same exchange rate as the current price
  const inCurrency = (amount: number) =>
    inBdt
      ? formatPrice(usd ? Math.round((amount * price_bdt) / usd) : 0, "BDT")
      : formatPrice(amount);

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
            <span className="text-muted-foreground text-sm">
              / {formatPeriod(interval.duration)}
            </span>
            {oldPrice > 0 && (
              <s className="text-muted-foreground text-sm">
                {inCurrency(oldPrice)}
              </s>
            )}
          </p>
          <p className="mt-2 text-sm font-medium">
            {formatNumber(credits)} credits
          </p>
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
