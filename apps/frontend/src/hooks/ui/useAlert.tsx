import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useCallback } from "react";
import { createRoot } from "react-dom/client";

type ConfirmOptions = {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
};

const useAlert = () => {
  return useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      const container = document.createElement("div");
      document.body.appendChild(container);
      const root = createRoot(container);

      const handleClose = (result: boolean) => {
        root.unmount();
        container.remove();
        resolve(result);
      };

      root.render(<ConfirmModal {...options} onClose={handleClose} />);
    });
  }, []);
};

const ConfirmModal = ({
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onClose,
}: ConfirmOptions & { onClose: (result: boolean) => void }) => (
  // Escape and a click outside count as "Cancel"
  <Modal isOpen setIsOpen={(open) => !open && onClose(false)}>
    <Modal.Backdrop>
      <Modal.Content size="none" className="w-full max-w-md">
        <div className="p-6">
          <Modal.Title>{title}</Modal.Title>
          <p className="text-muted-foreground mt-2 text-sm">{message}</p>
          <div className="mt-6 flex justify-end gap-3">
            <Button onClick={() => onClose(false)} variant="outline">
              {cancelText}
            </Button>
            <Button
              onClick={() => onClose(true)}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </Modal.Content>
    </Modal.Backdrop>
  </Modal>
);

export default useAlert;
