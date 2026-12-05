import { useState } from 'react'
import { adminList, adminUpsert, adminDelete } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { normalizeInstagram } from '../lib/normalize'
import { alertErr, ConfirmButton } from './Bookings'

const NEW = { nome: '', instagram: '', texto: '', nota: 5 }

// Aba Feedbacks: aprovar o que os clientes mandam pelo site, ocultar, apagar ou cadastrar um
export default function FeedbacksAdmin() {
  const { data, loading, error } = useAsync(() => adminList('depoimentos'))
  const [rows, setRows] = useState(null)
  const [novo, setNovo] = useState(null)
  const [err, setErr] = useState('')
  const list = rows ?? data ?? []
  const pend = list.filter((d) => !d.publicado).length

  async function toggle(d) {
    const publicado = !d.publicado
    setRows(list.map((x) => (x.id === d.id ? { ...x, publicado } : x)))
    await adminUpsert('depoimentos', { id: d.id, publicado }).catch(alertErr)
  }
  async function remove(d) {
    await adminDelete('depoimentos', d.id).catch(alertErr)
    setRows(list.filter((x) => x.id !== d.id))
  }
  async function add(e) {
    e.preventDefault(); setErr('')
    if (novo.nome.trim().length < 2) return setErr('Informe o nome do cliente')
    if (novo.texto.trim().length < 10) return setErr('O feedback precisa ter pelo menos 10 letras')
    try {
      const saved = await adminUpsert('depoimentos', { nome: novo.nome.trim(), instagram: normalizeInstagram(novo.instagram), texto: novo.texto.trim(), nota: Number(novo.nota), publicado: true, origem: 'painel' })
      setRows([saved, ...list]); setNovo(null)
    } catch (ex) { setErr(ex.message) }
  }

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-title">Feedbacks</h1>
          <p className="adm-muted">{pend ? `${pend} esperando aprovação. ` : ''}Só os aprovados aparecem no site, antes do rodapé.</p>
        </div>
        <button className="btn btn-blue" onClick={() => { setErr(''); setNovo({ ...NEW }) }}>＋ Cadastrar feedback</button>
      </div>
      {novo && (
        <form className="card adm-form" onSubmit={add}>
          <div className="adm-row">
            <div className="field"><label htmlFor="f-nome">Nome do cliente</label><input id="f-nome" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} /></div>
            <div className="field"><label htmlFor="f-insta">Instagram</label><input id="f-insta" value={novo.instagram} onChange={(e) => setNovo({ ...novo, instagram: e.target.value })} /></div>
            <div className="field"><label htmlFor="f-nota">Nota</label><select id="f-nota" value={novo.nota} onChange={(e) => setNovo({ ...novo, nota: e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select></div>
          </div>
          <div className="field"><label htmlFor="f-texto">Feedback (copie o que o cliente escreveu)</label><textarea id="f-texto" value={novo.texto} onChange={(e) => setNovo({ ...novo, texto: e.target.value })} maxLength={600} /></div>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="adm-actions"><button className="btn btn-red">Salvar e publicar</button><button type="button" className="btn btn-ghost" onClick={() => setNovo(null)}>Cancelar</button></div>
        </form>
      )}
      {loading && !rows && <p>Carregando…</p>}
      {error && <p className="error">Erro ao carregar: {error.message}</p>}
      {!loading && !list.length && <p className="adm-muted">Nenhum feedback ainda.</p>}
      <div className="adm-list">
        {list.map((d) => (
          <article key={d.id} className={`adm-card ${d.publicado ? '' : 'st-novo'}`}>
            <header className="adm-card-h">
              <h2>{d.nome}{d.instagram ? ` · @${d.instagram}` : ''}</h2>
              <span className="adm-muted">{'★'.repeat(d.nota)} · {d.origem === 'site' ? 'enviado pelo site' : 'cadastrado no painel'} · {new Date(d.created_at).toLocaleDateString('pt-BR')}</span>
            </header>
            <p className="adm-idea">{d.texto}</p>
            <div className="adm-actions">
              <button className={`btn ${d.publicado ? 'btn-ghost' : 'btn-blue'}`} onClick={() => toggle(d)}>{d.publicado ? 'Ocultar do site' : 'Aprovar'}</button>
              <ConfirmButton onConfirm={() => remove(d)}>Apagar</ConfirmButton>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
