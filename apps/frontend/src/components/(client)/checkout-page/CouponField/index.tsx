"use client";

import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { X } from "lucide-react";
import React, { useState } from "react";

type CouponFieldProps = {
  /** The coupon in use, empty when there is none. */
  code: string;
  error?: string;
  isChecking: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
};

export const CouponField: React.FC<CouponFieldProps> = ({
  code,
  error,
  isChecking,
  onApply,
  onRemove,
}) => {
  const [value, setValue] = useState("");

  if (code && !error && !isChecking) {
    return (
      <div className="bg-muted flex items-center justify-between rounded-md py-1 ps-4 pe-1 text-sm">
        <span>
          Coupon <strong className="font-semibold">{code}</strong> applied
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          shape="icon"
          onClick={() => {
            setValue("");
            onRemove();
          }}
          aria-label="Remove coupon"
        >
          <X className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) onApply(value.trim());
      }}
    >
      <FormControl.Label htmlFor="coupon">Coupon code</FormControl.Label>
      <div className="flex gap-2">
        <FormControl
          id="coupon"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Optional"
          autoComplete="off"
          aria-invalid={Boolean(error)}
        />
        <Button
          type="submit"
          variant="outline"
          disabled={!value.trim()}
          isLoading={isChecking}
        >
          Apply
        </Button>
      </div>
      {error && <FormControl.Error role="alert">{error}</FormControl.Error>}
    </form>
  );
};
