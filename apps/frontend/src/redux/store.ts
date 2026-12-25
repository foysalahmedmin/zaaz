import type { TSettingState, TUserState } from "@/types/state.type";
import { configureStore } from "@reduxjs/toolkit";
import routeMenuReducer from "./slices/menu-slice";
import notificationReducer from "./slices/notification-slice";
import settingReducer from "./slices/setting-slice";
import userReducer from "./slices/user-slice";

const reducer = {
  menu: routeMenuReducer,
  setting: settingReducer,
  user: userReducer,
  notification: notificationReducer,
};

/** One store per request on the server, one per page load in the browser. */
export const makeStore = (preloadedState: {
  user: TUserState;
  setting: TSettingState;
}) => configureStore({ reducer, preloadedState });

type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
