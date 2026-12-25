import { useEffect, useRef, useState } from "react";

export type OverlayState = {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
  onOpenChange: (open: boolean) => void;
};

/** Open overlays, the top one last. Escape closes only that one. */
const openOverlays: symbol[] = [];

const useOverlayState = (
  isOpenProp?: boolean,
  setIsOpenProp?: (open: boolean) => void,
): OverlayState => {
  const [isOpen, setIsOpen] = useState(isOpenProp ?? false);

  const onOpen = () => {
    setIsOpen(true);
    setIsOpenProp?.(true);
  };

  const onClose = () => {
    setIsOpen(false);
    setIsOpenProp?.(false);
  };

  const onToggle = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    setIsOpenProp?.(newState);
  };

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    setIsOpenProp?.(open);
  };

  useEffect(() => {
    if (typeof isOpenProp === "boolean") {
      setIsOpen(isOpenProp);
    }
  }, [isOpenProp]);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const overlay = Symbol();
    openOverlays.push(overlay);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && openOverlays.at(-1) === overlay) {
        event.stopImmediatePropagation();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      openOverlays.splice(openOverlays.indexOf(overlay), 1);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return { isOpen, onOpen, onClose, onToggle, onOpenChange };
};

export default useOverlayState;
