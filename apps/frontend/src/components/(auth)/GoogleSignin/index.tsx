"use client";

import useStartSession from "@/hooks/states/useStartSession";
import useIsDark from "@/hooks/ui/useIsDark";
import { googleSignIn } from "@/services/auth.service";
import getErrorMessage from "@/utils/getErrorMessage";
import { GoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { toast } from "react-toastify";

const GoogleSignin = () => {
  const startSession = useStartSession();
  const isDark = useIsDark();
  const [width, setWidth] = useState(0);

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;

  const onCredential = async (credential?: string) => {
    if (!credential) return;
    try {
      const response = await googleSignIn({ id_token: credential });
      startSession(response.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Google sign-in failed"));
    }
  };

  return (
    <>
      <div className="text-muted-foreground flex items-center gap-3 text-xs">
        <span className="flex-1 border-t" />
        or
        <span className="flex-1 border-t" />
      </div>
      {/* Google draws its button at a fixed width, so it is given that of the form */}
      <div
        ref={(node) => {
          if (node) setWidth(node.offsetWidth);
        }}
        className="flex min-h-10 justify-center"
      >
        {width > 0 && (
          <GoogleLogin
            onSuccess={({ credential }) => onCredential(credential)}
            onError={() => toast.error("Google sign-in failed")}
            useOneTap
            theme={isDark ? "filled_black" : "outline"}
            shape="rectangular"
            text="continue_with"
            width={Math.min(width, 400)}
          />
        )}
      </div>
    </>
  );
};

export default GoogleSignin;
