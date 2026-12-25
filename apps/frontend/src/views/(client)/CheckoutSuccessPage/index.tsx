"use client";

import { ResultCard } from "@/components/(client)/checkout-page/ResultCard";
import { Button } from "@/components/ui/Button";
import { fetchPublicPackages } from "@/services/package.service";
import { verifyPayment } from "@/services/payment-transaction.service";
import { formatNumber, formatPrice } from "@/utils/format";
import getErrorMessage from "@/utils/getErrorMessage";
import { useQuery } from "@tanstack/react-query";
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const MAX_CHECKS = 10;
const CHECK_INTERVAL = 3000;

const ProfileLink = () => (
  <Button asChild size="lg" variant="outline">
    <Link href="/profile">Go to profile</Link>
  </Button>
);

const CheckoutSuccessPage = () => {
  const searchParams = useSearchParams();
  const transactionId = searchParams.get("transaction_id");
  const packageId = searchParams.get("package_id");
  const intervalId = searchParams.get("interval_id");

  // The address alone proves nothing: the server asks the gateway each time
  const payment = useQuery({
    queryKey: ["payment-verification", transactionId],
    queryFn: () => verifyPayment(transactionId!),
    enabled: Boolean(transactionId),
    refetchInterval: ({ state }) =>
      state.data?.data?.status === "pending" &&
      state.dataUpdateCount < MAX_CHECKS
        ? CHECK_INTERVAL
        : false,
    refetchOnWindowFocus: false,
  });

  const { data: packages } = useQuery({
    queryKey: ["public-packages", packageId],
    queryFn: () => fetchPublicPackages({ _id: packageId }),
    enabled: Boolean(packageId),
  });

  if (!transactionId || payment.isError) {
    return (
      <ResultCard
        icon={CircleAlert}
        title="This payment could not be checked"
        description={getErrorMessage(
          payment.error,
          "Your profile lists every payment. Contact us if yours is missing.",
        )}
      >
        {transactionId && (
          <Button size="lg" onClick={() => payment.refetch()}>
            Check again
          </Button>
        )}
        <ProfileLink />
      </ResultCard>
    );
  }

  const { status, transaction } = payment.data?.data ?? {};

  if (status === "success" && transaction) {
    const pkg = packages?.data?.[0];
    const price = pkg?.prices.find(
      ({ interval }) => interval._id === intervalId,
    );

    return (
      <ResultCard
        icon={CircleCheck}
        iconClassName="text-success"
        title="Payment received"
        description="The credits are in your wallet."
        details={[
          ...(pkg && price
            ? [
                {
                  label: "Package",
                  value: `${pkg.name}, ${price.interval.name}`,
                },
                { label: "Credits", value: formatNumber(price.credits) },
              ]
            : []),
          {
            label: "Paid",
            value: formatPrice(transaction.amount, transaction.currency),
          },
          { label: "Transaction", value: transaction._id },
        ]}
      >
        <Button asChild size="lg">
          <Link href="/profile">Go to profile</Link>
        </Button>
      </ResultCard>
    );
  }

  if (status === "failed" || status === "refunded") {
    return (
      <ResultCard
        icon={CircleX}
        iconClassName="text-destructive"
        title={
          status === "failed" ? "Payment not completed" : "Payment refunded"
        }
        description={
          status === "failed"
            ? "No credits were added. You can try again or use another method."
            : "This payment was sent back to you."
        }
      >
        <Button asChild size="lg">
          <Link
            href={
              packageId
                ? `/checkout?package_id=${packageId}&interval_id=${intervalId ?? ""}`
                : "/pricing"
            }
          >
            {packageId ? "Try again" : "See pricing"}
          </Link>
        </Button>
        <ProfileLink />
      </ResultCard>
    );
  }

  if (status === "pending") {
    return (
      <ResultCard
        icon={Clock}
        title="Waiting for the payment provider"
        description="This can take a few minutes. You can close this page: the credits are added as soon as the payment is confirmed."
      >
        <Button
          size="lg"
          onClick={() => payment.refetch()}
          isLoading={payment.isFetching}
        >
          Check again
        </Button>
        <ProfileLink />
      </ResultCard>
    );
  }

  return (
    <ResultCard
      icon={Loader2}
      iconClassName="animate-spin"
      title="Checking your payment"
      description="This usually takes a few seconds."
    />
  );
};

export default CheckoutSuccessPage;
