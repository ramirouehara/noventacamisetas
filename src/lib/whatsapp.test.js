import { describe, it, expect, vi, afterEach } from 'vitest'

// The module reads the variable when it loads, so each test loads a fresh copy.
const cargar = async () => {
  vi.resetModules()
  return import('./whatsapp.js')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('numeroWhatsapp', () => {
  it('reads the number from VITE_WHATSAPP_NUMERO', async () => {
    vi.stubEnv('VITE_WHATSAPP_NUMERO', '+54 9 351 123-4567')

    const { numeroWhatsapp } = await cargar()

    expect(numeroWhatsapp).toBe('+54 9 351 123-4567')
  })

  it('stops with a clear message when the variable is missing', async () => {
    vi.stubEnv('VITE_WHATSAPP_NUMERO', '')

    await expect(cargar()).rejects.toThrow('Missing VITE_WHATSAPP_NUMERO')
  })
})
