"use client";

import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { Modal } from "@/components/ui/Modal";
import { PasswordInput } from "@/components/ui/PasswordInput";
import useUser from "@/hooks/states/useUser";
import { changePassword } from "@/services/auth.service";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

type PasswordChangeModalProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

type Fields = {
  current_password: string;
  new_password: string;
  confirm_password: string;
};

const PasswordChangeModal: React.FC<PasswordChangeModalProps> = ({
  isOpen,
  setIsOpen,
}) => {
  const { setUser } = useUser();
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<Fields>();

  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  const mutation = useMutation({
    mutationFn: ({ current_password, new_password }: Fields) =>
      changePassword({ current_password, new_password }),
    onSuccess: ({ data }) => {
      // The old session ended with the old password
      if (data) setUser(data);
      toast.success("Password changed. Other devices are signed out.");
      setIsOpen(false);
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The password could not be changed.")),
  });

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size="sm">
          <Modal.Header>
            <Modal.Title>Change password</Modal.Title>
            <Modal.Close />
          </Modal.Header>

          <form
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
            noValidate
          >
            <Modal.Body className="space-y-5">
              <div>
                <FormControl.Label htmlFor="current-password">
                  Current password
                </FormControl.Label>
                <PasswordInput
                  id="current-password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.current_password)}
                  {...register("current_password", {
                    required: "Enter your current password",
                  })}
                />
                {errors.current_password && (
                  <FormControl.Error>
                    {errors.current_password.message}
                  </FormControl.Error>
                )}
              </div>

              <div>
                <FormControl.Label htmlFor="new-password">
                  New password
                </FormControl.Label>
                <PasswordInput
                  id="new-password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.new_password)}
                  {...register("new_password", {
                    required: "Enter a new password",
                    minLength: {
                      value: 6,
                      message: "Use at least 6 characters",
                    },
                  })}
                />
                {errors.new_password && (
                  <FormControl.Error>
                    {errors.new_password.message}
                  </FormControl.Error>
                )}
              </div>

              <div>
                <FormControl.Label htmlFor="confirm-password">
                  Confirm new password
                </FormControl.Label>
                <PasswordInput
                  id="confirm-password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.confirm_password)}
                  {...register("confirm_password", {
                    validate: (value) =>
                      value === getValues("new_password") ||
                      "Passwords do not match",
                  })}
                />
                {errors.confirm_password && (
                  <FormControl.Error>
                    {errors.confirm_password.message}
                  </FormControl.Error>
                )}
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
                Change password
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default PasswordChangeModal;
