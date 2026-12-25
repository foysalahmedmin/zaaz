"use client";

import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { Modal } from "@/components/ui/Modal";
import { fetchFeatures } from "@/services/feature.service";
import { fetchIntervals } from "@/services/interval.service";
import { createPackage, updatePackage } from "@/services/package.service";
import type { TPackage, TPackagePayload } from "@/types/package.type";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

type PackageFormModalProps = {
  /** The package to edit. Without it the form creates a new one. */
  package?: TPackage | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

type PriceInput = {
  is_selected: boolean;
  price: number;
  credits: number;
  is_active: boolean;
};

type FormInput = {
  name: string;
  value: string;
  description: string;
  type: "credits" | "subscription";
  badge: string;
  points: string;
  features: string[];
  sequence: number;
  is_active: boolean;
  /** By interval id. */
  prices: Record<string, PriceInput>;
  main_interval: string;
};

const getDefaultValues = (pkg?: TPackage | null): FormInput => ({
  name: pkg?.name ?? "",
  value: pkg?.value ?? "",
  description: pkg?.description ?? "",
  type: pkg?.type ?? "credits",
  badge: pkg?.badge ?? "",
  points: pkg?.points?.join("\n") ?? "",
  features: pkg?.features.map(({ _id }) => _id) ?? [],
  sequence: pkg?.sequence ?? 0,
  is_active: pkg?.is_active ?? true,
  prices: Object.fromEntries(
    pkg?.prices.map(({ interval, price, credits, is_active }) => [
      interval._id,
      { is_selected: true, price, credits, is_active },
    ]) ?? [],
  ),
  main_interval:
    pkg?.prices.find(({ is_initial }) => is_initial)?.interval._id ?? "",
});

const toPayload = (data: FormInput): TPackagePayload => {
  const selected = Object.entries(data.prices).filter(
    ([, { is_selected }]) => is_selected,
  );
  const main = selected.some(([id]) => id === data.main_interval)
    ? data.main_interval
    : selected[0][0];

  return {
    name: data.name,
    value: data.value,
    description: data.description,
    type: data.type,
    badge: data.badge,
    points: data.points
      .split("\n")
      .map((point) => point.trim())
      .filter(Boolean),
    features: data.features,
    sequence: data.sequence,
    is_active: data.is_active,
    prices: selected.map(([interval, { price, credits, is_active }]) => ({
      interval,
      price,
      credits,
      is_active,
      is_initial: interval === main,
    })),
  };
};

const PackageFormModal: React.FC<PackageFormModalProps> = ({
  package: pkg,
  isOpen,
  setIsOpen,
}) => {
  const queryClient = useQueryClient();

  const { data: features } = useQuery({
    queryKey: ["features", "package-form"],
    queryFn: () => fetchFeatures({ sort: "name", all: true }),
    enabled: isOpen,
  });
  const { data: intervals } = useQuery({
    queryKey: ["intervals", "package-form"],
    queryFn: () => fetchIntervals({ is_active: true, sort: "duration" }),
    enabled: isOpen,
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<FormInput>({ defaultValues: getDefaultValues(pkg) });

  useEffect(() => {
    if (isOpen) reset(getDefaultValues(pkg));
  }, [isOpen, pkg, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormInput) =>
      pkg
        ? updatePackage(pkg._id, toPayload(data))
        : createPackage(toPayload(data)),
    onSuccess: () => {
      toast.success(pkg ? "Package updated" : "Package created");
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["package-prices"] });
      setIsOpen(false);
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The package could not be saved.")),
  });

  const prices = watch("prices");
  const hasPrice = Object.values(prices).some(({ is_selected }) => is_selected);
  const requirePrice = () => {
    if (!hasPrice) {
      setError("root.prices", { message: "Choose at least one interval" });
    }
    return hasPrice;
  };
  const requiredNumber = {
    valueAsNumber: true,
    validate: (value: number) => value >= 0 || "Enter 0 or more",
  };

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size="xl">
          <Modal.Header>
            <Modal.Title>{pkg ? "Edit package" : "Add package"}</Modal.Title>
            <Modal.Close />
          </Modal.Header>

          <form
            onSubmit={handleSubmit(
              (data) => requirePrice() && mutation.mutate(data),
              requirePrice,
            )}
          >
            <Modal.Body className="grid gap-5 sm:grid-cols-2">
              <div>
                <FormControl.Label htmlFor="package-name">
                  Name
                </FormControl.Label>
                <FormControl
                  id="package-name"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    required: "Enter a name",
                    minLength: {
                      value: 2,
                      message: "Use 2 or more characters",
                    },
                  })}
                />
                {errors.name && (
                  <FormControl.Error>{errors.name.message}</FormControl.Error>
                )}
              </div>

              <div>
                <FormControl.Label htmlFor="package-value">
                  Key
                </FormControl.Label>
                <FormControl
                  id="package-value"
                  placeholder="pro"
                  aria-invalid={Boolean(errors.value)}
                  {...register("value", {
                    required: "Enter a key",
                    minLength: {
                      value: 2,
                      message: "Use 2 or more characters",
                    },
                    pattern: {
                      value: /^[a-z0-9_-]+$/,
                      message: "Use lowercase letters, numbers, - and _",
                    },
                  })}
                />
                {errors.value && (
                  <FormControl.Error>{errors.value.message}</FormControl.Error>
                )}
              </div>

              <div className="sm:col-span-2">
                <FormControl.Label htmlFor="package-description">
                  Description
                </FormControl.Label>
                <FormControl
                  as="textarea"
                  id="package-description"
                  className="h-auto min-h-20 py-2"
                  {...register("description", {
                    maxLength: {
                      value: 500,
                      message: "Use up to 500 characters",
                    },
                  })}
                />
                {errors.description && (
                  <FormControl.Error>
                    {errors.description.message}
                  </FormControl.Error>
                )}
              </div>

              <div className="sm:col-span-2">
                <FormControl.Label htmlFor="package-points">
                  Selling points
                </FormControl.Label>
                <FormControl
                  as="textarea"
                  id="package-points"
                  className="h-auto min-h-24 py-2"
                  {...register("points")}
                />
                <FormControl.Helper>One per line</FormControl.Helper>
              </div>

              <div>
                <FormControl.Label htmlFor="package-type">
                  Type
                </FormControl.Label>
                <FormControl
                  as="select"
                  id="package-type"
                  {...register("type")}
                >
                  <option value="credits">Credits</option>
                  <option value="subscription">Subscription</option>
                </FormControl>
              </div>

              <div>
                <FormControl.Label htmlFor="package-badge">
                  Badge
                </FormControl.Label>
                <FormControl
                  id="package-badge"
                  placeholder="Most popular"
                  {...register("badge")}
                />
              </div>

              <fieldset className="sm:col-span-2">
                <legend className="mb-1 text-sm font-medium">Prices</legend>
                <div className="space-y-3">
                  {intervals?.data?.map(({ _id, name, duration }) => {
                    const isSelected = Boolean(prices[_id]?.is_selected);
                    const error = errors.prices?.[_id];

                    return (
                      <div key={_id} className="rounded-md border p-4">
                        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                          <input
                            type="checkbox"
                            className="accent-accent size-4"
                            {...register(`prices.${_id}.is_selected`, {
                              onChange: () => {
                                if (prices[_id]?.is_active === undefined) {
                                  setValue(`prices.${_id}.is_active`, true);
                                }
                              },
                            })}
                          />
                          {name}
                          <span className="text-muted-foreground font-normal">
                            {duration} days
                          </span>
                        </label>

                        {isSelected && (
                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                              <FormControl.Label htmlFor={`price-${_id}`}>
                                Price (USD)
                              </FormControl.Label>
                              <FormControl
                                id={`price-${_id}`}
                                type="number"
                                min="0"
                                step="0.01"
                                aria-invalid={Boolean(error?.price)}
                                {...register(
                                  `prices.${_id}.price`,
                                  requiredNumber,
                                )}
                              />
                              {error?.price && (
                                <FormControl.Error>
                                  {error.price.message}
                                </FormControl.Error>
                              )}
                            </div>
                            <div>
                              <FormControl.Label htmlFor={`credits-${_id}`}>
                                Credits
                              </FormControl.Label>
                              <FormControl
                                id={`credits-${_id}`}
                                type="number"
                                min="0"
                                step="1"
                                aria-invalid={Boolean(error?.credits)}
                                {...register(
                                  `prices.${_id}.credits`,
                                  requiredNumber,
                                )}
                              />
                              {error?.credits && (
                                <FormControl.Error>
                                  {error.credits.message}
                                </FormControl.Error>
                              )}
                            </div>
                            <label className="flex cursor-pointer items-center gap-2 text-sm">
                              <input
                                type="radio"
                                value={_id}
                                className="accent-accent size-4"
                                {...register("main_interval")}
                              />
                              Main price
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                className="accent-accent size-4"
                                {...register(`prices.${_id}.is_active`)}
                              />
                              On sale
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {intervals?.data?.length === 0 && (
                  <FormControl.Helper>
                    There are no active intervals. Add one on the Intervals page
                    first.
                  </FormControl.Helper>
                )}
                {!hasPrice && errors.root?.prices && (
                  <FormControl.Error>
                    {errors.root.prices.message}
                  </FormControl.Error>
                )}
                <FormControl.Helper>
                  Taka prices follow the exchange rate. The main price is the
                  one that new accounts get when the package is free.
                </FormControl.Helper>
              </fieldset>

              <fieldset className="sm:col-span-2">
                <legend className="mb-1 text-sm font-medium">Features</legend>
                <div className="grid max-h-52 gap-3 overflow-y-auto rounded-md border p-4 sm:grid-cols-2">
                  {features?.data?.map(({ _id, name }) => (
                    <label
                      key={_id}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        value={_id}
                        className="accent-accent size-4"
                        {...register("features", {
                          validate: (ids) =>
                            ids.length > 0 || "Choose at least one feature",
                        })}
                      />
                      {name}
                    </label>
                  ))}
                </div>
                {errors.features && (
                  <FormControl.Error>
                    {errors.features.message}
                  </FormControl.Error>
                )}
              </fieldset>

              <div>
                <FormControl.Label htmlFor="package-sequence">
                  Position
                </FormControl.Label>
                <FormControl
                  id="package-sequence"
                  type="number"
                  min="0"
                  step="1"
                  {...register("sequence", requiredNumber)}
                />
                {errors.sequence ? (
                  <FormControl.Error>
                    {errors.sequence.message}
                  </FormControl.Error>
                ) : (
                  <FormControl.Helper>
                    Lower numbers come first on the pricing page
                  </FormControl.Helper>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium sm:self-center">
                <input
                  type="checkbox"
                  className="accent-accent size-4"
                  {...register("is_active")}
                />
                Active
              </label>
            </Modal.Body>

            <Modal.Footer>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={mutation.isPending}>
                {pkg ? "Save changes" : "Add package"}
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default PackageFormModal;
