import { describe, it, expect } from 'vitest'
import { normalizarNumero } from './whatsapp.rules.js'

describe('normalizarNumero (R4)', () => {
  it('keeps only the digits of a number written with symbols and spaces', () => {
    expect(normalizarNumero('+54 9 351 123-4567')).toBe('5493511234567')
  })

  it('removes parentheses and dots too', () => {
    expect(normalizarNumero('+54 (9) 351.123.4567')).toBe('5493511234567')
  })

  it('leaves a number that is already normalized as it is', () => {
    expect(normalizarNumero('5493511234567')).toBe('5493511234567')
  })
})
