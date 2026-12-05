import { useEffect } from 'react'
import './Lightbox.css'

// Foto em tela cheia; fecha com Esc, clique fora ou no X
export default function Lightbox({ src, alt, onClose }) {
  useEffect(() => {
    if (!src) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [src, onClose])
  if (!src) return null
  return (
    <div className="lb on-dark" role="dialog" aria-modal="true" aria-label={alt || 'Foto'} onClick={onClose}>
      <button className="lb-x" onClick={onClose} aria-label="Fechar">×</button>
      <img src={src} alt={alt} onClick={(e) => e.stopPropagation()} />
      {alt && <p className="lb-cap">{alt}</p>}
    </div>
  )
}
