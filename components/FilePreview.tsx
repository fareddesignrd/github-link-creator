"use client";

import { useEffect, useState } from "react";
import { getFileInfo, IMAGE_EXTENSIONS } from "@/lib/github-links";

export default function FilePreview({ path, rawUrl, size, privateFile = false }: { path: string; rawUrl: string; size?: number; privateFile?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [rawUrl]);
  const file = getFileInfo(path);
  const isImage = IMAGE_EXTENSIONS.has(file.extension);
  return <section aria-labelledby="preview-title">
    <div className="section-heading"><span>4</span><div><h2 id="preview-title">Vista previa del archivo</h2><p>Comprueba rápidamente el recurso generado.</p></div></div>
    <div className="preview">
      {isImage && !failed ? <img src={rawUrl} alt={`Vista previa de ${file.name}`} onError={() => setFailed(true)} /> : <div className="file-state"><div className="file-icon">{failed ? "!" : "·"}</div><strong>{file.name}</strong>{typeof size === "number" && <span>{size < 1024 ? `${size} B` : `${(size / 1024).toFixed(1)} KB`}</span>}<span>{failed ? `No se pudo cargar la imagen. Verifica ${privateFile ? "el acceso de la GitHub App" : "que el archivo y repositorio sean públicos"}.` : `Archivo ${file.extension.toUpperCase()} · Vista previa no disponible.`}</span></div>}
    </div>
  </section>;
}
