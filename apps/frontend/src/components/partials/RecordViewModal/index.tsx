"use client";

import { Button } from "@/components/ui/Button";
import { DetailList, type TDetail } from "@/components/ui/DetailList";
import { Modal } from "@/components/ui/Modal";
import type { ReactNode } from "react";

type RecordViewModalProps = {
  title: string;
  items: TDetail[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  /** Shown under the details. */
  children?: ReactNode;
  /** More buttons, before "Close". */
  actions?: ReactNode;
};

const RecordViewModal = ({
  title,
  items,
  isOpen,
  setIsOpen,
  children,
  actions,
}: RecordViewModalProps) => (
  <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
    <Modal.Backdrop>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{title}</Modal.Title>
          <Modal.Close />
        </Modal.Header>
        <Modal.Body className="space-y-6">
          <DetailList items={items} />
          {children}
        </Modal.Body>
        <Modal.Footer>
          {actions}
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Backdrop>
  </Modal>
);

export default RecordViewModal;
