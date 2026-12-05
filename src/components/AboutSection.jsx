import { Link } from 'react-router'
import { publicUrl } from '../lib/api'
import './AboutSection.css'

// "Quem sou eu": foto do Lucas sobre um sol vermelho (mesma linguagem do hero) + texto, estilos e onde fica
export default function AboutSection({ settings: s }) {
  const foto = s.sobre_foto ? publicUrl(s.sobre_foto) : '/art/flash-crisantemo.webp'
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.endereco || '')}`
  return (
    <section id="quem-sou-eu" className="about wrap" aria-labelledby="about-title">
      <div className="about-pic">
        <span className="about-sun" aria-hidden="true" />
        <img src={foto} alt="Lucas Bezerra, o Bzerraaa" className={s.sobre_foto ? 'is-photo' : 'is-art'} loading="lazy" />
      </div>
      <div className="about-copy glass">
        <p className="eyebrow">Bzerraaa</p>
        <h2 id="about-title" className="section-title">{s.sobre_titulo || 'Quem sou eu'}</h2>
        <p className="about-text">{s.sobre_texto}</p>
        {s.estilos?.length > 0 && (
          <ul className="about-tags" aria-label="Estilos">
            {s.estilos.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}
        <dl className="about-info">
          {s.preco_flash && <div><dt>Flashes</dt><dd>{s.preco_flash}</dd></div>}
          {s.endereco && <div><dt>Onde</dt><dd><a href={mapa} target="_blank" rel="noreferrer">📍 {s.endereco}</a></dd></div>}
          <div><dt>Insta</dt><dd><a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer">@{s.instagram}</a></dd></div>
        </dl>
        <Link className="btn btn-red" to="/agendar">Bora tatuar</Link>
      </div>
    </section>
  )
}
