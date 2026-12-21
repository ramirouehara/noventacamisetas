import { useState } from 'react'
import { FOTO_DE_REEMPLAZO, fotoDe } from '../modules/articulos/articulos.rules.js'
import { armarEnlaceConsulta } from '../modules/whatsapp/whatsapp.rules.js'

export default function ArticuloCard({ articulo, numeroWhatsapp }) {
  const sinStock = !articulo.disponible
  // R26: a photo that exists but does not load (a broken link) also falls back to the N.
  const [fallo, setFallo] = useState(false)
  const foto = fotoDe(articulo)
  const deReemplazo = foto.deReemplazo || fallo

  return (
    <article className={sinStock ? 'card card--sin-stock' : 'card'}>
      <div className={deReemplazo ? 'card__photo card__photo--reemplazo' : 'card__photo'}>
        <img
          src={deReemplazo ? FOTO_DE_REEMPLAZO : foto.url}
          alt={articulo.nombre}
          loading="lazy"
          onError={deReemplazo ? undefined : () => setFallo(true)}
        />
        {sinStock && <span className="card__badge">[ Sin stock ]</span>}
      </div>
      <h2 className="card__name">{articulo.nombre}</h2>
      {/* A link and not a button: it navigates to WhatsApp (new tab on desktop, the app on mobile). */}
      <a
        className="card__consultar"
        href={armarEnlaceConsulta(numeroWhatsapp, articulo)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {sinStock ? '¿Vuelve a entrar?' : 'Consultar'}
      </a>
    </article>
  )
}
