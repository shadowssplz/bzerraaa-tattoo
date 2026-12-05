import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { listPortfolio, publicUrl } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import Lightbox from '../components/Lightbox'
import { SAMPLE_PORTFOLIO } from '../lib/samples'
import './Portfolio.css'

// Portfólio completo: filtro por tag + foto em tela cheia
export default function Portfolio() {
  const { data, loading, error } = useAsync(() => listPortfolio())
  const [tag, setTag] = useState('')
  const [open, setOpen] = useState(null)
  const items = data?.length ? data : (loading ? [] : SAMPLE_PORTFOLIO)
  const tags = useMemo(() => [...new Set(items.flatMap((i) => i.tags || []))].sort(), [items])
  const list = tag ? items.filter((i) => (i.tags || []).includes(tag)) : items
  return (
    <main className="wrap pf">
      <div className="glass pf-head">
        <p className="eyebrow">Portfólio</p>
        <h1 className="section-title">Trabalhos</h1>
      </div>
      {tags.length > 0 && (
        <div className="pf-tags">
          <button aria-pressed={!tag} onClick={() => setTag('')}>Todos</button>
          {tags.map((t) => <button key={t} aria-pressed={tag === t} onClick={() => setTag(t)}>{t}</button>)}
        </div>
      )}
      {error && <p className="error">Não deu para carregar as fotos agora.</p>}
      <ul className="pf-grid" aria-label="Trabalhos">
        {list.map((f) => (
          <li key={f.id}>
            <button onClick={() => setOpen(f)} aria-label={`Ampliar ${f.legenda || 'foto'}`}>
              <img src={publicUrl(f.image_path)} alt={f.legenda || 'Tatuagem do Bzerraaa'} loading="lazy" />
            </button>
            {f.legenda && <p>{f.legenda}</p>}
          </li>
        ))}
      </ul>
      <div className="pf-cta">
        <p>Curtiu algum? Manda a ideia que eu faço o orçamento.</p>
        <Link className="btn btn-red" to="/agendar">Agendar</Link>
      </div>
      <Lightbox src={open && publicUrl(open.image_path)} alt={open?.legenda} onClose={() => setOpen(null)} />
    </main>
  )
}
