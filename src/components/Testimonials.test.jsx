import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import * as api from '../lib/api'
import Testimonials from './Testimonials'

vi.mock('../lib/api', () => ({ listDepoimentos: vi.fn(), createDepoimento: vi.fn() }))

describe('Testimonials (Feedbacks)', () => {
  beforeEach(() => { api.listDepoimentos.mockReset(); api.createDepoimento.mockReset().mockResolvedValue({ id: 1 }) })

  it('mostra os feedbacks aprovados com nota e @', async () => {
    api.listDepoimentos.mockResolvedValue([{ id: 1, nome: 'Ana', instagram: 'ana', texto: 'Ficou perfeita, traço muito limpo!', nota: 5 }])
    render(<Testimonials />)
    expect(await screen.findByText('Ficou perfeita, traço muito limpo!')).toBeInTheDocument()
    expect(screen.getByText('@ana')).toBeInTheDocument()
    expect(screen.getByLabelText('Nota 5 de 5')).toBeInTheDocument()
  })

  it('sem feedbacks convida a deixar o primeiro', async () => {
    api.listDepoimentos.mockResolvedValue([])
    render(<Testimonials />)
    expect(await screen.findByText(/Seja o primeiro/)).toBeInTheDocument()
  })

  it('valida e envia o feedback, avisando que passa por aprovação', async () => {
    api.listDepoimentos.mockResolvedValue([])
    render(<Testimonials />)
    fireEvent.click(await screen.findByRole('button', { name: 'Deixar meu feedback' }))
    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Bia' } })
    fireEvent.change(screen.getByLabelText('Seu feedback'), { target: { value: 'curto' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar feedback' }))
    expect(await screen.findByText(/pelo menos 10 letras/)).toBeInTheDocument()
    expect(api.createDepoimento).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Seu feedback'), { target: { value: 'Amei a tattoo, atendimento top!' } })
    fireEvent.change(screen.getByLabelText('Instagram (opcional)'), { target: { value: '@bia' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar feedback' }))
    await waitFor(() => expect(api.createDepoimento).toHaveBeenCalledWith({ nome: 'Bia', instagram: 'bia', texto: 'Amei a tattoo, atendimento top!', nota: 5 }))
    expect(await screen.findByText(/aparece aqui depois que o Lucas aprovar/)).toBeInTheDocument()
  })
})
