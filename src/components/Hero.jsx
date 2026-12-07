import { Link } from 'react-router'
import { publicUrl } from '../lib/api'
import './Hero.css'

// Hero no estilo do Soka: sol vermelho atrás do nome e o crisântemo deitado embaixo
export default function Hero({ settings }) {
  return (
    <section className="hero" aria-label="Apresentação">
      <div className="wrap hero-in">
        {/* coluna vertical de letras, como a coluna de "S" do Soka */}
        <p className="hero-vert" aria-hidden="true">BZERRAAA</p>

        <div className="hero-copy">
          <p className="eyebrow">Tatuador · {settings.cidade}</p>
          <p className="hero-text">{settings.hero_texto}</p>
          <div className="hero-ctas">
            <Link className="btn btn-red" to="/agendar">Agendar</Link>
            <Link className="btn btn-blue" to="/stickers">Ver stickers</Link>
          </div>
          {settings.agenda_aberta && <p className="hero-status"><span className="dot" /> Agenda aberta</p>}
        </div>

        <div className="hero-art">
          <div className="hero-sun" aria-hidden="true" />
          <h1 className="hero-name">Bzerraaa</h1>
          <p className="hero-sub">Lucas Bezerra · Tattoo</p>
        </div>
      </div>
      {/* crisântemo do flash do Lucas, deitado e virado para a esquerda */}
      <img className="hero-flower" src={settings.hero_imagem ? publicUrl(settings.hero_imagem) : '/art/crisantemo-hero.png'} alt="" aria-hidden="true" />
    </section>
  )
}
