"use client";

import PasswordChangeModal from "@/components/modals/PasswordChangeModal";
import ProfileEditModal from "@/components/modals/ProfileEditModal";
import DetailsState from "@/components/partials/DetailsState";
import TransactionsCard from "@/components/partials/TransactionsCard";
import UserAvatar from "@/components/partials/UserAvatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { emailVerificationSource } from "@/services/auth.service";
import {
  claimInitialPackage,
  fetchSelfWallet,
} from "@/services/user-wallet.service";
import { fetchSelf } from "@/services/user.service";
import { formatDate, formatNumber } from "@/utils/format";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";

const ProfilePage = () => {
  const queryClient = useQueryClient();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["users", "self"],
    queryFn: fetchSelf,
  });
  const walletQuery = useQuery({
    queryKey: ["user-wallets", "self"],
    queryFn: fetchSelfWallet,
  });

  const verification = useMutation({
    mutationFn: emailVerificationSource,
    onError: (error) =>
      toast.error(getErrorMessage(error, "The email could not be sent.")),
  });

  const claim = useMutation({
    mutationFn: claimInitialPackage,
    onSuccess: () => {
      toast.success("The credits are in your wallet");
      for (const key of [
        "user-wallets",
        "credits-transactions",
        "package-transactions",
      ]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The package could not be added.")),
  });

  const user = data?.data;
  if (!user) {
    return <DetailsState isLoading={isLoading} error={error} name="profile" />;
  }

  const wallet = walletQuery.data?.data;
  const subscription = wallet?.subscription;
  const canClaim =
    walletQuery.isSuccess && user.is_verified && !wallet?.initial_package_given;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 lg:px-6 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar user={user} className="bg-card size-16 border text-xl" />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>
        <div className="flex gap-3">
          {user.auth_source !== "google" && (
            <Button variant="outline" onClick={() => setIsPasswordOpen(true)}>
              Change password
            </Button>
          )}
          <Button variant="outline" onClick={() => setIsEditOpen(true)}>
            Edit profile
          </Button>
        </div>
      </div>

      {!user.is_verified && (
        <div className="bg-warning/10 flex flex-wrap items-center justify-between gap-4 rounded-md p-4 text-sm">
          <p>
            <strong className="font-medium">Verify your email.</strong>{" "}
            {verification.isSuccess
              ? `We sent a link to ${user.email}.`
              : "New accounts get free credits after that."}
          </p>
          <Button
            size="sm"
            variant="outline"
            className="bg-card"
            onClick={() => verification.mutate()}
            isLoading={verification.isPending}
          >
            {verification.isSuccess ? "Send again" : "Send the link"}
          </Button>
        </div>
      )}

      <Card>
        <Card.Content className="flex flex-wrap items-end justify-between gap-6">
          <dl className="flex flex-wrap gap-x-12 gap-y-6">
            <div>
              <dt className="text-muted-foreground text-sm">Credits</dt>
              <dd className="mt-1 text-3xl font-bold tabular-nums">
                {walletQuery.isLoading ? "…" : formatNumber(wallet?.credits)}
              </dd>
            </div>
            {subscription && (
              <div>
                <dt className="text-muted-foreground text-sm">Package</dt>
                <dd className="mt-1 text-lg font-semibold">
                  {subscription.name}
                  <span className="text-muted-foreground block text-sm font-normal">
                    Until {formatDate(subscription.current_period_end)}
                  </span>
                </dd>
              </div>
            )}
          </dl>
          <div className="flex flex-wrap gap-3">
            {canClaim && (
              <Button
                variant="outline"
                onClick={() => claim.mutate()}
                isLoading={claim.isPending}
              >
                Get the free package
              </Button>
            )}
            <Button asChild>
              <Link href="/pricing">Buy credits</Link>
            </Button>
          </div>
        </Card.Content>
      </Card>

      <TransactionsCard />

      <ProfileEditModal
        user={user}
        isOpen={isEditOpen}
        setIsOpen={setIsEditOpen}
      />
      <PasswordChangeModal
        isOpen={isPasswordOpen}
        setIsOpen={setIsPasswordOpen}
      />
    </div>
  );
};

export default ProfilePage;
