import { useState } from 'react'
import { Link } from 'react-router'
import { publicUrl } from '../lib/api'
import Lightbox from './Lightbox'
import './PortfolioMosaic.css'

// Mosaico estilo "Selected content" da Latexx: até 7 fotos + um bloco azul de chamada
export default function PortfolioMosaic({ items, agendaAberta }) {
  const [open, setOpen] = useState(null)
  // 7+ fotos: mosaico completo; menos que isso: versão compacta (4 fotos), sem buracos na grade
  const full = items.length >= 7
  const fotos = items.slice(0, full ? 7 : 4)
  return (
    <section className="mosaic-sec wrap" aria-label="Trabalhos recentes">
      <div className="mosaic-head">
        <p className="eyebrow">Trabalhos recentes</p>
        <Link to="/portfolio" className="mosaic-all">Ver portfólio completo →</Link>
      </div>
      <div className={`mosaic ${full ? '' : 'mosaic-compact'}`}>
        {fotos.map((f, i) => (
          <button key={f.id} className={`tile t${i + 1}`} onClick={() => setOpen(f)}>
            <img src={publicUrl(f.image_path)} alt={f.legenda || 'Tatuagem do Bzerraaa'} loading="lazy" />
            {f.legenda && <span className="tile-cap">{f.legenda}</span>}
          </button>
        ))}
        <Link to="/agendar" className="tile tile-blue">
          <span className="tile-blue-k">{agendaAberta ? 'Agenda aberta' : 'Lista de espera'}</span>
          <span className="tile-blue-t">Manda tua ideia e eu faço o orçamento</span>
          <span className="tile-blue-a">Pedir orçamento →</span>
        </Link>
      </div>
      <Lightbox src={open && publicUrl(open.image_path)} alt={open?.legenda} onClose={() => setOpen(null)} />
    </section>
  )
}
