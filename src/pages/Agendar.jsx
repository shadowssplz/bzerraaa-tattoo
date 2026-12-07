import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { createBooking, setBookingChannel, listFlashes, publicUrl } from '../lib/api'
import { resizeImage } from '../lib/image'
import { onlyDigitsPhone, normalizeInstagram } from '../lib/normalize'
import { useSettings } from '../hooks/useSettings'
import BookingSuccess from '../components/BookingSuccess'
import './Agendar.css'

const EMPTY = { nome: '', whatsapp: '', instagram: '', ideia: '', local_corpo: '', tamanho_cm: '', cor: 'Preto e cinza', periodo: 'Tanto faz' }
const MAX_FOTOS = 3

// Valida os campos obrigatórios; devolve { campo: mensagem }
function validate(f) {
  const e = {}
  if (f.nome.trim().length < 2) e.nome = 'Informe seu nome'
  if (f.whatsapp.replace(/\D/g, '').length < 10) e.whatsapp = 'Informe seu WhatsApp'
  if (f.ideia.trim().length < 3) e.ideia = 'Conta tua ideia'
  if (!f.local_corpo.trim()) e.local_corpo = 'Informe o local do corpo'
  const t = Number(f.tamanho_cm)
  if (!Number.isInteger(t) || t < 1 || t > 200) e.tamanho_cm = 'Informe o tamanho em cm (1 a 200)'
  return e
}

// Formulário de pedido de tattoo/orçamento
export default function Agendar() {
  const settings = useSettings()
  const [params] = useSearchParams()
  const flashId = Number(params.get('flash')) || null
  const estilo = params.get('estilo') || ''
  // vindo de um estilo (cartões da home), a ideia já começa com ele
  const [f, setF] = useState(() => (estilo ? { ...EMPTY, ideia: `Estilo ${estilo}: ` } : EMPTY))
  const [flash, setFlash] = useState(null)
  // vindo de um flash ("Quero esse"), mostra o desenho escolhido e preenche a ideia
  useEffect(() => {
    if (!flashId) return
    listFlashes().then((list) => {
      const fl = (list || []).find((x) => x.id === flashId)
      if (!fl) return
      setFlash(fl)
      setF((v) => (v.ideia ? v : { ...v, ideia: `Quero o flash "${fl.nome}".` }))
    }).catch(() => {})
  }, [flashId])
  const [hp, setHp] = useState('')                 // honeypot: só robô preenche
  const [fotos, setFotos] = useState([])           // [{ blob, url, name }]
  const [avisos, setAvisos] = useState([])
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState('')
  const [done, setDone] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  // libera as prévias da memória ao sair
  useEffect(() => () => fotos.forEach((p) => p.url && URL.revokeObjectURL?.(p.url)), [fotos])

  async function onFiles(e) {
    const list = [...(e.target.files || [])]
    const novos = []
    const msgs = []
    const livres = MAX_FOTOS - fotos.length
    if (list.length > livres) msgs.push(`Envie no máximo 3 imagens (as extras foram ignoradas).`)
    for (const file of list.slice(0, Math.max(0, livres))) {
      try {
        const blob = await resizeImage(file)
        const url = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(blob) : ''
        novos.push({ blob, url, name: file.name })
      } catch {
        msgs.push(`${file.name}: formato não suportado, envie JPG ou PNG.`)
      }
    }
    setFotos((v) => [...v, ...novos])
    setAvisos(msgs)
    e.target.value = ''
  }

  async function submit(e) {
    e.preventDefault()
    setFail('')
    const errs = validate(f)
    setErrors(errs)
    if (Object.keys(errs).length) return
    // robô: finge que deu certo e não grava nada
    if (hp) return setDone({ id: 0, ...f })
    setBusy(true)
    try {
      const data = { ...f, nome: f.nome.trim(), ideia: f.ideia.trim(), whatsapp: onlyDigitsPhone(f.whatsapp), instagram: normalizeInstagram(f.instagram), tamanho_cm: Number(f.tamanho_cm), ...(flash ? { flash_id: flash.id } : {}) }
      const files = fotos.map((p, i) => new File([p.blob], `ref-${i + 1}.${p.blob.type === 'image/webp' ? 'webp' : 'jpg'}`, { type: p.blob.type }))
      const { id } = await createBooking(data, files)
      setDone({ id, ...data, flash_nome: flash?.nome })
      window.scrollTo?.({ top: 0 })
    } catch (ex) {
      setFail('Não deu para enviar agora. Confere a internet e tenta de novo. ' + (ex?.message || ''))
    } finally { setBusy(false) }
  }

  if (done) return <BookingSuccess booking={done} settings={settings} onChannel={(c) => done.id && setBookingChannel(done.id, c).catch(() => {})} />

  const field = (k, label, input) => (
    <div className="field">
      <label htmlFor={`a-${k}`}>{label}</label>
      {input}
      {errors[k] && <span className="error">{errors[k]}</span>}
    </div>
  )

  return (
    <main className="wrap agd">
      <div className="agd-intro glass">
        <p className="eyebrow">Agendamento</p>
        <h1 className="section-title">Bora tatuar?</h1>
        <p>Manda tua ideia aqui. Depois tu escolhe se quer continuar no <strong>WhatsApp</strong> ou no <strong>Direct</strong> pra eu fazer o orçamento e marcar a data.</p>
        {flash && (
          <div className="agd-flash">
            <img src={publicUrl(flash.image_path)} alt="" />
            <p><span className="eyebrow">Flash escolhido</span><strong>{flash.nome}</strong></p>
          </div>
        )}
        {!settings.agenda_aberta && <p className="agd-wait">A agenda está cheia no momento — teu pedido entra na lista de espera.</p>}
      </div>

      <form className="agd-form card" onSubmit={submit} noValidate>
        <div className="agd-grid">
          {field('nome', 'Seu nome', <input id="a-nome" value={f.nome} onChange={set('nome')} autoComplete="name" maxLength={120} />)}
          {field('whatsapp', 'WhatsApp', <input id="a-whatsapp" value={f.whatsapp} onChange={set('whatsapp')} inputMode="tel" autoComplete="tel" placeholder="(85) 9 9999-9999" />)}
          {field('instagram', 'Instagram (opcional)', <input id="a-instagram" value={f.instagram} onChange={set('instagram')} placeholder="@seuuser" maxLength={60} />)}
          {field('local_corpo', 'Local do corpo', <input id="a-local_corpo" value={f.local_corpo} onChange={set('local_corpo')} placeholder="Antebraço, costas, panturrilha…" maxLength={120} />)}
          {field('tamanho_cm', 'Tamanho aproximado (cm)', <input id="a-tamanho_cm" value={f.tamanho_cm} onChange={set('tamanho_cm')} inputMode="numeric" placeholder="15" />)}
          {field('cor', 'Estilo', (
            <select id="a-cor" value={f.cor} onChange={set('cor')}>
              <option>Preto e cinza</option><option>Preto, cinza e vermelho</option><option>Colorida</option><option>Não sei, quero sugestão</option>
            </select>
          ))}
          {field('periodo', 'Melhor período', (
            <select id="a-periodo" value={f.periodo} onChange={set('periodo')}>
              <option>Tanto faz</option><option>Manhã</option><option>Tarde</option><option>Noite</option>
            </select>
          ))}
        </div>
        {field('ideia', 'Sua ideia', <textarea id="a-ideia" value={f.ideia} onChange={set('ideia')} maxLength={2000} placeholder="Conta o desenho, se é um flash do Insta, referências, significado…" />)}

        <div className="field">
          <label htmlFor="a-fotos">Fotos de referência (até 3)</label>
          {/* input nativo escondido; o botão visível é o label abaixo */}
          <input id="a-fotos" className="sr-only" type="file" accept="image/*" multiple onChange={onFiles} disabled={fotos.length >= MAX_FOTOS} />
          <label htmlFor="a-fotos" className={`btn btn-ghost agd-pick ${fotos.length >= MAX_FOTOS ? 'is-off' : ''}`} aria-hidden="true">＋ Escolher fotos ({fotos.length}/3)</label>
          {avisos.map((m) => <span key={m} className="error">{m}</span>)}
          {fotos.length > 0 && (
            <div className="agd-thumbs">
              {fotos.map((p, i) => (
                <figure key={i}>
                  <img src={p.url} alt={`Referência ${i + 1}`} />
                  <button type="button" onClick={() => setFotos(fotos.filter((_, n) => n !== i))} aria-label={`Remover referência ${i + 1}`}>×</button>
                </figure>
              ))}
            </div>
          )}
        </div>

        {/* honeypot escondido de pessoas */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="a-site">Não preencha este campo</label>
          <input id="a-site" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
        </div>

        {fail && <p className="error" role="alert">{fail}</p>}
        <button className="btn btn-red agd-send" disabled={busy}>{busy ? 'Enviando…' : 'Enviar pedido'}</button>
        <p className="agd-note">Teus dados ficam só com o Lucas, para responder o teu pedido.</p>
      </form>
    </main>
  )
}
