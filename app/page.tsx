"use client";

import { useEffect, useMemo, useState } from "react";
import ConnectRepository from "@/components/ConnectRepository";
import FilePreview from "@/components/FilePreview";
import GeneratedLink from "@/components/GeneratedLink";
import PathInput from "@/components/PathInput";
import PrivateAssetResult from "@/components/PrivateAssetResult";
import RepositoryBrowser from "@/components/RepositoryBrowser";
import RepositoryConfig from "@/components/RepositoryConfig";
import { cleanPath, generateLinks, parseInput } from "@/lib/github-links";
import { loadRepositories, saveRepositories } from "@/lib/repositories-storage";
import type { ConnectedRepository, RepositoryConfig as Config, RepositoryDetails, RepositoryItem } from "@/types/github";

const INITIAL: Config = { owner: "", repository: "", branch: "main" };

export default function Home() {
  const [config, setConfig] = useState<Config>(INITIAL);
  const [input, setInput] = useState("");
  const [path, setPath] = useState("");
  const [detected, setDetected] = useState("");
  const [ready, setReady] = useState(false);
  const [repositories, setRepositories] = useState<ConnectedRepository[]>([]);
  const [activeId, setActiveId] = useState("");
  const [browserKey, setBrowserKey] = useState("");
  const [selectedSize, setSelectedSize] = useState<number | undefined>();

  useEffect(() => {
    const saved = localStorage.getItem("github-link-creator:repository");
    if (saved) { try { setConfig({ ...INITIAL, ...JSON.parse(saved) }); } catch { localStorage.removeItem("github-link-creator:repository"); } }
    setRepositories(loadRepositories());
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("github-link-creator:repository", JSON.stringify(config)); }, [config, ready]);
  useEffect(() => { if (ready) saveRepositories(repositories); }, [repositories, ready]);

  const errors = useMemo(() => ({ owner: !config.owner.trim() ? "El owner es requerido." : "", repository: !config.repository.trim() ? "El repositorio es requerido." : "", branch: !config.branch.trim() ? "La rama es requerida." : "" }), [config]);
  const pathError = input.trim() && !path ? "Introduce una ruta válida o una URL compatible." : !input.trim() ? "La ruta es requerida para generar enlaces." : "";
  const links = useMemo(() => generateLinks(config, path), [config, path]);
  const activeRepository = repositories.find(({ id }) => id === activeId);
  const isPrivate = Boolean(activeRepository?.private && activeRepository.owner === config.owner && activeRepository.repository === config.repository);

  function changeInput(value: string) {
    setInput(value);
    setSelectedSize(undefined);
    const parsed = parseInput(value);
    if (parsed) {
      setConfig({ owner: parsed.owner, repository: parsed.repository, branch: parsed.branch });
      setPath(cleanPath(parsed.path));
      setDetected(parsed.type === "github" ? "URL de GitHub detectada" : parsed.type === "raw" ? "URL GitHub Raw detectada" : "URL jsDelivr detectada");
    } else if (/^https?:\/\//i.test(value.trim())) { setPath(""); setDetected(""); }
    else { setPath(cleanPath(value)); setDetected(value.trim() ? "Ruta relativa detectada" : ""); }
  }

  function clear() { setInput(""); setPath(""); setDetected(""); setSelectedSize(undefined); }
  function activate(repository: ConnectedRepository) {
    setActiveId(repository.id); setConfig({ owner: repository.owner, repository: repository.repository, branch: repository.branch }); setBrowserKey(repository.id);
  }
  function connected(repository: RepositoryDetails) {
    const item: ConnectedRepository = { id: String(repository.id), owner: repository.owner, repository: repository.repository, branch: repository.defaultBranch, htmlUrl: repository.htmlUrl, connectedAt: new Date().toISOString(), private: repository.private, visibility: repository.visibility };
    setRepositories((current) => current.some(({ id }) => id === item.id) ? current.map((entry) => entry.id === item.id ? { ...entry, ...item, connectedAt: entry.connectedAt } : entry) : [...current, item]);
    activate(item);
  }
  function removeRepository(id: string) {
    setRepositories((current) => current.filter((repository) => repository.id !== id));
    if (activeId === id) { setActiveId(""); setBrowserKey(""); }
  }
  function selectFile(item: RepositoryItem) { setInput(item.path); setPath(item.path); setSelectedSize(item.size); setDetected("Archivo seleccionado desde el explorador"); }
  function changeBranch(branch: string) {
    setConfig((current) => ({ ...current, branch }));
    setRepositories((current) => current.map((repository) => repository.id === activeId ? { ...repository, branch } : repository));
  }
  return <main>
    <header><div className="brand-mark">G</div><div><h1>GitHub Link Creator</h1><p>Convierte rutas de GitHub en enlaces directos para tus proyectos.</p></div></header>
    <div className="shell">
      <aside className="active-repo"><div><span>Repositorio activo</span><strong>{config.owner.trim() || "OWNER"} / {config.repository.trim() || "REPOSITORY"}</strong>{activeRepository && <span className={`visibility-badge ${activeRepository.private ? "private" : "public"}`}>{activeRepository.private ? "Privado" : "Público"}</span>}</div><div><span>Rama</span><strong>{config.branch.trim() || "—"}</strong></div>{repositories.length > 1 && <label className="active-selector">Cambiar<select value={activeId} onChange={(event) => { const selected = repositories.find(({ id }) => id === event.target.value); if (selected) activate(selected); }}><option value="">Configuración manual</option>{repositories.map((repository) => <option key={repository.id} value={repository.id}>{repository.owner}/{repository.repository}</option>)}</select></label>}</aside>
      <div className="panel"><ConnectRepository manualConfig={config} onConnected={connected} />
        {repositories.length > 0 && <div className="connected-list"><h3>Repositorios conectados</h3>{repositories.map((repository) => <div className={`connected-row ${activeId === repository.id ? "active" : ""}`} key={repository.id}><button className="repo-main" onClick={() => activate(repository)}><strong>{repository.owner} / {repository.repository} <span className={`visibility-badge ${repository.private ? "private" : "public"}`}>{repository.private ? "Privado" : "Público"}</span></strong><span>{repository.branch}</span></button><a href={repository.htmlUrl} target="_blank" rel="noreferrer" aria-label={`Abrir ${repository.owner}/${repository.repository} en GitHub`}>Abrir ↗</a><button className="remove" onClick={() => removeRepository(repository.id)} aria-label={`Eliminar ${repository.owner}/${repository.repository}`}>Eliminar</button></div>)}</div>}
        <hr /><RepositoryConfig config={config} errors={errors} onChange={(key, value) => { setConfig((current) => ({ ...current, [key]: value })); if (key === "owner" || key === "repository") { setActiveId(""); setBrowserKey(""); } }} />
        {activeId && <><hr /><RepositoryBrowser config={config} reloadKey={browserKey} onBranchChange={changeBranch} onFileSelect={selectFile} /></>}
        <hr /><PathInput value={input} error={pathError} detected={detected} onChange={changeInput} onClear={clear} /><hr />
        {isPrivate && links ? <PrivateAssetResult config={config} path={path} size={selectedSize} /> : <><section aria-labelledby="results-title"><div className="section-heading"><span>3</span><div><h2 id="results-title">Enlaces generados</h2><p>Listos para usar en tus proyectos y campañas.</p></div></div>
          {links ? <div className="results"><GeneratedLink label="GitHub Raw" description="Enlace directo al archivo original." value={links.raw} /><GeneratedLink label="jsDelivr CDN" description="Entrega rápida mediante red CDN." value={links.cdn} /></div> : <div className="empty">Completa la configuración y añade una ruta válida para generar los enlaces.</div>}
        </section>
        {links && <><hr /><FilePreview path={path} rawUrl={links.raw} size={selectedSize} /></>}</>}
      </div>
    </div>
    <footer><span>Los repositorios conectados se guardan únicamente en este navegador.</span><span>GitHub Link Creator no modifica ni carga archivos en tus repositorios.</span></footer>
  </main>;
}
