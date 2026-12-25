"use client";

import AuthHeading from "@/components/(auth)/AuthHeading";
import GoogleSignin from "@/components/(auth)/GoogleSignin";
import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { PasswordInput } from "@/components/ui/PasswordInput";
import useStartSession from "@/hooks/states/useStartSession";
import { signUp } from "@/services/auth.service";
import type { SignUpPayload } from "@/types/auth.type";
import getErrorMessage from "@/utils/getErrorMessage";
import { Plus, User } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

type SignupFields = Omit<SignUpPayload, "image"> & { confirm_password: string };

const SignupForm: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>();
  const startSession = useStartSession();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<SignupFields>();

  useEffect(() => {
    if (!image) return;
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const onSubmit = async ({ name, email, password }: SignupFields) => {
    try {
      const response = await signUp({ name, email, password, image });
      startSession(response.data);
      toast.success(
        `Account created. We sent a verification link to ${email}.`,
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Sign-up failed. Please try again."));
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthHeading title="Create your account">
        It takes less than a minute
      </AuthHeading>

      <div className="text-center">
        <label
          htmlFor="image"
          className="bg-muted hover:border-accent focus-within:ring-ring relative inline-flex size-20 cursor-pointer items-center justify-center rounded-full border border-dashed focus-within:ring-2"
        >
          <input
            id="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            aria-label="Profile picture (optional)"
            onChange={(e) => setImage(e.target.files?.[0] ?? image)}
          />
          {preview ? (
            <img
              src={preview}
              alt=""
              className="size-full rounded-full object-cover"
            />
          ) : (
            <User className="text-muted-foreground size-8" />
          )}
          <span className="bg-accent text-accent-foreground absolute end-0 bottom-0 flex size-6 items-center justify-center rounded-full">
            <Plus className="size-4" />
          </span>
        </label>
        <p className="text-muted-foreground mt-2 text-xs">Photo (optional)</p>
      </div>

      <div>
        <FormControl.Label htmlFor="name">Name</FormControl.Label>
        <FormControl
          id="name"
          autoComplete="name"
          placeholder="Your full name"
          aria-invalid={Boolean(errors.name)}
          {...register("name", {
            required: "Name is required",
            minLength: { value: 2, message: "Use at least 2 characters" },
          })}
        />
        {errors.name && (
          <FormControl.Error>{errors.name.message}</FormControl.Error>
        )}
      </div>

      <div>
        <FormControl.Label htmlFor="email">Email</FormControl.Label>
        <FormControl
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: "Enter a valid email",
            },
          })}
        />
        {errors.email && (
          <FormControl.Error>{errors.email.message}</FormControl.Error>
        )}
      </div>

      <div>
        <FormControl.Label htmlFor="password">Password</FormControl.Label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password", {
            required: "Password is required",
            minLength: { value: 6, message: "Use at least 6 characters" },
          })}
        />
        {errors.password && (
          <FormControl.Error>{errors.password.message}</FormControl.Error>
        )}
      </div>

      <div>
        <FormControl.Label htmlFor="confirm_password">
          Confirm password
        </FormControl.Label>
        <PasswordInput
          id="confirm_password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirm_password)}
          {...register("confirm_password", {
            required: "Please repeat the password",
            validate: (value) =>
              value === getValues("password") || "Passwords do not match",
          })}
        />
        {errors.confirm_password && (
          <FormControl.Error>
            {errors.confirm_password.message}
          </FormControl.Error>
        )}
      </div>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Create account
      </Button>

      <GoogleSignin />

      <p className="text-muted-foreground text-center text-sm">
        Already have an account?{" "}
        <Link
          href="/signin"
          className="text-foreground font-medium underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
};

export default SignupForm;
