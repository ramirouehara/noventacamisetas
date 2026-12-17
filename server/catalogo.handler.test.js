import { describe, it, expect, vi } from 'vitest'
import { atenderCatalogo } from './catalogo.handler.js'

const CRM_URL = 'https://crm.test'
const CRM_TOKEN = 'dsk_test_token'

const producto = (codigo, extra = {}) => ({
  codigo,
  nome: `Camiseta ${codigo}`,
  controla_estoque: true,
  quantidade: 1,
  foto_url: `https://crm.test/${codigo}.jpg`,
  created_at: '2026-12-10T10:00:00Z',
  ...extra,
})

const crmQueResponde = (status, cuerpo) =>
  vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => cuerpo })

const atender = (fetch, metodo = 'GET') => atenderCatalogo({ metodo, fetch, crmUrl: CRM_URL, crmToken: CRM_TOKEN })

describe('atenderCatalogo', () => {
  it('asks the CRM vitrine with the token as a Bearer header', async () => {
    const fetch = crmQueResponde(200, { data: [] })

    await atender(fetch)

    expect(fetch).toHaveBeenCalledWith(
      'https://crm.test/api/v1/vitrine',
      expect.objectContaining({ headers: { Authorization: 'Bearer dsk_test_token' } }),
    )
  })

  it('returns the public fields of each article, sorted by R1', async () => {
    const fetch = crmQueResponde(200, {
      data: [
        producto('CHELSEA', { categoria: 'Chelsea', quantidade: 0, created_at: '2026-12-12T10:00:00Z', custo_cents: 900 }),
        producto('BOCA', { categoria: 'Boca', created_at: '2026-12-10T10:00:00Z', preco_cents: 5000 }),
      ],
    })

    const respuesta = await atender(fetch)

    expect(respuesta).toEqual({
      status: 200,
      body: [
        { id: 'BOCA', nombre: 'Camiseta BOCA', equipo: 'Boca', disponible: true, imagenUrl: 'https://crm.test/BOCA.jpg' },
        { id: 'CHELSEA', nombre: 'Camiseta CHELSEA', equipo: 'Chelsea', disponible: false, imagenUrl: 'https://crm.test/CHELSEA.jpg' },
      ],
    })
  })

  it('answers 502 without the CRM details when the CRM fails', async () => {
    const fetch = crmQueResponde(500, { error: { message: 'db down at 10.0.0.5' } })

    const respuesta = await atender(fetch)

    expect(respuesta).toEqual({ status: 502, body: { error: 'The catalog is not available' } })
  })

  it('answers 502 when the CRM does not answer', async () => {
    const fetch = vi.fn().mockRejectedValue(new Error('connect ECONNREFUSED'))

    const respuesta = await atender(fetch)

    expect(respuesta).toEqual({ status: 502, body: { error: 'The catalog is not available' } })
  })

  it('rejects other methods without calling the CRM', async () => {
    const fetch = crmQueResponde(200, { data: [] })

    const respuesta = await atender(fetch, 'POST')

    expect(respuesta).toEqual({ status: 405, body: { error: 'Method not allowed' } })
    expect(fetch).not.toHaveBeenCalled()
  })
})
