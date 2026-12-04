import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Footer from './Footer'

describe('Footer (layout Latexx)', () => {
  it('tem as 5 colunas, a chamada do Insta e não tem mais o "Obrigado"', () => {
    render(<MemoryRouter><Footer instagram="bzrraa_" whatsapp="5585999990000" cidade="Fortaleza-CE" /></MemoryRouter>)
    for (const h of ['Site', 'Stickers', 'Agendamento', 'Contato', 'Siga']) expect(screen.getByRole('heading', { name: h })).toBeInTheDocument()
    expect(screen.queryByText('Obrigado')).toBeNull()
    expect(screen.getByRole('link', { name: 'Seguir' })).toHaveAttribute('href', 'https://instagram.com/bzrraa_')
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/5585999990000')
  })
  it('sem WhatsApp não mostra o link', () => {
    render(<MemoryRouter><Footer instagram="bzrraa_" whatsapp="" /></MemoryRouter>)
    expect(screen.queryByRole('link', { name: 'WhatsApp' })).toBeNull()
  })
})
