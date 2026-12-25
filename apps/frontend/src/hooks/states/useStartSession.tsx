import useUser from "@/hooks/states/useUser";
import type { AuthResponse } from "@/types/auth.type";
import { useRouter } from "next/navigation";

/** Stores a new session and opens the page the visitor came for. */
const useStartSession = () => {
  const { setUser } = useUser();
  const router = useRouter();

  return (session: AuthResponse["data"]) => {
    if (!session?.token || !session.info) {
      throw new Error("The server did not return a session");
    }
    setUser(session);

    const from = new URLSearchParams(window.location.search).get("from");
    const home = session.info.role === "user" ? "/profile" : "/admin";
    // Same-site paths only: "//evil.com" and "/\evil.com" leave the site
    router.replace(from && /^\/(?![/\\])/.test(from) ? from : home);
  };
};

export default useStartSession;
