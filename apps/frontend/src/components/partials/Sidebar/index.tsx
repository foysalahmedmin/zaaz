"use client";

import Logo from "@/components/partials/Logo";
import useMenu from "@/hooks/states/useMenu";
import useSetting from "@/hooks/states/useSetting";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import Link from "next/link";
import React, { memo, useEffect, useRef } from "react";
import MenuItem from "./MenuItem";

interface SidebarProps {
  className?: string;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = memo(({ className, onClose }) => {
  const { menus, activeIndexes } = useMenu();
  const { setting } = useSetting();
  const navRef = useRef<HTMLElement>(null);

  // The menu is longer than most screens
  useEffect(() => {
    navRef.current
      ?.querySelector("[data-active=true]")
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndexes]);

  return (
    <div className={cn("flex h-full flex-col", className)}>
      {/* Header */}
      <header
        className={cn(
          "bg-card/50 flex h-16 items-center justify-between border-b px-4 backdrop-blur-sm lg:h-20",
        )}
      >
        {/* Logo Section */}
        <div
          className={cn(
            "logo flex h-full min-w-0 items-center gap-4 px-2 lg:px-1",
          )}
        >
          <Link href="/" aria-label="ZaaZ home">
            <Logo
              className="gap-4"
              textClassName={cn(
                "whitespace-nowrap",
                setting.sidebar === "compact" &&
                  "lg:hidden lg:group-hover/sidebar:block",
              )}
            />
          </Link>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={onClose}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-md",
            "hover:bg-muted/80 transition-all duration-200 active:scale-95",
            "text-muted-foreground hover:text-foreground",
            "lg:hidden",
          )}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </header>

      {/* Navigation Content */}
      <nav
        ref={navRef}
        className={cn(
          "flex-1 overflow-x-hidden overflow-y-auto",
          "scrollbar-thumb-muted scrollbar-thin scrollbar-track-transparent",
          "px-4 py-6",
        )}
      >
        <div className="space-y-2">
          {menus.map((menu, i) => (
            <MenuItem key={i} index={i} item={menu} />
          ))}
        </div>
      </nav>
    </div>
  );
});

Sidebar.displayName = "Sidebar";

export default Sidebar;
