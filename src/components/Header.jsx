import { armarEnlaceConsulta } from '../modules/whatsapp/whatsapp.rules.js'

// Top bar: the brand on the left, a general WhatsApp query on the right (R5 without an article).
export default function Header({ numeroWhatsapp }) {
  return (
    <header className="header">
      <div className="header__marca">
        <img className="header__logo" src="/logo.png" alt="" width="60" height="40" />
        <h1 className="header__title">Noventa Camisetas</h1>
      </div>
      <a
        className="header__consultar"
        href={armarEnlaceConsulta(numeroWhatsapp)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Consultar
        {/* Hidden on small screens but still read aloud, so the link always says where it goes. */}
        <span className="header__consultar-extra"> por WhatsApp</span>
      </a>
    </header>
  )
}
