import { useState } from 'react'
import { adminList, adminUpsert, adminDelete, uploadMedia, deleteMedia, publicUrl } from '../lib/api'
import { resizeImage } from '../lib/image'
import { useAsync } from '../hooks/useAsync'
import { brl } from '../lib/normalize'
import { alertErr, ConfirmButton } from './Bookings'

const STATUS = [['disponivel', 'Disponível'], ['reservado', 'Reservado'], ['tatuado', 'Tatuado (some do site)']]
const NEW = { nome: '', image_path: '', preco: '', tamanho: '', status: 'disponivel' }

// Aba Flashes: desenhos prontos para tatuar (cada flash é tatuado uma vez só)
export default function FlashesAdmin() {
  const { data, loading, error } = useAsync(() => adminList('flashes', { order: 'ordem', ascending: true }))
  const [rows, setRows] = useState(null)
  const [edit, setEdit] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const list = [...(rows ?? data ?? [])].sort((a, b) => a.ordem - b.ordem)

  async function pick(file) {
    setBusy(true)
    try { const blob = await resizeImage(file, 1200); const path = await uploadMedia(blob, 'flashes'); setEdit((s) => ({ ...s, image_path: path })) }
    catch (e) { setErr(`Imagem: ${e.message}`) }
    setBusy(false)
  }
  async function save(e) {
    e.preventDefault(); setErr('')
    if (edit.nome.trim().length < 2) return setErr('Dê um nome ao flash')
    if (!edit.image_path) return setErr('Envie a imagem do flash')
    const preco = String(edit.preco ?? '').trim() === '' ? null : Number(String(edit.preco).replace(',', '.'))
    if (preco !== null && (!Number.isFinite(preco) || preco < 0)) return setErr('Preço inválido')
    setBusy(true)
    try {
      const { created_at, ...row } = { ...edit, nome: edit.nome.trim(), preco, ordem: edit.ordem ?? list.length }
      const saved = await adminUpsert('flashes', row)
      setRows(row.id ? list.map((f) => (f.id === saved.id ? saved : f)) : [...list, saved]); setEdit(null)
    } catch (ex) { setErr(ex.message) }
    setBusy(false)
  }
  async function setStatus(f, status) {
    setRows(list.map((x) => (x.id === f.id ? { ...x, status } : x)))
    await adminUpsert('flashes', { id: f.id, status }).catch(alertErr)
  }
  async function move(i, d) {
    const j = i + d; if (j < 0 || j >= list.length) return
    const a = [...list];[a[i], a[j]] = [a[j], a[i]]
    const renum = a.map((f, n) => ({ ...f, ordem: n })); setRows(renum)
    await Promise.all([renum[i], renum[j]].map((f) => adminUpsert('flashes', { id: f.id, ordem: f.ordem }))).catch(alertErr)
  }
  async function remove(f) { await adminDelete('flashes', f.id).catch(alertErr); await deleteMedia(f.image_path); setRows(list.filter((x) => x.id !== f.id)) }

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-title">Flashes</h1>
          <p className="adm-muted">Aparecem na home em "Flashes & desenhos". "Quero esse" abre o pedido já com o flash. Sem preço, mostra a frase de preço dos Ajustes.</p>
        </div>
        <button className="btn btn-blue" onClick={() => { setErr(''); setEdit({ ...NEW }) }}>＋ Novo flash</button>
      </div>
      {edit && (
        <form className="card adm-form" onSubmit={save}>
          <h2 className="adm-sub">{edit.id ? 'Editar flash' : 'Novo flash'}</h2>
          <div className="adm-form-grid">
            <label className="adm-pic">
              {edit.image_path ? <img src={publicUrl(edit.image_path)} alt="" /> : <span>＋ Imagem</span>}
              <input type="file" accept="image/*" className="sr-only" aria-label="Imagem do flash" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
            </label>
            <div>
              <div className="field"><label htmlFor="fl-nome">Nome</label><input id="fl-nome" value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} /></div>
              <div className="adm-row">
                <div className="field"><label htmlFor="fl-preco">Preço (R$, opcional)</label><input id="fl-preco" inputMode="decimal" value={edit.preco ?? ''} onChange={(e) => setEdit({ ...edit, preco: e.target.value })} placeholder="150,00" /></div>
                <div className="field"><label htmlFor="fl-tam">Tamanho sugerido</label><input id="fl-tam" value={edit.tamanho || ''} onChange={(e) => setEdit({ ...edit, tamanho: e.target.value })} placeholder="ex.: 12 cm" /></div>
              </div>
              <div className="field"><label htmlFor="fl-st">Situação</label><select id="fl-st" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>{STATUS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
            </div>
          </div>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="adm-actions"><button className="btn btn-red" disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button><button type="button" className="btn btn-ghost" onClick={() => setEdit(null)}>Cancelar</button></div>
        </form>
      )}
      {loading && !rows && <p>Carregando…</p>}
      {error && <p className="error">Erro ao carregar: {error.message}</p>}
      <div className="adm-photos">
        {list.map((f, i) => (
          <article key={f.id} className={`adm-photo ${f.status === 'disponivel' ? '' : 'is-hidden'}`}>
            <img src={publicUrl(f.image_path)} alt="" />
            <div className="adm-photo-f">
              <strong>{f.nome}</strong>
              <span className="adm-muted">{f.preco ? brl(f.preco) : 'preço da frase padrão'}{f.tamanho ? ` · ${f.tamanho}` : ''}</span>
              <label className="field"><span>Situação</span>
                <select aria-label="Situação" value={f.status} onChange={(e) => setStatus(f, e.target.value)}>{STATUS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
              </label>
              <div className="adm-actions">
                <button type="button" className="adm-link" onClick={() => move(i, -1)} aria-label="Mover para trás">←</button>
                <button type="button" className="adm-link" onClick={() => move(i, 1)} aria-label="Mover para frente">→</button>
                <button type="button" className="adm-link" onClick={() => { setErr(''); setEdit(f) }}>Editar</button>
                <ConfirmButton onConfirm={() => remove(f)}>Apagar</ConfirmButton>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
