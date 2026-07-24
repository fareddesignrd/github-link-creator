"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RepositoryConfig, RepositoryItem } from "@/types/github";

const formatSize = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;

export default function RepositoryBrowser({ config, reloadKey, onBranchChange, onFileSelect }: { config: RepositoryConfig; reloadKey: string; onBranchChange: (branch: string) => void; onFileSelect: (item: RepositoryItem) => void }) {
  const [branches, setBranches] = useState<string[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const [items, setItems] = useState<RepositoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [error, setError] = useState("");
  const cache = useRef(new Map<string, RepositoryItem[]>());
  const repoKey = `${config.owner}/${config.repository}`;

  const loadFolder = useCallback(async (path: string, force = false) => {
    const key = `${repoKey}@${config.branch}:${path}`;
    if (!force && cache.current.has(key)) { setItems(cache.current.get(key)!); setCurrentPath(path); setError(""); return; }
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ owner: config.owner, repository: config.repository, branch: config.branch, path });
      if (force) params.set("refresh", "1");
      const response = await fetch(`/api/github/contents?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const sorted = (data.items as RepositoryItem[]).sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1);
      cache.current.set(key, sorted); setItems(sorted); setCurrentPath(path);
    } catch (issue) { setItems([]); setError(issue instanceof Error ? issue.message : "No se pudo cargar la carpeta."); }
    finally { setLoading(false); }
  }, [config.branch, config.owner, config.repository, repoKey]);

  useEffect(() => {
    cache.current.clear(); setCurrentPath(""); setBranchesLoading(true); setBranches([]); setError("");
    const controller = new AbortController();
    const params = new URLSearchParams({ owner: config.owner, repository: config.repository });
    fetch(`/api/github/branches?${params}`, { signal: controller.signal }).then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); setBranches(data.branches); }).catch((issue) => { if (issue.name !== "AbortError") setError(issue.message); }).finally(() => setBranchesLoading(false));
    loadFolder("");
    return () => controller.abort();
  }, [config.owner, config.repository, repoKey, reloadKey, loadFolder]);

  const crumbs = useMemo(() => currentPath ? currentPath.split("/") : [], [currentPath]);
  function changeBranch(branch: string) { cache.current.clear(); setCurrentPath(""); setItems([]); onBranchChange(branch); }
  return <section className="browser" aria-labelledby="browser-title"><div className="browser-head"><div><h2 id="browser-title">Explorador del repositorio</h2><p>Navega por carpetas y selecciona un archivo.</p></div><label className="branch-select">Rama<select value={config.branch} onChange={(event) => changeBranch(event.target.value)} disabled={branchesLoading}>{branchesLoading ? <option>Cargando ramas…</option> : branches.map((branch) => <option key={branch}>{branch}</option>)}</select></label></div>
    <div className="browser-tools"><nav className="breadcrumbs" aria-label="Ruta actual"><button onClick={() => loadFolder("")}>Repositorio</button>{crumbs.map((crumb, index) => <span key={`${crumb}-${index}`}>/ <button onClick={() => loadFolder(crumbs.slice(0, index + 1).join("/"))}>{crumb}</button></span>)}</nav><div className="browser-actions"><button className="secondary" disabled={!currentPath || loading} onClick={() => loadFolder(crumbs.slice(0, -1).join("/"))}>↑ Subir un nivel</button><button className="secondary" disabled={loading} onClick={() => loadFolder(currentPath, true)}>↻ Actualizar</button></div></div>
    <div className="file-list" aria-live="polite">{loading ? <div className="empty">Cargando carpeta…</div> : error ? <div className="empty error">{error}</div> : !items.length ? <div className="empty">{currentPath ? "Esta carpeta está vacía." : "Este repositorio está vacío."}</div> : items.map((item) => <button className="file-row" key={item.path} onClick={() => item.type === "dir" ? loadFolder(item.path) : onFileSelect(item)} title={item.name}><span className={`item-icon ${item.type}`}>{item.type === "dir" ? "▰" : "▤"}</span><span className="item-name">{item.name}</span><span className="item-type">{item.type === "dir" ? "Carpeta" : "Archivo"}</span><span className="item-size">{item.type === "file" ? formatSize(item.size) : "—"}</span></button>)}</div>
  </section>;
}
