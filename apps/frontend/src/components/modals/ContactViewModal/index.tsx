"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { Button } from "@/components/ui/Button";
import type { TContact } from "@/types/contact.type";
import { formatDateTime } from "@/utils/format";
import { Mail } from "lucide-react";

type ContactViewModalProps = {
  contact?: TContact | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const ContactViewModal = ({
  contact,
  isOpen,
  setIsOpen,
}: ContactViewModalProps) => {
  if (!contact) return null;

  return (
    <RecordViewModal
      title={contact.subject}
      items={[
        { label: "From", value: contact.name },
        { label: "Email", value: contact.email },
        { label: "Received", value: formatDateTime(contact.created_at) },
        {
          label: "Message",
          value: (
            <p className="font-normal whitespace-pre-wrap">{contact.message}</p>
          ),
          isWide: true,
        },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      actions={
        <Button asChild>
          <a
            href={`mailto:${contact.email}?subject=${encodeURIComponent(`Re: ${contact.subject}`)}`}
          >
            <Mail className="size-4" /> Reply by email
          </a>
        </Button>
      }
    />
  );
};

export default ContactViewModal;
