import Header from './Header.jsx'
import ArticuloCard from './ArticuloCard.jsx'
import Portada from './Portada.jsx'
import FondoN from './FondoN.jsx'
import { BotonEquipos, PanelEquipos } from './PanelEquipos.jsx'

export const EMPTY_MESSAGE = 'Por ahora no hay artículos cargados. Escribinos por WhatsApp.'
export const ERROR_MESSAGE = 'No pudimos cargar el catálogo. Probá de nuevo en un rato.'

function Content({ status, articulos, numeroWhatsapp }) {
  if (status === 'loading') {
    return (
      <p className="catalogo__message catalogo__cargando" aria-busy="true">
        {/* The logo's "N" spinning; the words stay for screen readers only. */}
        <img className="catalogo__cargando-logo" src="/logo.png" alt="" width="64" height="64" />
        <span className="catalogo__cargando-texto">Cargando artículos…</span>
      </p>
    )
  }
  if (status === 'error') {
    return <p className="catalogo__message" role="alert">{ERROR_MESSAGE}</p>
  }
  if (articulos.length === 0) {
    return <p className="catalogo__message">{EMPTY_MESSAGE}</p>
  }
  return (
    <ul className="catalogo__grid">
      {articulos.map((articulo, posicion) => (
        // --i: the card's position, used by the CSS to stagger the entrance.
        <li key={articulo.id} style={{ '--i': posicion }}>
          <ArticuloCard articulo={articulo} numeroWhatsapp={numeroWhatsapp} />
        </li>
      ))}
    </ul>
  )
}

// Presentational: renders whatever state it receives, so every state can be tested without Supabase.
export default function CatalogoView({
  status,
  articulos = [],
  numeroWhatsapp,
  equipos = [],
  equipoElegido = null,
  panelAbierto = false,
  onAbrirEquipos,
  onCerrarEquipos,
  onElegirEquipo,
}) {
  return (
    <>
      <FondoN />
      <Header numeroWhatsapp={numeroWhatsapp} />
      <main className="catalogo">
        <Portada />
        <BotonEquipos equipos={equipos} equipoElegido={equipoElegido} abierto={panelAbierto} onAbrir={onAbrirEquipos} />
        <Content status={status} articulos={articulos} numeroWhatsapp={numeroWhatsapp} />
      </main>
      <PanelEquipos
        equipos={equipos}
        equipoElegido={equipoElegido}
        abierto={panelAbierto}
        onCerrar={onCerrarEquipos}
        onElegir={onElegirEquipo}
      />
    </>
  )
}
