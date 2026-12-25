"use client";

import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { TResponse } from "@/types/response.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

type ChartCardProps<T> = {
  className?: string;
  title: string;
  description: string;
  queryKey: string[];
  queryFn: () => Promise<TResponse<T>>;
  children: (data: T) => ReactNode;
};

const ChartCard = <T,>({
  className,
  title,
  description,
  queryKey,
  queryFn,
  children,
}: ChartCardProps<T>) => {
  const { data, isLoading, isPlaceholderData } = useQuery({
    queryKey: ["dashboard", ...queryKey],
    queryFn,
    placeholderData: keepPreviousData,
  });

  return (
    <Card className={cn("min-w-0", className)}>
      <Card.Header className="p-4 md:p-5">
        <Card.Title className="text-base">{title}</Card.Title>
        <p className="text-muted-foreground text-sm">{description}</p>
      </Card.Header>
      <Card.Content
        className={cn(
          "p-4 pt-0 transition-opacity md:p-5 md:pt-0",
          isPlaceholderData && "opacity-50",
        )}
      >
        {isLoading ? (
          <div className="bg-muted h-64 animate-pulse rounded-md" />
        ) : data?.data ? (
          children(data.data)
        ) : (
          <p className="text-muted-foreground flex h-64 items-center justify-center text-sm">
            This could not be loaded
          </p>
        )}
      </Card.Content>
    </Card>
  );
};

export default ChartCard;
