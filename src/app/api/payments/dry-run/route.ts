import { completeDryRun } from "@/lib/payments/sessions";
import type { PaymentResult } from "@/lib/payments/quipu";

const results = new Set(["approved", "declined", "cancelled"]);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || "cardNumber" in body || "pan" in body || "cvc" in body || "cvv" in body) {
    return Response.json({ error: "card_data_refused" }, { status: 400 });
  }
  const result = String(body.result || "");
  if (!results.has(result)) return Response.json({ error: "invalid" }, { status: 400 });
  const outcome = await completeDryRun(String(body.token || ""), result as PaymentResult, String(body.signature || ""));
  if (!outcome.ok) return Response.json(outcome, { status: 400 });
  return Response.json(outcome);
}
