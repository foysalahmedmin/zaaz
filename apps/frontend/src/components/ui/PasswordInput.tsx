"use client";

import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";
import { FormControl, type FormControlProps } from "./FormControl";

const PasswordInput: React.FC<FormControlProps> = ({ className, ...props }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <FormControl
        {...props}
        type={isVisible ? "text" : "password"}
        className={cn("pe-10", className)}
      />
      <button
        type="button"
        onClick={() => setIsVisible((prev) => !prev)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
        className="text-muted-foreground hover:text-foreground absolute inset-y-0 end-0 flex w-10 cursor-pointer items-center justify-center"
      >
        {isVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
};

export { PasswordInput };
