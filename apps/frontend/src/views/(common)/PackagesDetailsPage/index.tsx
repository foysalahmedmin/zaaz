"use client";

import PackageHistoriesDataTableSection from "@/components/(common)/packages-details-page/PackageHistoriesDataTableSection";
import PackageLimitsSection from "@/components/(common)/packages-details-page/PackageLimitsSection";
import PackageHistoryViewModal from "@/components/modals/PackageHistoryViewModal";
import DetailsState from "@/components/partials/DetailsState";
import PageHeader from "@/components/sections/PageHeader";
import { ActiveBadge, Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailList } from "@/components/ui/DetailList";
import { Table } from "@/components/ui/Table";
import { fetchPackageHistories } from "@/services/package-history.service";
import { fetchPackage } from "@/services/package.service";
import type { TPackageHistory } from "@/types/package-history.type";
import {
  formatDateTime,
  formatNumber,
  formatPeriod,
  formatPrice,
} from "@/utils/format";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState } from "react";

const PackagesDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const [history, setHistory] = useState<TPackageHistory | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["packages", id],
    queryFn: () => fetchPackage(id),
  });

  const histories = useQuery({
    queryKey: ["packages", id, "histories"],
    queryFn: () => fetchPackageHistories(id),
  });

  const pkg = data?.data;
  if (!pkg) {
    return <DetailsState isLoading={isLoading} error={error} name="package" />;
  }

  return (
    <main className="space-y-6">
      <PageHeader name={pkg.name} description={pkg.description} />

      <Card>
        <Card.Header className="border-b">
          <Card.Title>Details</Card.Title>
        </Card.Header>
        <Card.Content>
          <DetailList
            className="lg:grid-cols-3"
            items={[
              { label: "Key", value: pkg.value },
              {
                label: "Type",
                value: pkg.type === "credits" ? "Credits" : "Subscription",
              },
              { label: "Badge", value: pkg.badge },
              { label: "Position", value: pkg.sequence },
              {
                label: "Status",
                value: <ActiveBadge isActive={pkg.is_active} />,
              },
              {
                label: "Free with a new account",
                value: pkg.is_initial ? "Yes" : "No",
              },
              { label: "Created", value: formatDateTime(pkg.created_at) },
              { label: "Updated", value: formatDateTime(pkg.updated_at) },
              { label: "ID", value: pkg._id },
              {
                label: "Selling points",
                value: pkg.points?.join(", "),
                isWide: true,
              },
              {
                label: "Features",
                isWide: true,
                value: (
                  <ul className="flex flex-wrap gap-2">
                    {pkg.features.map(({ _id, name, is_active }) => (
                      <li key={_id}>
                        <Badge tone="neutral">
                          {name}
                          {!is_active && " (inactive)"}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        </Card.Content>
      </Card>

      <Card>
        <Card.Header className="border-b">
          <Card.Title>Prices</Card.Title>
        </Card.Header>
        <Card.Content>
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>Interval</Table.Head>
                <Table.Head>Price</Table.Head>
                <Table.Head>Previous price</Table.Head>
                <Table.Head>Credits</Table.Head>
                <Table.Head>Status</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {pkg.prices.map((price) => (
                <Table.Row key={price._id}>
                  <Table.Cell>
                    <span className="flex items-center gap-2">
                      {price.interval.name}
                      {price.is_initial && <Badge tone="neutral">Main</Badge>}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    {formatPrice(price.price)} /{" "}
                    {formatPeriod(price.interval.duration)}
                  </Table.Cell>
                  <Table.Cell>
                    {price.previous_price
                      ? formatPrice(price.previous_price)
                      : "—"}
                  </Table.Cell>
                  <Table.Cell>{formatNumber(price.credits)}</Table.Cell>
                  <Table.Cell>
                    <ActiveBadge isActive={price.is_active} />
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Card.Content>
      </Card>

      <PackageLimitsSection packageId={pkg._id} features={pkg.features} />

      <Card>
        <Card.Header className="border-b">
          <Card.Title>History</Card.Title>
        </Card.Header>
        <Card.Content>
          <PackageHistoriesDataTableSection
            data={histories.data?.data}
            isLoading={histories.isLoading}
            isError={histories.isError}
            onView={setHistory}
          />
        </Card.Content>
      </Card>

      <PackageHistoryViewModal
        history={history}
        isOpen={Boolean(history)}
        setIsOpen={(value) => !value && setHistory(null)}
      />
    </main>
  );
};

export default PackagesDetailsPage;
