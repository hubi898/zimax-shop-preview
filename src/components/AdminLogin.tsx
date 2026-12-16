"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const password = String(new FormData(event.currentTarget).get("password") || "");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      setError(response.status === 503 ? "Admin nije uključen. Podesite ADMIN_PASSWORD." : "Pogrešna lozinka.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form className="stack admin-login" onSubmit={onSubmit}>
      <h1>ZIMAX admin</h1>
      <p>Prijava za vlasnika prodavnice. Nalozi kupaca se ovde ne otvaraju.</p>
      <label>
        Lozinka
        <input name="password" type="password" required disabled={disabled} autoComplete="current-password" />
      </label>
      {disabled ? <p>ADMIN_PASSWORD nije podešen, pa je prijava ugašena.</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
      <button className="btn btn--accent" type="submit" disabled={disabled}>
        Prijavi se
      </button>
    </form>
  );
}
