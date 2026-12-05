import { useState } from 'react'
import { listDepoimentos, createDepoimento } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { normalizeInstagram } from '../lib/normalize'
import './Testimonials.css'

const Stars = ({ n }) => (
  <span className="tst-stars" aria-label={`Nota ${n} de 5`}>{'★'.repeat(n)}<span aria-hidden="true">{'★'.repeat(5 - n)}</span></span>
)

// Feedbacks: aprovados pelo Lucas aparecem aqui; qualquer cliente pode mandar o seu
export default function Testimonials() {
  const { data } = useAsync(() => listDepoimentos())
  const items = data || []
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ nome: '', instagram: '', texto: '', nota: 5 })
  const [hp, setHp] = useState('')
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault(); setErr('')
    if (f.nome.trim().length < 2) return setErr('Informe seu nome')
    if (f.texto.trim().length < 10) return setErr('Escreve pelo menos 10 letras no feedback')
    if (hp) return setSent(true)                       // robô: finge que deu certo
    setBusy(true)
    try {
      await createDepoimento({ nome: f.nome.trim(), instagram: normalizeInstagram(f.instagram), texto: f.texto.trim(), nota: Number(f.nota) })
      setSent(true)
    } catch (ex) { setErr('Não deu para enviar agora. ' + (ex?.message || '')) }
    setBusy(false)
  }

  return (
    <section id="feedbacks" className="tst wrap" aria-labelledby="tst-title">
      <p className="eyebrow">Quem já tatuou</p>
      <h2 id="tst-title" className="section-title">Feedbacks</h2>

      {items.length > 0 ? (
        <div className="tst-grid">
          {items.map((d) => (
            <figure key={d.id} className="tst-card">
              <Stars n={d.nota} />
              <blockquote>{d.texto}</blockquote>
              <figcaption><strong>{d.nome}</strong>{d.instagram && <span>@{d.instagram}</span>}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="tst-empty">Ainda não tem feedbacks por aqui. Seja o primeiro a contar como foi a tua tattoo! ✍️</p>
      )}

      {!open && !sent && <button className="btn btn-blue" onClick={() => setOpen(true)}>Deixar meu feedback</button>}
      {sent && <p className="tst-ok" role="status">Valeu demais! 🙏 Teu feedback aparece aqui depois que o Lucas aprovar.</p>}
      {open && !sent && (
        <form className="tst-form glass" onSubmit={submit} noValidate>
          <div className="tst-row">
            <div className="field"><label htmlFor="t-nome">Seu nome</label><input id="t-nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} maxLength={80} /></div>
            <div className="field"><label htmlFor="t-insta">Instagram (opcional)</label><input id="t-insta" value={f.instagram} onChange={(e) => setF({ ...f, instagram: e.target.value })} placeholder="@seuuser" maxLength={60} /></div>
          </div>
          <fieldset className="tst-rate">
            <legend>Nota</legend>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className={n <= f.nota ? 'on' : ''}>
                <input type="radio" name="nota" value={n} checked={Number(f.nota) === n} onChange={() => setF({ ...f, nota: n })} className="sr-only" />
                <span aria-hidden="true">★</span><span className="sr-only">{n} estrela{n > 1 ? 's' : ''}</span>
              </label>
            ))}
          </fieldset>
          <div className="field"><label htmlFor="t-texto">Seu feedback</label><textarea id="t-texto" value={f.texto} onChange={(e) => setF({ ...f, texto: e.target.value })} maxLength={600} placeholder="Como foi a experiência, o resultado, a cicatrização…" /></div>
          <div className="sr-only" aria-hidden="true"><label htmlFor="t-site">Não preencha este campo</label><input id="t-site" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></div>
          {err && <p className="error" role="alert">{err}</p>}
          <button className="btn btn-red" disabled={busy}>{busy ? 'Enviando…' : 'Enviar feedback'}</button>
        </form>
      )}
    </section>
  )
}
