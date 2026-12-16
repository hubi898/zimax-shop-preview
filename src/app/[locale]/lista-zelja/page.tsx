import { SavedList } from "@/components/SavedList";
import { t } from "@/lib/i18n";
import { localeOf } from "@/lib/paths";

export default async function WishPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  return (
    <div className="wrap page-block">
      <h1 className="page-title">{copy.wishlist}</h1>
      <SavedList locale={locale} copy={copy} mode="wish" />
    </div>
  );
}
