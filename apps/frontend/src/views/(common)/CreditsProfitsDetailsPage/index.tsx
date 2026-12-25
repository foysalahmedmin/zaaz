"use client";

import CreditsProfitHistoriesDataTableSection from "@/components/(common)/credits-profits-details-page/CreditsProfitHistoriesDataTableSection";
import DetailsState from "@/components/partials/DetailsState";
import PageHeader from "@/components/sections/PageHeader";
import { ActiveBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailList } from "@/components/ui/DetailList";
import { fetchCreditsProfitHistories } from "@/services/credits-profit-history.service";
import { fetchCreditsProfit } from "@/services/credits-profit.service";
import { formatDateTime } from "@/utils/format";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

const CreditsProfitsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["credits-profits", id],
    queryFn: () => fetchCreditsProfit(id),
  });
  const histories = useQuery({
    queryKey: ["credits-profits", id, "histories"],
    queryFn: () => fetchCreditsProfitHistories(id),
  });

  const profit = data?.data;
  if (!profit) {
    return (
      <DetailsState isLoading={isLoading} error={error} name="profit rule" />
    );
  }

  return (
    <main className="space-y-6">
      <PageHeader name={profit.name} />

      <Card>
        <Card.Header className="border-b">
          <Card.Title>Details</Card.Title>
        </Card.Header>
        <Card.Content>
          <DetailList
            className="lg:grid-cols-3"
            items={[
              { label: "Profit", value: `${profit.percentage}%` },
              {
                label: "Status",
                value: <ActiveBadge isActive={profit.is_active} />,
              },
              { label: "ID", value: profit._id },
              { label: "Created", value: formatDateTime(profit.created_at) },
              { label: "Updated", value: formatDateTime(profit.updated_at) },
            ]}
          />
        </Card.Content>
      </Card>

      <Card>
        <Card.Header className="border-b">
          <Card.Title>History</Card.Title>
        </Card.Header>
        <Card.Content>
          <CreditsProfitHistoriesDataTableSection
            data={histories.data?.data}
            isLoading={histories.isLoading}
            isError={histories.isError}
          />
        </Card.Content>
      </Card>
    </main>
  );
};

export default CreditsProfitsDetailsPage;
