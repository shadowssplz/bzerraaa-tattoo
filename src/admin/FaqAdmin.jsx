import { useState } from 'react'
import { adminList, adminUpsert, adminDelete } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { alertErr, ConfirmButton } from './Bookings'

// Perguntas frequentes: cada pergunta salva na hora (não depende do "Salvar ajustes")
export default function FaqAdmin() {
  const { data, loading } = useAsync(() => adminList('faqs', { order: 'ordem', ascending: true }))
  const [rows, setRows] = useState(null)
  const [edit, setEdit] = useState(null)
  const [err, setErr] = useState('')
  const list = [...(rows ?? data ?? [])].sort((a, b) => a.ordem - b.ordem)

  async function save(e) {
    e.preventDefault(); setErr('')
    if (edit.pergunta.trim().length < 3) return setErr('Escreva a pergunta')
    if (edit.resposta.trim().length < 3) return setErr('Escreva a resposta')
    try {
      const row = { ...edit, pergunta: edit.pergunta.trim(), resposta: edit.resposta.trim() }
      delete row.created_at
      const saved = await adminUpsert('faqs', row)
      setRows(row.id ? list.map((q) => (q.id === saved.id ? saved : q)) : [...list, saved]); setEdit(null)
    } catch (ex) { setErr(ex.message) }
  }
  async function move(i, d) {
    const j = i + d; if (j < 0 || j >= list.length) return
    const a = [...list];[a[i], a[j]] = [a[j], a[i]]
    const renum = a.map((q, n) => ({ ...q, ordem: n })); setRows(renum)
    await Promise.all([renum[i], renum[j]].map((q) => adminUpsert('faqs', { id: q.id, ordem: q.ordem }))).catch(alertErr)
  }
  async function toggle(q) {
    setRows(list.map((x) => (x.id === q.id ? { ...x, publicado: !x.publicado } : x)))
    await adminUpsert('faqs', { id: q.id, publicado: !q.publicado }).catch(alertErr)
  }
  async function remove(q) { await adminDelete('faqs', q.id).catch(alertErr); setRows(list.filter((x) => x.id !== q.id)) }

  return (
    <div>
      {loading && !rows && <p>Carregando…</p>}
      <div className="faq-adm">
        {list.map((q, i) => (
          <div key={q.id} className={`faq-adm-item ${q.publicado ? '' : 'is-hidden'}`}>
            <div><strong>{q.pergunta}</strong><p className="adm-muted">{q.resposta}</p></div>
            <div className="le-actions">
              <button type="button" onClick={() => move(i, -1)} aria-label="Subir">▲</button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Descer">▼</button>
              <button type="button" className="adm-link" onClick={() => { setErr(''); setEdit(q) }}>Editar</button>
              <button type="button" className="adm-link" onClick={() => toggle(q)}>{q.publicado ? 'Ocultar' : 'Mostrar'}</button>
              <ConfirmButton onConfirm={() => remove(q)}>Apagar</ConfirmButton>
            </div>
          </div>
        ))}
      </div>
      {edit ? (
        <div className="card adm-form">
          <div className="field"><label htmlFor="q-perg">Pergunta</label><input id="q-perg" value={edit.pergunta} onChange={(e) => setEdit({ ...edit, pergunta: e.target.value })} /></div>
          <div className="field"><label htmlFor="q-resp">Resposta</label><textarea id="q-resp" value={edit.resposta} onChange={(e) => setEdit({ ...edit, resposta: e.target.value })} rows={4} /></div>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="adm-actions"><button type="button" className="btn btn-red" onClick={save}>Salvar pergunta</button><button type="button" className="btn btn-ghost" onClick={() => setEdit(null)}>Cancelar</button></div>
        </div>
      ) : (
        <button type="button" className="btn btn-ghost" onClick={() => { setErr(''); setEdit({ pergunta: '', resposta: '', publicado: true, ordem: list.length }) }}>＋ Nova pergunta</button>
      )}
    </div>
  )
}
