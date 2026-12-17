// Cover: the headline and the tagline.
export default function Portada() {
  return (
    <section className="portada">
      {/* Two lines of the same width: a solid block, like a sticker. */}
      <p className="portada__titulo">
        <span className="portada__linea portada__linea--arriba">Camisetas</span>{' '}
        {/* Without the accent on purpose: it lets both lines sit tight together. */}
        <span className="portada__linea portada__linea--abajo">de futbol.</span>
      </p>
      <div className="portada__pie">
        <p className="portada__bajada">Elegí la tuya y consultala por WhatsApp.</p>
      </div>
    </section>
  )
}
