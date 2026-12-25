"use client";

import FeatureEndpointsDataTableSection from "@/components/(common)/features-details-page/FeatureEndpointsDataTableSection";
import FeatureEndpointFormModal from "@/components/modals/FeatureEndpointFormModal";
import FeatureEndpointViewModal from "@/components/modals/FeatureEndpointViewModal";
import DetailsState from "@/components/partials/DetailsState";
import PageHeader from "@/components/sections/PageHeader";
import { ActiveBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DetailList } from "@/components/ui/DetailList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  deleteFeatureEndpoint,
  fetchFeatureEndpoints,
} from "@/services/feature-endpoint.service";
import { fetchFeature } from "@/services/feature.service";
import type { TFeatureEndpoint } from "@/types/feature-endpoint.type";
import { formatDateTime } from "@/utils/format";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useParams } from "next/navigation";

const FeaturesDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const form = useRecordDialog<TFeatureEndpoint>();
  const view = useRecordDialog<TFeatureEndpoint>();
  const deleteRecord = useDeleteRecord({
    noun: "endpoint",
    remove: deleteFeatureEndpoint,
    queryKey: "feature-endpoints",
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["features", id],
    queryFn: () => fetchFeature(id),
  });
  const endpoints = useQuery({
    queryKey: ["feature-endpoints", id],
    queryFn: () => fetchFeatureEndpoints({ feature: id, sort: "sequence" }),
  });

  const currentFeature = data?.data;

  if (!currentFeature) {
    return <DetailsState isLoading={isLoading} error={error} name="feature" />;
  }

  return (
    <main className="space-y-6">
      <PageHeader
        name={currentFeature.name}
        description={currentFeature.description}
      />

      <Card>
        <Card.Header className="border-b">
          <Card.Title>Details</Card.Title>
        </Card.Header>
        <Card.Content>
          <DetailList
            className="lg:grid-cols-3"
            items={[
              { label: "Key", value: currentFeature.value },
              {
                label: "Type",
                value: (
                  <span className="capitalize">{currentFeature.type}</span>
                ),
              },
              {
                label: "Status",
                value: <ActiveBadge isActive={currentFeature.is_active} />,
              },
              { label: "Path", value: currentFeature.path },
              { label: "Prefix", value: currentFeature.prefix },
              { label: "Position", value: currentFeature.sequence },
              {
                label: "Created",
                value: formatDateTime(currentFeature.created_at),
              },
              {
                label: "Updated",
                value: formatDateTime(currentFeature.updated_at),
              },
              { label: "ID", value: currentFeature._id },
            ]}
          />
        </Card.Content>
      </Card>

      <Card>
        <Card.Header className="flex-row items-center justify-between space-y-0 border-b">
          <Card.Title>Endpoints</Card.Title>
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add endpoint
          </Button>
        </Card.Header>
        <Card.Content>
          <FeatureEndpointsDataTableSection
            data={endpoints.data?.data}
            isLoading={endpoints.isLoading}
            isError={endpoints.isError}
            onEdit={form.open}
            onDelete={({ _id, name }) => deleteRecord(_id, name)}
            onView={view.open}
          />
        </Card.Content>
      </Card>

      <FeatureEndpointFormModal
        endpoint={form.record}
        featureId={id}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
      <FeatureEndpointViewModal
        endpoint={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default FeaturesDetailsPage;
