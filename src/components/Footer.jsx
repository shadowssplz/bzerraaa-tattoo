import { Link } from 'react-router'
import './Footer.css'

// Rodapé no layout da Latexx: faixa de navegação, 5 colunas, chamada central e barra final com linha azul
export default function Footer({ instagram = 'bzrraa_', whatsapp = '', cidade = 'Fortaleza-CE' }) {
  const insta = `https://instagram.com/${instagram}`
  const cols = [
    ['Site', [['Início', '/'], ['Portfólio', '/portfolio'], ['Stickers', '/stickers'], ['Agendar', '/agendar']]],
    ['Stickers', [['Cartelas', '/stickers?tipo=cartela'], ['Unidades', '/stickers?tipo=unidade'], ['Como pagar (Pix)', '/stickers#pix']]],
    ['Agendamento', [['Pedir orçamento', '/agendar'], ['Como funciona', '/#como-agendar']]],
  ]
  return (
    <footer className="ftr on-dark">
      <div className="ftr-bar">
        <div className="wrap ftr-bar-in">
          <span>Navegação rápida / mapa do site</span>
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Topo ↑</a>
        </div>
      </div>

      <div className="wrap ftr-cols">
        {cols.map(([h, links]) => (
          <nav key={h} className="ftr-col" aria-label={h}>
            <h2>{h}</h2>
            {links.map(([t, to]) => <Link key={t} to={to}>{t}</Link>)}
          </nav>
        ))}
        <div className="ftr-col">
          <h2>Contato</h2>
          {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>}
          <a href={`https://ig.me/m/${instagram}`} target="_blank" rel="noreferrer">Direct @{instagram}</a>
          <span>{cidade}</span>
          <span>Atendimento com hora marcada</span>
        </div>
        <div className="ftr-col">
          <h2>Siga</h2>
          <a href={insta} target="_blank" rel="noreferrer">Instagram @{instagram}</a>
        </div>
      </div>

      {/* no lugar da newsletter da Latexx: chamada para seguir e ver flashes novos */}
      <div className="ftr-cta">
        <span className="ftr-cta-k">Flashes novos</span>
        <span className="ftr-cta-box">Ative as notificações no Insta</span>
        <a className="ftr-cta-btn" href={insta} target="_blank" rel="noreferrer">Seguir</a>
      </div>

      <div className="wrap ftr-bottom">
        <span>© {new Date().getFullYear()} Bzerraaa Tattoo · Lucas Bezerra. Todos os direitos reservados.</span>
        <span><Link to="/portfolio">Sobre</Link> · <a href={`https://ig.me/m/${instagram}`} target="_blank" rel="noreferrer">Contato</a></span>
      </div>
    </footer>
  )
}
