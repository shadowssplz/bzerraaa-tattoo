import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import * as api from '../lib/api'
import Highlights from './Highlights'
import StylesGrid from './StylesGrid'
import FlashesSection from './FlashesSection'
import HowToBook from './HowToBook'
import Faq from './Faq'
import Aftercare from './Aftercare'

vi.mock('../lib/api', () => ({ listFlashes: vi.fn(), listFaqs: vi.fn(), publicUrl: (p) => p }))
const wrap = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)
const s = {
  destaques: [{ valor: 'Blackwork', legenda: 'anime e geek' }, { valor: 'R$ 150', legenda: 'flashes a partir de' }],
  estilos_info: [{ nome: 'Blackwork', texto: 'Preto sólido.' }, { nome: 'Anime', texto: 'Personagens.' }],
  cuidados: [{ quando: 'Primeiras horas', texto: 'Lave com sabonete neutro.' }, { quando: 'Dias 2 a 7', texto: 'Hidrate.' }],
  cuidados_alerta: 'Pus ou febre: procure um médico.', sinal_texto: 'Sinal via Pix confirma a data.', preco_flash: 'Flashes a partir de R$ 150',
}

describe('seções da home', () => {
  it('destaques mostram valor e legenda', () => {
    wrap(<Highlights items={s.destaques} />)
    expect(screen.getByText('R$ 150')).toBeInTheDocument()
    expect(screen.getByText('flashes a partir de')).toBeInTheDocument()
  })

  it('estilos levam ao orçamento com o estilo escolhido', () => {
    wrap(<StylesGrid items={s.estilos_info} portfolio={[{ id: 1, image_path: '/x.webp', tags: ['anime'] }]} />)
    const card = screen.getByRole('heading', { name: 'Anime' }).closest('article')
    expect(within(card).getByRole('link', { name: /Orçamento/ })).toHaveAttribute('href', '/agendar?estilo=Anime')
    expect(within(card).getByRole('img')).toHaveAttribute('src', '/x.webp')   // usa a foto do portfólio com a tag
  })

  it('flashes: disponível tem "Quero esse", reservado não, tatuado some', async () => {
    api.listFlashes.mockResolvedValue([
      { id: 1, nome: 'Ramen', image_path: '/r.webp', preco: null, status: 'disponivel' },
      { id: 2, nome: 'Carpa', image_path: '/c.webp', preco: 200, status: 'reservado' },
      { id: 3, nome: 'Velho', image_path: '/v.webp', preco: 150, status: 'tatuado' },
    ])
    wrap(<FlashesSection settings={s} />)
    const ramen = (await screen.findByRole('heading', { name: 'Ramen' })).closest('article')
    expect(within(ramen).getByRole('link', { name: 'Quero esse' })).toHaveAttribute('href', '/agendar?flash=1')
    expect(within(ramen).getByText('a partir de R$ 150')).toBeInTheDocument()
    const carpa = screen.getByRole('heading', { name: 'Carpa' }).closest('article')
    expect(within(carpa).getByText('Reservado')).toBeInTheDocument()
    expect(within(carpa).queryByRole('link', { name: 'Quero esse' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Velho' })).toBeNull()
  })

  it('como agendar tem 5 passos e o texto do sinal', () => {
    wrap(<HowToBook sinal={s.sinal_texto} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByText('Sinal via Pix confirma a data.')).toBeInTheDocument()
  })

  it('perguntas frequentes abrem e fecham', async () => {
    api.listFaqs.mockResolvedValue([{ id: 1, pergunta: 'Dói muito?', resposta: 'Varia de pessoa para pessoa.' }])
    wrap(<Faq />)
    const q = await screen.findByRole('button', { name: 'Dói muito?' })
    expect(q).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(q)
    expect(q).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Varia de pessoa para pessoa.')).toBeVisible()
  })

  it('cuidados mostram a linha do tempo e o alerta', () => {
    wrap(<Aftercare items={s.cuidados} alerta={s.cuidados_alerta} />)
    expect(screen.getByText('Primeiras horas')).toBeInTheDocument()
    expect(screen.getByText('Hidrate.')).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('procure um médico')
  })
})
