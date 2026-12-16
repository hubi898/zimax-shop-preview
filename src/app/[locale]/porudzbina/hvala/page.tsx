import Link from "next/link";
import { t } from "@/lib/i18n";
import { localeOf, paths } from "@/lib/paths";
import { oneParam } from "@/lib/request";

export default async function ThanksPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = localeOf((await params).locale);
  const search = await searchParams;
  const code = oneParam(search.code) || "";
  const payment = oneParam(search.payment) || "";
  const copy = t(locale);
  const paymentLine =
    payment === "approved" ? copy.paymentApproved : payment === "declined" ? copy.paymentDeclined : payment === "cancelled" ? copy.paymentCancelled : "";
  return (
    <div className="wrap page-block prose">
      <h1>{copy.orderSuccess}</h1>
      {code ? (
        <p>
          {copy.orderCode}: <strong>{code}</strong>
        </p>
      ) : null}
      {paymentLine ? <p>{paymentLine}</p> : <p>{copy.orderNote}</p>}
      <Link className="btn btn--accent" href={paths.home[locale]}>
        {copy.backHome}
      </Link>
    </div>
  );
}
