"use client";

import { FormEvent, useState } from "react";
import { messages, type Locale } from "@/lib/i18n";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function ContactForm({
  locale,
  copy,
  kind,
  success,
}: {
  locale: Locale;
  copy: Copy;
  kind: "contact" | "complaint";
  success: string;
}) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") {
      setError("");
      setDone(true);
      return;
    }
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        locale,
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        message: form.get("message"),
        consent: form.get("consent") === "on",
      }),
    });
    if (!response.ok) {
      setError(copy.required);
      return;
    }
    setDone(true);
    event.currentTarget.reset();
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <label>
        {copy.fullName}
        <input name="name" required />
      </label>
      <label>
        {copy.email}
        <input name="email" type="email" required />
      </label>
      <label>
        {copy.phone}
        <input name="phone" />
      </label>
      <label>
        {copy.message}
        <textarea name="message" required />
      </label>
      <label className="check">
        <input name="consent" type="checkbox" required />
        <span>{copy.consent}</span>
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      {done ? <p>{process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1" ? copy.previewNotice : success}</p> : null}
      <button className="btn btn--accent" type="submit">
        {copy.send}
      </button>
    </form>
  );
}
