"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import React from "react";

const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        primary: "bg-primary text-primary-foreground",
        neutral: "bg-muted text-foreground",
        success: "bg-success/10 text-success",
        warning: "bg-warning/10 text-warning",
        danger: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

const Badge: React.FC<
  ComponentProps<"span"> & VariantProps<typeof badgeVariants>
> = ({ className, tone, ...props }) => (
  <span className={cn(badgeVariants({ tone }), className)} {...props} />
);

const ActiveBadge: React.FC<{ isActive?: boolean }> = ({ isActive }) => (
  <Badge tone={isActive ? "success" : "neutral"}>
    {isActive ? "Active" : "Inactive"}
  </Badge>
);

export { ActiveBadge, Badge, type BadgeTone };
