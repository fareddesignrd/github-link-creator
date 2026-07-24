"use client";

import { useState } from "react";
import { parseRepositoryReference } from "@/lib/repositories-storage";
import type { RepositoryConfig, RepositoryDetails } from "@/types/github";

export default function ConnectRepository({ manualConfig, onConnected }: { manualConfig: RepositoryConfig; onConnected: (repository: RepositoryDetails) => void }) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  async function connect(useManual = false) {
    const parsed = useManual ? { owner: manualConfig.owner.trim(), repository: manualConfig.repository.trim() } : parseRepositoryReference(value);
    if (!parsed) { setMessage("Usa owner/repositorio o una URL válida de github.com."); return; }
    if (!parsed.owner || !parsed.repository) { setMessage("Completa owner y repositorio antes de conectar."); return; }
    setLoading(true); setMessage("");
    try {
      const params = new URLSearchParams(parsed);
      const response = await fetch(`/api/github/repository?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onConnected(data); setValue(""); setMessage("Repositorio conectado correctamente.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo conectar con GitHub."); }
    finally { setLoading(false); }
  }
  return <section className="connect-box" aria-labelledby="connect-title"><div><h2 id="connect-title">Conectar repositorio</h2><p>Valida repositorios públicos o privados autorizados y detecta su rama predeterminada.</p></div><div className="connect-row"><input value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") connect(); }} placeholder="owner/repositorio o https://github.com/…" aria-label="Repositorio de GitHub" /><div className="connect-actions"><button className="primary" onClick={() => connect()} disabled={loading}>{loading ? "Conectando…" : "Conectar repositorio"}</button><button className="secondary" onClick={() => connect(true)} disabled={loading || !manualConfig.owner.trim() || !manualConfig.repository.trim()}>Usar campos</button></div></div>{message && <small className={message.includes("correctamente") ? "detected" : "error"}>{message}</small>}</section>;
}
