// Carrinho de stickers — funções puras (o estado fica no hook useCart)

export function addItem(items, sticker, qty = 1) {
  const found = items.find((i) => i.id === sticker.id)
  if (found) return items.map((i) => (i.id === sticker.id ? { ...i, qtd: i.qtd + qty } : i))
  return [...items, { id: sticker.id, nome: sticker.nome, preco: Number(sticker.preco), qtd: qty }]
}

export function setQty(items, id, qty) {
  if (qty <= 0) return removeItem(items, id)
  return items.map((i) => (i.id === id ? { ...i, qtd: qty } : i))
}

export const removeItem = (items, id) => items.filter((i) => i.id !== id)

/** Total em reais, calculado em centavos para não errar (0.1 + 0.2) */
export function cartTotal(items) {
  const cents = items.reduce((s, i) => s + Math.round(Number(i.preco) * 100) * i.qtd, 0)
  return cents / 100
}
