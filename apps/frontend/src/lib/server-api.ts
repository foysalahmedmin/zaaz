import "server-only";

import { ENV } from "@/config";

/**
 * Public data that goes out with the page itself. When the API does not answer
 * in time the page is sent without it, and the browser loads it.
 */
export const fetchForPage = async <T>(path: string): Promise<T | undefined> => {
  try {
    const response = await fetch(`${ENV.api_url}/api/${path}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    return response.ok ? ((await response.json()) as T) : undefined;
  } catch {
    return undefined;
  }
};
