import { Link } from 'react-router'
import './Footer.css'

// Rodapé escuro no estilo Latexx, com "Obrigado" cursivo em azul
export default function Footer({ instagram = 'bzrraa_', whatsapp = '', cidade = 'Fortaleza-CE' }) {
  return (
    <footer className="ftr">
      <div className="wrap ftr-in">
        <div>
          <p className="ftr-name">Lucas Bezerra</p>
          <p className="ftr-muted">Tatuador · {cidade}</p>
        </div>
        <nav className="ftr-col">
          <Link to="/portfolio">Portfólio</Link>
          <Link to="/stickers">Stickers</Link>
          <Link to="/agendar">Agendar</Link>
        </nav>
        <nav className="ftr-col">
          <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">@{instagram}</a>
          {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>}
        </nav>
        <p className="ftr-thanks" aria-hidden="true">Obrigado</p>
      </div>
      <p className="wrap ftr-copy">© {new Date().getFullYear()} Bzerraaa Tattoo</p>
    </footer>
  )
}
