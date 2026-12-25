"use client";

import UserWalletsDataTableSection from "@/components/(common)/user-wallets-page/UserWalletsDataTableSection";
import UserWalletsStatisticsSection from "@/components/(common)/user-wallets-page/UserWalletsStatisticsSection";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import { fetchUserWallets } from "@/services/user-wallet.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const UserWalletsPage = () => {
  const list = useList();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["user-wallets", list.params],
    queryFn: () => fetchUserWallets(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="User Wallets" />
      <UserWalletsStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "initial_package_given",
            label: "Free package",
            options: [
              ["true", "Claimed"],
              ["false", "Not claimed"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <UserWalletsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
    </main>
  );
};

export default UserWalletsPage;
