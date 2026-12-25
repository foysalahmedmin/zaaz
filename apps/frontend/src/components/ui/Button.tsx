"use client";

import { cn } from "@/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type {
  ComponentProps,
  ElementType,
  ReactElement,
  ReactNode,
} from "react";
import { cloneElement, isValidElement } from "react";

type SupportedElements = "button" | "input" | "textarea" | "select" | "div";

type BaseProps<T extends ElementType = SupportedElements> = {
  as?: T | ElementType;
  asChild?: boolean;
  isLoading?: boolean;
  loadingClassName?: string;
  activeClassName?: string;
  children?: ReactNode;
} & ComponentProps<T>;

const buttonVariants = cva(
  "button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-none border border-transparent text-base leading-tight whitespace-nowrap transition-all duration-300 ease-in-out active:scale-95 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&.disabled]:pointer-events-none [&.disabled]:cursor-not-allowed [&.disabled]:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-accent text-accent-foreground hover:bg-accent/90",
        gradient:
          "bg-gradient-to-r from-primary to-secondary text-white border-transparent",
        outline:
          "border border-border text-current bg-transparent hover:border-accent hover:text-accent",
        ghost: "bg-transparent text-accent hover:bg-accent/5",
        link: "text-blue-500 hover:text-blue-700 underline",
        none: "",
      },
      size: {
        default: "h-10 px-4 text-sm",
        sm: "h-8 px-4 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        none: "",
      },
      shape: {
        default: "rounded-md",
        icon: "rounded-md aspect-square px-0",
        none: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
    },
  },
);

type ButtonProps = BaseProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    disabled?: boolean;
    isAnimation?: boolean;
  };

// Button Root Component
const ButtonRoot: React.FC<ButtonProps> = ({
  className = "primary",
  loadingClassName,
  variant,
  size,
  shape,
  as = "button",
  asChild = false,
  disabled = false,
  isLoading = false,
  isAnimation = false,
  children,
  ...props
}) => {
  const Comp = as as ElementType;
  const classes = cn(buttonVariants({ variant, size, shape, className }), {
    [cn("cursor-wait", loadingClassName)]: isLoading,
  });

  // The child becomes the button, so its whole area is clickable
  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>;
    return cloneElement(child, {
      ...props,
      className: cn(classes, child.props.className),
    });
  }

  return (
    <Comp
      data-as={as}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={classes}
      {...props}
    >
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </Comp>
  );
};

// Button Icon Component
const ButtonIcon: React.FC<ComponentProps<"span">> = ({
  className,
  children,
  ...props
}) => (
  <span className={cn("inline-flex items-center", className)} {...props}>
    {children}
  </span>
);

// Button Text Component
const ButtonText: React.FC<ComponentProps<"span">> = ({
  className,
  children,
  ...props
}) => (
  <span className={cn("truncate", className)} {...props}>
    {children}
  </span>
);

// Button Compound Component
const Button = Object.assign(ButtonRoot, {
  Icon: ButtonIcon,
  Text: ButtonText,
});

export { Button, buttonVariants, type ButtonProps };
