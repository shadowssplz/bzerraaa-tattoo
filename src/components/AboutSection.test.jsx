import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import AboutSection, { splitAbout } from './AboutSection'

vi.mock('../lib/api', () => ({ publicUrl: (p) => (p.startsWith('/') ? p : `https://cdn/${p}`) }))

const s = {
  sobre_titulo: 'Quem sou eu',
  sobre_texto: 'Sou o Lucas, o Bzerraaa. Tatuo blackwork em Fortaleza.\n\nNos stories tu acompanha os flashes.',
  sobre_foto: 'sobre/lucas.webp', estilos: ['Blackwork', 'Anime'],
  endereco: 'Rua Doutor Gilberto Studart, 728 — Fortaleza-CE', instagram: 'bzrraa_',
}

describe('splitAbout', () => {
  it('com linha em branco: 1º parágrafo é a frase grande, o resto é o texto menor', () => {
    expect(splitAbout('A frase.\n\nO resto.\n\nMais.')).toEqual(['A frase.', 'O resto.\n\nMais.'])
  })
  it('sem linha em branco: junta frases até dar uma frase grande (≥ 60 letras)', () => {
    const [lead, rest] = splitAbout('Sou o Lucas Bezerra, o Bzerraaa. Tatuo em Fortaleza no traço blackwork e anime. Nos stories tem flash.')
    expect(lead).toBe('Sou o Lucas Bezerra, o Bzerraaa. Tatuo em Fortaleza no traço blackwork e anime.')
    expect(rest).toBe('Nos stories tem flash.')
  })
  it('texto vazio não quebra', () => {
    expect(splitAbout('')).toEqual(['', ''])
  })
})

describe('AboutSection (Quem sou eu)', () => {
  it('mostra etiqueta, frase grande, texto, estilos, endereço e botão de orçamento', () => {
    render(<MemoryRouter><AboutSection settings={s} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Quem sou eu' })).toBeInTheDocument()
    expect(screen.getByText('Sou o Lucas, o Bzerraaa. Tatuo blackwork em Fortaleza.')).toHaveClass('about-lead')
    expect(screen.getByText('Nos stories tu acompanha os flashes.')).toBeInTheDocument()
    expect(screen.getByText('Blackwork · Anime')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Gilberto Studart/ }).getAttribute('href')).toContain('google.com/maps')
    expect(screen.getByRole('link', { name: /Pedir orçamento/ })).toHaveAttribute('href', '/agendar')
    expect(screen.getByRole('img', { name: /Lucas Bezerra/ })).toHaveAttribute('src', 'https://cdn/sobre/lucas.webp')
  })
  it('sem foto usa a arte do crisântemo', () => {
    render(<MemoryRouter><AboutSection settings={{ ...s, sobre_foto: '' }} /></MemoryRouter>)
    expect(screen.getByRole('img', { name: /Lucas Bezerra/ }).getAttribute('src')).toContain('/art/')
  })
})
