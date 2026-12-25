import { cn } from "@/lib/utils";
import type { TUser } from "@/types/user.type";
import getUserImage from "@/utils/getUserImage";
import React from "react";

type UserAvatarProps = {
  user: Pick<TUser, "name" | "image">;
  className?: string;
};

/** The picture of a user, or the first letter of the name. */
const UserAvatar: React.FC<UserAvatarProps> = ({ user, className }) => {
  const image = getUserImage(user.image);

  return (
    <span
      aria-hidden
      className={cn(
        "bg-muted text-foreground flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-semibold uppercase",
        className,
      )}
    >
      {image ? (
        <img src={image} alt="" className="size-full object-cover" />
      ) : (
        user.name?.charAt(0)
      )}
    </span>
  );
};

export default UserAvatar;
