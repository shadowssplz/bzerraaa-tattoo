import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import * as api from '../lib/api'
import Home from './Home'

vi.mock('../lib/api', () => ({
  getSettings: vi.fn(),
  listPortfolio: vi.fn(),
  listStickers: vi.fn(),
  publicUrl: (p) => (p.startsWith('/') ? p : `https://cdn/${p}`),
  listDepoimentos: vi.fn().mockResolvedValue([]),
  listFlashes: vi.fn().mockResolvedValue([]),
  listFaqs: vi.fn().mockResolvedValue([]),
  createDepoimento: vi.fn(),
}))

const settings = { nome_artistico: 'Lucas Bezerra', cidade: 'Fortaleza-CE', instagram: 'bzrraa_', agenda_aberta: true, hero_texto: 'Tattoo autoral' }
const renderHome = () => render(<MemoryRouter><Home /></MemoryRouter>)

describe('Home', () => {
  beforeEach(() => {
    api.getSettings.mockResolvedValue(settings)
    api.listPortfolio.mockResolvedValue([
      { id: 1, image_path: 'p/1.webp', legenda: 'um' },
      { id: 2, image_path: 'p/2.webp', legenda: 'dois' },
      { id: 3, image_path: 'p/3.webp', legenda: 'três' },
    ])
    api.listStickers.mockResolvedValue([
      { id: 10, nome: 'Cartela Flores', preco: 25, tipo: 'cartela', image_path: 's/1.webp', disponivel: true },
      { id: 11, nome: 'Ramen', preco: 8, tipo: 'unidade', image_path: 's/2.webp', disponivel: true },
    ])
  })

  it('mostra o mosaico com as fotos e o bloco azul de agenda', async () => {
    renderHome()
    const mosaic = await screen.findByRole('region', { name: 'Trabalhos recentes' })
    await waitFor(() => expect(mosaic.querySelectorAll('img')).toHaveLength(3))
    expect(within(mosaic).getByText('Agenda aberta')).toBeInTheDocument()
  })

  it('destaque de stickers troca ao clicar em próximo', async () => {
    renderHome()
    expect(await screen.findByRole('heading', { name: 'Cartela Flores' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Próximo sticker' }))
    expect(screen.getByRole('heading', { name: 'Ramen' })).toBeInTheDocument()
  })

  it('botão Agendar leva a /agendar', async () => {
    renderHome()
    const links = await screen.findAllByRole('link', { name: 'Agendar' })
    expect(links[0]).toHaveAttribute('href', '/agendar')
  })

  it('sem fotos mostra os flashes de exemplo', async () => {
    api.listPortfolio.mockResolvedValue([])
    renderHome()
    const mosaic = await screen.findByRole('region', { name: 'Trabalhos recentes' })
    await waitFor(() => expect(mosaic.querySelectorAll('img[src^="/art/flash-"]').length).toBeGreaterThan(0))
  })
})
