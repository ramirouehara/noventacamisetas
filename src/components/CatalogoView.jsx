import Header from './Header.jsx'
import ArticuloCard from './ArticuloCard.jsx'
import WhatsappFlotante from './WhatsappFlotante.jsx'
import Portada from './Portada.jsx'
import { resumirCatalogo } from '../modules/articulos/articulos.rules.js'

export const EMPTY_MESSAGE = 'Por ahora no hay artículos cargados. Escribinos por WhatsApp.'
export const ERROR_MESSAGE = 'No pudimos cargar el catálogo. Probá de nuevo en un rato.'

function Content({ status, articulos, numeroWhatsapp }) {
  if (status === 'loading') {
    return <p className="catalogo__message" aria-busy="true">Cargando artículos…</p>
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
export default function CatalogoView({ status, articulos = [], numeroWhatsapp }) {
  const hayCatalogo = status === 'ready' && articulos.length > 0

  return (
    <>
      <Header />
      <main className="catalogo">
        <Portada resumen={hayCatalogo ? resumirCatalogo(articulos) : null} />
        <Content status={status} articulos={articulos} numeroWhatsapp={numeroWhatsapp} />
      </main>
      <WhatsappFlotante numeroWhatsapp={numeroWhatsapp} />
    </>
  )
}
