import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewsletterPage() {
  const rows = await db<{ email: string; locale: string; consent_marketing: boolean; created_at: string }>(
    `SELECT email, locale, consent_marketing, created_at FROM newsletter_subscribers ORDER BY id DESC LIMIT 500`,
  );
  return (
    <>
      <h1>Prijave na novosti</h1>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Jezik</th>
            <th>Marketing</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.email}>
              <td>{row.email}</td>
              <td>{row.locale}</td>
              <td>{row.consent_marketing ? "da" : "ne"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <p>Nema prijava.</p> : null}
    </>
  );
}
