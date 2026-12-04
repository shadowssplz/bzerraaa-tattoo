import { createContext, useContext, useEffect, useState } from 'react'
import { addItem, setQty, removeItem, cartTotal } from '../lib/cart'

const KEY = 'bz_cart'
const Ctx = createContext(null)

// localStorage pode não existir (modo privado, navegador embutido): sempre com try/catch
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}
function save(items) {
  try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* segue só na memória */ }
}

/** Carrinho de stickers compartilhado pelo site inteiro */
export function CartProvider({ children }) {
  const [items, setItems] = useState(load)
  const [open, setOpen] = useState(false)
  useEffect(() => save(items), [items])
  const value = {
    items, open, setOpen,
    total: cartTotal(items),
    count: items.reduce((s, i) => s + i.qtd, 0),
    add: (sticker, qty = 1) => { setItems((it) => addItem(it, sticker, qty)); setOpen(true) },
    setQty: (id, q) => setItems((it) => setQty(it, id, q)),
    remove: (id) => setItems((it) => removeItem(it, id)),
    clear: () => setItems([]),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

const NOOP = { items: [], open: false, setOpen() {}, total: 0, count: 0, add() {}, setQty() {}, remove() {}, clear() {} }
export const useCart = () => useContext(Ctx) || NOOP
