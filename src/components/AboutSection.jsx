import { Link } from 'react-router'
import { publicUrl } from '../lib/api'
import './AboutSection.css'

/**
 * Separa o texto de apresentação em [frase grande, texto menor].
 * - Com linha em branco: o 1º parágrafo é a frase grande.
 * - Sem linha em branco: junta frases até a frase grande ter pelo menos 60 letras.
 */
export function splitAbout(texto = '') {
  const t = (texto || '').trim()
  if (!t) return ['', '']
  const blocos = t.split(/\n\s*\n/)
  if (blocos.length > 1) return [blocos[0].trim(), blocos.slice(1).join('\n\n').trim()]
  const frases = t.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) || [t]
  let lead = ''
  let i = 0
  while (i < frases.length && lead.trim().length < 60) lead += frases[i++]
  return [lead.trim(), frases.slice(i).join('').trim()]
}

// "Quem sou eu": etiqueta pequena com traço vermelho, frase grande, texto menor e botão de contorno.
// A foto do Lucas fica numa coluna estreita à direita.
export default function AboutSection({ settings: s }) {
  const foto = s.sobre_foto ? publicUrl(s.sobre_foto) : '/art/flash-crisantemo.webp'
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.endereco || '')}`
  const [lead, resto] = splitAbout(s.sobre_texto)
  return (
    <section id="quem-sou-eu" className="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="about-head">
          <h2 id="about-title" className="about-eyebrow">{s.sobre_titulo || 'Quem sou eu'}</h2>
          <span className="about-rule" aria-hidden="true" />
        </div>
        <div className="about-grid">
          <div className="about-copy">
            {lead && <p className="about-lead">{lead}</p>}
            {resto && resto.split(/\n\s*\n/).map((p) => <p key={p} className="about-text">{p}</p>)}
            {s.estilos?.length > 0 && <p className="about-meta">{s.estilos.join(' · ')}</p>}
            <Link className="about-cta" to="/agendar">
              <span>Pedir orçamento</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <figure className="about-pic">
            <img src={foto} alt="Lucas Bezerra, o Bzerraaa" className={s.sobre_foto ? 'is-photo' : 'is-art'} loading="lazy" />
            <figcaption>
              <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer">@{s.instagram}</a>
              {s.endereco && <a href={mapa} target="_blank" rel="noreferrer">{s.endereco}</a>}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
