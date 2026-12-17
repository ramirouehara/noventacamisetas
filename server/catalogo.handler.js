import { desdeProductoDelCrm, ordenarCatalogo } from '../src/modules/articulos/articulos.rules.js'

const ESPERA_MAXIMA_MS = 10_000

const NO_DISPONIBLE = { status: 502, body: { error: 'The catalog is not available' } }

// Reads the CRM vitrine with the token, applies R8 and R1 and keeps only what the page shows.
// fetch is injected so the tests can fake the CRM. CRM errors never reach the browser.
export async function atenderCatalogo({ metodo, fetch, crmUrl, crmToken }) {
  if (metodo !== 'GET') return { status: 405, body: { error: 'Method not allowed' } }

  try {
    const respuesta = await fetch(`${crmUrl}/api/v1/vitrine`, {
      headers: { Authorization: `Bearer ${crmToken}` },
      signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    })
    if (!respuesta.ok) return NO_DISPONIBLE

    const { data } = await respuesta.json()
    const articulos = ordenarCatalogo(data.map(desdeProductoDelCrm))

    return {
      status: 200,
      body: articulos.map(({ id, nombre, equipo, disponible, imagenUrl }) => ({ id, nombre, equipo, disponible, imagenUrl })),
    }
  } catch {
    return NO_DISPONIBLE
  }
}
