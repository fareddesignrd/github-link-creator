"use client";

import { useState } from "react";

export default function GeneratedLink({ label, description, value }: { label: string; description: string; value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }
  return <article className="link-card"><div><h3>{label}</h3><p>{description}</p></div><div className="link-row"><input readOnly value={value} aria-label={`Enlace ${label}`} /><div className="actions"><button className={copied ? "copied" : "secondary"} onClick={copy}>{copied ? "✓ Copiado" : "Copiar"}</button><a className="primary" href={value} target="_blank" rel="noreferrer">Abrir ↗</a></div></div></article>;
}
