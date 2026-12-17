// HU11: the "Equipo: …" button and the side panel to choose a team.
// Presentational: the container keeps which team is chosen and whether the panel is open.

// With one team or none there is nothing to choose, so neither the button nor the panel shows.
const hayParaElegir = (equipos) => equipos.length > 1

// The button sits above the grid, inside the catalog.
export function BotonEquipos({ equipos = [], equipoElegido = null, abierto = false, onAbrir }) {
  if (!hayParaElegir(equipos)) return null

  return (
    <div className="equipos">
      <button
        type="button"
        className="equipos__abrir"
        aria-haspopup="dialog"
        aria-expanded={abierto}
        onClick={onAbrir}
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
        <span className="equipos__etiqueta">Equipo:</span> {equipoElegido ?? 'Todos'}
      </button>
    </div>
  )
}

// The panel is drawn outside the catalog: inside it, the sticky top bar would cover it.
export function PanelEquipos({ equipos = [], equipoElegido = null, abierto = false, onCerrar, onElegir }) {
  if (!hayParaElegir(equipos) || !abierto) return null

  // "Todos" is no team chosen (null), so it never clashes with a team the owner calls "Todos".
  const opciones = [{ nombre: 'Todos', valor: null }, ...equipos.map((nombre) => ({ nombre, valor: nombre }))]

  return (
    <>
      {/* Tapping outside the panel closes it, keeping the chosen team. */}
      <div className="equipos__fondo" aria-hidden="true" onClick={onCerrar} />
      <div className="equipos__panel" role="dialog" aria-modal="true" aria-label="Elegir equipo">
        <div className="equipos__cabecera">
          <p className="equipos__titulo">Elegí un equipo</p>
          <button type="button" className="equipos__cerrar" aria-label="Cerrar" onClick={onCerrar} autoFocus>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <ul className="equipos__lista">
          {opciones.map(({ nombre, valor }) => (
            <li key={valor === null ? 'todos' : `equipo-${valor}`}>
              <button
                type="button"
                className="equipos__opcion"
                aria-pressed={valor === equipoElegido}
                onClick={() => onElegir(valor)}
              >
                {nombre}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
