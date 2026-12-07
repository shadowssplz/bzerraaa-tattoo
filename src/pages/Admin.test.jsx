import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import * as api from '../lib/api'
import * as image from '../lib/image'
import Admin from './Admin'

vi.mock('../lib/api', () => ({
  getMyRole: vi.fn(), onAuthChange: vi.fn(() => () => {}), signIn: vi.fn(), signOut: vi.fn(),
  adminList: vi.fn(), adminUpsert: vi.fn(), adminDelete: vi.fn(), uploadMedia: vi.fn(), deleteMedia: vi.fn(),
  signedRefUrl: vi.fn(), getSettings: vi.fn(), updateSettings: vi.fn(), publicUrl: (p) => p,
  listFlashes: vi.fn().mockResolvedValue([]),
}))
vi.mock('../lib/image', () => ({ resizeImage: vi.fn() }))

const booking = { id: 5, nome: 'Ana', whatsapp: '5585999990000', instagram: 'ana', ideia: 'flor', local_corpo: 'braço', tamanho_cm: 10, cor: 'Preto e cinza', periodo: 'Tarde', referencias: [], canal: 'instagram', status: 'novo', created_at: '2026-12-04T12:00:00Z' }
const renderAdmin = () => render(<MemoryRouter><Admin /></MemoryRouter>)

describe('Admin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.onAuthChange.mockReturnValue(() => {})
    api.getSettings.mockResolvedValue({ instagram: 'bzrraa_' })
    api.adminList.mockImplementation(async (t) => (t === 'booking_requests' ? [booking] : []))
    api.adminUpsert.mockImplementation(async (t, row) => ({ ...row, id: row.id ?? 99 }))
    image.resizeImage.mockResolvedValue(new Blob(['y'], { type: 'image/webp' }))
    api.uploadMedia.mockResolvedValue('portfolio/x.webp')
  })

  it('sem login mostra o formulário de entrada', async () => {
    api.getMyRole.mockResolvedValue(null)
    renderAdmin()
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('conta de cliente vê "Acesso restrito"', async () => {
    api.getMyRole.mockResolvedValue('cliente')
    renderAdmin()
    expect(await screen.findByText('Acesso restrito')).toBeInTheDocument()
  })

  it('admin vê as 5 abas', async () => {
    api.getMyRole.mockResolvedValue('admin')
    renderAdmin()
    for (const t of ['Agendamentos', 'Pedidos', 'Portfólio', 'Stickers', 'Ajustes']) expect(await screen.findByRole('tab', { name: new RegExp(t) })).toBeInTheDocument()
  })

  it('muda o status de um agendamento', async () => {
    api.getMyRole.mockResolvedValue('admin')
    renderAdmin()
    const card = (await screen.findByRole('heading', { name: /Ana/ })).closest('article')
    fireEvent.change(within(card).getByLabelText('Status'), { target: { value: 'orçado' } })
    await waitFor(() => expect(api.adminUpsert).toHaveBeenCalledWith('booking_requests', { id: 5, status: 'orçado' }))
  })

  it('aprova um feedback na aba Feedbacks', async () => {
    api.getMyRole.mockResolvedValue('admin')
    api.adminList.mockImplementation(async (t) => (t === 'depoimentos' ? [{ id: 9, nome: 'Ana', instagram: '', texto: 'Muito bom o trabalho!', nota: 5, publicado: false, origem: 'site', created_at: '2026-12-05' }] : []))
    renderAdmin()
    fireEvent.click(await screen.findByRole('tab', { name: /Feedbacks/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Aprovar' }))
    await waitFor(() => expect(api.adminUpsert).toHaveBeenCalledWith('depoimentos', { id: 9, publicado: true }))
  })

  it('marca um flash como reservado na aba Flashes', async () => {
    api.getMyRole.mockResolvedValue('admin')
    api.adminList.mockImplementation(async (t) => (t === 'flashes' ? [{ id: 4, nome: 'Ramen', image_path: '/r.webp', preco: null, tamanho: '', status: 'disponivel', ordem: 0 }] : []))
    renderAdmin()
    fireEvent.click(await screen.findByRole('tab', { name: /Flashes/ }))
    const card = (await screen.findByText('Ramen')).closest('article')
    fireEvent.change(within(card).getByLabelText('Situação'), { target: { value: 'reservado' } })
    await waitFor(() => expect(api.adminUpsert).toHaveBeenCalledWith('flashes', { id: 4, status: 'reservado' }))
  })

  it('Ajustes: adiciona um destaque e salva', async () => {
    api.getMyRole.mockResolvedValue('admin')
    api.getSettings.mockResolvedValue({ id: 1, instagram: 'bzrraa_', whatsapp: '', destaques: [{ valor: 'Blackwork', legenda: 'anime e geek' }], estilos_info: [], cuidados: [], estilos: [] })
    api.updateSettings.mockImplementation(async (p) => ({ id: 1, ...p }))
    renderAdmin()
    fireEvent.click(await screen.findByRole('tab', { name: /Ajustes/ }))
    fireEvent.click(await screen.findByRole('button', { name: '＋ Adicionar destaque' }))
    const inputs = screen.getAllByLabelText('Destaque — valor')
    fireEvent.change(inputs[1], { target: { value: 'R$ 150' } })
    fireEvent.click(screen.getAllByRole('button', { name: 'Salvar ajustes' })[0])
    await waitFor(() => expect(api.updateSettings).toHaveBeenCalledWith(expect.objectContaining({
      destaques: [{ valor: 'Blackwork', legenda: 'anime e geek' }, { valor: 'R$ 150', legenda: '' }],
    })))
  })

  it('Ajustes: cadastra uma pergunta frequente', async () => {
    api.getMyRole.mockResolvedValue('admin')
    api.getSettings.mockResolvedValue({ id: 1, instagram: 'bzrraa_', destaques: [], estilos_info: [], cuidados: [], estilos: [] })
    renderAdmin()
    fireEvent.click(await screen.findByRole('tab', { name: /Ajustes/ }))
    fireEvent.click(await screen.findByRole('button', { name: '＋ Nova pergunta' }))
    fireEvent.change(screen.getByLabelText('Pergunta'), { target: { value: 'Faz cover-up?' } })
    fireEvent.change(screen.getByLabelText('Resposta'), { target: { value: 'Me manda uma foto que eu avalio.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar pergunta' }))
    await waitFor(() => expect(api.adminUpsert).toHaveBeenCalledWith('faqs', expect.objectContaining({ pergunta: 'Faz cover-up?', resposta: 'Me manda uma foto que eu avalio.' })))
  })

  it('sobe uma foto no portfólio: reduz e envia para a pasta portfolio', async () => {
    api.getMyRole.mockResolvedValue('admin')
    renderAdmin()
    fireEvent.click(await screen.findByRole('tab', { name: /Portfólio/ }))
    const input = await screen.findByLabelText('Adicionar foto no quadrado 1')
    fireEvent.change(input, { target: { files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] } })
    await waitFor(() => expect(api.uploadMedia).toHaveBeenCalledWith(expect.any(Blob), 'portfolio'))
    expect(image.resizeImage).toHaveBeenCalled()
    await waitFor(() => expect(api.adminUpsert).toHaveBeenCalledWith('portfolio_items', expect.objectContaining({ image_path: 'portfolio/x.webp', publicado: true })))
  })
})
