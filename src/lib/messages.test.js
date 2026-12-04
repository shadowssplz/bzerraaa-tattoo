import { waLink, igLink, bookingMessage, orderMessage } from './messages'

describe('messages', () => {
  it('waLink usa só dígitos com 55 e codifica o texto', () => {
    expect(waLink('(85) 99999-0000', 'oi tudo bem')).toBe('https://wa.me/5585999990000?text=oi%20tudo%20bem')
  })
  it('igLink aceita @ e url', () => {
    expect(igLink('@bzrraa_')).toBe('https://ig.me/m/bzrraa_')
  })
  it('mensagem de agendamento traz os dados', () => {
    const m = bookingMessage({ id: 12, nome: 'Ana', ideia: 'flor', local_corpo: 'braço', tamanho_cm: 10, instagram: 'ana' })
    for (const s of ['#12', 'Ana', 'flor', 'braço', '10 cm', '@ana']) expect(m).toContain(s)
  })
  it('mensagem de pedido traz itens e total em reais', () => {
    const m = orderMessage({ id: 7, nome: 'Bia', itens: [{ nome: 'Cartela Flores', qtd: 2, preco: 20 }], total: 40, entrega: 'retirada' })
    for (const s of ['#7', 'Bia', '2x Cartela Flores', 'R$ 40,00', 'retirada']) expect(m).toContain(s)
  })
})
