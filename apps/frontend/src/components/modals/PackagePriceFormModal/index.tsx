"use client";

import RecordFormModal, {
  type TFormField,
} from "@/components/partials/RecordFormModal";
import { fetchIntervals } from "@/services/interval.service";
import {
  createPackagePrice,
  updatePackagePrice,
} from "@/services/package-price.service";
import { fetchPackages } from "@/services/package.service";
import type { TPackagePrice } from "@/types/package-price.type";
import { toOptions } from "@/components/partials/ListFilters";
import getRefId from "@/utils/getRefId";
import { useQuery } from "@tanstack/react-query";

type PackagePriceFormModalProps = {
  /** Without it the form creates a new one. */
  price?: TPackagePrice | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (price?: TPackagePrice | null) => ({
  package: getRefId(price?.package) ?? "",
  interval: getRefId(price?.interval) ?? "",
  price: price?.price ?? NaN,
  credits: price?.credits ?? NaN,
  is_active: price?.is_active ?? true,
  is_initial: price?.is_initial ?? false,
});

type TForm = ReturnType<typeof toForm>;

const PackagePriceFormModal = ({
  price,
  isOpen,
  setIsOpen,
}: PackagePriceFormModalProps) => {
  const { data: packages } = useQuery({
    queryKey: ["packages", "options"],
    queryFn: () => fetchPackages({ sort: "name" }),
    enabled: isOpen,
  });
  const { data: intervals } = useQuery({
    queryKey: ["intervals", "options"],
    queryFn: () => fetchIntervals({ sort: "duration" }),
    enabled: isOpen,
  });

  const fields: TFormField<TForm>[] = [
    {
      name: "package",
      label: "Package",
      type: "select",
      options: toOptions(packages?.data),
      isDisabled: Boolean(price),
    },
    {
      name: "interval",
      label: "Interval",
      type: "select",
      options: toOptions(intervals?.data),
      isDisabled: Boolean(price),
    },
    { name: "price", label: "Price (USD)", type: "number", step: "0.01" },
    { name: "credits", label: "Credits", type: "number" },
    { name: "is_active", label: "On sale", type: "checkbox" },
    {
      name: "is_initial",
      label: "Main price",
      type: "checkbox",
      helper: "Shown first on the pricing page",
    },
  ];

  return (
    <RecordFormModal
      noun="price"
      record={price}
      toForm={toForm}
      fields={fields}
      save={({ package: pkg, interval, ...data }, id) =>
        id
          ? updatePackagePrice(id, data)
          : createPackagePrice({ ...data, package: pkg, interval })
      }
      queryKeys={["package-prices", "packages"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default PackagePriceFormModal;
