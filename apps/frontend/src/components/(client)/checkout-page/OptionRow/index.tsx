import { cn } from "@/lib/utils";
import React, { type ReactNode } from "react";

type OptionRowProps = {
  name: string;
  title: ReactNode;
  description?: ReactNode;
  value?: ReactNode;
  isSelected: boolean;
  onSelect: () => void;
};

/** One radio option of the checkout, with its price or currency at the end. */
export const OptionRow: React.FC<OptionRowProps> = ({
  name,
  title,
  description,
  value,
  isSelected,
  onSelect,
}) => (
  <label
    className={cn(
      "flex cursor-pointer items-center gap-3 rounded-md border p-4 transition-colors",
      isSelected ? "border-accent" : "hover:border-accent/50",
    )}
  >
    <input
      type="radio"
      name={name}
      checked={isSelected}
      onChange={onSelect}
      className="accent-accent size-4 shrink-0"
    />
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-medium">{title}</span>
      {description && (
        <span className="text-muted-foreground block text-sm">
          {description}
        </span>
      )}
    </span>
    {value && <span className="text-sm font-medium tabular-nums">{value}</span>}
  </label>
);
