import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import * as api from '../lib/api'
import Portfolio from './Portfolio'

vi.mock('../lib/api', () => ({ listPortfolio: vi.fn(), publicUrl: (p) => p }))

describe('Portfolio', () => {
  beforeEach(() => api.listPortfolio.mockResolvedValue([
    { id: 1, image_path: '/1.webp', legenda: 'Crisântemo', tags: ['floral'] },
    { id: 2, image_path: '/2.webp', legenda: 'Ramen', tags: ['oriental'] },
    { id: 3, image_path: '/3.webp', legenda: 'Peônia', tags: ['floral', 'oriental'] },
  ]))

  it('lista todas e filtra por tag', async () => {
    render(<MemoryRouter><Portfolio /></MemoryRouter>)
    const grid = await screen.findByRole('list', { name: 'Trabalhos' })
    expect(await within(grid).findAllByRole('img')).toHaveLength(3)
    fireEvent.click(screen.getByRole('button', { name: 'oriental' }))
    expect(within(grid).getAllByRole('img').map((i) => i.alt)).toEqual(['Ramen', 'Peônia'])
    fireEvent.click(screen.getByRole('button', { name: 'Todos' }))
    expect(within(grid).getAllByRole('img')).toHaveLength(3)
  })

  it('abre a foto em tela cheia e fecha com Esc', async () => {
    render(<MemoryRouter><Portfolio /></MemoryRouter>)
    fireEvent.click(await screen.findByRole('button', { name: 'Ampliar Ramen' }))
    expect(screen.getByRole('dialog', { name: 'Ramen' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
