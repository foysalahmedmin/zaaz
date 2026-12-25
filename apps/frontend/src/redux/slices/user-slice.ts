import { clearSession, writeSession } from "@/lib/session";
import type { TUserState } from "@/types/state.type";
import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";

const initialState: TUserState = { is_authenticated: false };

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<TUserState>) => {
      return action.payload?.token ? writeSession(action.payload) : state;
    },
    clearUser: () => {
      clearSession();
      return { is_authenticated: false };
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
