"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="admin-link"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.push("/admin/login");
        router.refresh();
      }}
    >
      Odjava
    </button>
  );
}

export function OrderStatusForm({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaved(false);
    const response = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: value }),
    });
    if (response.ok) {
      setSaved(true);
      router.refresh();
    }
  }

  return (
    <div className="admin-status">
      <select value={value} onChange={(event) => setValue(event.target.value)}>
        <option value="requested">Zahtev</option>
        <option value="awaiting_payment">Čeka plaćanje</option>
        <option value="paid">Plaćeno (proba)</option>
        <option value="declined">Odbijeno (proba)</option>
        <option value="confirmed">Potvrđeno</option>
        <option value="cancelled">Otkazano</option>
      </select>
      <button type="button" className="btn btn--accent" onClick={save}>
        Sačuvaj
      </button>
      {saved ? <span>Sačuvano.</span> : null}
    </div>
  );
}

export function MessageHandled({ id, handled }: { id: number; handled: boolean }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn--ghost"
      onClick={async () => {
        await fetch("/api/admin/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, handled: !handled }),
        });
        router.refresh();
      }}
    >
      {handled ? "Vrati u nove" : "Označi kao rešeno"}
    </button>
  );
}
