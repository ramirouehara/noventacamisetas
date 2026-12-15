import { armarEnlaceConsulta } from '../modules/whatsapp/whatsapp.rules.js'

// Floating button for a query that is not about one article (R5 without an article).
export default function WhatsappFlotante({ numeroWhatsapp }) {
  return (
    <a
      className="whatsapp-flotante"
      href={armarEnlaceConsulta(numeroWhatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
    >
      WhatsApp
    </a>
  )
}
