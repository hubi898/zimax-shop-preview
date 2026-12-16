import Link from "next/link";
import { db } from "@/lib/db";
import { gatewaySummary } from "@/lib/payments/quipu";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const gateway = gatewaySummary();
  const rows = await db<{
    id: number;
    order_id: number;
    status: string;
    mode: string;
    amount: number;
    provider_ref: string;
    public_code: string;
  }>(
    `SELECT pay.id, pay.order_id, pay.status, pay.mode, pay.amount::float8 AS amount, pay.provider_ref, o.public_code
     FROM payments pay JOIN orders o ON o.id = pay.order_id
     ORDER BY pay.id DESC LIMIT 100`,
  );
  return (
    <>
      <h1>Plaćanja</h1>
      <p>
        {gateway.bank} / {gateway.provider}, hosted stranica, valuta {gateway.currency} ({gateway.currencyNumeric}). Režim:{" "}
        {gateway.mode}. Živi pozivi: ugašeni. mTLS sertifikati: {gateway.mtlsReady ? "putanje postoje" : "nisu podešene"}.
        Gateway URL: {gateway.gatewayUrl || "nije upisan"}. Trgovac: {gateway.merchantId || "nije upisan"}. Terminal:{" "}
        {gateway.terminalId || "nije upisan"}.
      </p>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Porudžbina</th>
            <th>Referenca</th>
            <th>Status</th>
            <th>Iznos</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/admin/porudzbine/${row.order_id}`}>{row.public_code}</Link>
              </td>
              <td>{row.provider_ref}</td>
              <td>
                {row.status} · {row.mode}
              </td>
              <td>{Number(row.amount).toFixed(2)} RSD</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <p>Nema pokušaja.</p> : null}
    </>
  );
}
