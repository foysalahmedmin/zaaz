import { useQuery } from "@tanstack/react-query";

const CACHE_KEY = "user_country";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

const SERVICES = [
  "https://ipwho.is/",
  "https://get.geojs.io/v1/ip/country.json",
];

const detectCountry = async (): Promise<string | null> => {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && Date.now() - cached.at < CACHE_DURATION) return cached.code;
  } catch {
    // Unreadable cache or blocked storage: ask again
  }

  for (const url of SERVICES) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
      const { country_code } = await response.json();
      const code: string | undefined = country_code || undefined;
      if (!code) continue;
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ code, at: Date.now() }),
        );
      } catch {
        // Storage is optional
      }
      return code;
    } catch {
      // Try the next service
    }
  }

  return null;
};

/** Only a default for the currency: the customer can always choose. */
export const useUserLocation = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["user-country"],
    queryFn: detectCountry,
    staleTime: Infinity,
  });

  return { isBangladesh: data === "BD", isLoading };
};
