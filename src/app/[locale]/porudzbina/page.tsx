import { CheckoutForm } from "@/components/CheckoutForm";
import { getProduct } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { localeOf } from "@/lib/paths";
import { numberParam, oneParam } from "@/lib/request";

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = localeOf((await params).locale);
  const search = await searchParams;
  const copy = t(locale);
  const buyId = numberParam(oneParam(search.buy));
  const qty = Math.max(1, numberParam(oneParam(search.qty)) || 1);
  const found = buyId ? await getProduct(locale, buyId) : null;
  const buy = found?.product.orderable ? { product: found.product, qty } : null;

  return (
    <div className="wrap page-block">
      <h1 className="page-title">{copy.orderTitle}</h1>
      <CheckoutForm locale={locale} copy={copy} buy={buy} />
    </div>
  );
}
