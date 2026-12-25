"use client";

import AuthHeading from "@/components/(auth)/AuthHeading";
import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { forgetPassword } from "@/services/auth.service";
import type { ForgetPasswordPayload } from "@/types/auth.type";
import getErrorMessage from "@/utils/getErrorMessage";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

const ForgotPasswordPage = () => {
  const [sentTo, setSentTo] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgetPasswordPayload>();

  const onSubmit = async (data: ForgetPasswordPayload) => {
    try {
      await forgetPassword(data);
      setSentTo(data.email);
    } catch (error) {
      toast.error(getErrorMessage(error, "The email could not be sent."));
    }
  };

  return (
    <div className="space-y-6">
      {sentTo ? (
        <AuthHeading title="Check your email">
          If an account exists for {sentTo}, a link to set a new password is on
          its way. It works once and expires soon.
        </AuthHeading>
      ) : (
        <form
          className="space-y-6"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <AuthHeading title="Forgot your password?">
            Enter your email and we will send you a link to set a new one
          </AuthHeading>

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

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link href="/signin" className="underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
};

export default ForgotPasswordPage;
