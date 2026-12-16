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
export function desdeProductoDelCrm(producto) {
  return {
    id: producto.codigo,
    codigo: producto.codigo,
    nombre: producto.nome,
    imagenUrl: producto.foto_url,
    disponible: !producto.controla_estoque || producto.quantidade > 0,
    creado_en: producto.created_at,
    baja_en: null,
  }
}

// R9: the catalog summary shown on the cover, e.g. "12 artículos · 9 con stock".
// It is calculated from the articles every time, never stored.
export function resumirCatalogo(articulos) {
  const total = articulos.length
  const conStock = articulos.filter((a) => a.disponible).length
  const palabra = total === 1 ? 'artículo' : 'artículos'

  return `${total} ${palabra} · ${conStock} con stock`
}
