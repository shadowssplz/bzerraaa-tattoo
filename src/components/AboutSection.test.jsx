import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import AboutSection from './AboutSection'

vi.mock('../lib/api', () => ({ publicUrl: (p) => (p.startsWith('/') ? p : `https://cdn/${p}`) }))

const s = { sobre_titulo: 'Quem sou eu', sobre_texto: 'Sou o Lucas, o Bzerraaa.', sobre_foto: 'sobre/lucas.webp', estilos: ['Blackwork', 'Anime'], endereco: 'Rua Doutor Gilberto Studart, 728 — Fortaleza-CE', preco_flash: 'Flashes a partir de R$ 150', instagram: 'bzrraa_' }

describe('AboutSection (Quem sou eu)', () => {
  it('mostra título, texto, estilos, preço e endereço com link do mapa', () => {
    render(<MemoryRouter><AboutSection settings={s} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Quem sou eu' })).toBeInTheDocument()
    expect(screen.getByText('Sou o Lucas, o Bzerraaa.')).toBeInTheDocument()
    for (const e of ['Blackwork', 'Anime']) expect(screen.getByText(e)).toBeInTheDocument()
    expect(screen.getByText('Flashes a partir de R$ 150')).toBeInTheDocument()
    const map = screen.getByRole('link', { name: /Gilberto Studart/ })
    expect(map.getAttribute('href')).toContain('google.com/maps')
    expect(screen.getByRole('img', { name: /Lucas Bezerra/ })).toHaveAttribute('src', 'https://cdn/sobre/lucas.webp')
  })
  it('sem foto usa a arte do crisântemo', () => {
    render(<MemoryRouter><AboutSection settings={{ ...s, sobre_foto: '' }} /></MemoryRouter>)
    expect(screen.getByRole('img', { name: /Lucas Bezerra/ }).getAttribute('src')).toContain('/art/')
  })
})
