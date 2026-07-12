"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="status-page"><section className="status-card"><div className="status-code">!</div><h1>Algo salió mal</h1><p>No pudimos completar la operación. Puedes intentarlo nuevamente.</p><button className="primary" onClick={reset}>Reintentar</button></section></main>;
}
