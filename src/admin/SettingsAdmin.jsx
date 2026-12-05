import { useEffect, useState } from 'react'
import { getSettings, updateSettings, uploadMedia, publicUrl } from '../lib/api'
import { resizeImage } from '../lib/image'
import { onlyDigitsPhone, normalizeInstagram } from '../lib/normalize'

const FIELDS = [
  ['nome_artistico', 'Nome no site'], ['cidade', 'Cidade'], ['hero_texto', 'Frase da página inicial'],
  ['whatsapp', 'WhatsApp (com DDD)'], ['instagram', 'Instagram'],
  ['pix_chave', 'Chave Pix'], ['pix_nome', 'Nome do recebedor do Pix'], ['pix_cidade', 'Cidade do recebedor do Pix'],
]

// Aba Ajustes: contatos, Pix, textos e agenda aberta/fechada
export default function SettingsAdmin() {
  const [s, setS] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { getSettings().then(setS).catch((e) => setMsg(e.message)) }, [])
  if (!s) return <p>{msg || 'Carregando…'}</p>
  // foto do "Quem sou eu": reduz e sobe para public-media/sobre
  async function pickFoto(file) {
    setMsg('Enviando foto…')
    try { const blob = await resizeImage(file, 1200); const path = await uploadMedia(blob, 'sobre'); setS((v) => ({ ...v, sobre_foto: path })); setMsg('Foto pronta — clique em Salvar ajustes') }
    catch (ex) { setMsg(`Foto: ${ex.message}`) }
  }
  async function save(e) {
    e.preventDefault(); setMsg('')
    try {
      const { id, updated_at, ...rest } = s
      const estilos = Array.isArray(s.estilos) ? s.estilos : String(s.estilos || '').split(',').map((x) => x.trim()).filter(Boolean)
      const saved = await updateSettings({ ...rest, estilos, whatsapp: onlyDigitsPhone(s.whatsapp), instagram: normalizeInstagram(s.instagram) })
      setS(saved); setMsg('Salvo ✓ (recarregue o site para ver)')
    } catch (ex) { setMsg(`Erro: ${ex.message}`) }
  }
  return (
    <form className="card adm-form" onSubmit={save}>
      <h1 className="adm-title">Ajustes</h1>
      <div className="adm-settings">
        {FIELDS.map(([k, label]) => (
          <div key={k} className="field"><label htmlFor={`st-${k}`}>{label}</label><input id={`st-${k}`} value={s[k] || ''} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></div>
        ))}
      </div>
      <h2 className="adm-sub">Quem sou eu (página inicial)</h2>
      <div className="adm-form-grid">
        <label className="adm-pic">
          {s.sobre_foto ? <img src={publicUrl(s.sobre_foto)} alt="" /> : <span>＋ Foto do Lucas</span>}
          <input type="file" accept="image/*" className="sr-only" aria-label="Foto do Quem sou eu" onChange={(e) => e.target.files?.[0] && pickFoto(e.target.files[0])} />
        </label>
        <div>
          <div className="field"><label htmlFor="st-sobre_titulo">Título</label><input id="st-sobre_titulo" value={s.sobre_titulo || ''} onChange={(e) => setS({ ...s, sobre_titulo: e.target.value })} /></div>
          <div className="field"><label htmlFor="st-sobre_texto">Texto de apresentação</label><textarea id="st-sobre_texto" value={s.sobre_texto || ''} onChange={(e) => setS({ ...s, sobre_texto: e.target.value })} rows={5} /></div>
          <div className="field"><label htmlFor="st-estilos">Estilos (separe por vírgula)</label><input id="st-estilos" value={Array.isArray(s.estilos) ? s.estilos.join(', ') : (s.estilos || '')} onChange={(e) => setS({ ...s, estilos: e.target.value })} /></div>
          <div className="adm-row">
            <div className="field"><label htmlFor="st-endereco">Endereço</label><input id="st-endereco" value={s.endereco || ''} onChange={(e) => setS({ ...s, endereco: e.target.value })} /></div>
            <div className="field"><label htmlFor="st-preco_flash">Frase de preço</label><input id="st-preco_flash" value={s.preco_flash || ''} onChange={(e) => setS({ ...s, preco_flash: e.target.value })} /></div>
          </div>
        </div>
      </div>
      <label className="adm-check"><input type="checkbox" checked={s.agenda_aberta} onChange={(e) => setS({ ...s, agenda_aberta: e.target.checked })} /> Agenda aberta (desmarque para mostrar "Lista de espera")</label>
      <p className="adm-muted">O Pix só aparece no site quando a chave estiver preenchida. O botão de WhatsApp só aparece com o número preenchido.</p>
      {msg && <p role="status">{msg}</p>}
      <button className="btn btn-red">Salvar ajustes</button>
    </form>
  )
}
