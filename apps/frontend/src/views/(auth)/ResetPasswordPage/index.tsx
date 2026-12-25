"use client";

import AuthHeading from "@/components/(auth)/AuthHeading";
import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { PasswordInput } from "@/components/ui/PasswordInput";
import useUser from "@/hooks/states/useUser";
import { resetPassword } from "@/services/auth.service";
import getErrorMessage from "@/utils/getErrorMessage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

type Fields = { password: string; confirm_password: string };

const ResetPasswordPage = ({ token }: { token?: string }) => {
  const router = useRouter();
  const { clearUser } = useUser();

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Fields>();

  const onSubmit = async ({ password }: Fields) => {
    try {
      await resetPassword(token!, { password });
      clearUser(); // the new password ended every session
      toast.success("Password changed. Sign in with the new one.");
      router.replace("/signin");
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, "The password could not be changed."),
      });
    }
  };

  if (!token) {
    return (
      <div className="space-y-6">
        <AuthHeading title="This link is not complete">
          Open the link from the email again, or ask for a new one.
        </AuthHeading>
        <Button asChild className="w-full">
          <Link href="/forgot-password">Send a new link</Link>
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthHeading title="Set a new password">
        You will be signed out on every device
      </AuthHeading>

      <div>
        <FormControl.Label htmlFor="password">New password</FormControl.Label>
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
          Confirm new password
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

      {errors.root && (
        <div
          role="alert"
          className="bg-destructive/10 text-destructive rounded-md p-3 text-sm"
        >
          {errors.root.message}{" "}
          <Link
            href="/forgot-password"
            className="font-medium underline underline-offset-4"
          >
            Send a new link
          </Link>
        </div>
      )}

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Change password
      </Button>
    </form>
  );
};

export default ResetPasswordPage;
