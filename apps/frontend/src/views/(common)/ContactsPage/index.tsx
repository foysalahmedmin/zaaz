"use client";

import ContactsDataTableSection from "@/components/(common)/contacts-page/ContactsDataTableSection";
import ContactViewModal from "@/components/modals/ContactViewModal";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import { fetchContacts, deleteContact } from "@/services/contact.service";
import type { TContact } from "@/types/contact.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const ContactsPage = () => {
  const list = useList();

  const view = useRecordDialog<TContact>();

  const deleteRecord = useDeleteRecord({
    noun: "message",
    remove: deleteContact,
    queryKey: "contacts",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["contacts", list.params],
    queryFn: () => fetchContacts(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Contacts"
        description="Messages from the contact form"
      />

      <ListFilters list={list} />
      <Card>
        <Card.Content>
          <ContactsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onView={view.open}
            onDelete={(row) => deleteRecord(row._id, row.subject)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>

      <ContactViewModal
        contact={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default ContactsPage;
