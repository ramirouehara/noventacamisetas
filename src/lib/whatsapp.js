// The only place that reads the WhatsApp number. Today it is the owner's; when the bot has its own
// number, only this variable changes (in .env and in Render), not the code.
export const numeroWhatsapp = import.meta.env.VITE_WHATSAPP_NUMERO

// Without a number every "Consultar" link would be broken, so the page stops with a clear message,
// like src/lib/supabase.js does with its variables.
if (!numeroWhatsapp) {
  throw new Error('Missing VITE_WHATSAPP_NUMERO. Copy .env.example to .env and fill it in.')
}
