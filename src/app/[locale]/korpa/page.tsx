import { CartView } from "@/components/CartView";
import { t } from "@/lib/i18n";
import { localeOf } from "@/lib/paths";

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  return (
    <div className="wrap page-block">
      <h1 className="page-title">{copy.cartTitle}</h1>
      <CartView locale={locale} copy={copy} />
    </div>
  );
}
