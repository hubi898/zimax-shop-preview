import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "zimax_admin";

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function sign(payload: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD || "").update(payload).digest("hex");
}

export function adminSessionValue() {
  const payload = `v1.${Date.now() + 1000 * 60 * 60 * 24 * 7}`;
  return `${payload}.${sign(payload)}`;
}

export function adminSessionValid(token: string | undefined) {
  if (!token || !adminConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = sign(payload);
  const left = Buffer.from(parts[2]);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
  return Number(parts[1]) > Date.now();
}

export async function isAdmin() {
  return adminSessionValid((await cookies()).get(ADMIN_COOKIE)?.value);
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  const left = Buffer.from(input);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
