import { fetchPublicPackages } from "@/services/package.service";
import type { TPackagesResponse } from "@/types/package.type";
import { useQuery } from "@tanstack/react-query";

/** The packages on sale. `initialData` is what the server sent with the page. */
const usePublicPackages = (initialData?: TPackagesResponse) => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["public-packages"],
    queryFn: () => fetchPublicPackages({ sort: "sequence" }),
    initialData,
  });

  return {
    packages: (data?.data ?? []).filter(({ prices }) => prices.length > 0),
    isLoading,
    isError,
    refetch,
  };
};

export default usePublicPackages;
