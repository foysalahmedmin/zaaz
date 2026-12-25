"use client";

import { FeedbackStatusBadge } from "@/components/(common)/feature-feedbacks-page/FeatureFeedbacksDataTableSection";
import { Button } from "@/components/ui/Button";
import { DetailList } from "@/components/ui/DetailList";
import { FormControl } from "@/components/ui/FormControl";
import { Modal } from "@/components/ui/Modal";
import useListMutation from "@/hooks/utils/useListMutation";
import { updateFeatureFeedback } from "@/services/feature-feedback.service";
import type { TFeatureFeedback } from "@/types/feature-feedback.type";
import { formatDateTime } from "@/utils/format";
import { useEffect, useState } from "react";

type FeatureFeedbackViewModalProps = {
  feedback?: TFeatureFeedback | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const FeatureFeedbackViewModal = ({
  feedback,
  isOpen,
  setIsOpen,
}: FeatureFeedbackViewModalProps) => {
  const [status, setStatus] = useState("pending");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!isOpen || !feedback) return;
    setStatus(feedback.status);
    setNote(feedback.admin_note ?? "");
  }, [isOpen, feedback]);

  const { mutate: save, isPending } = useListMutation({
    run: async () => {
      await updateFeatureFeedback(feedback!._id, { status, admin_note: note });
      setIsOpen(false);
    },
    done: "Feedback saved",
    queryKeys: [["feature-feedbacks"]],
  });

  if (!feedback) return null;

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Feedback</Modal.Title>
            <Modal.Close />
          </Modal.Header>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <Modal.Body className="space-y-6">
              <DetailList
                items={[
                  { label: "From", value: feedback.user?.name },
                  { label: "Email", value: feedback.user?.email },
                  { label: "Feature", value: feedback.feature?.name },
                  { label: "Rating", value: `${feedback.rating} of 5` },
                  {
                    label: "Category",
                    value: (
                      <span className="capitalize">{feedback.category}</span>
                    ),
                  },
                  {
                    label: "Status",
                    value: <FeedbackStatusBadge status={feedback.status} />,
                  },
                  {
                    label: "Received",
                    value: formatDateTime(feedback.created_at),
                  },
                  {
                    label: "Comment",
                    value: (
                      <p className="font-normal whitespace-pre-wrap">
                        {feedback.comment}
                      </p>
                    ),
                    isWide: true,
                  },
                ]}
              />
              <div className="space-y-5 border-t pt-6">
                <div>
                  <FormControl.Label htmlFor="feedback-status">
                    Change status
                  </FormControl.Label>
                  <FormControl
                    as="select"
                    id="feedback-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                  </FormControl>
                </div>
                <div>
                  <FormControl.Label htmlFor="feedback-note">
                    Note
                  </FormControl.Label>
                  <FormControl
                    as="textarea"
                    id="feedback-note"
                    className="h-auto min-h-24 py-2"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <FormControl.Helper>Only admins see it.</FormControl.Helper>
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isPending}>
                Save changes
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default FeatureFeedbackViewModal;
