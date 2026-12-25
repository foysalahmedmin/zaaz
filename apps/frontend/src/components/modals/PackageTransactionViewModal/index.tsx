"use client";

import { PackageTransactionDetails } from "@/components/partials/TransactionDetails";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { TPackageTransaction } from "@/services/package-transaction.service";
import React from "react";

type PackageTransactionViewModalProps = {
  default?: TPackageTransaction | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isAdmin?: boolean;
};

const PackageTransactionViewModal: React.FC<
  PackageTransactionViewModalProps
> = ({ default: transaction, isOpen, setIsOpen, isAdmin = true }) => (
  <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
    <Modal.Backdrop>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Package transaction</Modal.Title>
          <Modal.Close />
        </Modal.Header>
        <Modal.Body>
          {transaction?._id && (
            <PackageTransactionDetails
              transaction={transaction}
              isAdmin={isAdmin}
            />
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Backdrop>
  </Modal>
);

export default PackageTransactionViewModal;
