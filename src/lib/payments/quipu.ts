import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import fs from "node:fs";

/** ISO 4217 numeric code for the Serbian dinar. Quipu amounts are minor units (paras). */
export const RSD_NUMERIC = "941";

export type PaymentResult = "approved" | "declined" | "cancelled";

export type QuipuStartPayload = {
  merchantId: string;
  terminalId: string;
  orderId: string;
  amount: string;
  currency: typeof RSD_NUMERIC;
  language: "sr" | "hu";
  returnUrl: string;
  signature: string;
};

const DRY_RUN_SECRET_FALLBACK = "zimax-dry-run-only";

export function paymentMode(): "dry_run" {
  return "dry_run";
}

export function minorUnits(amount: number) {
  return Math.round(Number(amount) * 100);
}

function drySecret() {
  return process.env.PAYMENTS_DRY_RUN_SECRET || DRY_RUN_SECRET_FALLBACK;
}

export function signDryRun(token: string, result: PaymentResult, amountMinor: number) {
  return createHmac("sha256", drySecret()).update(`${token}|${result}|${amountMinor}`).digest("hex");
}

export function verifyDryRun(token: string, result: PaymentResult, amountMinor: number, signature: string) {
  const expected = signDryRun(token, result, amountMinor);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function newPaymentToken() {
  return randomBytes(24).toString("hex");
}

/** Fields the live hosted page would receive. No network call is made. */
export function buildQuipuStartPayload(input: {
  orderCode: string;
  amountMinor: number;
  language: "sr" | "hu";
  returnUrl: string;
}): QuipuStartPayload {
  const fields = {
    merchantId: process.env.QUIPU_MERCHANT_ID || "",
    terminalId: process.env.QUIPU_TERMINAL_ID || "",
    orderId: input.orderCode,
    amount: String(input.amountMinor),
    currency: RSD_NUMERIC,
    language: input.language,
    returnUrl: input.returnUrl,
  };
  const canonical = [fields.merchantId, fields.terminalId, fields.orderId, fields.amount, fields.currency, fields.returnUrl].join("|");
  const secret = process.env.QUIPU_SIGNATURE_SECRET || "";
  const signature = secret ? createHmac("sha256", secret).update(canonical).digest("hex") : "";
  return { ...fields, currency: RSD_NUMERIC, signature };
}

export function mtlsMaterialPresent() {
  const cert = process.env.QUIPU_CERT_PATH || "";
  const key = process.env.QUIPU_KEY_PATH || "";
  const ca = process.env.QUIPU_CA_PATH || "";
  if (!cert || !key || !ca) return false;
  return [cert, key, ca].every((file) => {
    try {
      return fs.existsSync(file);
    } catch {
      return false;
    }
  });
}

/**
 * Live ProCredit/Quipu calls stay closed.
 * A real session would POST the hosted-page payload over HTTPS with a client certificate.
 * This function refuses before any socket is opened.
 */
export function openGatewayConnection(): never {
  throw new Error("Live ProCredit/Quipu is off. The shop does not open an mTLS connection to the bank.");
}

export function gatewaySummary() {
  return {
    provider: "Quipu",
    bank: "ProCredit",
    mode: paymentMode(),
    hostedPage: true,
    threeDSecure: "on the bank page, when live",
    cards: "Visa, Mastercard, Dina",
    currency: "RSD",
    currencyNumeric: RSD_NUMERIC,
    gatewayUrl: process.env.QUIPU_GATEWAY_URL || "",
    merchantId: process.env.QUIPU_MERCHANT_ID || "",
    terminalId: process.env.QUIPU_TERMINAL_ID || "",
    mtlsReady: mtlsMaterialPresent(),
    liveCalls: false,
  };
}
