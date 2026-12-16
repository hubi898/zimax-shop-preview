"use client";

import { FormEvent, useState } from "react";
import { formatPrice } from "@/lib/i18n";

type Signatures = { approved: string; declined: string; cancelled: string };

export function DryRunPay({
  token,
  code,
  amount,
  name,
  signatures,
  finished,
}: {
  token: string;
  code: string;
  amount: number;
  name: string;
  signatures: Signatures;
  finished: string | null;
}) {
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function send(result: keyof Signatures) {
    setPending(true);
    setError("");
    setNumber("");
    setExpiry("");
    setCvc("");
    const response = await fetch("/api/payments/dry-run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, result, signature: signatures[result] }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.redirectUrl) {
      setPending(false);
      setError("Proba nije završena. Pokušajte ponovo.");
      return;
    }
    window.location.assign(payload.redirectUrl);
  }

  function onPay(event: FormEvent) {
    event.preventDefault();
    const digits = number.replace(/\D/g, "");
    if (digits.length < 12 || expiry.trim().length < 4 || cvc.trim().length < 3) {
      setError("Unesite broj, datum i CVC. Podaci ostaju u pregledaču.");
      return;
    }
    const declined = digits.endsWith("0002");
    void send(declined ? "declined" : "approved");
  }

  if (finished) {
    return (
      <main className="pay">
        <p className="pay__banner">Proba je već završena ({finished}). Novac nije naplaćen.</p>
      </main>
    );
  }

  return (
    <main className="pay">
      <header className="pay__top">
        <strong>PROBA PLAĆANJA</strong>
        <span>ProCredit / Quipu</span>
      </header>
      <p className="pay__banner">
        Ovo nije stranica banke. Veza ka ProCredit / Quipu nije otvorena. Iznos se ne naplaćuje, a broj kartice se ne šalje i ne čuva.
      </p>
      <section className="pay__card">
        <p>
          Primalac: <strong>ZIMAX</strong>
        </p>
        <p>
          Porudžbina: <strong>{code}</strong>
        </p>
        <p>
          Platilac: {name}
        </p>
        <p className="pay__amount">{formatPrice(amount)}</p>
        <form onSubmit={onPay} autoComplete="off">
          <label>
            Broj kartice
            <input
              inputMode="numeric"
              autoComplete="off"
              placeholder="Samo proba, npr. 4111111111111111"
              value={number}
              onChange={(event) => setNumber(event.target.value)}
            />
          </label>
          <div className="pay__row">
            <label>
              Datum
              <input autoComplete="off" placeholder="MM/YY" value={expiry} onChange={(event) => setExpiry(event.target.value)} />
            </label>
            <label>
              CVC
              <input autoComplete="off" placeholder="123" value={cvc} onChange={(event) => setCvc(event.target.value)} />
            </label>
          </div>
          <p className="note">Broj koji se završava na 0002 simulira odbijenicu. Bilo koji drugi broj simulira uspeh.</p>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="btn btn--accent btn--block" type="submit" disabled={pending}>
            Plati (proba)
          </button>
        </form>
        <button type="button" className="btn btn--ghost btn--block" disabled={pending} onClick={() => void send("cancelled")}>
          Odustani
        </button>
      </section>
    </main>
  );
}
