import { describe, it, expect } from 'vitest'
import { normalizarNumero, armarEnlaceConsulta } from './whatsapp.rules.js'

const NUMERO = '+54 9 351 123-4567'

// Reads the message back from the link, as WhatsApp would.
const mensajeDe = (enlace) => new URL(enlace).searchParams.get('text')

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

describe('armarEnlaceConsulta (R5)', () => {
  it('asks about an available article, with the number normalized and the message encoded', () => {
    const enlace = armarEnlaceConsulta(NUMERO, { nombre: 'Camiseta Argentina 1986', disponible: true })

    expect(enlace).toBe(
      'https://wa.me/5493511234567?text=Hola!%20Quiero%20consultar%20por%3A%20Camiseta%20Argentina%201986',
    )
  })

  it('asks if an out-of-stock article comes back', () => {
    const enlace = armarEnlaceConsulta(NUMERO, { nombre: 'Camiseta Boca 2000', disponible: false })

    expect(mensajeDe(enlace)).toBe('Hola! ¿Te vuelve a entrar Camiseta Boca 2000?')
  })

  it('keeps a name with accents, & and # complete', () => {
    const nombre = 'Camiseta Fútbol & Co #10'
    const enlace = armarEnlaceConsulta(NUMERO, { nombre, disponible: true })

    expect(mensajeDe(enlace)).toBe(`Hola! Quiero consultar por: ${nombre}`)
  })

  it('opens a general chat when there is no article', () => {
    expect(mensajeDe(armarEnlaceConsulta(NUMERO))).toBe('Hola! Quiero hacer una consulta.')
  })
})
