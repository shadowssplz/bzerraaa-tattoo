import { useEffect, useState } from 'react'
import { getSettings, updateSettings } from '../lib/api'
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
  async function save(e) {
    e.preventDefault(); setMsg('')
    try {
      const { id, updated_at, ...rest } = s
      const saved = await updateSettings({ ...rest, whatsapp: onlyDigitsPhone(s.whatsapp), instagram: normalizeInstagram(s.instagram) })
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
      <label className="adm-check"><input type="checkbox" checked={s.agenda_aberta} onChange={(e) => setS({ ...s, agenda_aberta: e.target.checked })} /> Agenda aberta (desmarque para mostrar "Lista de espera")</label>
      <p className="adm-muted">O Pix só aparece no site quando a chave estiver preenchida. O botão de WhatsApp só aparece com o número preenchido.</p>
      {msg && <p role="status">{msg}</p>}
      <button className="btn btn-red">Salvar ajustes</button>
    </form>
  )
}
