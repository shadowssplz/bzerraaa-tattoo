import { addItem, setQty, removeItem, cartTotal } from './cart'

const A = { id: 1, nome: 'A', preco: 12.5 }
describe('cart', () => {
  it('soma itens repetidos', () => {
    const items = addItem(addItem([], A), A)
    expect(items).toEqual([{ id: 1, nome: 'A', preco: 12.5, qtd: 2 }])
    expect(cartTotal(items)).toBe(25)
  })
  it('evita erro de ponto flutuante', () => {
    expect(cartTotal([{ id: 1, preco: 0.1, qtd: 3 }])).toBe(0.3)
  })
  it('qtd 0 remove; removeItem remove', () => {
    const items = addItem([], A, 3)
    expect(setQty(items, 1, 0)).toEqual([])
    expect(removeItem(items, 1)).toEqual([])
    expect(setQty(items, 1, 5)[0].qtd).toBe(5)
  })
})
