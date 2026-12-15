// R4: wa.me only accepts the number as digits with the country code (e.g. 5493511234567),
// so everything else (+, spaces, dashes, parentheses, dots) is removed.
export function normalizarNumero(numero) {
  return numero.replace(/\D/g, '')
}

function mensajeDeConsulta(articulo) {
  if (!articulo) return 'Hola! Quiero hacer una consulta.'
  if (!articulo.disponible) return `Hola! ¿Te vuelve a entrar ${articulo.nombre}?`
  return `Hola! Quiero consultar por: ${articulo.nombre}`
}

// R5: the message depends on whether there is an article and whether it has stock.
// It is encoded so accents, & and # reach WhatsApp complete instead of breaking the URL.
// Without an article (floating button) it opens a general chat.
export function armarEnlaceConsulta(numero, articulo) {
  const texto = encodeURIComponent(mensajeDeConsulta(articulo))
  return `https://wa.me/${normalizarNumero(numero)}?text=${texto}`
}
