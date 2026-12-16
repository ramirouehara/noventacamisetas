import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { listarCatalogo } from './articulos.api.js'

vi.mock('../../lib/catalogo.js', () => ({ catalogoUrl: 'https://servicio.test' }))

const fetch = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', fetch)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

const respuesta = (status, cuerpo) => ({ ok: status >= 200 && status < 300, status, json: async () => cuerpo })

describe('listarCatalogo', () => {
  it('asks the catalog service and returns its articles as they come', async () => {
    const articulos = [{ id: 'BOCA', nombre: 'Camiseta Boca', disponible: true, imagenUrl: 'https://crm.test/boca.jpg' }]
    fetch.mockResolvedValue(respuesta(200, articulos))

    const catalogo = await listarCatalogo()

    expect(fetch).toHaveBeenCalledWith('https://servicio.test/catalogo')
    expect(catalogo).toEqual(articulos)
  })

  it('throws when the service answers with an error', async () => {
    fetch.mockResolvedValue(respuesta(502, { error: 'The catalog is not available' }))

    await expect(listarCatalogo()).rejects.toThrow('Could not load the catalog: 502')
  })
})
