type Props = { value: string; error?: string; detected?: string; onChange: (value: string) => void; onClear: () => void };

export default function PathInput({ value, error, detected, onChange, onClear }: Props) {
  return <section aria-labelledby="path-title">
    <div className="section-heading"><span>2</span><div><h2 id="path-title">Ruta o URL del archivo</h2><p>Pega una ruta relativa o un enlace compatible.</p></div></div>
    <label className="path-label">Ruta o URL
      <textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder="assets/campaigns/banner.jpg o https://github.com/…" rows={3} aria-invalid={Boolean(error)} />
    </label>
    <div className="input-footer"><div>{error ? <small className="error">{error}</small> : detected ? <small className="detected">✓ {detected}</small> : <small>Compatible con GitHub, Raw y jsDelivr.</small>}</div><button className="secondary" onClick={onClear} disabled={!value}>Limpiar</button></div>
  </section>;
}
