// Editor de lista simples (destaques, estilos, cuidados): editar, ▲▼ para ordenar, remover e adicionar
export default function ListEditor({ items = [], fields, onChange, addLabel, itemLabel }) {
  const set = (i, k, v) => onChange(items.map((it, n) => (n === i ? { ...it, [k]: v } : it)))
  const move = (i, d) => {
    const j = i + d; if (j < 0 || j >= items.length) return
    const a = [...items];[a[i], a[j]] = [a[j], a[i]]; onChange(a)
  }
  const blank = Object.fromEntries(fields.map((f) => [f.key, '']))
  return (
    <div className="le">
      {items.map((it, i) => (
        <div key={i} className="le-row">
          <div className="le-fields">
            {fields.map((f) => (
              <label key={f.key} className={`field ${f.textarea ? 'le-wide' : ''}`}>
                <span>{f.label}</span>
                {f.textarea
                  ? <textarea aria-label={`${itemLabel} — ${f.label.toLowerCase()}`} value={it[f.key] || ''} onChange={(e) => set(i, f.key, e.target.value)} rows={3} />
                  : <input aria-label={`${itemLabel} — ${f.label.toLowerCase()}`} value={it[f.key] || ''} onChange={(e) => set(i, f.key, e.target.value)} />}
              </label>
            ))}
          </div>
          <div className="le-actions">
            <button type="button" onClick={() => move(i, -1)} aria-label="Subir">▲</button>
            <button type="button" onClick={() => move(i, 1)} aria-label="Descer">▼</button>
            <button type="button" className="adm-del" onClick={() => onChange(items.filter((_, n) => n !== i))} aria-label="Remover">✕</button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost" onClick={() => onChange([...items, blank])}>{addLabel}</button>
    </div>
  )
}
