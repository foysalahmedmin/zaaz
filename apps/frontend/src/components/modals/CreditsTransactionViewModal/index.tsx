"use client";

import { CreditsTransactionDetails } from "@/components/partials/TransactionDetails";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { TCreditsTransaction } from "@/types/credits-transaction.type";
import React from "react";

type CreditsTransactionViewModalProps = {
  default?: TCreditsTransaction | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isAdmin?: boolean;
};

const CreditsTransactionViewModal: React.FC<
  CreditsTransactionViewModalProps
> = ({ default: transaction, isOpen, setIsOpen, isAdmin = true }) => (
  <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
    <Modal.Backdrop>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Credits transaction</Modal.Title>
          <Modal.Close />
        </Modal.Header>
        <Modal.Body>
          {transaction?._id && (
            <CreditsTransactionDetails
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

export default CreditsTransactionViewModal;
