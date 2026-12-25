"use client";

import PackageLimitFormModal from "@/components/modals/PackageLimitFormModal";
import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import DataTable, { type TColumn } from "@/components/ui/DataTable";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord, { NO_RESTORE } from "@/hooks/utils/useDeleteRecord";
import {
  deletePackageFeatureConfig,
  getPackageFeatureConfigs,
} from "@/services/package-feature-config.service";
import type { TPackageFeatureConfig } from "@/types/package-feature-config.type";
import { formatNumber } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";

const describe = ({ config }: TPackageFeatureConfig) =>
  [
    config.min_credits !== undefined &&
      `at least ${formatNumber(config.min_credits)} credits`,
    config.max_credits !== undefined &&
      `up to ${formatNumber(config.max_credits)} credits`,
    config.max_tokens !== undefined &&
      `up to ${formatNumber(config.max_tokens)} tokens`,
    config.daily_limit !== undefined &&
      `${formatNumber(config.daily_limit)} a day`,
    config.monthly_limit !== undefined &&
      `${formatNumber(config.monthly_limit)} a month`,
    config.quality_tier && `${config.quality_tier} quality`,
    config.custom && Object.keys(config.custom).join(", "),
  ]
    .filter(Boolean)
    .join(", ");

type PackageLimitsSectionProps = {
  packageId: string;
  features: { _id: string; name: string }[];
};

/** What this package allows for a feature, sent along to its service. */
const PackageLimitsSection = ({
  packageId,
  features,
}: PackageLimitsSectionProps) => {
  const form = useRecordDialog<TPackageFeatureConfig>();
  const deleteRecord = useDeleteRecord({
    noun: "limit",
    remove: deletePackageFeatureConfig,
    queryKey: "package-feature-configs",
    message: NO_RESTORE,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["package-feature-configs", packageId],
    queryFn: () => getPackageFeatureConfigs({ package: packageId }),
  });

  const columns: TColumn<TPackageFeatureConfig>[] = [
    {
      name: "Applies to",
      field: "feature",
      cell: ({ row }) => (
        <TwoLines
          title={getRefName(row.feature) ?? "Deleted feature"}
          text={getRefName(row.feature_endpoint) ?? "All endpoints"}
        />
      ),
    },
    {
      name: "Limits",
      field: "config",
      cell: ({ row }) => (
        <span className="inline-block whitespace-normal first-letter:uppercase">
          {describe(row) || "None"}
        </span>
      ),
    },
    {
      name: "Status",
      field: "is_active",
      cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            { label: "Edit", icon: Pencil, onClick: () => form.open(row) },
            {
              label: "Delete",
              icon: Trash2,
              onClick: () => deleteRecord(row._id),
              isDanger: true,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <Card>
      <Card.Header className="flex-row flex-wrap items-center justify-between gap-4 space-y-0 border-b">
        <div>
          <Card.Title>Limits</Card.Title>
          <p className="text-muted-foreground mt-1.5 text-sm">
            The minimum credits are checked before a request starts. The service
            of the feature gets the other limits.
          </p>
        </div>
        <Button onClick={() => form.open()}>
          <Plus className="size-4" /> Add limit
        </Button>
      </Card.Header>
      <Card.Content>
        <DataTable
          status={isLoading ? "loading" : isError ? "error" : "success"}
          columns={columns}
          data={data?.data ?? []}
          config={{ isViewSearch: false }}
        />
      </Card.Content>

      <PackageLimitFormModal
        limit={form.record}
        packageId={packageId}
        features={features}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </Card>
  );
};

export default PackageLimitsSection;
