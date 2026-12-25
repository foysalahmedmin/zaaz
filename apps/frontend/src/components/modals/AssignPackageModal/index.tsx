"use client";

import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { Modal } from "@/components/ui/Modal";
import { fetchPackages } from "@/services/package.service";
import { assignPackage } from "@/services/user-wallet.service";
import type { TUserWallet } from "@/types/user-wallet.type";
import { formatNumber } from "@/utils/format";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { toast } from "react-toastify";

type AssignPackageModalProps = {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  wallet: TUserWallet;
};

const AssignPackageModal: React.FC<AssignPackageModalProps> = ({
  isOpen,
  setIsOpen,
  wallet,
}) => {
  const queryClient = useQueryClient();
  const [packageId, setPackageId] = useState("");
  const [intervalId, setIntervalId] = useState("");
  const [source, setSource] = useState<"bonus" | "payment">("bonus");

  const { data } = useQuery({
    queryKey: ["packages", "assign"],
    queryFn: () => fetchPackages({ is_active: true, sort: "sequence" }),
    enabled: isOpen,
  });
  const packages = data?.data ?? [];
  const prices =
    packages
      .find(({ _id }) => _id === packageId)
      ?.prices.filter(({ is_active }) => is_active) ?? [];
  const price = prices.find(({ interval }) => interval._id === intervalId);

  const mutation = useMutation({
    mutationFn: assignPackage,
    onSuccess: () => {
      toast.success("Package assigned");
      for (const key of [
        "user-wallets",
        "credits-transactions",
        "package-transactions",
      ]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
      setIsOpen(false);
      setPackageId("");
      setIntervalId("");
      setSource("bonus");
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The package could not be assigned.")),
  });

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size="sm">
          <Modal.Header>
            <Modal.Title>Assign package</Modal.Title>
            <Modal.Close />
          </Modal.Header>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              mutation.mutate({
                user_id: wallet.user,
                package_id: packageId,
                interval_id: intervalId,
                increase_source: source,
                email: wallet.email,
              });
            }}
          >
            <Modal.Body className="space-y-5">
              <p className="text-sm">
                For <strong className="font-medium">{wallet.email}</strong>
              </p>

              <div>
                <FormControl.Label htmlFor="assign-package">
                  Package
                </FormControl.Label>
                <FormControl
                  as="select"
                  id="assign-package"
                  value={packageId}
                  onChange={(event) => {
                    setPackageId(event.target.value);
                    setIntervalId("");
                  }}
                  required
                >
                  <option value="">Choose a package</option>
                  {packages.map(({ _id, name }) => (
                    <option key={_id} value={_id}>
                      {name}
                    </option>
                  ))}
                </FormControl>
              </div>

              <div>
                <FormControl.Label htmlFor="assign-interval">
                  Interval
                </FormControl.Label>
                <FormControl
                  as="select"
                  id="assign-interval"
                  value={intervalId}
                  onChange={(event) => setIntervalId(event.target.value)}
                  disabled={!packageId}
                  required
                >
                  <option value="">Choose an interval</option>
                  {prices.map(({ interval, credits }) => (
                    <option key={interval._id} value={interval._id}>
                      {interval.name}, {formatNumber(credits)} credits
                    </option>
                  ))}
                </FormControl>
              </div>

              <div>
                <FormControl.Label htmlFor="assign-source">
                  Reason
                </FormControl.Label>
                <FormControl
                  as="select"
                  id="assign-source"
                  value={source}
                  onChange={(event) =>
                    setSource(event.target.value as typeof source)
                  }
                >
                  <option value="bonus">Bonus</option>
                  <option value="payment">Paid outside the website</option>
                </FormControl>
              </div>

              {price && (
                <p className="text-muted-foreground text-sm">
                  The balance goes from {formatNumber(wallet.credits)} to{" "}
                  <strong className="text-foreground font-medium">
                    {formatNumber(wallet.credits + price.credits)}
                  </strong>{" "}
                  credits.
                </p>
              )}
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
                Assign package
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default AssignPackageModal;
