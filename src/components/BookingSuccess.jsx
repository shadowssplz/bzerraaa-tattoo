import { useState } from 'react'
import { Link } from 'react-router'
import { waLink, igLink, bookingMessage } from '../lib/messages'

// Tela depois do envio: cliente escolhe WhatsApp ou Direct
export default function BookingSuccess({ booking, settings, onChannel }) {
  const [copied, setCopied] = useState(false)
  const msg = bookingMessage(booking)
  async function direct() {
    onChannel('instagram')
    try { await navigator.clipboard.writeText(msg); setCopied(true) } catch { setCopied(false) }
  }
  return (
    <main className="wrap agd agd-done">
      <div className="card agd-done-card">
        <p className="eyebrow">Pedido {booking.id ? `#${booking.id}` : ''}</p>
        <h1 className="section-title">Recebido! 🔥</h1>
        <p>Agora escolhe onde quer continuar a conversa para o orçamento:</p>
        <div className="agd-choices">
          {settings.whatsapp && (
            <a className="btn btn-blue" href={waLink(settings.whatsapp, msg)} target="_blank" rel="noreferrer" onClick={() => onChannel('whatsapp')}>Continuar no WhatsApp</a>
          )}
          <a className="btn btn-red" href={igLink(settings.instagram)} target="_blank" rel="noreferrer" onClick={direct}>Continuar no Direct</a>
        </div>
        <p className="agd-hint">{copied
          ? 'Mensagem copiada ✓ — no Direct é só colar e enviar.'
          : 'No Direct, a mensagem com teu pedido é copiada automaticamente: é só colar.'}</p>
        <details className="agd-msg"><summary>Ver a mensagem</summary><pre>{msg}</pre></details>
        <Link to="/" className="agd-back">Voltar para o início</Link>
      </div>
    </main>
  )
}
