import { useState } from 'react'
import { Link } from 'react-router'
import { publicUrl } from '../lib/api'
import { brl } from '../lib/normalize'
import './StickerSpotlight.css'

// No lugar do skate azul da Latexx: sticker em destaque, nome à esquerda, preço e compra à direita
export default function StickerSpotlight({ stickers, onAdd }) {
  const [i, setI] = useState(0)
  if (!stickers.length) return null
  const s = stickers[i % stickers.length]
  const go = (d) => setI((v) => (v + d + stickers.length) % stickers.length)
  return (
    <section className="spot wrap" aria-label="Stickers em destaque">
      <p className="eyebrow spot-eyebrow">Stickers disponíveis</p>
      <div className="spot-row">
        <div className="spot-left">
          <h3 className="spot-name">{s.nome}</h3>
          <p className="spot-kind">{s.tipo === 'cartela' ? 'Cartela' : 'Sticker individual'}{s.exemplo ? ' · exemplo' : ''}</p>
          <Link to="/stickers" className="spot-link">Ver todos</Link>
        </div>
        <div className="spot-center">
          <button className="spot-arrow" onClick={() => go(-1)} aria-label="Sticker anterior">‹</button>
          <img key={s.id} src={publicUrl(s.image_path)} alt={s.nome} className="spot-img" />
          <button className="spot-arrow" onClick={() => go(1)} aria-label="Próximo sticker">›</button>
        </div>
        <div className="spot-right">
          <p className="spot-price">{brl(s.preco)}</p>
          <span className="spot-line" aria-hidden="true" />
          {s.disponivel && !s.exemplo
            ? <button className="btn btn-blue" onClick={() => onAdd(s)}>Adicionar ao carrinho</button>
            : <span className="spot-soon">{s.exemplo ? 'Em breve' : 'Esgotado'}</span>}
          <span className="spot-diamond" aria-hidden="true" />
        </div>
      </div>
      <div className="spot-dots" aria-hidden="true">
        {stickers.map((x, n) => <span key={x.id} className={n === i % stickers.length ? 'on' : ''} />)}
      </div>
    </section>
  )
}
