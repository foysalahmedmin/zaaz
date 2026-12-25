"use client";

import RecordFormModal, {
  type TFormField,
  KEY_RULES,
  NAME_RULES,
  TEXT_RULES,
} from "@/components/partials/RecordFormModal";
import {
  createFeatureEndpoint,
  updateFeatureEndpoint,
} from "@/services/feature-endpoint.service";
import type { TFeatureEndpoint } from "@/types/feature-endpoint.type";

type FeatureEndpointFormModalProps = {
  /** Without it the form creates a new one. */
  endpoint?: TFeatureEndpoint | null;
  /** The feature that gets a new endpoint. */
  featureId: string;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (endpoint?: TFeatureEndpoint | null) => ({
  name: endpoint?.name ?? "",
  value: endpoint?.value ?? "",
  description: endpoint?.description ?? "",
  method: endpoint?.method ?? ("POST" as const),
  endpoint: endpoint?.endpoint ?? "",
  min_credits: endpoint?.min_credits ?? 0,
  sequence: endpoint?.sequence ?? 0,
  is_active: endpoint?.is_active ?? true,
});

type TForm = ReturnType<typeof toForm>;

const FIELDS: TFormField<TForm>[] = [
  { name: "name", label: "Name", rules: NAME_RULES },
  {
    name: "value",
    label: "Key",
    placeholder: "article-writer-generate",
    rules: KEY_RULES,
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    isOptional: true,
    rules: TEXT_RULES,
  },
  {
    name: "method",
    label: "Method",
    type: "select",
    options: ["GET", "POST", "PUT", "PATCH", "DELETE"].map(
      (method) => [method, method] as const,
    ),
  },
  { name: "endpoint", label: "Endpoint", placeholder: "/generate" },
  {
    name: "min_credits",
    label: "Minimum credits",
    type: "number",
    helper: "A user needs this many credits to start",
  },
  {
    name: "sequence",
    label: "Position",
    type: "number",
    helper: "Lower numbers come first",
  },
  { name: "is_active", label: "Active", type: "checkbox" },
];

const FeatureEndpointFormModal = ({
  endpoint,
  featureId,
  isOpen,
  setIsOpen,
}: FeatureEndpointFormModalProps) => {
  return (
    <RecordFormModal
      noun="endpoint"
      record={endpoint}
      toForm={toForm}
      fields={FIELDS}
      save={(data, id) =>
        id
          ? updateFeatureEndpoint(id, data)
          : createFeatureEndpoint({ ...data, feature: featureId })
      }
      queryKeys={["feature-endpoints"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default FeatureEndpointFormModal;
