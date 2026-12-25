"use client";

import DetailsState from "@/components/partials/DetailsState";
import TransactionsCard from "@/components/partials/TransactionsCard";
import UserAvatar from "@/components/partials/UserAvatar";
import PageHeader from "@/components/sections/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailList } from "@/components/ui/DetailList";
import { fetchUserWallet } from "@/services/user-wallet.service";
import { fetchUser } from "@/services/user.service";
import { formatNumber } from "@/utils/format";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";

const UserDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["users", id],
    queryFn: () => fetchUser(id),
  });
  const { data: walletData } = useQuery({
    queryKey: ["user-wallets", "user", id],
    queryFn: () => fetchUserWallet(id),
  });

  const user = data?.data;
  const wallet = walletData?.data;
  if (!user) {
    return <DetailsState isLoading={isLoading} error={error} name="user" />;
  }

  return (
    <main className="space-y-6">
      <PageHeader name="User" />

      <Card>
        <Card.Content className="space-y-6">
          <div className="flex items-center gap-4">
            <UserAvatar user={user} className="size-16 text-xl" />
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold">{user.name}</h2>
              <p className="text-muted-foreground truncate text-sm">
                {user.email}
              </p>
            </div>
          </div>

          <DetailList
            className="border-t pt-6 lg:grid-cols-3"
            items={[
              {
                label: "Role",
                value: (
                  <span className="capitalize">
                    {user.role.replace("-", " ")}
                  </span>
                ),
              },
              {
                label: "Status",
                value:
                  user.status === "blocked" ? (
                    <Badge tone="danger">Blocked</Badge>
                  ) : (
                    <Badge tone="success">Active</Badge>
                  ),
              },
              {
                label: "Email",
                value: user.is_verified ? "Verified" : "Not verified",
              },
              {
                label: "Signs in with",
                value: user.auth_source === "google" ? "Google" : "Password",
              },
              {
                label: "Credits",
                value: wallet ? (
                  <Link
                    href={`/admin/user-wallets/${wallet._id}`}
                    className="underline underline-offset-4"
                  >
                    {formatNumber(wallet.credits)}
                  </Link>
                ) : (
                  "No wallet yet"
                ),
              },
              { label: "User ID", value: user._id },
            ]}
          />
        </Card.Content>
      </Card>

      <TransactionsCard userId={id} />
    </main>
  );
};

export default UserDetailsPage;
