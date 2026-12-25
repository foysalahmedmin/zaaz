import { cn } from "@/lib/utils";
import React, { type ReactNode } from "react";

export type TDetail = {
  label: string;
  value: ReactNode;
  /** Takes the whole row, for long text. */
  isWide?: boolean;
};

/** Label and value pairs of one record. Empty values are left out. */
export const DetailList: React.FC<{ items: TDetail[]; className?: string }> = ({
  items,
  className,
}) => (
  <dl className={cn("grid gap-x-8 gap-y-5 sm:grid-cols-2", className)}>
    {items
      .filter(
        ({ value }) => value !== undefined && value !== null && value !== "",
      )
      .map(({ label, value, isWide }) => (
        <div
          key={label}
          className={cn("min-w-0", isWide && "sm:col-span-full")}
        >
          <dt className="text-muted-foreground text-sm">{label}</dt>
          <dd className="mt-1 text-sm font-medium break-words">{value}</dd>
        </div>
      ))}
  </dl>
);
