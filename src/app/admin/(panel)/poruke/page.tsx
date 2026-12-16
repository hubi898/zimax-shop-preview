import { MessageHandled } from "@/components/AdminActions";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const rows = await db<{
    id: number;
    kind: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    handled: boolean;
    created_at: string;
  }>(
    `SELECT id, kind, name, email, phone, message, handled, created_at
     FROM contact_messages ORDER BY handled ASC, id DESC LIMIT 200`,
  );
  return (
    <>
      <h1>Poruke</h1>
      {rows.map((row) => (
        <article key={row.id} className="admin-card">
          <p>
            <strong>{row.name}</strong> · {row.kind} · {row.handled ? "rešeno" : "novo"}
          </p>
          <p>
            {row.email} {row.phone ? `· ${row.phone}` : ""}
          </p>
          <p>{row.message}</p>
          <MessageHandled id={row.id} handled={row.handled} />
        </article>
      ))}
      {rows.length === 0 ? <p>Nema poruka.</p> : null}
    </>
  );
}
