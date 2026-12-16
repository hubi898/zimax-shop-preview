import Link from "next/link";
import { db } from "@/lib/db";
import { statusLabel } from "@/lib/admin-labels";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const rows = await db<{
    id: number;
    public_code: string;
    status: string;
    payment_method: string;
    customer_name: string;
    city: string;
    total_gross: number;
    created_at: string;
  }>(
    `SELECT id, public_code, status, payment_method, customer_name, city, total_gross::float8 AS total_gross, created_at
     FROM orders ORDER BY id DESC LIMIT 200`,
  );
  return (
    <>
      <h1>Porudžbine</h1>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Broj</th>
            <th>Kupac</th>
            <th>Grad</th>
            <th>Status</th>
            <th>Plaćanje</th>
            <th>Iznos</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/admin/porudzbine/${row.id}`}>{row.public_code}</Link>
              </td>
              <td>{row.customer_name}</td>
              <td>{row.city}</td>
              <td>{statusLabel(row.status)}</td>
              <td>{row.payment_method === "card" ? "Kartica (proba)" : "Zahtev"}</td>
              <td>{Number(row.total_gross).toFixed(2)} RSD</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <p>Nema porudžbina.</p> : null}
    </>
  );
}
