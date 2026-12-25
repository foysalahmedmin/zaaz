"use client";

import UserAvatar from "@/components/partials/UserAvatar";
import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { Modal } from "@/components/ui/Modal";
import useUser from "@/hooks/states/useUser";
import { updateSelf } from "@/services/user.service";
import type { TUser } from "@/types/user.type";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

type ProfileEditModalProps = {
  user: TUser;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

type Fields = { name: string; email: string };

const MAX_IMAGE_SIZE = 5_000_000;

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  user,
  isOpen,
  setIsOpen,
}) => {
  const queryClient = useQueryClient();
  const { user: session, setUser } = useUser();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<Fields>();

  useEffect(() => {
    if (!isOpen) return;
    reset({ name: user.name, email: user.email });
    setImage(null);
  }, [isOpen, reset, user]);

  useEffect(() => {
    if (!image) return setPreview("");
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const mutation = useMutation({
    mutationFn: (data: Fields) => updateSelf({ ...data, image }),
    onSuccess: ({ data }) => {
      if (data) setUser({ ...session, info: data }); // the header shows it too
      queryClient.invalidateQueries({ queryKey: ["users", "self"] });
      toast.success("Profile saved");
      setIsOpen(false);
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The profile could not be saved.")),
  });

  const onImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // choosing the same file again must work
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Choose a picture of 5 MB or less.");
      return;
    }
    setImage(file);
  };

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size="sm">
          <Modal.Header>
            <Modal.Title>Edit profile</Modal.Title>
            <Modal.Close />
          </Modal.Header>

          <form
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
            noValidate
          >
            <Modal.Body className="space-y-5">
              <div className="flex items-center gap-4">
                {preview ? (
                  <img
                    src={preview}
                    alt="New picture"
                    className="size-16 rounded-full object-cover"
                  />
                ) : (
                  <UserAvatar user={user} className="size-16 text-xl" />
                )}
                <label className="hover:border-accent focus-within:ring-ring flex h-10 cursor-pointer items-center rounded-md border px-4 text-sm transition-colors focus-within:ring-2">
                  Change picture
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={onImageChange}
                  />
                </label>
              </div>

              <div>
                <FormControl.Label htmlFor="profile-name">
                  Name
                </FormControl.Label>
                <FormControl
                  id="profile-name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    required: "Enter your name",
                    minLength: {
                      value: 2,
                      message: "Use 2 or more characters",
                    },
                    maxLength: {
                      value: 50,
                      message: "Use up to 50 characters",
                    },
                  })}
                />
                {errors.name && (
                  <FormControl.Error>{errors.name.message}</FormControl.Error>
                )}
              </div>

              <div>
                <FormControl.Label htmlFor="profile-email">
                  Email
                </FormControl.Label>
                <FormControl
                  id="profile-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email", {
                    required: "Enter your email",
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: "Enter a valid email",
                    },
                  })}
                />
                {errors.email ? (
                  <FormControl.Error>{errors.email.message}</FormControl.Error>
                ) : (
                  isOpen &&
                  watch("email") !== user.email && (
                    <FormControl.Helper>
                      You need to verify the new address.
                    </FormControl.Helper>
                  )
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
                Save changes
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default ProfileEditModal;
