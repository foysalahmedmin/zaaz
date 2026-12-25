"use client";

import UserAvatar from "@/components/partials/UserAvatar";
import { Dropdown } from "@/components/ui/Dropdown";
import useUser from "@/hooks/states/useUser";
import { logout } from "@/services/auth.service";
import { useQueryClient } from "@tanstack/react-query";
import { LayoutTemplate, LogOut, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

const itemClassName =
  "hover:bg-muted flex w-full cursor-pointer items-center gap-2 rounded-md px-4 py-2 text-sm";

const Profile: React.FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, clearUser } = useUser();
  const [isOpen, setIsOpen] = React.useState(false);

  if (!user.info) return null;

  const { name, email, role } = user.info;
  const close = () => setIsOpen(false);

  const handleLogout = async () => {
    // Ends the refresh cookie. Signing out must work offline too.
    await logout().catch(() => undefined);
    clearUser();
    queryClient.clear();
    router.replace("/signin");
  };

  return (
    <Dropdown side="bottom" isOpen={isOpen} setIsOpen={setIsOpen}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Account menu"
        className="flex cursor-pointer items-center gap-3 rounded-md"
      >
        <span className="hidden text-end md:block">
          <span className="block max-w-40 truncate text-sm font-semibold">
            {name}
          </span>
          <span className="text-muted-foreground block text-xs capitalize">
            {role.replace("-", " ")}
          </span>
        </span>
        <UserAvatar user={user.info} />
      </button>

      <Dropdown.Content className="start-auto end-0 mt-2 w-60">
        <div className="px-4 py-2">
          <div className="truncate text-sm font-medium">{name}</div>
          <div className="text-muted-foreground truncate text-xs">{email}</div>
        </div>
        <Dropdown.Separator />
        {role !== "user" && (
          <Link href="/admin" onClick={close} className={itemClassName}>
            <LayoutTemplate className="size-4" />
            Dashboard
          </Link>
        )}
        <Link href="/profile" onClick={close} className={itemClassName}>
          <User className="size-4" />
          Profile
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className={`${itemClassName} text-destructive hover:bg-destructive/10`}
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </Dropdown.Content>
    </Dropdown>
  );
};

export default Profile;
