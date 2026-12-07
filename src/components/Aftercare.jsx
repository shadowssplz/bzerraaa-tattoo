import './Aftercare.css'

// Cuidados pós-tatuagem em linha do tempo (textos editáveis em Ajustes)
export default function Aftercare({ items = [], alerta = '' }) {
  if (!items.length) return null
  return (
    <section id="cuidados" className="care wrap" aria-labelledby="care-title">
      <p className="eyebrow">Cuidados</p>
      <h2 id="care-title" className="section-title">Pós-tattoo</h2>
      <ol className="care-line">
        {items.map((c, i) => (
          <li key={i}>
            <span className="care-dot" aria-hidden="true" />
            <p className="care-when">{c.quando}</p>
            <p className="care-text">{c.texto}</p>
          </li>
        ))}
      </ol>
      {alerta && <p className="care-alert" role="note">⚠️ {alerta}</p>}
    </section>
  )
}
