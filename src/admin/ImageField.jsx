import { useState } from 'react'
import { uploadMedia, publicUrl } from '../lib/api'
import { resizeImage } from '../lib/image'

// Campo de imagem do site: mostra a atual, troca (reduz e envia) e volta para a arte padrão
export default function ImageField({ label, hint, value, defaultSrc, folder, maxPx = 1600, round = false, onChange }) {
  const [msg, setMsg] = useState('')
  const src = value ? publicUrl(value) : defaultSrc
  async function pick(file) {
    setMsg('Enviando…')
    try { const blob = await resizeImage(file, maxPx); onChange(await uploadMedia(blob, folder)); setMsg('Pronto — clique em Salvar ajustes') }
    catch (e) { setMsg(`Não deu: ${e.message}`) }
  }
  return (
    <div className="imgf">
      <label className={`imgf-pic ${round ? 'is-round' : ''}`}>
        {src ? <img src={src} alt="" /> : <span>＋</span>}
        <input type="file" accept="image/*" className="sr-only" aria-label={label} onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
      </label>
      <div className="imgf-info">
        <strong>{label}</strong>
        {hint && <span className="adm-muted">{hint}</span>}
        <div className="adm-actions">
          <label className="btn btn-blue imgf-btn">Trocar imagem<input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} /></label>
          {value && <button type="button" className="adm-link" onClick={() => { onChange(''); setMsg('Volta para a arte padrão ao salvar') }}>Usar a padrão</button>}
        </div>
        {msg && <span className="adm-muted" role="status">{msg}</span>}
      </div>
    </div>
  )
}
