// R4: wa.me only accepts the number as digits with the country code (e.g. 5493511234567),
// so everything else (+, spaces, dashes, parentheses, dots) is removed.
export function normalizarNumero(numero) {
  return numero.replace(/\D/g, '')
}
