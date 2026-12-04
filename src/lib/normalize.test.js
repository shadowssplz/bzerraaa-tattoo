import { onlyDigitsPhone, normalizeInstagram } from './normalize'

describe('normalize', () => {
  it.each([
    ['(85) 9 9999-0000', '5585999990000'],
    ['+55 85 99999-0000', '5585999990000'],
    ['5585999990000', '5585999990000'],
    ['', ''],
  ])('telefone %s', (raw, out) => expect(onlyDigitsPhone(raw)).toBe(out))
  it.each(['@bzrraa_', 'bzrraa_', 'https://www.instagram.com/bzrraa_/?x=1', ' instagram.com/bzrraa_ '])('instagram %s', (raw) => {
    expect(normalizeInstagram(raw)).toBe('bzrraa_')
  })
})
