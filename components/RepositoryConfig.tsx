import type { RepositoryConfig as RepositoryConfigType } from "@/types/github";

type Props = { config: RepositoryConfigType; errors: Partial<Record<keyof RepositoryConfigType, string>>; onChange: (key: keyof RepositoryConfigType, value: string) => void };

export default function RepositoryConfig({ config, errors, onChange }: Props) {
  const fields: Array<{ key: keyof RepositoryConfigType; label: string; placeholder: string }> = [
    { key: "owner", label: "GitHub Owner", placeholder: "FaredDesign" },
    { key: "repository", label: "Repositorio", placeholder: "marketing-assets" },
    { key: "branch", label: "Rama", placeholder: "main" },
  ];
  return (
    <section aria-labelledby="repository-title">
      <div className="section-heading"><span>1</span><div><h2 id="repository-title">Configuración del repositorio</h2><p>Indica dónde está alojado el archivo.</p></div></div>
      <div className="field-grid">
        {fields.map(({ key, label, placeholder }) => <label key={key}>{label}<input value={config[key]} onChange={(event) => onChange(key, event.target.value)} placeholder={placeholder} aria-invalid={Boolean(errors[key])} />{errors[key] && <small className="error">{errors[key]}</small>}</label>)}
      </div>
    </section>
  );
}
