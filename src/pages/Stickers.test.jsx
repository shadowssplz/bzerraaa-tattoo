import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import * as api from '../lib/api'
import Stickers from './Stickers'
import CartDrawer from '../components/CartDrawer'
import { CartProvider } from '../hooks/useCart'

vi.mock('../lib/api', () => ({
  getSettings: vi.fn(),
  listStickers: vi.fn(),
  createOrder: vi.fn(),
  publicUrl: (p) => p,
}))

const base = { instagram: 'bzrraa_', whatsapp: '5585988887777', pix_chave: 'lucas@email.com', pix_nome: 'Lucas Bezerra', pix_cidade: 'Fortaleza', nome_artistico: 'Lucas Bezerra' }
const renderPage = () => render(
  <MemoryRouter><CartProvider><Stickers /><CartDrawer /></CartProvider></MemoryRouter>
)
// preenche o checkout e envia
async function checkout({ whatsapp = '(85) 99999-0000' } = {}) {
  fireEvent.click(await screen.findByRole('button', { name: 'Finalizar pedido' }))
  fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Bia' } })
  fireEvent.change(screen.getByLabelText('WhatsApp'), { target: { value: whatsapp } })
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
}

describe('Stickers', () => {
  beforeEach(() => {
    localStorage.clear()
    api.getSettings.mockResolvedValue(base)
    api.listStickers.mockResolvedValue([
      { id: 1, nome: 'Cartela Flores', tipo: 'cartela', preco: 25, image_path: '/a.webp', disponivel: true },
      { id: 2, nome: 'Ramen', tipo: 'unidade', preco: 8, image_path: '/b.webp', disponivel: false },
    ])
    api.createOrder.mockReset()
  })

  it('adiciona 2x cartela e mostra total R$ 50,00 na gaveta', async () => {
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Cartela Flores' })).closest('article')
    fireEvent.click(within(card).getByRole('button', { name: 'Adicionar' }))
    fireEvent.click(within(card).getByRole('button', { name: 'Adicionar' }))
    expect(screen.getByRole('dialog', { name: 'Carrinho' })).toHaveTextContent('R$ 50,00')
  })

  it('sticker esgotado não tem botão de adicionar', async () => {
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Ramen' })).closest('article')
    expect(within(card).queryByRole('button', { name: 'Adicionar' })).toBeNull()
    expect(within(card).getByText('Esgotado')).toBeInTheDocument()
  })

  it('exige WhatsApp no checkout', async () => {
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Cartela Flores' })).closest('article')
    fireEvent.click(within(card).getByRole('button', { name: 'Adicionar' }))
    await checkout({ whatsapp: '' })
    expect(screen.getByText('Informe seu WhatsApp')).toBeInTheDocument()
    expect(api.createOrder).not.toHaveBeenCalled()
  })

  it('mostra o Pix com o total do banco e o link do WhatsApp com o número do pedido', async () => {
    api.createOrder.mockResolvedValue({ id: 7, total: 45, itens: [{ id: 1, nome: 'Cartela Flores', preco: 22.5, qtd: 2 }] })
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Cartela Flores' })).closest('article')
    fireEvent.click(within(card).getByRole('button', { name: 'Adicionar' }))
    await checkout()
    expect(await screen.findByText('Pedido #7')).toBeInTheDocument()
    expect(screen.getByText('R$ 45,00')).toBeInTheDocument()
    expect(screen.getByLabelText('Pix copia e cola').value).toContain('br.gov.bcb.pix')
    const wa = screen.getByRole('link', { name: 'Enviar comprovante no WhatsApp' })
    expect(decodeURIComponent(wa.getAttribute('href'))).toContain('#7')
    expect(api.createOrder).toHaveBeenCalledWith(expect.objectContaining({ whatsapp: '5585999990000', itens: [expect.objectContaining({ id: 1, qtd: 1 })] }))
  })

  it('sticker indisponível no banco: mostra o erro e mantém o carrinho', async () => {
    api.createOrder.mockRejectedValue(new Error('Sticker indisponível: Cartela Flores'))
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Cartela Flores' })).closest('article')
    fireEvent.click(within(card).getByRole('button', { name: 'Adicionar' }))
    await checkout()
    expect(await screen.findByText(/Sticker indisponível: Cartela Flores/)).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Carrinho' })).toHaveTextContent('Cartela Flores')
  })

  it('sem chave Pix: pagamento combinado na conversa', async () => {
    api.getSettings.mockResolvedValue({ ...base, pix_chave: '' })
    api.createOrder.mockResolvedValue({ id: 8, total: 25, itens: [] })
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Cartela Flores' })).closest('article')
    fireEvent.click(within(card).getByRole('button', { name: 'Adicionar' }))
    await checkout()
    expect(await screen.findByText('Pagamento combinado pelo WhatsApp/Direct')).toBeInTheDocument()
  })
})
