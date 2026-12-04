import { useState } from 'react'
import { adminList, adminUpsert } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { brl } from '../lib/normalize'
import { waLink } from '../lib/messages'
import { alertErr } from './Bookings'

const STATUS = ['aguardando pagamento', 'pago', 'enviado', 'entregue', 'cancelado']

// Aba Pedidos (stickers): confere o Pix e acompanha a entrega
export default function Orders() {
  const { data, loading, error } = useAsync(() => adminList('orders'))
  const [rows, setRows] = useState(null)
  const list = rows ?? data ?? []
  async function setStatus(o, status) {
    setRows(list.map((x) => (x.id === o.id ? { ...x, status } : x)))
    await adminUpsert('orders', { id: o.id, status }).catch(alertErr)
  }
  return (
    <div>
      <h1 className="adm-title">Pedidos de stickers</h1>
      {loading && !rows && <p>Carregando…</p>}
      {error && <p className="error">Erro ao carregar: {error.message}</p>}
      {!loading && !list.length && <p className="adm-muted">Nenhum pedido ainda.</p>}
      <div className="adm-list">
        {list.map((o) => (
          <article key={o.id} className="adm-card">
            <header className="adm-card-h"><h2>#{o.id} · {o.nome}</h2><strong className="adm-total">{brl(o.total)}</strong></header>
            <ul className="adm-items">{(o.itens || []).map((i) => <li key={i.id}>{i.qtd}x {i.nome} — {brl(i.preco * i.qtd)}</li>)}</ul>
            <p className="adm-meta">{o.entrega === 'entrega' ? `Entrega: ${o.endereco}` : 'Retirada'} · {new Date(o.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</p>
            <div className="adm-row">
              <label className="field"><span>Status</span>
                <select aria-label="Status" value={o.status} onChange={(e) => setStatus(o, e.target.value)}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
              </label>
              <a className="btn btn-blue" href={waLink(o.whatsapp, `Oi ${o.nome}! Aqui é o Lucas, sobre teu pedido de stickers #${o.id}.`)} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
