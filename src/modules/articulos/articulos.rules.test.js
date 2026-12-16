import { describe, it, expect } from 'vitest'
import { desdeProductoDelCrm, ordenarCatalogo, resumirCatalogo } from './articulos.rules.js'

const articulo = (nombre, { disponible = true, creado_en, baja_en = null }) => ({
  nombre,
  disponible,
  creado_en,
  baja_en,
})

const nombres = (articulos) => articulos.map((a) => a.nombre)

describe('ordenarCatalogo (R1)', () => {
  it('leaves out retired articles', () => {
    const articulos = [
      articulo('Boca', { creado_en: '2026-11-10T10:00:00Z' }),
      articulo('Como', { creado_en: '2026-11-11T10:00:00Z', baja_en: '2026-11-12T10:00:00Z' }),
    ]

    expect(nombres(ordenarCatalogo(articulos))).toEqual(['Boca'])
  })

  it('puts available articles before the ones out of stock', () => {
    const articulos = [
      articulo('Chelsea', { disponible: false, creado_en: '2026-11-12T10:00:00Z' }),
      articulo('Boca', { creado_en: '2026-11-10T10:00:00Z' }),
    ]

    expect(nombres(ordenarCatalogo(articulos))).toEqual(['Boca', 'Chelsea'])
  })

  it('sorts each group from newest to oldest', () => {
    const articulos = [
      articulo('Madrid', { creado_en: '2026-11-10T10:00:00Z' }),
      articulo('Arsenal', { disponible: false, creado_en: '2026-11-09T10:00:00Z' }),
      articulo('Boca', { creado_en: '2026-11-12T10:00:00Z' }),
      articulo('Chelsea', { disponible: false, creado_en: '2026-11-11T10:00:00Z' }),
    ]

    expect(nombres(ordenarCatalogo(articulos))).toEqual(['Boca', 'Madrid', 'Chelsea', 'Arsenal'])
  })

  it('returns an empty list when there are no articles', () => {
    expect(ordenarCatalogo([])).toEqual([])
  })

  it('does not change the list it receives', () => {
    const articulos = [
      articulo('Madrid', { creado_en: '2026-11-10T10:00:00Z' }),
      articulo('Boca', { creado_en: '2026-11-12T10:00:00Z' }),
    ]

    ordenarCatalogo(articulos)

    expect(nombres(articulos)).toEqual(['Madrid', 'Boca'])
  })
})

const producto = (extra = {}) => ({
  codigo: 'BOCA-24',
  nome: 'Camiseta Boca 2024',
  controla_estoque: true,
  quantidade: 3,
  foto_url: 'https://crm.test/boca.jpg',
  created_at: '2026-12-10T10:00:00Z',
  ...extra,
})

describe('desdeProductoDelCrm (R8)', () => {
  it('turns a CRM product into a catalog article', () => {
    expect(desdeProductoDelCrm(producto())).toEqual({
      id: 'BOCA-24',
      codigo: 'BOCA-24',
      nombre: 'Camiseta Boca 2024',
      imagenUrl: 'https://crm.test/boca.jpg',
      disponible: true,
      creado_en: '2026-12-10T10:00:00Z',
      baja_en: null,
    })
  })

  it('is out of stock when it tracks stock and the quantity is 0', () => {
    expect(desdeProductoDelCrm(producto({ quantidade: 0 })).disponible).toBe(false)
  })

  it('is available when it does not track stock, whatever the quantity', () => {
    expect(desdeProductoDelCrm(producto({ controla_estoque: false, quantidade: 0 })).disponible).toBe(true)
  })

  it('leaves out internal fields such as the cost', () => {
    const articulo = desdeProductoDelCrm(producto({ custo_cents: 1000, preco_cents: 5000 }))

    expect(articulo).not.toHaveProperty('custo_cents')
    expect(articulo).not.toHaveProperty('preco_cents')
  })
})

describe('resumirCatalogo (R9)', () => {
  const conStock = { disponible: true }
  const sinStock = { disponible: false }

  it('counts all the articles and the ones with stock, in plural', () => {
    const articulos = [...Array(9).fill(conStock), ...Array(3).fill(sinStock)]

    expect(resumirCatalogo(articulos)).toBe('12 artículos · 9 con stock')
  })

  it('uses the singular for a single article', () => {
    expect(resumirCatalogo([conStock])).toBe('1 artículo · 1 con stock')
  })

  it('says 0 with stock when every article is out of stock', () => {
    expect(resumirCatalogo([sinStock, sinStock])).toBe('2 artículos · 0 con stock')
  })
})
