// Decorative page background: the logo's "N" many times, deformed, blurred and with a faint grain.
// It stays fixed behind the screen, so the browser draws it once and scrolling does not repaint it.

// Seeded random: every visit draws the same background, and server and browser agree.
function crearAzar(semilla) {
  let valor = semilla
  return (desde, hasta) => {
    valor = (valor * 16807) % 2147483647
    return desde + ((valor - 1) / 2147483646) * (hasta - desde)
  }
}

const entre = crearAzar(90)

// Small "N" scattered over the screen. On a phone only the first ones are shown (see index.css).
const CAMPO = Array.from({ length: 160 }, () => ({
  left: `${entre(-5, 100).toFixed(1)}%`,
  top: `${entre(-5, 100).toFixed(1)}%`,
  width: `${entre(28, 150).toFixed(0)}px`,
  opacity: entre(0.04, 0.16).toFixed(3),
  transform: `rotate(${entre(-35, 35).toFixed(0)}deg) skewX(${entre(-22, 22).toFixed(0)}deg) scaleX(${entre(0.7, 2.2).toFixed(2)})`,
}))

// A few huge stretched "N": [left %, top %, width px, rotation deg, horizontal stretch].
const GIGANTES = {
  desktop: [[-12, 8, 900, -8, 1.9], [48, 34, 1100, 6, 1.6], [6, 62, 800, 14, 2.2], [62, -6, 600, -18, 1.4]],
  celular: [[-30, 6, 420, -8, 1.9], [20, 38, 520, 8, 1.6], [-20, 70, 400, 14, 2.1]],
}

const estiloGigante = ([left, top, width, giro, estirado]) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}px`,
  opacity: 0.14,
  transform: `rotate(${giro}deg) scaleX(${estirado}) skewX(-12deg)`,
})

export default function FondoN() {
  return (
    <div className="fondo-n" aria-hidden="true">
      {/* Liquid look: a slow noise bends the edges of every "N", like seen through wet glass. */}
      <svg className="fondo-n__defs" width="0" height="0">
        <filter id="fondo-n-liquido" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="9" />
          <feDisplacementMap in="SourceGraphic" scale="60" />
        </filter>
      </svg>
      {/* Blur and liquid on separate layers: a browser without the SVG filter still blurs. */}
      <div className="fondo-n__capa fondo-n__capa--chica">
        <div className="fondo-n__liquido">
          {CAMPO.map((estilo, posicion) => (
            <img key={posicion} className="fondo-n__n" src="/logo.png" alt="" style={estilo} />
          ))}
        </div>
      </div>
      <div className="fondo-n__capa fondo-n__capa--grande">
        <div className="fondo-n__liquido">
          {Object.entries(GIGANTES).map(([tamano, gigantes]) =>
            gigantes.map((gigante, posicion) => (
              <img
                key={`${tamano}-${posicion}`}
                className={`fondo-n__n fondo-n__gigante--${tamano}`}
                src="/logo.png"
                alt=""
                style={estiloGigante(gigante)}
              />
            )),
          )}
        </div>
      </div>
      <div className="fondo-n__grano" />
    </div>
  )
}
