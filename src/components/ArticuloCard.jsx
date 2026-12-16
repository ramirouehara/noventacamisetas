import { armarEnlaceConsulta } from '../modules/whatsapp/whatsapp.rules.js'

export default function ArticuloCard({ articulo, numeroWhatsapp }) {
  const sinStock = !articulo.disponible

  return (
    <article className={sinStock ? 'card card--sin-stock' : 'card'}>
      <div className="card__photo">
        <img src={articulo.imagenUrl} alt={articulo.nombre} loading="lazy" />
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
