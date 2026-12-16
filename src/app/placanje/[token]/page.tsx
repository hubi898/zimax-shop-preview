import { notFound } from "next/navigation";
import { DryRunPay } from "@/components/DryRunPay";
import { loadPaymentPage } from "@/lib/payments/sessions";

export const dynamic = "force-dynamic";

export default async function DryRunPage({ params }: { params: Promise<{ token: string }> }) {
  const payment = await loadPaymentPage((await params).token);
  if (!payment) notFound();
  return (
    <DryRunPay
      token={payment.token}
      code={payment.code}
      amount={payment.amount}
      name={payment.name}
      signatures={payment.signatures}
      finished={payment.status === "pending" ? null : payment.status}
    />
  );
}
