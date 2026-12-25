"use client";

import RecordFormModal, {
  type TFormField,
} from "@/components/partials/RecordFormModal";
import { fetchFeatureEndpoints } from "@/services/feature-endpoint.service";
import {
  createPackageFeatureConfig,
  updatePackageFeatureConfig,
} from "@/services/package-feature-config.service";
import type { TPackageFeatureConfig } from "@/types/package-feature-config.type";
import getRefId from "@/utils/getRefId";
import isJsonObject from "@/utils/isJsonObject";
import { useQuery } from "@tanstack/react-query";

type PackageLimitFormModalProps = {
  /** Without it the form creates a new one. */
  limit?: TPackageFeatureConfig | null;
  packageId: string;
  features: { _id: string; name: string }[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (limit?: TPackageFeatureConfig | null) => {
  const config = limit?.config;

  return {
    // The feature, and the endpoint when it is only for one
    target: limit
      ? [getRefId(limit.feature), getRefId(limit.feature_endpoint)]
          .filter(Boolean)
          .join(" ")
      : "",
    min_credits: config?.min_credits ?? NaN,
    max_credits: config?.max_credits ?? NaN,
    max_tokens: config?.max_tokens ?? NaN,
    daily_limit: config?.daily_limit ?? NaN,
    monthly_limit: config?.monthly_limit ?? NaN,
    quality_tier: (config?.quality_tier ?? "") as string,
    custom: config?.custom ? JSON.stringify(config.custom, null, 2) : "",
    is_active: limit?.is_active ?? true,
  };
};

type TForm = ReturnType<typeof toForm>;

const AT_LEAST_ONE = {
  validate: (value: unknown) =>
    Number.isNaN(value) || Number(value) >= 1 || "Enter 1 or more",
};

const PackageLimitFormModal = ({
  limit,
  packageId,
  features,
  isOpen,
  setIsOpen,
}: PackageLimitFormModalProps) => {
  const { data: endpoints } = useQuery({
    queryKey: ["feature-endpoints", "limit-form"],
    queryFn: () => fetchFeatureEndpoints({ sort: "name" }),
    enabled: isOpen,
  });

  const fields: TFormField<TForm>[] = [
    {
      name: "target",
      label: "Applies to",
      type: "select",
      isDisabled: Boolean(limit),
      options: features.flatMap(({ _id, name }) => [
        [_id, `${name}, all endpoints`] as const,
        ...(endpoints?.data ?? [])
          .filter(({ feature }) => getRefId(feature) === _id)
          .map(
            (endpoint) =>
              [`${_id} ${endpoint._id}`, `${name}: ${endpoint.name}`] as const,
          ),
      ]),
      helper: "An endpoint's own limits replace those of its feature",
    },
    {
      name: "quality_tier",
      label: "Quality",
      type: "select",
      isOptional: true,
      options: [
        ["basic", "Basic"],
        ["standard", "Standard"],
        ["premium", "Premium"],
      ],
    },
    {
      name: "min_credits",
      label: "Minimum credits",
      type: "number",
      isOptional: true,
      helper: "Replaces the minimum of the endpoint",
    },
    {
      name: "max_credits",
      label: "Most credits per request",
      type: "number",
      isOptional: true,
      rules: {
        validate: (value, { min_credits }) =>
          !(Number(value) < min_credits) || "Enter the minimum or more",
      },
    },
    {
      name: "max_tokens",
      label: "Most tokens per request",
      type: "number",
      isOptional: true,
      rules: AT_LEAST_ONE,
    },
    {
      name: "daily_limit",
      label: "Requests per day",
      type: "number",
      isOptional: true,
      rules: AT_LEAST_ONE,
    },
    {
      name: "monthly_limit",
      label: "Requests per month",
      type: "number",
      isOptional: true,
      rules: AT_LEAST_ONE,
    },
    { name: "is_active", label: "Active", type: "checkbox" },
    {
      name: "custom",
      label: "Other settings as JSON",
      type: "textarea",
      isOptional: true,
      placeholder: '{ "max_words": 2000 }',
      rules: {
        validate: (value) =>
          !value ||
          isJsonObject(value as string) ||
          "This is not a JSON object",
      },
    },
  ];

  return (
    <RecordFormModal
      noun="limit"
      record={limit}
      toForm={toForm}
      fields={fields}
      save={({ target, is_active, quality_tier, custom, ...numbers }, id) => {
        const config = {
          // Settings that this form does not show stay as they are
          ...limit?.config,
          // An empty number field is NaN: no limit
          ...Object.fromEntries(
            Object.entries(numbers).map(([key, value]) => [
              key,
              Number.isNaN(value) ? undefined : value,
            ]),
          ),
          quality_tier: (quality_tier ||
            undefined) as TPackageFeatureConfig["config"]["quality_tier"],
          custom: custom ? JSON.parse(custom) : undefined,
        };
        if (id) return updatePackageFeatureConfig(id, { config, is_active });

        const [feature, feature_endpoint] = target.split(" ");
        return createPackageFeatureConfig({
          package: packageId,
          feature,
          feature_endpoint,
          config,
          is_active,
        });
      }}
      queryKeys={["package-feature-configs"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default PackageLimitFormModal;
