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
