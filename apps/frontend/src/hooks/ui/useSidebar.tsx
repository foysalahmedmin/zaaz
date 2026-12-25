import debounce from "@/utils/debounce";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export const useSidebar = () => {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleMobile = useCallback(() => {
    setIsMobileOpen((prev) => !prev);
  }, []);

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  // A tap on a link leads to another page: show it
  useEffect(() => setIsMobileOpen(false), [pathname]);

  // Auto-close mobile sidebar on desktop resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    };

    const debouncedResize = debounce(handleResize, 150);
    window.addEventListener("resize", debouncedResize);

    // Initial check
    handleResize();

    return () => window.removeEventListener("resize", debouncedResize);
  }, []);

  return {
    isMobileOpen,
    toggleMobile,
    closeMobile,
  };
};
