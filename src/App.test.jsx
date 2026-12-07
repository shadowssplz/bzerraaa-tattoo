import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import App from './App'

// O teste da casca não fala com o banco
vi.mock('./lib/api', () => ({
  getSettings: vi.fn().mockResolvedValue({}),
  listPortfolio: vi.fn().mockResolvedValue([]),
  listStickers: vi.fn().mockResolvedValue([]),
  publicUrl: (p) => p,
  getMyRole: vi.fn().mockResolvedValue(null),
  listDepoimentos: vi.fn().mockResolvedValue([]),
  listFlashes: vi.fn().mockResolvedValue([]),
  listFaqs: vi.fn().mockResolvedValue([]),
  createBooking: vi.fn(), setBookingChannel: vi.fn(),
  createDepoimento: vi.fn(),
  onAuthChange: vi.fn(() => () => {}),
}))

// Toda rota mostra o header com o nome do Lucas
describe('App', () => {
  it.each(['/', '/portfolio', '/stickers', '/agendar', '/admin'])('renderiza o nome no header em %s', (r) => {
    render(<MemoryRouter initialEntries={[r]}><App /></MemoryRouter>)
    expect(screen.getByRole('banner')).toHaveTextContent('Lucas Bezerra')
  })
  it('mostra 404 em rota desconhecida', () => {
    render(<MemoryRouter initialEntries={['/xyz']}><App /></MemoryRouter>)
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument()
  })
})
