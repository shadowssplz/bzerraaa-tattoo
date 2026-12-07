import './Highlights.css'

// Faixa logo abaixo do topo: destaques reais do Lucas (no lugar de "anos de carreira")
export default function Highlights({ items = [] }) {
  if (!items.length) return null
  return (
    <section className="hl" aria-label="Destaques">
      <ul className="wrap hl-in">
        {items.map((d, i) => (
          <li key={i}><strong>{d.valor}</strong><span>{d.legenda}</span></li>
        ))}
      </ul>
    </section>
  )
}
