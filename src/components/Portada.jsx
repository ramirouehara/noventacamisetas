// Cover: the headline, and the catalog summary (R9) once there is a catalog to summarize.
export default function Portada({ resumen }) {
  return (
    <section className="portada">
      <p className="portada__titulo">
        Camisetas
        <br />
        de fútbol
      </p>
      <div className="portada__pie">
        {resumen && <p className="portada__resumen">[ {resumen} ]</p>}
        <p className="portada__bajada">Elegí la tuya y consultala por WhatsApp.</p>
      </div>
    </section>
  )
}
