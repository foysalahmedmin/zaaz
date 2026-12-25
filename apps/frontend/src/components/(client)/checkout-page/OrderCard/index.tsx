"use client";

import { Card } from "@/components/ui/Card";
import type { TPackage, TPackagePriceItem } from "@/types/package.type";
import { formatNumber, formatPeriod } from "@/utils/format";
import { Check } from "lucide-react";
import React from "react";
import { OptionRow } from "../OptionRow";

type OrderCardProps = {
  package: TPackage;
  price: TPackagePriceItem;
  onIntervalChange: (intervalId: string) => void;
  showPrice: (price: TPackagePriceItem) => string;
};

export const OrderCard: React.FC<OrderCardProps> = ({
  package: pkg,
  price,
  onIntervalChange,
  showPrice,
}) => (
  <Card>
    <Card.Header className="border-b">
      <Card.Title>{pkg.name}</Card.Title>
      {pkg.description && (
        <p className="text-muted-foreground text-sm">{pkg.description}</p>
      )}
    </Card.Header>
    <Card.Content className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-medium">Billing period</legend>
        {pkg.prices.map((item) => (
          <OptionRow
            key={item._id}
            name="interval"
            title={item.interval.name}
            description={`${formatNumber(item.credits)} credits`}
            value={`${showPrice(item)} / ${formatPeriod(item.interval.duration)}`}
            isSelected={item._id === price._id}
            onSelect={() => onIntervalChange(item.interval._id)}
          />
        ))}
      </fieldset>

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
    </Card.Content>
  </Card>
);
