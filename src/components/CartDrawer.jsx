import { useState } from 'react'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSettings'
import { createOrder, publicUrl } from '../lib/api'
import { brl, onlyDigitsPhone } from '../lib/normalize'
import PixPayment from './PixPayment'
import './CartDrawer.css'

// Gaveta do carrinho: itens → dados do cliente → Pix
export default function CartDrawer() {
  const cart = useCart()
  const settings = useSettings()
  const [step, setStep] = useState('cart') // cart | checkout | done
  const [form, setForm] = useState({ nome: '', whatsapp: '', entrega: 'retirada', endereco: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState(null)
  if (!cart.open) return null

  const close = () => { cart.setOpen(false); if (step === 'done') { setStep('cart'); setOrder(null) } }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setErr('')
    if (form.nome.trim().length < 2) return setErr('Informe seu nome')
    if (form.whatsapp.replace(/\D/g, '').length < 10) return setErr('Informe seu WhatsApp')
    if (form.entrega === 'entrega' && form.endereco.trim().length < 5) return setErr('Informe o endereço de entrega')
    setBusy(true)
    try {
      const res = await createOrder({ ...form, nome: form.nome.trim(), whatsapp: onlyDigitsPhone(form.whatsapp), itens: cart.items })
      setOrder({ id: res.id, total: Number(res.total), itens: res.itens?.length ? res.itens : cart.items, nome: form.nome.trim(), entrega: form.entrega, endereco: form.endereco })
      cart.clear()
      setStep('done')
    } catch (ex) {
      setErr(ex.message || 'Não deu para enviar o pedido. Tente de novo.')
    } finally { setBusy(false) }
  }

  return (
    <div className="drw-back" onClick={close}>
      <aside className="drw" role="dialog" aria-modal="true" aria-label="Carrinho" onClick={(e) => e.stopPropagation()}>
        <header className="drw-head">
          <h2>{step === 'done' ? 'Pagamento' : 'Carrinho'}</h2>
          <button onClick={close} aria-label="Fechar carrinho">×</button>
        </header>

        {step === 'done' && order && <PixPayment order={order} settings={settings} onClose={close} />}

        {step !== 'done' && (
          <>
            {!cart.items.length && <p className="drw-empty">Seu carrinho está vazio.</p>}
            <ul className="drw-list">
              {cart.items.map((i) => (
                <li key={i.id}>
                  <span className="drw-name">{i.nome}</span>
                  <span className="drw-qty">
                    <button onClick={() => cart.setQty(i.id, i.qtd - 1)} aria-label={`Menos ${i.nome}`}>−</button>
                    <span>{i.qtd}</span>
                    <button onClick={() => cart.setQty(i.id, i.qtd + 1)} aria-label={`Mais ${i.nome}`}>+</button>
                  </span>
                  <span className="drw-sub">{brl(i.preco * i.qtd)}</span>
                </li>
              ))}
            </ul>
            {cart.items.length > 0 && (
              <div className="drw-total"><span>Total</span><strong>{brl(cart.total)}</strong></div>
            )}

            {step === 'cart' && cart.items.length > 0 && (
              <button className="btn btn-red drw-go" onClick={() => setStep('checkout')}>Finalizar pedido</button>
            )}

            {step === 'checkout' && cart.items.length > 0 && (
              <form className="drw-form" onSubmit={submit} noValidate>
                <div className="field"><label htmlFor="c-nome">Seu nome</label><input id="c-nome" value={form.nome} onChange={set('nome')} autoComplete="name" maxLength={120} /></div>
                <div className="field"><label htmlFor="c-wa">WhatsApp</label><input id="c-wa" value={form.whatsapp} onChange={set('whatsapp')} inputMode="tel" autoComplete="tel" placeholder="(85) 9 9999-9999" /></div>
                <fieldset className="drw-ent">
                  <legend>Como quer receber?</legend>
                  <label><input type="radio" name="ent" checked={form.entrega === 'retirada'} onChange={() => setForm({ ...form, entrega: 'retirada' })} /> Retirar com o Lucas</label>
                  <label><input type="radio" name="ent" checked={form.entrega === 'entrega'} onChange={() => setForm({ ...form, entrega: 'entrega' })} /> Entrega (frete combinado)</label>
                </fieldset>
                {form.entrega === 'entrega' && (
                  <div className="field"><label htmlFor="c-end">Endereço</label><textarea id="c-end" value={form.endereco} onChange={set('endereco')} maxLength={300} /></div>
                )}
                {err && <p className="error" role="alert">{err}</p>}
                <button className="btn btn-red drw-go" disabled={busy}>{busy ? 'Enviando…' : 'Confirmar pedido'}</button>
                <p className="drw-note">O valor final é conferido pelo sistema. Depois de confirmar aparece o Pix.</p>
              </form>
            )}
          </>
        )}
      </aside>
    </div>
  )
}
