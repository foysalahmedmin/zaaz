"use client";

import { ResultCard } from "@/components/(client)/checkout-page/ResultCard";
import { Button } from "@/components/ui/Button";
import { CircleX } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const CheckoutCancelPage = () => {
  const searchParams = useSearchParams();
  const packageId = searchParams.get("package_id");
  const intervalId = searchParams.get("interval_id");

  return (
    <ResultCard
      icon={CircleX}
      title="Payment cancelled"
      description="You were not charged and no credits were added."
    >
      {packageId && (
        <Button asChild size="lg">
          <Link
            href={`/checkout?package_id=${packageId}&interval_id=${intervalId ?? ""}`}
          >
            Try again
          </Link>
        </Button>
      )}
      <Button asChild size="lg" variant="outline">
        <Link href="/pricing">See pricing</Link>
      </Button>
    </ResultCard>
  );
};

export default CheckoutCancelPage;
