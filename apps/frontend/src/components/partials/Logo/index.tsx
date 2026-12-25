import { cn } from "@/lib/utils";

const Logo = ({
  className,
  textClassName,
}: {
  className?: string;
  textClassName?: string;
}) => (
  <span className={cn("flex items-center gap-2", className)}>
    <span
      aria-hidden="true"
      className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-bold"
    >
      ZA
    </span>
    <span className={cn("text-foreground text-lg font-bold", textClassName)}>
      ZaaZ
    </span>
  </span>
);

export default Logo;
