import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import './Header.css'

// Header fixo: nome na fonte psicodélica + menu (vira gaveta no celular)
export default function Header({ instagram = 'bzrraa_' }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <header className="hdr" role="banner">
      <div className="wrap hdr-in">
        <Link to="/" className="hdr-logo" onClick={close}>Lucas Bezerra</Link>
        <button className="hdr-burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span className="sr-only">Menu</span><span /><span />
        </button>
        <nav id="menu" className={`hdr-nav ${open ? 'is-open' : ''}`}>
          <NavLink to="/portfolio" onClick={close}>Portfólio</NavLink>
          <NavLink to="/stickers" onClick={close}>Stickers</NavLink>
          <NavLink to="/agendar" onClick={close}>Agendar</NavLink>
          <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">Instagram</a>
        </nav>
      </div>
    </header>
  )
}
