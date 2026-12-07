import { Link } from 'react-router'
import { listFlashes, publicUrl } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { brl } from '../lib/normalize'
import './FlashesSection.css'

// Flashes e desenhos disponíveis: "Quero esse" abre o pedido de agendamento já com o flash escolhido
export default function FlashesSection({ settings }) {
  const { data } = useAsync(() => listFlashes())
  const items = (data || []).filter((f) => f.status !== 'tatuado')
  if (!items.length) return null
  const precoBase = (settings.preco_flash || '').replace(/^Flashes\s+/i, '') || 'consulte o valor'
  return (
    <section id="flashes" className="fls wrap" aria-labelledby="fls-title">
      <p className="eyebrow">Disponíveis</p>
      <h2 id="fls-title" className="section-title">Flashes & desenhos</h2>
      <p className="fls-sub">Desenhos meus prontos para tatuar. Cada flash é tatuado uma vez só: escolheu, garante com o sinal.</p>
      <div className="fls-grid">
        {items.map((f) => (
          <article key={f.id} className={`fls-card ${f.status === 'reservado' ? 'is-res' : ''}`}>
            <div className="fls-img"><img src={publicUrl(f.image_path)} alt={f.nome} loading="lazy" /></div>
            <div className="fls-body">
              <h3>{f.nome}</h3>
              <p className="fls-price">{f.preco ? brl(f.preco) : precoBase}{f.tamanho ? ` · ${f.tamanho}` : ''}</p>
              {f.status === 'reservado'
                ? <span className="fls-tag">Reservado</span>
                : <Link className="btn btn-red fls-cta" to={`/agendar?flash=${f.id}`}>Quero esse</Link>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
