"use client";

import { CouponField } from "@/components/(client)/checkout-page/CouponField";
import { OptionRow } from "@/components/(client)/checkout-page/OptionRow";
import { OrderCard } from "@/components/(client)/checkout-page/OrderCard";
import { ResultCard } from "@/components/(client)/checkout-page/ResultCard";
import Loader from "@/components/partials/Loader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useUserLocation } from "@/hooks/utils/useUserLocation";
import { validateCoupon } from "@/services/coupon.service";
import { fetchPublicPackages } from "@/services/package.service";
import { fetchPublicPaymentMethods } from "@/services/payment-method.service";
import { initiatePayment } from "@/services/payment-transaction.service";
import type { TCurrency, TPackagePriceItem } from "@/types/package.type";
import { formatPrice } from "@/utils/format";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQuery } from "@tanstack/react-query";
import { PackageX } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const CURRENCIES: TCurrency[] = ["USD", "BDT"];

const priceIn = (currency: TCurrency, item: TPackagePriceItem): number =>
  currency === "BDT" ? (item.price_bdt ?? item.price) : item.price;

const CheckoutPage = () => {
  const searchParams = useSearchParams();
  const packageId = searchParams.get("package_id");

  const [intervalId, setIntervalId] = useState(searchParams.get("interval_id"));
  const [optionId, setOptionId] = useState<string>();
  const [couponCode, setCouponCode] = useState("");

  const { isBangladesh, isLoading: isLocating } = useUserLocation();

  const packageQuery = useQuery({
    queryKey: ["public-packages", packageId],
    queryFn: () => fetchPublicPackages({ _id: packageId }),
    enabled: Boolean(packageId),
  });
  const methodsQuery = useQuery({
    queryKey: ["public-payment-methods"],
    queryFn: () => fetchPublicPaymentMethods({ sort: "sequence" }),
  });

  const pkg = packageQuery.data?.data?.[0];
  const price =
    pkg?.prices.find(({ interval }) => interval._id === intervalId) ??
    pkg?.prices.find(({ is_initial }) => is_initial) ??
    pkg?.prices[0];

  // A method that takes both currencies is offered once for each
  const options = (methodsQuery.data?.data ?? []).flatMap((method) =>
    CURRENCIES.filter((currency) => method.currencies.includes(currency)).map(
      (currency) => ({ id: `${method._id}:${currency}`, method, currency }),
    ),
  );
  const option =
    options.find(({ id }) => id === optionId) ??
    options.find(
      ({ currency }) => currency === (isBangladesh ? "BDT" : "USD"),
    ) ??
    options[0];
  const currency = option?.currency ?? "USD";

  // Asked again when the period or the currency changes: a coupon can have a
  // minimum purchase
  const couponQuery = useQuery({
    queryKey: ["coupon", couponCode, pkg?._id, price?.interval._id, currency],
    queryFn: () =>
      validateCoupon({
        code: couponCode,
        package: pkg!._id,
        interval: price!.interval._id,
        currency,
      }),
    enabled: Boolean(couponCode && pkg && price),
    retry: false,
  });

  const payment = useMutation({
    mutationFn: initiatePayment,
    onSuccess: ({ data }) => {
      const url = data?.redirect_url || data?.payment_url;
      if (url) window.location.href = url;
      else toast.error("The payment page could not be opened. Try again.");
    },
    onError: (error) =>
      toast.error(
        getErrorMessage(error, "The payment could not be started. Try again."),
      ),
  });

  // Coming back from the payment page with the browser's back button
  const { reset } = payment;
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [reset]);

  if (packageQuery.isLoading || methodsQuery.isLoading || isLocating) {
    return <Loader />;
  }

  if (packageQuery.isError || methodsQuery.isError) {
    return (
      <ResultCard
        icon={PackageX}
        title="The checkout could not be loaded"
        description="Check your connection and try again."
      >
        <Button
          size="lg"
          onClick={() => {
            packageQuery.refetch();
            methodsQuery.refetch();
          }}
        >
          Try again
        </Button>
      </ResultCard>
    );
  }

  if (!pkg || !price || pkg.is_initial) {
    return (
      <ResultCard
        icon={PackageX}
        title="This package is not for sale"
        description="Choose another one on the pricing page."
      >
        <Button asChild size="lg">
          <Link href="/pricing">See pricing</Link>
        </Button>
      </ResultCard>
    );
  }

  const subtotal = priceIn(currency, price);
  const couponError = couponQuery.isError
    ? getErrorMessage(couponQuery.error, "This coupon could not be checked.")
    : undefined;
  const discount = couponQuery.data?.data?.discount_amount ?? 0;
  const total = subtotal - discount;

  const pay = () => {
    if (!option) return;
    const query = `package_id=${pkg._id}&interval_id=${price.interval._id}`;
    payment.mutate({
      package: pkg._id,
      interval: price.interval._id,
      payment_method: option.method._id,
      currency,
      coupon: discount > 0 ? couponCode : undefined,
      return_url: `${window.location.origin}/checkout/success?${query}`,
      cancel_url: `${window.location.origin}/checkout/cancel?${query}`,
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 lg:px-6 lg:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>

      <div className="grid items-start gap-6 md:grid-cols-2">
        <OrderCard
          package={pkg}
          price={price}
          onIntervalChange={setIntervalId}
          showPrice={(item) => formatPrice(priceIn(currency, item), currency)}
        />

        <Card>
          <Card.Header className="border-b">
            <Card.Title>Payment</Card.Title>
          </Card.Header>
          <Card.Content className="space-y-6">
            {options.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No payment method is available right now. Please{" "}
                <Link href="/contact" className="text-foreground underline">
                  contact us
                </Link>
                .
              </p>
            ) : (
              <fieldset className="space-y-3">
                <legend className="mb-3 text-sm font-medium">Pay with</legend>
                {options.map(({ id, method, currency }) => (
                  <OptionRow
                    key={id}
                    name="payment-method"
                    title={method.name}
                    description={method.description}
                    value={currency}
                    isSelected={id === option?.id}
                    onSelect={() => setOptionId(id)}
                  />
                ))}
              </fieldset>
            )}

            <CouponField
              code={couponCode}
              error={couponError}
              isChecking={couponQuery.isFetching}
              onApply={(code) =>
                code === couponCode
                  ? couponQuery.refetch()
                  : setCouponCode(code)
              }
              onRemove={() => setCouponCode("")}
            />

            <dl className="space-y-2 border-t pt-6 text-sm tabular-nums">
              {discount > 0 && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd>{formatPrice(subtotal, currency)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Discount</dt>
                    <dd>−{formatPrice(discount, currency)}</dd>
                  </div>
                </>
              )}
              <div className="flex items-baseline justify-between">
                <dt className="font-medium">Total</dt>
                <dd className="text-2xl font-bold">
                  {formatPrice(total, currency)}
                </dd>
              </div>
            </dl>

            <div className="space-y-3">
              <Button
                size="lg"
                className="w-full"
                onClick={pay}
                disabled={!option || couponQuery.isFetching}
                isLoading={payment.isPending || payment.isSuccess}
              >
                {total > 0
                  ? `Pay ${formatPrice(total, currency)}`
                  : "Get it for free"}
              </Button>
              {option && total > 0 && (
                <p className="text-muted-foreground text-center text-sm">
                  You finish the payment on the {option.method.name} page.
                </p>
              )}
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;
