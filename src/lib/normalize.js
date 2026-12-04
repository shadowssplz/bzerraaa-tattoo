// Normalização de dados digitados pelo cliente

/** Telefone → só dígitos com DDI 55 (formato do wa.me). Vazio continua vazio. */
export function onlyDigitsPhone(raw = '') {
  const d = String(raw).replace(/\D/g, '')
  if (!d) return ''
  // 10 ou 11 dígitos = DDD + número sem DDI → prefixa 55
  return d.length <= 11 ? `55${d}` : d
}

/** Instagram em qualquer formato (@user, user, URL) → "user" */
export function normalizeInstagram(raw = '') {
  let s = String(raw).trim()
  const m = s.match(/instagram\.com\/([^/?#\s]+)/i)
  if (m) s = m[1]
  return s.replace(/^@+/, '').replace(/\/+$/, '').trim()
}

/** Remove acentos (á → a) */
export function stripAccents(s = '') {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** 25 → "R$ 25,00" */
export function brl(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ')
}
