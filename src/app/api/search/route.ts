import { searchProducts } from "@/lib/catalog";
import { localeOf } from "@/lib/paths";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = localeOf(url.searchParams.get("locale") || "sr");
  const q = url.searchParams.get("q") || "";
  if (q.trim().length < 2) return Response.json([]);
  const products = await searchProducts(locale, q, 8);
  return Response.json(
    products.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      priceGross: product.priceGross,
      imageUrl: product.imageUrl,
      imageKey: product.imageKey,
    })),
  );
}
