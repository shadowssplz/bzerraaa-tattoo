// Links e mensagens prontas para WhatsApp e Direct
import { onlyDigitsPhone, normalizeInstagram, brl } from './normalize'

export const waLink = (phone, text) => `https://wa.me/${onlyDigitsPhone(phone)}?text=${encodeURIComponent(text)}`
export const igLink = (user) => `https://ig.me/m/${normalizeInstagram(user)}`

/** Mensagem do pedido de agendamento (vai pro Whats ou é copiada pro Direct) */
export function bookingMessage(r) {
  return [
    `Oi Lucas! Fiz o pedido de tattoo #${r.id} pelo site.`,
    `Nome: ${r.nome}`,
    r.flash_nome ? `Flash: ${r.flash_nome}` : null,
    `Ideia: ${r.ideia}`,
    `Local: ${r.local_corpo}`,
    `Tamanho: ${r.tamanho_cm} cm`,
    r.cor ? `Estilo: ${r.cor}` : null,
    r.periodo ? `Período preferido: ${r.periodo}` : null,
    r.instagram ? `Insta: @${normalizeInstagram(r.instagram)}` : null,
  ].filter(Boolean).join('\n')
}

/** Mensagem do pedido de stickers */
export function orderMessage(o) {
  const linhas = o.itens.map((i) => `• ${i.qtd}x ${i.nome} — ${brl(i.preco * i.qtd)}`)
  return [
    `Oi Lucas! Fiz o pedido de stickers #${o.id} pelo site.`,
    `Nome: ${o.nome}`,
    ...linhas,
    `Total: ${brl(o.total)}`,
    `Entrega: ${o.entrega}${o.endereco ? ` — ${o.endereco}` : ''}`,
    'Segue o comprovante do Pix 👇',
  ].join('\n')
}
