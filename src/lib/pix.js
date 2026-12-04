// Pix copia-e-cola (BR Code estático, padrão EMV do Banco Central)
import { stripAccents } from './normalize'

/** CRC16/CCITT-FALSE (polinômio 0x1021, início 0xFFFF) em 4 hex maiúsculos */
export function crc16(str) {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(str)) {
    crc ^= byte << 8
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

// Campo EMV: ID (2) + tamanho (2) + valor
const f = (id, value) => `${id}${String(value.length).padStart(2, '0')}${value}`
// Texto exigido pelo Pix: ASCII, maiúsculas, limite de caracteres
const clean = (s, max) => stripAccents(s).toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, max).trim()

/**
 * Monta o código "copia e cola".
 * @param {{key:string,name:string,city:string,amount?:number,txid?:string}} p
 */
export function buildPixPayload({ key, name, city, amount, txid }) {
  const account = f('00', 'br.gov.bcb.pix') + f('01', String(key).trim())
  const tx = String(txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***'
  let payload =
    f('00', '01') +
    f('26', account) +
    f('52', '0000') +
    f('53', '986') +                                   // real
    (amount ? f('54', Number(amount).toFixed(2)) : '') +
    f('58', 'BR') +
    f('59', clean(name, 25) || 'RECEBEDOR') +
    f('60', clean(city, 15) || 'BRASIL') +
    f('62', f('05', tx)) +
    '6304'
  return payload + crc16(payload)
}
