"use client";

import { PricingCard } from "@/components/(client)/pricing-page/PricingCard";
import Loader from "@/components/partials/Loader";
import { Button } from "@/components/ui/Button";
import usePublicPackages from "@/hooks/states/usePublicPackages";
import { useUserLocation } from "@/hooks/utils/useUserLocation";
import { cn } from "@/lib/utils";
import type { TPackagesResponse } from "@/types/package.type";
import { useState } from "react";

type PackageListProps = {
  /** Stands beside the billing period. */
  heading?: string;
  initialData?: TPackagesResponse;
};

const PackageList = ({ heading, initialData }: PackageListProps) => {
  const { isBangladesh } = useUserLocation();
  const [selectedId, setSelectedId] = useState<string>();
  const { packages, isLoading, isError, refetch } =
    usePublicPackages(initialData);

  // Only the intervals that a paid package is really sold for
  const intervals = [
    ...new Map(
      packages
        .filter(({ is_initial }) => !is_initial)
        .flatMap(({ prices }) => prices.map(({ interval }) => interval))
        .map((interval) => [interval._id, interval]),
    ).values(),
  ].sort((a, b) => a.duration - b.duration);
  const intervalId = selectedId ?? intervals[0]?._id;

  if (isLoading) return <Loader className="min-h-60 lg:min-h-60" />;

  if (packages.length === 0) {
    return isError ? (
      <div className="space-y-4 py-12 text-center">
        <p>The packages could not be loaded.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    ) : (
      <p className="text-muted-foreground py-12 text-center">
        There are no packages on sale right now.
      </p>
    );
  }

  const periods = intervals.length > 1 && (
    <div
      role="group"
      aria-label="Billing period"
      className="bg-card flex w-fit gap-1 rounded-md border p-1"
    >
      {intervals.map(({ _id, name }) => (
        <button
          key={_id}
          type="button"
          aria-pressed={_id === intervalId}
          onClick={() => setSelectedId(_id)}
          className={cn(
            "text-muted-foreground hover:text-foreground cursor-pointer rounded px-4 py-1.5 text-sm font-medium transition-colors",
            _id === intervalId &&
              "bg-accent text-accent-foreground hover:text-accent-foreground",
          )}
        >
          {name}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      <div
        className={cn(
          "flex flex-wrap items-center gap-4",
          heading ? "justify-between" : "justify-center",
        )}
      >
        {heading && (
          <h2 className="text-2xl font-bold tracking-tight lg:text-3xl">
            {heading}
          </h2>
        )}
        {periods}
      </div>

      <div
        className={cn(
          "grid gap-6 md:grid-cols-2",
          packages.length > 2
            ? "lg:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]"
            : "lg:grid-cols-[repeat(auto-fit,22rem)]",
          !heading && "lg:justify-center",
        )}
      >
        {packages.map((pkg) => (
          <PricingCard
            key={pkg._id}
            package={pkg}
            intervalId={intervalId}
            isBangladesh={isBangladesh}
          />
        ))}
      </div>
    </div>
  );
};

export default PackageList;
