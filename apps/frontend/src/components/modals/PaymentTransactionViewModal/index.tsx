"use client";

import { PaymentTransactionDetails } from "@/components/partials/TransactionDetails";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { TPaymentTransaction } from "@/types/payment-transaction.type";
import React from "react";

type PaymentTransactionViewModalProps = {
  default?: TPaymentTransaction | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isAdmin?: boolean;
};

const PaymentTransactionViewModal: React.FC<
  PaymentTransactionViewModalProps
> = ({ default: transaction, isOpen, setIsOpen, isAdmin = true }) => (
  <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
    <Modal.Backdrop>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Payment</Modal.Title>
          <Modal.Close />
        </Modal.Header>
        <Modal.Body>
          {transaction?._id && (
            <PaymentTransactionDetails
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

export default PaymentTransactionViewModal;
