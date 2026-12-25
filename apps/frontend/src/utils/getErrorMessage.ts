import type { TErrorResponse } from "@/types/response.type";
import { isAxiosError } from "axios";

/** The server's own message when there is one, otherwise the fallback. */
const getErrorMessage = (
  error: unknown,
  fallback = "That did not work. Please try again.",
): string =>
  (isAxiosError<TErrorResponse>(error) && error.response?.data?.message) ||
  fallback;

export default getErrorMessage;
