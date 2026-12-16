// Cover: the headline, and the catalog summary (R9) once there is a catalog to summarize.
export default function Portada({ resumen }) {
  return (
    <section className="portada">
      {/* Two lines of the same width: a solid block, like a sticker. */}
      <p className="portada__titulo">
        <span className="portada__linea portada__linea--arriba">Camisetas</span>{' '}
        {/* Without the accent on purpose: it lets both lines sit tight together. */}
        <span className="portada__linea portada__linea--abajo">de futbol</span>
      </p>
      <div className="portada__pie">
        {resumen && <p className="portada__resumen">[ {resumen} ]</p>}
        <p className="portada__bajada">Elegí la tuya y consultala por WhatsApp.</p>
      </div>
    </section>
  )
}
