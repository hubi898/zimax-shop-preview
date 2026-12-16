"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";

export function ShareRow({ label }: { label: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href), []);
  const share = encodeURIComponent(url || "");
  return (
    <div className="share">
      <span>{label}</span>
      <a href={url ? `https://www.facebook.com/sharer/sharer.php?u=${share}` : "#"} target="_blank" rel="noreferrer" aria-label="Facebook">
        <Icon name="facebook" size={14} />
      </a>
      <a href={url ? `https://twitter.com/intent/tweet?url=${share}` : "#"} target="_blank" rel="noreferrer" aria-label="X">
        <Icon name="x" size={14} />
      </a>
      <a href={url ? `mailto:?body=${share}` : "#"} aria-label="Email">
        <Icon name="mail" size={14} />
      </a>
    </div>
  );
}
