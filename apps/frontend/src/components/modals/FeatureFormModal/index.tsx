"use client";

import RecordFormModal, {
  type TFormField,
  KEY_RULES,
  NAME_RULES,
  TEXT_RULES,
} from "@/components/partials/RecordFormModal";
import {
  createFeature,
  fetchFeatures,
  updateFeature,
} from "@/services/feature.service";
import type { TFeature } from "@/types/feature.type";
import { toOptions } from "@/components/partials/ListFilters";
import getRefId from "@/utils/getRefId";
import { useQuery } from "@tanstack/react-query";

type FeatureFormModalProps = {
  /** Without it the form creates a new one. */
  feature?: TFeature | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (feature?: TFeature | null) => ({
  name: feature?.name ?? "",
  value: feature?.value ?? "",
  description: feature?.description ?? "",
  type: (feature?.type ?? "") as string,
  parent: getRefId(feature?.parent) ?? "",
  path: feature?.path ?? "",
  prefix: feature?.prefix ?? "",
  sequence: feature?.sequence ?? 0,
  is_active: feature?.is_active ?? true,
});

type TForm = ReturnType<typeof toForm>;

const FeatureFormModal = ({
  feature,
  isOpen,
  setIsOpen,
}: FeatureFormModalProps) => {
  const { data: features } = useQuery({
    queryKey: ["features", "options"],
    queryFn: () => fetchFeatures({ sort: "name", all: true }),
    enabled: isOpen,
  });

  const fields: TFormField<TForm>[] = [
    { name: "name", label: "Name", rules: NAME_RULES },
    {
      name: "value",
      label: "Key",
      placeholder: "article-writer",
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
      name: "type",
      label: "Type",
      type: "select",
      isOptional: true,
      options: [
        ["writing", "Writing"],
        ["generation", "Generation"],
        ["other", "Other"],
      ],
    },
    {
      name: "parent",
      label: "Inside",
      type: "select",
      isOptional: true,
      options: toOptions(
        features?.data?.filter(({ _id }) => _id !== feature?._id),
      ),
    },
    {
      name: "path",
      label: "Path",
      isOptional: true,
      placeholder: "/tools/article-writer",
    },
    { name: "prefix", label: "API prefix", isOptional: true },
    {
      name: "sequence",
      label: "Position",
      type: "number",
      helper: "Lower numbers come first",
    },
    { name: "is_active", label: "Active", type: "checkbox" },
  ];

  return (
    <RecordFormModal
      noun="feature"
      record={feature}
      toForm={toForm}
      fields={fields}
      save={({ type, parent, ...data }, id) => {
        const payload = {
          ...data,
          type: (type || undefined) as TFeature["type"],
          parent: parent || undefined,
        };
        return id ? updateFeature(id, payload) : createFeature(payload);
      }}
      queryKeys={["features"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default FeatureFormModal;
