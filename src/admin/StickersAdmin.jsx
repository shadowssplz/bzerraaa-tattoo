import { useState } from 'react'
import { adminList, adminUpsert, adminDelete, uploadMedia, deleteMedia, publicUrl } from '../lib/api'
import { resizeImage } from '../lib/image'
import { useAsync } from '../hooks/useAsync'
import { brl } from '../lib/normalize'
import { alertErr, ConfirmButton } from './Bookings'

const NEW = { nome: '', tipo: 'unidade', descricao: '', preco: '', image_path: '', disponivel: true, destaque: false, ordem: 0 }

// Aba Stickers: cadastrar, editar preço/foto, marcar esgotado e destaque
export default function StickersAdmin() {
  const { data, loading, error } = useAsync(() => adminList('stickers', { order: 'ordem', ascending: true }))
  const [rows, setRows] = useState(null)
  const [edit, setEdit] = useState(null)       // sticker sendo editado (ou NEW)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const list = rows ?? data ?? []

  async function pickImage(file) {
    setBusy(true)
    try { const blob = await resizeImage(file, 1200); const path = await uploadMedia(blob, 'stickers'); setEdit((s) => ({ ...s, image_path: path })) }
    catch (e) { setErr(`Imagem: ${e.message}`) }
    setBusy(false)
  }
  async function save(e) {
    e.preventDefault(); setErr('')
    const preco = Number(String(edit.preco).replace(',', '.'))
    if (edit.nome.trim().length < 2) return setErr('Dê um nome ao sticker')
    if (!Number.isFinite(preco) || preco < 0) return setErr('Preço inválido')
    if (!edit.image_path) return setErr('Envie a foto do sticker')
    setBusy(true)
    try {
      const { created_at, ...row } = { ...edit, nome: edit.nome.trim(), preco }
      const saved = await adminUpsert('stickers', row)
      setRows(row.id ? list.map((s) => (s.id === saved.id ? saved : s)) : [...list, saved])
      setEdit(null)
    } catch (ex) { setErr(ex.message) }
    setBusy(false)
  }
  async function quick(s, p) {
    setRows(list.map((x) => (x.id === s.id ? { ...x, ...p } : x)))
    await adminUpsert('stickers', { id: s.id, ...p }).catch(alertErr)
  }
  async function remove(s) {
    await adminDelete('stickers', s.id).catch(alertErr); await deleteMedia(s.image_path)
    setRows(list.filter((x) => x.id !== s.id))
  }

  return (
    <div>
      <div className="adm-head">
        <h1 className="adm-title">Stickers</h1>
        <button className="btn btn-blue" onClick={() => { setErr(''); setEdit({ ...NEW, ordem: list.length }) }}>＋ Novo sticker</button>
      </div>
      {loading && !rows && <p>Carregando…</p>}
      {error && <p className="error">Erro ao carregar: {error.message}</p>}

      {edit && (
        <form className="card adm-form" onSubmit={save}>
          <h2 className="adm-sub">{edit.id ? 'Editar sticker' : 'Novo sticker'}</h2>
          <div className="adm-form-grid">
            <label className="adm-pic">
              {edit.image_path ? <img src={publicUrl(edit.image_path)} alt="" /> : <span>＋ Foto</span>}
              <input type="file" accept="image/*" className="sr-only" aria-label="Foto do sticker" onChange={(e) => e.target.files?.[0] && pickImage(e.target.files[0])} />
            </label>
            <div>
              <div className="field"><label htmlFor="s-nome">Nome</label><input id="s-nome" value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} /></div>
              <div className="adm-row">
                <div className="field"><label htmlFor="s-tipo">Tipo</label><select id="s-tipo" value={edit.tipo} onChange={(e) => setEdit({ ...edit, tipo: e.target.value })}><option value="unidade">Unidade</option><option value="cartela">Cartela</option></select></div>
                <div className="field"><label htmlFor="s-preco">Preço (R$)</label><input id="s-preco" inputMode="decimal" value={edit.preco} onChange={(e) => setEdit({ ...edit, preco: e.target.value })} placeholder="8,00" /></div>
              </div>
              <div className="field"><label htmlFor="s-desc">Descrição (opcional)</label><input id="s-desc" value={edit.descricao || ''} onChange={(e) => setEdit({ ...edit, descricao: e.target.value })} placeholder="ex.: 6 stickers, vinil fosco" /></div>
              <label className="adm-check"><input type="checkbox" checked={edit.disponivel} onChange={(e) => setEdit({ ...edit, disponivel: e.target.checked })} /> Disponível</label>
              <label className="adm-check"><input type="checkbox" checked={edit.destaque} onChange={(e) => setEdit({ ...edit, destaque: e.target.checked })} /> Destaque na página inicial</label>
            </div>
          </div>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="adm-actions"><button className="btn btn-red" disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button><button type="button" className="btn btn-ghost" onClick={() => setEdit(null)}>Cancelar</button></div>
        </form>
      )}

      <div className="adm-photos">
        {list.map((s) => (
          <article key={s.id} className={`adm-photo ${s.disponivel ? '' : 'is-hidden'}`}>
            <img src={publicUrl(s.image_path)} alt="" />
            <div className="adm-photo-f">
              <strong>{s.nome}</strong>
              <span className="adm-muted">{s.tipo} · {brl(s.preco)}{s.destaque ? ' · ★ destaque' : ''}</span>
              <label className="adm-check"><input type="checkbox" checked={s.disponivel} onChange={(e) => quick(s, { disponivel: e.target.checked })} /> Disponível</label>
              <div className="adm-actions"><button className="adm-link" onClick={() => setEdit(s)}>Editar</button><ConfirmButton onConfirm={() => remove(s)}>Apagar</ConfirmButton></div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
