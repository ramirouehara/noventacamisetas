import { describe, it, expect, vi, afterEach } from 'vitest'

// The module reads the variable when it loads, so each test loads a fresh copy.
const cargar = async () => {
  vi.resetModules()
  return import('./catalogo.js')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('catalogoUrl', () => {
  it('reads the service URL from VITE_CATALOGO_URL', async () => {
    vi.stubEnv('VITE_CATALOGO_URL', 'https://servicio.test')

    const { catalogoUrl } = await cargar()

    expect(catalogoUrl).toBe('https://servicio.test')
  })

  it('stops with a clear message when the variable is missing', async () => {
    vi.stubEnv('VITE_CATALOGO_URL', '')

    await expect(cargar()).rejects.toThrow('Missing VITE_CATALOGO_URL')
  })
})
