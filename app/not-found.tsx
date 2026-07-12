import Link from "next/link";

export default function NotFound() {
  return <main className="status-page"><section className="status-card"><div className="status-code">404</div><h1>Página no encontrada</h1><p>La dirección que buscas no existe o fue movida.</p><Link className="primary" href="/">Volver al inicio</Link></section></main>;
}
