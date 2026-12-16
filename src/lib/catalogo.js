// The only place that reads the catalog service URL. The service holds the CRM token;
// the page never sees it.
export const catalogoUrl = import.meta.env.VITE_CATALOGO_URL

// Without the URL the catalog can never load, so the page stops with a clear message.
if (!catalogoUrl) {
  throw new Error('Missing VITE_CATALOGO_URL. Copy .env.example to .env and fill it in.')
}
