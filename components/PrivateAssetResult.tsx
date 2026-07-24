"use client";

import { useEffect, useState } from "react";
import FilePreview from "@/components/FilePreview";
import GeneratedLink from "@/components/GeneratedLink";
import type { RepositoryConfig } from "@/types/github";

type LinkState = { url: string; protected: boolean } | null;

export default function PrivateAssetResult({ config, path, size }: { config: RepositoryConfig; path: string; size?: number }) {
  const [link, setLink] = useState<LinkState>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLink(null);
    setError("");
    const params = new URLSearchParams({ owner: config.owner, repo: config.repository, branch: config.branch, path });
    fetch(`/api/github/file-link?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setLink({ url: `${window.location.origin}${data.path}`, protected: data.protected });
      })
      .catch((issue) => { if (issue.name !== "AbortError") setError(issue instanceof Error ? issue.message : "No se pudo generar el enlace privado."); });
    return () => controller.abort();
  }, [config.branch, config.owner, config.repository, path]);

  return <>
    <section aria-labelledby="private-result-title">
      <div className="section-heading"><span>3</span><div><h2 id="private-result-title">Enlace privado mediante GitHub Link Creator</h2><p>El archivo se sirve de forma segura a través de esta aplicación.</p></div></div>
      {error ? <div className="empty error">{error}</div> : !link ? <div className="empty">Generando enlace privado…</div> : <div className="results"><GeneratedLink label="Enlace privado" description={link.protected ? "Protegido mediante una firma de acceso." : "Acceso mediante la URL de la aplicación."} value={link.url} /><p className="private-warning">Este enlace publica el archivo mediante tu aplicación. Cualquier persona que tenga la URL podría abrirlo.{!link.protected && " Configura PRIVATE_ASSET_ACCESS_KEY para añadir protección adicional."}</p></div>}
    </section>
    {link && <><hr /><FilePreview path={path} rawUrl={link.url} size={size} privateFile /></>}
  </>;
}
