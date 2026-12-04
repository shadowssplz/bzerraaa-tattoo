import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { buildPixPayload } from '../lib/pix'
import { waLink, igLink, orderMessage } from '../lib/messages'
import { brl } from '../lib/normalize'

// Tela final do pedido: Pix copia e cola + QR Code + botão para mandar o comprovante
export default function PixPayment({ order, settings, onClose }) {
  const [svg, setSvg] = useState('')
  const [copied, setCopied] = useState('')
  const payload = useMemo(() => (settings.pix_chave
    ? buildPixPayload({ key: settings.pix_chave, name: settings.pix_nome || settings.nome_artistico, city: settings.pix_cidade || 'Fortaleza', amount: order.total, txid: `BZ${order.id}` })
    : ''), [order, settings])
  // QR em SVG (não depende de canvas)
  useEffect(() => { if (payload) QRCode.toString(payload, { type: 'svg', margin: 1, color: { dark: '#0B0B0D', light: '#F2F0EB' } }).then(setSvg).catch(() => setSvg('')) }, [payload])
  const msg = orderMessage(order)
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what) } catch { setCopied('') }
  }
  return (
    <div className="pix">
      <p className="eyebrow">Pedido recebido</p>
      <h3 className="pix-title">Pedido #{order.id}</h3>
      <p className="pix-total">{brl(order.total)}</p>
      {payload ? (
        <>
          <p className="pix-step">1. Pague com Pix (escaneie ou copie o código)</p>
          {svg && <div className="pix-qr" aria-label="QR Code Pix" dangerouslySetInnerHTML={{ __html: svg }} />}
          <label className="field">
            <span className="sr-only">Pix copia e cola</span>
            <textarea aria-label="Pix copia e cola" readOnly value={payload} rows={3} onFocus={(e) => e.target.select()} />
          </label>
          <button className="btn btn-ghost" onClick={() => copy(payload, 'pix')}>{copied === 'pix' ? 'Código copiado ✓' : 'Copiar código Pix'}</button>
          <p className="pix-step">2. Mande o comprovante</p>
        </>
      ) : (
        <p className="pix-step">Pagamento combinado pelo WhatsApp/Direct</p>
      )}
      <div className="pix-actions">
        {settings.whatsapp && (
          <a className="btn btn-blue" href={waLink(settings.whatsapp, msg)} target="_blank" rel="noreferrer">Enviar comprovante no WhatsApp</a>
        )}
        <a className="btn btn-ghost" href={igLink(settings.instagram)} target="_blank" rel="noreferrer" onClick={() => copy(msg, 'msg')}>
          {copied === 'msg' ? 'Mensagem copiada, é só colar no Direct' : 'Falar no Direct'}
        </a>
      </div>
      <button className="pix-close" onClick={onClose}>Fechar</button>
    </div>
  )
}
