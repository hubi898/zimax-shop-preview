import { cookies } from "next/headers";
import { CART_COOKIE, loadCart } from "@/lib/cart";
import { localeOf } from "@/lib/paths";

export async function GET(request: Request) {
  const locale = localeOf(new URL(request.url).searchParams.get("locale") || "sr");
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  return Response.json(await loadCart(locale, cartId));
}
