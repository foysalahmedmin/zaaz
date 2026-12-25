import { Button } from "@/components/ui/Button";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

export type TRowAction = {
  label: string;
  icon: LucideIcon;
  /** A page to open, instead of `onClick`. */
  href?: string;
  isNewTab?: boolean;
  onClick?: () => void;
  isDanger?: boolean;
  isDisabled?: boolean;
};

/** The icon buttons at the end of a table row. */
const RowActions = ({ actions }: { actions: (TRowAction | false)[] }) => (
  <div className="flex items-center gap-2">
    {actions.map((action) => {
      if (!action) return null;
      const { label, icon: ActionIcon, href, onClick } = action;

      return (
        <Button
          key={label}
          asChild={Boolean(href)}
          onClick={onClick}
          disabled={action.isDisabled}
          size="sm"
          variant="outline"
          shape="icon"
          title={label}
          aria-label={label}
          className={
            action.isDanger ? "[--accent:var(--destructive)]" : undefined
          }
        >
          {href ? (
            <Link
              href={href}
              {...(action.isNewTab && { target: "_blank", rel: "noreferrer" })}
            >
              <ActionIcon className="size-4" />
            </Link>
          ) : (
            <ActionIcon className="size-4" />
          )}
        </Button>
      );
    })}
  </div>
);

export default RowActions;
