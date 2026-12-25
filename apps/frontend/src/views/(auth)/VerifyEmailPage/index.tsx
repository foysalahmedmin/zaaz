"use client";

import AuthHeading from "@/components/(auth)/AuthHeading";
import Loader from "@/components/partials/Loader";
import { Button } from "@/components/ui/Button";
import useUser from "@/hooks/states/useUser";
import { emailVerification } from "@/services/auth.service";
import getErrorMessage from "@/utils/getErrorMessage";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect } from "react";

const VerifyEmailPage = ({ token }: { token?: string }) => {
  const { user, setUser } = useUser();

  // A query, not an effect: it runs once per token, also in Strict Mode
  const { data, error, isLoading } = useQuery({
    queryKey: ["verify-email", token],
    queryFn: () => emailVerification(token!),
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
  });

  const isOwnSession = Boolean(
    user.info && data?.data && user.info._id === data.data._id,
  );

  useEffect(() => {
    if (isOwnSession && user.info && !user.info.is_verified) {
      setUser({ ...user, info: { ...user.info, is_verified: true } });
    }
  }, [isOwnSession, user, setUser]);

  if (isLoading) return <Loader className="min-h-40 py-0 lg:min-h-40" />;

  if (data) {
    return (
      <div className="space-y-6">
        <AuthHeading title="Email verified">
          Your account is ready to use.
        </AuthHeading>
        <Button asChild className="w-full">
          <Link href={isOwnSession ? "/profile" : "/signin"}>
            {isOwnSession ? "Go to your profile" : "Sign in"}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AuthHeading title="This link does not work">
        {token
          ? getErrorMessage(error, "The email could not be verified.")
          : "Open the link from the email again."}{" "}
        You can ask for a new link on your profile page.
      </AuthHeading>
      <Button asChild className="w-full">
        <Link href="/profile">Go to your profile</Link>
      </Button>
    </div>
  );
};

export default VerifyEmailPage;
