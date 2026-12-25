import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import React, { type ReactNode } from "react";

type ResultCardProps = {
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  description: string;
  details?: { label: string; value: ReactNode }[];
  children?: ReactNode;
};

/** A whole page that tells how the purchase went and what to do next. */
export const ResultCard: React.FC<ResultCardProps> = ({
  icon: Icon,
  iconClassName,
  title,
  description,
  details = [],
  children,
}) => (
  <div className="mx-auto max-w-lg px-4 py-12 lg:py-20">
    <Card>
      <Card.Content
        className="space-y-6 py-10 text-center md:py-10"
        aria-live="polite"
      >
        <Icon
          className={cn("text-muted-foreground mx-auto size-12", iconClassName)}
          strokeWidth={1.5}
        />
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-muted-foreground text-balance">{description}</p>
        </div>

        {details.length > 0 && (
          <dl className="divide-y border-y text-sm">
            {details.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-end font-medium break-all">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {children && (
          <div className="flex flex-wrap justify-center gap-3">{children}</div>
        )}
      </Card.Content>
    </Card>
  </div>
);
