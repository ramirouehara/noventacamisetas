const primeroDisponibles = (a, b) => Number(b.disponible) - Number(a.disponible)

const masNuevoPrimero = (a, b) => new Date(b.creado_en) - new Date(a.creado_en)

// R1: only articles that are not retired; available ones first, then out of stock,
// each group from newest to oldest. filter returns a new array, so the input stays untouched.
export function ordenarCatalogo(articulos) {
  return articulos
    .filter((a) => a.baja_en === null)
    .sort((a, b) => primeroDisponibles(a, b) || masNuevoPrimero(a, b))
}

// R8: a CRM product as a catalog article. The CRM only sends active products.
// It is available when it does not track stock or its quantity is above 0 (the bot's rule).
// The team is the CRM category as the owner typed it; R12 cleans it up.
export function desdeProductoDelCrm(producto) {
  return {
    id: producto.codigo,
    codigo: producto.codigo,
    nombre: producto.nome,
    equipo: producto.categoria ?? null,
    imagenUrl: producto.foto_url,
    disponible: !producto.controla_estoque || producto.quantidade > 0,
    creado_en: producto.created_at,
    baja_en: null,
  }
}

// R26: the N of Noventa, shown in place of a missing photo (the same file as the loading logo).
export const FOTO_DE_REEMPLAZO = '/logo.png'

// R26: the photo to show. Without a photo loaded in the CRM (missing, empty or blank),
// the shirt is still shown, with the N of Noventa instead of a broken image.
export function fotoDe(articulo) {
  const url = articulo.imagenUrl?.trim()
  return url ? { url, deReemplazo: false } : { url: FOTO_DE_REEMPLAZO, deReemplazo: true }
}

const OTROS = 'Otros'

const claveDe = (nombre) => nombre.toLocaleLowerCase('es')

// R12: a shirt's team is its CRM category without extra spaces; "Otros" when it has none.
// NFC stores an accented letter one single way, so a pasted "é" equals a typed one.
export function equipoDe(articulo) {
  return articulo.equipo?.normalize('NFC').trim().replace(/\s+/g, ' ') || OTROS
}

// The spelling used most; on a tie, the first one seen (strict > keeps the earlier one).
const masUsada = (escrituras) =>
  [...escrituras].reduce((ganadora, actual) => (actual[1] > ganadora[1] ? actual : ganadora))[0]

// R12: one entry per team whatever its case or spaces, named with its most used spelling,
// sorted alphabetically, with "Otros" last when some shirt has no team.
export function listarEquipos(articulos) {
  const equipos = new Map()
  for (const articulo of articulos) {
    const nombre = equipoDe(articulo)
    const escrituras = equipos.get(claveDe(nombre)) ?? new Map()
    escrituras.set(nombre, (escrituras.get(nombre) ?? 0) + 1)
    equipos.set(claveDe(nombre), escrituras)
  }

  const hayOtros = equipos.delete(claveDe(OTROS))
  const nombres = [...equipos.values()].map(masUsada).sort((a, b) => a.localeCompare(b, 'es'))
  return hayOtros ? [...nombres, OTROS] : nombres
}

// R13: the shirts of one team, keeping their order. No team chosen ("Todos") keeps them all.
// Both sides go through equipoDe, so case, spaces and accents match the buttons of R12.
export function filtrarPorEquipo(articulos, equipo) {
  if (!equipo) return articulos

  const elegido = claveDe(equipoDe({ equipo }))
  return articulos.filter((articulo) => claveDe(equipoDe(articulo)) === elegido)
}
