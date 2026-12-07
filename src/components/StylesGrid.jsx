import { Link } from 'react-router'
import { publicUrl } from '../lib/api'
import './StylesGrid.css'

// Estilos que o Lucas faz; cada cartão usa uma foto do portfólio com a tag do estilo e leva ao orçamento
export default function StylesGrid({ items = [], portfolio = [] }) {
  if (!items.length) return null
  const usadas = new Set()
  const fotoDe = (nome) => {
    const tag = nome.toLowerCase()
    const f = portfolio.find((p) => (p.tags || []).includes(tag) && !usadas.has(p.id)) || portfolio.find((p) => (p.tags || []).includes(tag))
    if (f) usadas.add(f.id)
    return f
  }
  return (
    <section id="estilos" className="sty wrap" aria-labelledby="sty-title">
      <p className="eyebrow">O que eu faço</p>
      <h2 id="sty-title" className="section-title">Estilos</h2>
      <div className="sty-grid">
        {items.map((e) => {
          const f = fotoDe(e.nome)
          return (
            <article key={e.nome} className="sty-card">
              <div className="sty-img">{f ? <img src={publicUrl(f.image_path)} alt={`Exemplo de ${e.nome}`} loading="lazy" /> : <span aria-hidden="true">{e.nome[0]}</span>}</div>
              <div className="sty-body">
                <h3>{e.nome}</h3>
                <p>{e.texto}</p>
                <Link to={`/agendar?estilo=${encodeURIComponent(e.nome)}`} className="sty-cta">Orçamento →</Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
