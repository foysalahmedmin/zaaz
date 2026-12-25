import {
  DEFAULT_SETTING,
  SETTING_COOKIE,
  SETTING_COOKIE_OPTIONS,
} from "@/lib/cookies";
import type { TSettingState } from "@/types/state.type";
import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";
import { setCookie } from "cookies-next/client";

const persistSetting = (setting: TSettingState) => {
  setCookie(SETTING_COOKIE, JSON.stringify(setting), SETTING_COOKIE_OPTIONS);
};

const initialState: TSettingState = DEFAULT_SETTING;

export const settingSlice = createSlice({
  name: "setting",
  initialState,
  reducers: {
    setSetting: (state, action: PayloadAction<TSettingState>) => {
      if (action.payload) {
        const setting = { ...state, ...action.payload };
        persistSetting(setting);
        return setting;
      }
      return state;
    },
    updateTheme: (state, action: PayloadAction<TSettingState["theme"]>) => {
      state.theme = action.payload;
      persistSetting(state);
    },
    updateDirection: (
      state,
      action: PayloadAction<TSettingState["direction"]>,
    ) => {
      state.direction = action.payload;
      persistSetting(state);
    },
    updateLanguage: (
      state,
      action: PayloadAction<TSettingState["language"]>,
    ) => {
      state.language = action.payload;
      persistSetting(state);
    },
    updateSidebar: (state, action: PayloadAction<TSettingState["sidebar"]>) => {
      state.sidebar = action.payload;
      persistSetting(state);
    },
    updateHeader: (state, action: PayloadAction<TSettingState["header"]>) => {
      state.header = action.payload;
      persistSetting(state);
    },
    updateLayout: (state, action: PayloadAction<TSettingState["layout"]>) => {
      state.layout = action.payload;
      persistSetting(state);
    },
    resetSetting: () => {
      persistSetting(DEFAULT_SETTING);
      return DEFAULT_SETTING;
    },
  },
});

export const {
  setSetting,
  updateTheme,
  updateDirection,
  updateLanguage,
  updateSidebar,
  updateHeader,
  updateLayout,
  resetSetting,
} = settingSlice.actions;

export default settingSlice.reducer;
