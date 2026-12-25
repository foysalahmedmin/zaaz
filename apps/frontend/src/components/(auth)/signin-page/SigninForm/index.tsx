"use client";

import AuthHeading from "@/components/(auth)/AuthHeading";
import GoogleSignin from "@/components/(auth)/GoogleSignin";
import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { PasswordInput } from "@/components/ui/PasswordInput";
import useStartSession from "@/hooks/states/useStartSession";
import { signIn } from "@/services/auth.service";
import type { SignInPayload } from "@/types/auth.type";
import getErrorMessage from "@/utils/getErrorMessage";
import Link from "next/link";
import React from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

const SigninForm: React.FC = () => {
  const startSession = useStartSession();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInPayload>();

  const onSubmit = async (data: SignInPayload) => {
    try {
      const response = await signIn(data);
      startSession(response.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Sign-in failed. Please try again."));
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthHeading title="Welcome back">Sign in to your account</AuthHeading>

      <div>
        <FormControl.Label htmlFor="email">Email</FormControl.Label>
        <FormControl
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email", { required: "Email is required" })}
        />
        {errors.email && (
          <FormControl.Error>{errors.email.message}</FormControl.Error>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <FormControl.Label htmlFor="password">Password</FormControl.Label>
          <Link
            href="/forgot-password"
            className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password", { required: "Password is required" })}
        />
        {errors.password && (
          <FormControl.Error>{errors.password.message}</FormControl.Error>
        )}
      </div>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Sign in
      </Button>

      <GoogleSignin />

      <p className="text-muted-foreground text-center text-sm">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-foreground font-medium underline underline-offset-4"
        >
          Create one
        </Link>
      </p>
    </form>
  );
};

export default SigninForm;
