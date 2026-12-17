import { useEffect, useState } from 'react'
import { listarCatalogo } from '../modules/articulos/articulos.api.js'
import { filtrarPorEquipo, listarEquipos } from '../modules/articulos/articulos.rules.js'
import { numeroWhatsapp } from '../lib/whatsapp.js'
import CatalogoView from '../components/CatalogoView.jsx'

// Container: loads the catalog, keeps the chosen team and hands the current state to the view.
export default function Catalogo() {
  const [state, setState] = useState({ status: 'loading', articulos: [] })
  // null is "Todos": no team chosen (HU11).
  const [equipoElegido, setEquipoElegido] = useState(null)
  const [panelAbierto, setPanelAbierto] = useState(false)

  useEffect(() => {
    let active = true

    listarCatalogo()
      .then((articulos) => active && setState({ status: 'ready', articulos }))
      .catch(() => active && setState({ status: 'error', articulos: [] }))

    // Ignore a late answer if the page is gone (also covers StrictMode's double effect in dev).
    return () => {
      active = false
    }
  }, [])

  // Escape closes the open panel, like the cross.
  useEffect(() => {
    if (!panelAbierto) return undefined
    const cerrarConEscape = (event) => event.key === 'Escape' && setPanelAbierto(false)
    window.addEventListener('keydown', cerrarConEscape)
    return () => window.removeEventListener('keydown', cerrarConEscape)
  }, [panelAbierto])

  const elegirEquipo = (equipo) => {
    setEquipoElegido(equipo)
    setPanelAbierto(false)
  }

  return (
    <CatalogoView
      status={state.status}
      articulos={filtrarPorEquipo(state.articulos, equipoElegido)}
      numeroWhatsapp={numeroWhatsapp}
      equipos={listarEquipos(state.articulos)}
      equipoElegido={equipoElegido}
      panelAbierto={panelAbierto}
      onAbrirEquipos={() => setPanelAbierto(true)}
      onCerrarEquipos={() => setPanelAbierto(false)}
      onElegirEquipo={elegirEquipo}
    />
  )
}
