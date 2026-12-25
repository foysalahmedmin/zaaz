"use client";

import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { Modal } from "@/components/ui/Modal";
import { giveBonusCredits } from "@/services/user-wallet.service";
import type { TUserWallet } from "@/types/user-wallet.type";
import { formatNumber } from "@/utils/format";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { toast } from "react-toastify";

type GiveBonusCreditsModalProps = {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  wallet: TUserWallet;
};

const GiveBonusCreditsModal: React.FC<GiveBonusCreditsModalProps> = ({
  isOpen,
  setIsOpen,
  wallet,
}) => {
  const queryClient = useQueryClient();
  const [value, setValue] = useState("");
  const credits = Number(value);

  const mutation = useMutation({
    mutationFn: giveBonusCredits,
    onSuccess: () => {
      toast.success(`${formatNumber(credits)} credits added`);
      queryClient.invalidateQueries({ queryKey: ["user-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["credits-transactions"] });
      setIsOpen(false);
      setValue("");
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The credits could not be added.")),
  });

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size="sm">
          <Modal.Header>
            <Modal.Title>Give bonus credits</Modal.Title>
            <Modal.Close />
          </Modal.Header>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              mutation.mutate({
                user_id: wallet.user,
                credits,
                email: wallet.email,
              });
            }}
          >
            <Modal.Body className="space-y-5">
              <p className="text-sm">
                For <strong className="font-medium">{wallet.email}</strong>
              </p>

              <div>
                <FormControl.Label htmlFor="bonus-credits">
                  Credits
                </FormControl.Label>
                <FormControl
                  id="bonus-credits"
                  type="number"
                  min="1"
                  step="1"
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  required
                />
                <FormControl.Helper>
                  {credits > 0
                    ? `The balance goes from ${formatNumber(wallet.credits)} to ${formatNumber(wallet.credits + credits)} credits.`
                    : `The balance is ${formatNumber(wallet.credits)} credits.`}
                </FormControl.Helper>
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
              <Button type="submit" isLoading={mutation.isPending}>
                Give credits
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default GiveBonusCreditsModal;
