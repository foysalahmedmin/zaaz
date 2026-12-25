"use client";

import MenuApplier from "@/components/appliers/MenuApplier";
import NotificationApplier from "@/components/appliers/NotificationApplier";
import SettingApplier from "@/components/appliers/SettingApplier";
import ToastApplier from "@/components/appliers/ToastApplier";
import { makeStore } from "@/redux/store";
import type { TSettingState, TUserState } from "@/types/state.type";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";

type ProvidersProps = {
  children: ReactNode;
  user: TUserState;
  setting: TSettingState;
};

const Providers = ({ children, user, setting }: ProvidersProps) => {
  // Seeded from the request's cookies, so the server and the browser render
  // the same first frame.
  const [store] = useState(() => makeStore({ user, setting }));
  const [queryClient] = useState(() => new QueryClient());

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <GoogleOAuthProvider
          clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}
          locale="en"
        >
          <MenuApplier />
          <SettingApplier />
          <ToastApplier />
          <NotificationApplier />
          {children}
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </Provider>
  );
};

export default Providers;
