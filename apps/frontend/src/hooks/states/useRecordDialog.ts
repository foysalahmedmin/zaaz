import { useState } from "react";

/** A dialog about one record, or about a new one when it opens without. */
const useRecordDialog = <T>() => {
  // The record stays after closing, so the text does not jump while it fades
  const [record, setRecord] = useState<T | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const open = (next?: T) => {
    setRecord(next ?? null);
    setIsOpen(true);
  };

  return { record, isOpen, setIsOpen, open };
};

export default useRecordDialog;
