import { db, one } from "@/lib/db";
import type { Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { newPaymentToken, signDryRun, verifyDryRun, type PaymentResult, minorUnits, openGatewayConnection, paymentMode } from "@/lib/payments/quipu";

export async function startCardPayment(order: { id: number; code: string; total: number; locale: Locale }) {
  if (paymentMode() !== "dry_run") openGatewayConnection();
  const token = newPaymentToken();
  const amountMinor = minorUnits(order.total);
  const providerRef = `DRY-${order.code}`;
  await db(
    `INSERT INTO payments (order_id, provider, mode, status, amount, currency, amount_minor, token, provider_ref)
     VALUES ($1, 'quipu', 'dry_run', 'pending', $2, 'RSD', $3, $4, $5)`,
    [order.id, order.total, amountMinor, token, providerRef],
  );
  await db(`UPDATE orders SET status = 'awaiting_payment', payment_method = 'card' WHERE id = $1`, [order.id]);
  return { token, redirectUrl: `/placanje/${token}` };
}

export async function loadPaymentPage(token: string) {
  const row = await one<{
    token: string;
    status: string;
    amount: number;
    amount_minor: number;
    public_code: string;
    locale: string;
    customer_name: string;
    result_code: string;
  }>(
    `SELECT pay.token, pay.status, pay.amount::float8 AS amount, pay.amount_minor,
            o.public_code, o.locale, o.customer_name, pay.result_code
     FROM payments pay
     JOIN orders o ON o.id = pay.order_id
     WHERE pay.token = $1 AND pay.mode = 'dry_run'`,
    [token],
  );
  if (!row) return null;
  const amountMinor = Number(row.amount_minor);
  return {
    token: row.token,
    status: row.status,
    amount: Number(row.amount),
    code: row.public_code,
    locale: (row.locale === "hu" ? "hu" : "sr") as Locale,
    name: row.customer_name,
    result: row.result_code,
    signatures: {
      approved: signDryRun(row.token, "approved", amountMinor),
      declined: signDryRun(row.token, "declined", amountMinor),
      cancelled: signDryRun(row.token, "cancelled", amountMinor),
    },
  };
}

export async function completeDryRun(token: string, result: PaymentResult, signature: string) {
  const row = await one<{ id: number; order_id: number; status: string; amount_minor: number; locale: string; public_code: string }>(
    `SELECT pay.id, pay.order_id, pay.status, pay.amount_minor, o.locale, o.public_code
     FROM payments pay JOIN orders o ON o.id = pay.order_id
     WHERE pay.token = $1 AND pay.mode = 'dry_run'`,
    [token],
  );
  if (!row) return { ok: false as const, error: "missing" };
  if (!verifyDryRun(token, result, Number(row.amount_minor), signature)) return { ok: false as const, error: "signature" };
  const locale: Locale = row.locale === "hu" ? "hu" : "sr";
  if (row.status === "pending") {
    const orderStatus = result === "approved" ? "paid" : result === "declined" ? "declined" : "awaiting_payment";
    await db(`UPDATE payments SET status = $2, result_code = $2, updated_at = now() WHERE id = $1`, [row.id, result]);
    await db(`UPDATE orders SET status = $2 WHERE id = $1`, [row.order_id, orderStatus]);
  }
  const payment = result === "approved" ? "approved" : result === "declined" ? "declined" : "cancelled";
  const redirectUrl = `${paths.thanks[locale]}?code=${encodeURIComponent(row.public_code)}&payment=${payment}`;
  return { ok: true as const, redirectUrl };
}
