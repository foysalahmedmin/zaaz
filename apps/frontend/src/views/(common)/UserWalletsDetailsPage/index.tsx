"use client";

import AssignPackageModal from "@/components/modals/AssignPackageModal";
import GiveBonusCreditsModal from "@/components/modals/GiveBonusCreditsModal";
import DetailsState from "@/components/partials/DetailsState";
import TransactionsCard from "@/components/partials/TransactionsCard";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DetailList } from "@/components/ui/DetailList";
import { fetchUserWalletById } from "@/services/user-wallet.service";
import { formatDateTime, formatNumber } from "@/utils/format";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

const UserWalletsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const [isBonusOpen, setIsBonusOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["user-wallets", id],
    queryFn: () => fetchUserWalletById(id),
  });

  const wallet = data?.data;
  if (!wallet) {
    return <DetailsState isLoading={isLoading} error={error} name="wallet" />;
  }

  return (
    <main className="space-y-6">
      <PageHeader
        name="Wallet"
        description={wallet.email}
        slot={
          <>
            <Button variant="outline" onClick={() => setIsBonusOpen(true)}>
              Give bonus credits
            </Button>
            <Button onClick={() => setIsAssignOpen(true)}>
              Assign package
            </Button>
          </>
        }
      />

      <Card>
        <Card.Content>
          <DetailList
            className="lg:grid-cols-3"
            items={[
              { label: "Credits", value: formatNumber(wallet.credits) },
              {
                label: "Welcome credits",
                value: wallet.initial_credits_given ? "Given" : "Not given",
              },
              {
                label: "Free package",
                value: wallet.initial_package_given ? "Given" : "Not given",
              },
              { label: "Created", value: formatDateTime(wallet.created_at) },
              { label: "Updated", value: formatDateTime(wallet.updated_at) },
              {
                label: "User",
                value: (
                  <Link
                    href={`/admin/users/${wallet.user}`}
                    className="underline underline-offset-4"
                  >
                    {wallet.email || wallet.user}
                  </Link>
                ),
              },
            ]}
          />
        </Card.Content>
      </Card>

      <TransactionsCard userId={wallet.user} />

      <GiveBonusCreditsModal
        isOpen={isBonusOpen}
        setIsOpen={setIsBonusOpen}
        wallet={wallet}
      />
      <AssignPackageModal
        isOpen={isAssignOpen}
        setIsOpen={setIsAssignOpen}
        wallet={wallet}
      />
    </main>
  );
};

export default UserWalletsDetailsPage;
