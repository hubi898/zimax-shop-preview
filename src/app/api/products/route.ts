import { getProductsByIds } from "@/lib/catalog";
import { localeOf } from "@/lib/paths";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = localeOf(url.searchParams.get("locale") || "sr");
  const ids = (url.searchParams.get("ids") || "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isFinite(id))
    .slice(0, 12);
  return Response.json(await getProductsByIds(locale, ids));
}
