import { useState } from 'react'
import { adminList, adminUpsert, adminDelete, signedRefUrl } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { waLink } from '../lib/messages'

export const BOOKING_STATUS = ['novo', 'em conversa', 'orçado', 'agendado', 'finalizado', 'cancelado']
const fmt = (d) => (d ? new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '')
// datetime-local precisa de "AAAA-MM-DDTHH:MM" no horário local
const toLocalInput = (d) => (d ? new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '')

// Aba Agendamentos: pedidos do formulário, com status, data e contato rápido
export default function Bookings() {
  const { data, loading, error, reload } = useAsync(() => adminList('booking_requests'))
  const [filtro, setFiltro] = useState('abertos')
  const [rows, setRows] = useState(null)
  const list = rows ?? data ?? []
  const shown = list.filter((b) => (filtro === 'abertos' ? !['finalizado', 'cancelado'].includes(b.status) : filtro === 'todos' ? true : b.status === filtro))

  async function save(b, patch) {
    setRows(list.map((x) => (x.id === b.id ? { ...x, ...patch } : x)))   // atualiza na tela na hora
    try { await adminUpsert('booking_requests', { id: b.id, ...patch }) } catch (e) { alertErr(e); reload() }
  }
  async function remove(b) {
    await adminDelete('booking_requests', b.id).catch(alertErr)
    setRows(list.filter((x) => x.id !== b.id))
  }
  async function openRef(path) {
    try { window.open(await signedRefUrl(path), '_blank', 'noopener') } catch (e) { alertErr(e) }
  }

  return (
    <div>
      <div className="adm-head">
        <h1 className="adm-title">Agendamentos</h1>
        <select aria-label="Filtrar" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="abertos">Em aberto</option><option value="todos">Todos</option>
          {BOOKING_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading && !rows && <p>Carregando…</p>}
      {error && <p className="error">Erro ao carregar: {error.message}</p>}
      {!loading && !shown.length && <p className="adm-muted">Nenhum pedido aqui.</p>}
      <div className="adm-list">
        {shown.map((b) => (
          <article key={b.id} className={`adm-card st-${b.status.replace(' ', '-')}`}>
            <header className="adm-card-h">
              <h2>#{b.id} · {b.nome}</h2>
              <span className="adm-muted">{fmt(b.created_at)}{b.canal ? ` · foi pelo ${b.canal === 'whatsapp' ? 'WhatsApp' : 'Direct'}` : ''}</span>
            </header>
            <p className="adm-idea">{b.ideia}</p>
            <p className="adm-meta">{b.local_corpo} · {b.tamanho_cm} cm · {b.cor || '—'} · {b.periodo || '—'}</p>
            {b.referencias?.length > 0 && (
              <p className="adm-refs">{b.referencias.map((r, i) => <button key={r} className="adm-link" onClick={() => openRef(r)}>Ver referência {i + 1}</button>)}</p>
            )}
            <div className="adm-actions">
              <a className="btn btn-blue" href={waLink(b.whatsapp, `Oi ${b.nome}! Aqui é o Lucas, sobre teu pedido de tattoo #${b.id}.`)} target="_blank" rel="noreferrer">WhatsApp</a>
              {b.instagram && <a className="btn btn-ghost" href={`https://instagram.com/${b.instagram}`} target="_blank" rel="noreferrer">@{b.instagram}</a>}
            </div>
            <div className="adm-row">
              <label className="field"><span>Status</span>
                <select aria-label="Status" value={b.status} onChange={(e) => save(b, { status: e.target.value })}>
                  {BOOKING_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="field"><span>Data marcada</span>
                <input type="datetime-local" value={toLocalInput(b.data_agendada)} onChange={(e) => save(b, { data_agendada: e.target.value ? new Date(e.target.value).toISOString() : null })} />
              </label>
            </div>
            <label className="field"><span>Anotações (só tu vê)</span>
              <textarea defaultValue={b.observacoes_admin || ''} onBlur={(e) => e.target.value !== (b.observacoes_admin || '') && save(b, { observacoes_admin: e.target.value })} placeholder="Valor combinado, sinal, detalhes do desenho…" />
            </label>
            <ConfirmButton onConfirm={() => remove(b)}>Apagar pedido</ConfirmButton>
          </article>
        ))}
      </div>
    </div>
  )
}

export function alertErr(e) { console.error(e); window.alert?.(`Não deu certo: ${e?.message || e}`) }

/** Botão que pede um segundo clique para confirmar (evita apagar sem querer) */
export function ConfirmButton({ onConfirm, children }) {
  const [ask, setAsk] = useState(false)
  return ask
    ? <span className="adm-confirm"><button className="adm-danger" onClick={() => { setAsk(false); onConfirm() }}>Confirmar</button><button className="adm-link" onClick={() => setAsk(false)}>Cancelar</button></span>
    : <button className="adm-link adm-del" onClick={() => setAsk(true)}>{children}</button>
}
