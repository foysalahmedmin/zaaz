"use client";

import { PricingCard } from "@/components/(client)/pricing-page/PricingCard";
import Loader from "@/components/partials/Loader";
import { Button } from "@/components/ui/Button";
import { useUserLocation } from "@/hooks/utils/useUserLocation";
import { cn } from "@/lib/utils";
import { fetchPublicPackages } from "@/services/package.service";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

const PricingPage = () => {
  const { isBangladesh } = useUserLocation();
  const [selectedId, setSelectedId] = useState<string>();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["public-packages"],
    queryFn: () => fetchPublicPackages({ sort: "sequence" }),
  });

  const packages = (data?.data ?? []).filter(({ prices }) => prices.length > 0);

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

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 lg:px-6 lg:py-16">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Pricing</h1>
        <p className="text-muted-foreground text-lg text-balance">
          Every package adds credits to your wallet. Use them on any tool in the
          package.
        </p>
      </div>

      {isLoading ? (
        <Loader className="min-h-60 lg:min-h-60" />
      ) : isError ? (
        <div className="space-y-4 py-12 text-center">
          <p>The packages could not be loaded.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : packages.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">
          There are no packages on sale right now.
        </p>
      ) : (
        <>
          {intervals.length > 1 && (
            <div
              role="group"
              aria-label="Billing period"
              className="bg-card mx-auto flex w-fit gap-1 rounded-md border p-1"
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
          )}

          <div className="grid justify-center gap-6 md:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(18rem,22rem))]">
            {packages.map((pkg) => (
              <PricingCard
                key={pkg._id}
                package={pkg}
                intervalId={intervalId}
                isBangladesh={isBangladesh}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default PricingPage;
