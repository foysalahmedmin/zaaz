"use client";

import type { TBreadcrumbs } from "@/components/ui/Breadcrumb";
import Breadcrumb from "@/components/ui/Breadcrumb";
import useMenu from "@/hooks/states/useMenu";
import { usePageTitle } from "@/hooks/utils/usePageTitle";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type PageHeaderProps = {
  className?: string;
  name: string;
  description?: string;
  breadcrumbs?: TBreadcrumbs;
  slot?: ReactNode;
};

const PageHeader = ({
  className,
  name,
  description,
  breadcrumbs,
  slot,
}: PageHeaderProps) => {
  const pathname = usePathname();
  const { activeBreadcrumbs } = useMenu();

  // The heading names this page already, the breadcrumbs lead back
  const items = (breadcrumbs ?? activeBreadcrumbs ?? []).filter(
    ({ path }) => path !== pathname,
  );

  usePageTitle(name);

  return (
    <header className={cn("flex flex-col gap-2", className)}>
      {items.length > 0 && <Breadcrumb items={items} />}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-foreground text-2xl font-semibold text-balance">
            {name}
          </h1>
          {description && (
            <p className="text-muted-foreground mt-1 text-sm">{description}</p>
          )}
        </div>

        {slot && (
          <div className="flex flex-wrap items-center gap-2">{slot}</div>
        )}
      </div>
    </header>
  );
};

export default PageHeader;
