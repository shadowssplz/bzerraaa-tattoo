import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import * as api from '../lib/api'
import * as image from '../lib/image'
import Agendar from './Agendar'

vi.mock('../lib/api', () => ({ getSettings: vi.fn(), createBooking: vi.fn(), setBookingChannel: vi.fn(), listFlashes: vi.fn().mockResolvedValue([{ id: 7, nome: 'Ramen', image_path: '/r.webp', status: 'disponivel' }]), publicUrl: (p) => p }))
vi.mock('../lib/image', () => ({ resizeImage: vi.fn() }))

const renderPage = (url = '/agendar') => render(<MemoryRouter initialEntries={[url]}><Agendar /></MemoryRouter>)
const file = (name) => new File(['x'], name, { type: 'image/jpeg' })
function fill(overrides = {}) {
  const v = { 'Seu nome': 'Ana', 'WhatsApp': '(85) 99999-0000', 'Instagram (opcional)': '@ana', 'Sua ideia': 'Crisântemo com olho', 'Local do corpo': 'Antebraço', 'Tamanho aproximado (cm)': '15', ...overrides }
  for (const [label, value] of Object.entries(v)) fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('Agendar', () => {
  beforeEach(() => {
    api.getSettings.mockResolvedValue({ instagram: 'bzrraa_', whatsapp: '' })
    api.createBooking.mockReset().mockResolvedValue({ id: 21 })
    api.setBookingChannel.mockReset().mockResolvedValue()
    image.resizeImage.mockReset().mockImplementation(async (f) => new Blob(['y'], { type: 'image/webp' }))
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue() } })
  })

  it('campos obrigatórios bloqueiam o envio', async () => {
    renderPage()
    fill({ 'Sua ideia': '' })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }))
    expect(await screen.findByText('Conta tua ideia')).toBeInTheDocument()
    expect(api.createBooking).not.toHaveBeenCalled()
  })

  it('recusa a 4ª imagem', async () => {
    renderPage()
    fireEvent.change(screen.getByLabelText(/Fotos de referência/), { target: { files: [file('a.jpg'), file('b.jpg'), file('c.jpg'), file('d.jpg')] } })
    expect(await screen.findByText(/máximo 3/)).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByRole('img', { name: /Referência/ })).toHaveLength(3))
  })

  it('honeypot preenchido não envia', async () => {
    renderPage()
    fill()
    fireEvent.change(screen.getByLabelText('Não preencha este campo'), { target: { value: 'bot' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }))
    await waitFor(() => expect(screen.getByText(/Recebido/)).toBeInTheDocument())
    expect(api.createBooking).not.toHaveBeenCalled()
  })

  it('envia, mostra Direct (sem WhatsApp cadastrado) e registra o canal ao clicar', async () => {
    renderPage()
    fill()
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }))
    const direct = await screen.findByRole('link', { name: 'Continuar no Direct' })
    expect(direct).toHaveAttribute('href', 'https://ig.me/m/bzrraa_')
    expect(screen.queryByRole('link', { name: 'Continuar no WhatsApp' })).toBeNull()
    expect(api.createBooking).toHaveBeenCalledWith(expect.objectContaining({ nome: 'Ana', whatsapp: '5585999990000', instagram: 'ana', tamanho_cm: 15 }), [])
    fireEvent.click(direct)
    await waitFor(() => expect(api.setBookingChannel).toHaveBeenCalledWith(21, 'instagram'))
    const msg = navigator.clipboard.writeText.mock.calls[0][0]
    expect(msg).toContain('#21')
    expect(msg).toContain('Crisântemo com olho')
  })

  it('com WhatsApp cadastrado mostra o botão do Whats', async () => {
    api.getSettings.mockResolvedValue({ instagram: 'bzrraa_', whatsapp: '5585988887777' })
    renderPage()
    await waitFor(() => expect(api.getSettings).toHaveBeenCalled())
    fill()
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }))
    const wa = await screen.findByRole('link', { name: 'Continuar no WhatsApp' })
    expect(wa.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/5585988887777\?text=/)
  })

  it('foto que não dá para ler (ex.: HEIC) vira aviso e o envio segue sem ela', async () => {
    image.resizeImage.mockImplementation(async (f) => { if (f.name.endsWith('.heic')) throw new Error('decode'); return new Blob(['y'], { type: 'image/webp' }) })
    renderPage()
    fireEvent.change(screen.getByLabelText(/Fotos de referência/), { target: { files: [file('ok.jpg'), file('foto.heic')] } })
    expect(await screen.findByText(/foto\.heic: formato não suportado, envie JPG ou PNG/)).toBeInTheDocument()
    fill()
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }))
    await waitFor(() => expect(api.createBooking).toHaveBeenCalled())
    expect(api.createBooking.mock.calls[0][1]).toHaveLength(1)
  })

  it('vindo de um flash mostra o flash escolhido e envia o flash_id', async () => {
    renderPage('/agendar?flash=7')
    expect((await screen.findByText(/Flash escolhido/)).closest('.agd-flash')).toHaveTextContent('Ramen')
    expect(screen.getByLabelText('Sua ideia').value).toContain('Ramen')
    fill({ 'Sua ideia': 'Quero o flash Ramen no braço' })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }))
    await waitFor(() => expect(api.createBooking).toHaveBeenCalledWith(expect.objectContaining({ flash_id: 7 }), []))
  })

  it('vindo de um estilo já começa a ideia com o estilo', () => {
    renderPage('/agendar?estilo=Anime')
    expect(screen.getByLabelText('Sua ideia').value).toContain('Anime')
  })
})
