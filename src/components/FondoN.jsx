import { useEffect, useState } from 'react'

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

// Small "N" scattered over the background, which is 1.5 screens tall (see index.css): 160 per screen.
// On a phone only the first ones are shown.
const CAMPO = Array.from({ length: 240 }, () => ({
  left: `${entre(-5, 100).toFixed(1)}%`,
  top: `${entre(-5, 100).toFixed(1)}%`,
  width: `${entre(28, 150).toFixed(0)}px`,
  opacity: entre(0.04, 0.16).toFixed(3),
  transform: `rotate(${entre(-35, 35).toFixed(0)}deg) skewX(${entre(-22, 22).toFixed(0)}deg) scaleX(${entre(0.7, 2.2).toFixed(2)})`,
}))

// A few huge stretched "N": [left %, top %, width px, rotation deg, horizontal stretch].
// The top is measured on the 1.5-screen background, so they fall inside the visible screen.
const GIGANTES = {
  desktop: [[-12, 22, 900, -8, 1.9], [48, 39, 1100, 6, 1.6], [6, 58, 800, 14, 2.2], [62, 13, 600, -18, 1.4]],
  celular: [[-30, 21, 420, -8, 1.9], [20, 42, 520, 8, 1.6], [-20, 63, 400, 14, 2.1]],
}

const estiloGigante = ([left, top, width, giro, estirado]) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}px`,
  opacity: 0.14,
  transform: `rotate(${giro}deg) scaleX(${estirado}) skewX(-12deg)`,
})

// Wait for the title's entrance (600ms in index.css) before drawing the "N": Safari takes long to
// paint hundreds of filtered images, and that first paint would arrive after the entrance ended.
const ESPERA_MS = 650

export default function FondoN() {
  const [listo, setListo] = useState(false)

  useEffect(() => {
    const espera = setTimeout(() => setListo(true), ESPERA_MS)
    return () => clearTimeout(espera)
  }, [])

  return (
    <div className="fondo-n" aria-hidden="true">
      {/* Liquid look: a slow noise bends the edges of every "N", like seen through wet glass. */}
      <svg className="fondo-n__defs" width="0" height="0">
        <filter id="fondo-n-liquido" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="9" />
          <feDisplacementMap in="SourceGraphic" scale="60" />
        </filter>
      </svg>
      {/* The blur goes on each layer and the liquid filter on each "N" (see index.css). */}
      {listo && (
        <>
          <div className="fondo-n__capa fondo-n__capa--chica">
            {CAMPO.map((estilo, posicion) => (
              <img key={posicion} className="fondo-n__n" src="/logo.png" alt="" style={estilo} />
            ))}
          </div>
          <div className="fondo-n__capa fondo-n__capa--grande">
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
        </>
      )}
      <div className="fondo-n__grano" />
    </div>
  )
}
