import "server-only";

import { DEFAULT_SETTING, SETTING_COOKIE, USER_COOKIE } from "@/lib/cookies";
import type { TSettingState, TUserState } from "@/types/state.type";
import { cookies } from "next/headers";

export const getServerSetting = async (): Promise<TSettingState> => {
  const store = await cookies();
  const raw = store.get(SETTING_COOKIE)?.value;
  if (!raw) return DEFAULT_SETTING;
  try {
    return { ...DEFAULT_SETTING, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTING;
  }
};

export const getServerUser = async (): Promise<TUserState> => {
  const store = await cookies();
  const raw = store.get(USER_COOKIE)?.value;
  if (!raw) return { is_authenticated: false };
  try {
    return JSON.parse(raw) as TUserState;
  } catch {
    return { is_authenticated: false };
  }
};
