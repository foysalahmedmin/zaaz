import { AUTH_COOKIE_OPTIONS, USER_COOKIE } from "@/lib/cookies";
import type { TUserState } from "@/types/state.type";
import { deleteCookie, getCookie, setCookie } from "cookies-next/client";

/** Reads the session cookie, the source of truth for the current token. */
export const readSession = (): TUserState => {
  try {
    const raw = getCookie(USER_COOKIE);
    if (raw) return JSON.parse(raw) as TUserState;
  } catch (error) {
    console.error("Error parsing the session cookie", error);
  }
  return { is_authenticated: false };
};

export const writeSession = (session: TUserState): TUserState => {
  const next = { ...session, is_authenticated: true };
  setCookie(USER_COOKIE, JSON.stringify(next), AUTH_COOKIE_OPTIONS);
  return next;
};

export const clearSession = () =>
  deleteCookie(USER_COOKIE, { path: AUTH_COOKIE_OPTIONS.path });
