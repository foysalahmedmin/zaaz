"use client";

import { ActiveBadge, Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DetailList } from "@/components/ui/DetailList";
import { Modal } from "@/components/ui/Modal";
import type { TPackageHistory } from "@/types/package-history.type";
import { formatDateTime, formatNumber, formatPrice } from "@/utils/format";
import React from "react";

type PackageHistoryViewModalProps = {
  history?: TPackageHistory | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const PackageHistoryViewModal: React.FC<PackageHistoryViewModalProps> = ({
  history,
  isOpen,
  setIsOpen,
}) => (
  <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
    <Modal.Backdrop>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Earlier version</Modal.Title>
          <Modal.Close />
        </Modal.Header>

        {history && (
          <Modal.Body>
            <DetailList
              items={[
                { label: "Name", value: history.name },
                { label: "Key", value: history.value },
                { label: "Saved", value: formatDateTime(history.created_at) },
                { label: "Type", value: history.type },
                { label: "Badge", value: history.badge },
                {
                  label: "Status",
                  value: <ActiveBadge isActive={history.is_active} />,
                },
                {
                  label: "Description",
                  value: history.description,
                  isWide: true,
                },
                {
                  label: "Selling points",
                  value: history.points?.join(", "),
                  isWide: true,
                },
                {
                  label: "Features",
                  value: history.features.map(({ name }) => name).join(", "),
                  isWide: true,
                },
                {
                  label: "Prices",
                  isWide: true,
                  value: (
                    <ul className="space-y-2">
                      {history.prices.map((price) => (
                        <li key={price._id} className="flex items-center gap-2">
                          {price.interval?.name}: {formatPrice(price.price)},{" "}
                          {formatNumber(price.credits)} credits
                          {price.is_initial && (
                            <Badge tone="neutral">Main</Badge>
                          )}
                        </li>
                      ))}
                    </ul>
                  ),
                },
              ]}
            />
          </Modal.Body>
        )}

        <Modal.Footer>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Backdrop>
  </Modal>
);

export default PackageHistoryViewModal;
