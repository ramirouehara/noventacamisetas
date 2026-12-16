import { catalogoUrl } from '../../lib/catalogo.js'

// The catalog service already applies R8 and R1 and sends only what the page shows.
export async function listarCatalogo() {
  const respuesta = await fetch(`${catalogoUrl}/catalogo`)

  if (!respuesta.ok) throw new Error(`Could not load the catalog: ${respuesta.status}`)

  return respuesta.json()
}
