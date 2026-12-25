import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { DetailList } from "@/components/ui/DetailList";
import type { TPackageTransaction } from "@/services/package-transaction.service";
import type { TCreditsTransaction } from "@/types/credits-transaction.type";
import type {
  TPaymentTransaction,
  TPaymentTransactionStatus,
} from "@/types/payment-transaction.type";
import { formatDateTime, formatNumber, formatPrice } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import React from "react";

const STATUS_TONES: Record<TPaymentTransactionStatus, BadgeTone> = {
  success: "success",
  pending: "warning",
  failed: "danger",
  refunded: "neutral",
};

export const PaymentStatusBadge: React.FC<{
  status: TPaymentTransactionStatus;
}> = ({ status }) => (
  <Badge tone={STATUS_TONES[status]} className="capitalize">
    {status}
  </Badge>
);

/** "+500" or "−20" */
export const formatCreditsChange = ({
  type,
  credits,
}: TCreditsTransaction): string =>
  `${type === "increase" ? "+" : "−"}${formatNumber(credits)}`;

/** Where the credits came from or went to. */
export const getCreditsSource = ({
  increase_source,
  decrease_source,
}: TCreditsTransaction): string =>
  increase_source
    ? { payment: "Payment", bonus: "Bonus" }[increase_source]
    : (getRefName(decrease_source) ?? "Usage");

type DetailsProps<T> = {
  transaction: T;
  /** Also shows what only the team needs, such as gateway ids. */
  isAdmin?: boolean;
  className?: string;
};

export const PaymentTransactionDetails: React.FC<
  DetailsProps<TPaymentTransaction>
> = ({ transaction, isAdmin, className }) => {
  const { currency, discount_amount, coupon, gateway_fee } = transaction;

  return (
    <DetailList
      className={className}
      items={[
        { label: "Amount", value: formatPrice(transaction.amount, currency) },
        {
          label: "Status",
          value: <PaymentStatusBadge status={transaction.status} />,
        },
        {
          label: "Discount",
          value: discount_amount
            ? `${formatPrice(discount_amount, currency)}${
                typeof coupon === "object" ? `, coupon ${coupon.code}` : ""
              }`
            : undefined,
        },
        { label: "Package", value: getRefName(transaction.package) },
        { label: "Interval", value: getRefName(transaction.interval) },
        {
          label: "Payment method",
          value: getRefName(transaction.payment_method),
        },
        {
          label: "Created",
          value: formatDateTime(transaction.created_at),
        },
        {
          label: "Paid",
          value: transaction.paid_at && formatDateTime(transaction.paid_at),
        },
        {
          label: "Failed",
          value: transaction.failed_at && formatDateTime(transaction.failed_at),
        },
        {
          label: "Refunded",
          value:
            transaction.refunded_at && formatDateTime(transaction.refunded_at),
        },
        { label: "Transaction ID", value: transaction._id },
        ...(isAdmin
          ? [
              { label: "Customer", value: transaction.customer_name },
              {
                label: "Email",
                value: transaction.customer_email || transaction.email,
              },
              {
                label: "Gateway fee",
                value: gateway_fee && formatPrice(gateway_fee, currency),
              },
              { label: "Gateway status", value: transaction.gateway_status },
              {
                label: "Gateway transaction",
                value: transaction.gateway_transaction_id,
              },
              {
                label: "Gateway session",
                value: transaction.gateway_session_id,
              },
              { label: "Refund ID", value: transaction.refund_id },
              { label: "Mode", value: transaction.is_test ? "Test" : "Live" },
            ]
          : []),
        {
          label: "Failure reason",
          value: transaction.failure_reason,
          isWide: true,
        },
      ]}
    />
  );
};

export const CreditsTransactionDetails: React.FC<
  DetailsProps<TCreditsTransaction>
> = ({ transaction, isAdmin, className }) => {
  const { payment_transaction } = transaction;

  return (
    <DetailList
      className={className}
      items={[
        { label: "Credits", value: formatCreditsChange(transaction) },
        {
          label: transaction.type === "increase" ? "Source" : "Used for",
          value: getCreditsSource(transaction),
        },
        { label: "Interval", value: getRefName(transaction.interval) },
        { label: "Date", value: formatDateTime(transaction.created_at) },
        {
          label: "Payment",
          value:
            typeof payment_transaction === "object"
              ? payment_transaction?._id
              : payment_transaction,
        },
        { label: "Transaction ID", value: transaction._id },
        ...(isAdmin
          ? [
              { label: "Email", value: transaction.email },
              { label: "User ID", value: transaction.user },
              { label: "Usage key", value: transaction.usage_key },
            ]
          : []),
      ]}
    />
  );
};

export const PackageTransactionDetails: React.FC<
  DetailsProps<TPackageTransaction>
> = ({ transaction, isAdmin, className }) => (
  <DetailList
    className={className}
    items={[
      { label: "Package", value: getRefName(transaction.package) },
      { label: "Interval", value: getRefName(transaction.interval) },
      { label: "Credits", value: `+${formatNumber(transaction.credits)}` },
      {
        label: "Source",
        value: (
          <span className="capitalize">{transaction.increase_source}</span>
        ),
      },
      { label: "Date", value: formatDateTime(transaction.created_at) },
      { label: "Payment", value: transaction.payment_transaction },
      { label: "Transaction ID", value: transaction._id },
      ...(isAdmin
        ? [
            { label: "Customer", value: getRefName(transaction.user) },
            { label: "Email", value: transaction.email },
          ]
        : []),
    ]}
  />
);
