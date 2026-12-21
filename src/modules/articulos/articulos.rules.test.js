import { describe, it, expect } from 'vitest'
import {
  FOTO_DE_REEMPLAZO,
  desdeProductoDelCrm,
  equipoDe,
  filtrarPorEquipo,
  fotoDe,
  listarEquipos,
  ordenarCatalogo,
} from './articulos.rules.js'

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
  categoria: 'Boca',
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
      equipo: 'Boca',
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

  it('has no team when the product has no category in the CRM', () => {
    expect(desdeProductoDelCrm(producto({ categoria: null })).equipo).toBeNull()
  })

  it('leaves out internal fields such as the cost', () => {
    const articulo = desdeProductoDelCrm(producto({ custo_cents: 1000, preco_cents: 5000 }))

    expect(articulo).not.toHaveProperty('custo_cents')
    expect(articulo).not.toHaveProperty('preco_cents')
  })
})

const camiseta = (equipo, { disponible = true } = {}) => ({ equipo, disponible })

describe('equipoDe (R12)', () => {
  it('is the team as the owner typed it, without surrounding spaces', () => {
    expect(equipoDe(camiseta(' Boca '))).toBe('Boca')
  })

  it('counts repeated spaces inside the name as one', () => {
    expect(equipoDe(camiseta('Boca  Juniors'))).toBe('Boca Juniors')
  })

  it('is "Otros" when the shirt has no team', () => {
    expect(equipoDe(camiseta(null))).toBe('Otros')
    expect(equipoDe(camiseta(''))).toBe('Otros')
    expect(equipoDe(camiseta('   '))).toBe('Otros')
  })
})

describe('listarEquipos (R12)', () => {
  it('lists each team once, whatever its case or spaces', () => {
    const articulos = [camiseta('Boca'), camiseta('boca'), camiseta(' Boca ')]

    expect(listarEquipos(articulos)).toEqual(['Boca'])
  })

  it('lists one team when only the spaces inside the name differ', () => {
    const articulos = [camiseta('Boca Juniors'), camiseta('Boca  Juniors')]

    expect(listarEquipos(articulos)).toEqual(['Boca Juniors'])
  })

  it('lists one team when the same accent is stored in two ways', () => {
    const tildeJunta = 'Atl\u00e9tico'
    const tildeAparte = 'Atle\u0301tico'

    expect(listarEquipos([camiseta(tildeJunta), camiseta(tildeAparte)])).toEqual([tildeJunta])
  })

  it('joins a category typed as "otros" with the shirts without a team', () => {
    const articulos = [camiseta(null), camiseta('otros'), camiseta('OTROS'), camiseta('Boca')]

    expect(listarEquipos(articulos)).toEqual(['Boca', 'Otros'])
  })

  it('names a team with the spelling most of its shirts use', () => {
    const articulos = [camiseta('boca'), camiseta('Boca'), camiseta('Boca')]

    expect(listarEquipos(articulos)).toEqual(['Boca'])
  })

  it('breaks a spelling tie with the first shirt in catalog order', () => {
    const articulos = [camiseta('river'), camiseta('River')]

    expect(listarEquipos(articulos)).toEqual(['river'])
  })

  it('sorts the teams alphabetically', () => {
    const articulos = [camiseta('River'), camiseta('Boca'), camiseta('Atlético Madrid')]

    expect(listarEquipos(articulos)).toEqual(['Atlético Madrid', 'Boca', 'River'])
  })

  it('puts "Otros" last for the shirts without a team', () => {
    const articulos = [camiseta(null), camiseta('River'), camiseta(''), camiseta('Boca')]

    expect(listarEquipos(articulos)).toEqual(['Boca', 'River', 'Otros'])
  })

  it('lists a team even when all its shirts are out of stock', () => {
    const articulos = [camiseta('Boca'), camiseta('Chelsea', { disponible: false })]

    expect(listarEquipos(articulos)).toEqual(['Boca', 'Chelsea'])
  })

  it('is empty for an empty catalog', () => {
    expect(listarEquipos([])).toEqual([])
  })
})

const camisetaDe = (nombre, equipo, { disponible = true } = {}) => ({ nombre, equipo, disponible })

describe('filtrarPorEquipo (R13)', () => {
  it('shows every shirt in the same order when no team is chosen', () => {
    const articulos = [camisetaDe('A', 'River'), camisetaDe('B', 'Boca'), camisetaDe('C', null)]

    expect(nombres(filtrarPorEquipo(articulos, null))).toEqual(['A', 'B', 'C'])
  })

  it('shows only the shirts of the chosen team, in the same order', () => {
    const articulos = [camisetaDe('A', 'Boca'), camisetaDe('B', 'River'), camisetaDe('C', 'Boca')]

    expect(nombres(filtrarPorEquipo(articulos, 'Boca'))).toEqual(['A', 'C'])
  })

  it('matches the team whatever its case, spaces or accents', () => {
    const articulos = [
      camisetaDe('A', ' boca '),
      camisetaDe('B', 'Boca  Juniors'),
      camisetaDe('C', 'Atle\u0301tico'),
    ]

    expect(nombres(filtrarPorEquipo(articulos, 'Boca'))).toEqual(['A'])
    expect(nombres(filtrarPorEquipo(articulos, 'Boca Juniors'))).toEqual(['B'])
    expect(nombres(filtrarPorEquipo(articulos, 'Atl\u00e9tico'))).toEqual(['C'])
  })

  it('shows the shirts without a team, or typed as "otros", under "Otros"', () => {
    const articulos = [camisetaDe('A', null), camisetaDe('B', 'Boca'), camisetaDe('C', 'otros')]

    expect(nombres(filtrarPorEquipo(articulos, 'Otros'))).toEqual(['A', 'C'])
  })

  it('keeps the out of stock shirts of the chosen team', () => {
    const articulos = [camisetaDe('A', 'Chelsea', { disponible: false }), camisetaDe('B', 'Boca')]

    expect(filtrarPorEquipo(articulos, 'Chelsea')).toEqual([camisetaDe('A', 'Chelsea', { disponible: false })])
  })
})

describe('fotoDe (R26)', () => {
  it('uses the photo loaded in the CRM', () => {
    expect(fotoDe({ imagenUrl: 'https://crm.test/boca.jpg' })).toEqual({
      url: 'https://crm.test/boca.jpg',
      deReemplazo: false,
    })
  })

  it('uses the N of Noventa when the shirt has no photo', () => {
    expect(FOTO_DE_REEMPLAZO).toBe('/logo.png')
    expect(fotoDe({ imagenUrl: null })).toEqual({ url: FOTO_DE_REEMPLAZO, deReemplazo: true })
    expect(fotoDe({})).toEqual({ url: FOTO_DE_REEMPLAZO, deReemplazo: true })
  })

  it('treats an empty or blank photo as no photo', () => {
    expect(fotoDe({ imagenUrl: '' })).toEqual({ url: FOTO_DE_REEMPLAZO, deReemplazo: true })
    expect(fotoDe({ imagenUrl: '   ' })).toEqual({ url: FOTO_DE_REEMPLAZO, deReemplazo: true })
  })

  it('trims the spaces around a photo address', () => {
    expect(fotoDe({ imagenUrl: '  https://crm.test/boca.jpg ' }).url).toBe('https://crm.test/boca.jpg')
  })
})
