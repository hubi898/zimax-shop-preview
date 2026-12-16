import Link from "next/link";
import { statusLabel } from "@/lib/admin-labels";
import { db, one } from "@/lib/db";
import { gatewaySummary } from "@/lib/payments/quipu";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const orders = await one<{ n: number }>(`SELECT COUNT(*)::int AS n FROM orders`);
  const open = await one<{ n: number }>(
    `SELECT COUNT(*)::int AS n FROM orders WHERE status IN ('requested', 'awaiting_payment', 'paid')`,
  );
  const messages = await one<{ n: number }>(`SELECT COUNT(*)::int AS n FROM contact_messages WHERE handled = false`);
  const news = await one<{ n: number }>(`SELECT COUNT(*)::int AS n FROM newsletter_subscribers`);
  const gateway = gatewaySummary();

  return (
    <>
      <h1>Pregled</h1>
      <div className="admin-stats">
        <Link href="/admin/porudzbine">
          <b>{orders?.n ?? 0}</b>
          <span>porudžbina</span>
        </Link>
        <Link href="/admin/porudzbine">
          <b>{open?.n ?? 0}</b>
          <span>otvorenih</span>
        </Link>
        <Link href="/admin/poruke">
          <b>{messages?.n ?? 0}</b>
          <span>novih poruka</span>
        </Link>
        <Link href="/admin/newsletter">
          <b>{news?.n ?? 0}</b>
          <span>prijava na novosti</span>
        </Link>
      </div>
      <h2>Plaćanje</h2>
      <p>
        Režim je <strong>proba</strong>. Hosted stranica ProCredit / Quipu je ucrtana u tok, ali se veza ka banci ne otvara
        {gateway.mtlsReady ? ", iako su putanje sertifikata popunjene" : ""}. Visa, Mastercard i Dina bi išli preko 3-D Secure
        na stranici banke. Sada se ništa ne naplaćuje.
      </p>
      <p>
        <Link href="/admin/placanja">Plaćanja</Link>
      </p>
      {await recent(db)}
    </>
  );
}

async function recent(query: typeof db) {
  const rows = await query<{ id: number; public_code: string; status: string; total_gross: number; customer_name: string }>(
    `SELECT id, public_code, status, total_gross::float8 AS total_gross, customer_name
     FROM orders ORDER BY id DESC LIMIT 8`,
  );
  if (!rows.length) return <p>Još nema porudžbina.</p>;
  return (
    <>
      <h2>Poslednje porudžbine</h2>
      <table className="admin-table">
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <a href={`/admin/porudzbine/${row.id}`}>{row.public_code}</a>
              </td>
              <td>{row.customer_name}</td>
              <td>{statusLabel(row.status)}</td>
              <td>{Number(row.total_gross).toFixed(2)} RSD</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
