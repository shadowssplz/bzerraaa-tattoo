import { crc16, buildPixPayload } from './pix'

describe('pix', () => {
  it('crc16 do vetor padrão CCITT-FALSE', () => {
    expect(crc16('123456789')).toBe('29B1')
  })
  it('monta o BR Code estático com valor, nome sem acento e CRC válido', () => {
    const p = buildPixPayload({ key: 'lucas@email.com', name: 'Lúcas Bezerra da Silva Souza Tattoo', city: 'Fortaleza', amount: 25, txid: 'PED123' })
    expect(p.startsWith('000201')).toBe(true)
    expect(p).toContain('0014br.gov.bcb.pix')
    expect(p).toContain('0115lucas@email.com')
    expect(p).toContain('5303986')
    expect(p).toContain('540525.00')
    expect(p).toContain('5802BR')
    expect(p).toContain('5925LUCAS BEZERRA DA SILVA SO')
    expect(p).toContain('6009FORTALEZA')
    expect(p).toContain('62100506PED123')
    expect(p.slice(-8, -4)).toBe('6304')
    expect(p.slice(-4)).toBe(crc16(p.slice(0, -4)))
  })
  it('cidade longa é cortada em 15 e txid vazio vira ***', () => {
    const p = buildPixPayload({ key: 'x', name: 'A', city: 'São José do Rio Preto', amount: 1.5 })
    expect(p).toContain('6015SAO JOSE DO RIO')
    expect(p).toContain('62070503***')
    expect(p).toContain('54041.50')
  })
})
