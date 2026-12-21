import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import CatalogoView, { EMPTY_MESSAGE, ERROR_MESSAGE } from './CatalogoView.jsx'
import { armarEnlaceConsulta } from '../modules/whatsapp/whatsapp.rules.js'

// The number always exists in the app: step 5 (config) stops the page if it is missing.
const render = (props) => renderToStaticMarkup(<CatalogoView numeroWhatsapp="5493511234567" {...props} />)

const boca = { id: '1', nombre: 'Camiseta Boca Juniors titular', disponible: true, imagenUrl: 'https://cdn.test/boca.jpg' }
const chelsea = { id: '2', nombre: 'Camiseta Chelsea alternativa negra', disponible: false, imagenUrl: 'https://cdn.test/chelsea.jpg' }

describe('CatalogoView', () => {
  it('shows a loading message while the catalog loads', () => {
    expect(render({ status: 'loading' })).toContain('Cargando artículos…')
  })

  it('shows the spinning logo while loading, keeping the message for screen readers', () => {
    const html = render({ status: 'loading' })

    expect(html).toMatch(/<img class="catalogo__cargando-logo" src="\/logo.png" alt=""/)
    expect(html).toContain('<span class="catalogo__cargando-texto">Cargando artículos…</span>')
  })

  it.each(['error', 'ready'])('shows no spinning logo once loading ends (%s)', (status) => {
    expect(render({ status, articulos: [boca] })).not.toContain('catalogo__cargando-logo')
  })

  it('shows an error message when the catalog cannot be loaded', () => {
    expect(render({ status: 'error' })).toContain(ERROR_MESSAGE)
  })

  it('shows the exact empty message when there are no articles', () => {
    expect(EMPTY_MESSAGE).toBe('Por ahora no hay artículos cargados. Escribinos por WhatsApp.')
    expect(render({ status: 'ready', articulos: [] })).toContain(EMPTY_MESSAGE)
  })

  it('shows each article with its photo and name, in the order received', () => {
    const html = render({ status: 'ready', articulos: [boca, chelsea] })

    expect(html).toContain('src="https://cdn.test/boca.jpg"')
    expect(html).toContain('alt="Camiseta Boca Juniors titular"')
    expect(html.indexOf(boca.nombre)).toBeLessThan(html.indexOf(chelsea.nombre))
  })

  // R26 (#28): a shirt without a photo is still shown, with the N of Noventa in place of the photo.
  it('shows the N of Noventa in place of a missing photo, keeping the name as its text', () => {
    const river = { id: '3', nombre: 'Camiseta River titular', disponible: true, imagenUrl: null }
    const html = render({ status: 'ready', articulos: [boca, river] })

    expect(html).toContain('<div class="card__photo card__photo--reemplazo"><img src="/logo.png" alt="Camiseta River titular"')
    expect(html.match(/card__photo--reemplazo/g)).toHaveLength(1)
    expect(html).toContain('src="https://cdn.test/boca.jpg"')
  })

  it('marks only the out of stock articles with the "Sin stock" label and the dimmed style', () => {
    const html = render({ status: 'ready', articulos: [boca, chelsea] })

    expect(html.match(/Sin stock/g)).toHaveLength(1)
    expect(html.match(/card--sin-stock/g)).toHaveLength(1)
    expect(html.indexOf('card--sin-stock')).toBeGreaterThan(html.indexOf(boca.nombre))
  })

  it('gives each article a button that opens its WhatsApp query in a new tab', () => {
    const html = render({ status: 'ready', articulos: [boca, chelsea] })

    expect(html).toContain(`href="${armarEnlaceConsulta('5493511234567', boca)}"`)
    expect(html).toContain(`href="${armarEnlaceConsulta('5493511234567', chelsea)}"`)
    expect(html.match(/class="card__consultar" href="[^"]*" target="_blank" rel="noopener noreferrer"/g)).toHaveLength(2)
  })

  it('labels the button "Consultar" with stock and "¿Vuelve a entrar?" without stock', () => {
    const html = render({ status: 'ready', articulos: [boca, chelsea] })

    // Only the card buttons: the top bar also has a "Consultar" link.
    const etiquetas = [...html.matchAll(/class="card__consultar"[^>]*>([^<]*)</g)].map((m) => m[1])
    expect(etiquetas).toEqual(['Consultar', '¿Vuelve a entrar?'])
    expect(html.indexOf('¿Vuelve a entrar?')).toBeGreaterThan(html.indexOf(chelsea.nombre))
  })

  // The empty and error messages invite to write by WhatsApp, so the top bar button is in every state.
  it.each(['loading', 'error', 'ready'])('shows the top bar button with a general WhatsApp query (%s)', (status) => {
    const html = render({ status, articulos: [] })

    expect(html.match(/class="header__consultar"/g)).toHaveLength(1)
    expect(html).toContain(`class="header__consultar" href="${armarEnlaceConsulta('5493511234567')}"`)
    expect(html).toMatch(/Consultar<span[^>]*> por WhatsApp<\/span>/)
  })

  it('gives each card its position, so the entrance can cascade in order', () => {
    const html = render({ status: 'ready', articulos: [boca, chelsea] })

    expect(html).toContain('<li style="--i:0">')
    expect(html).toContain('<li style="--i:1">')
  })

  // The catalog summary (R9) left the cover in HU09: only the headline and the tagline remain.
  it.each([
    ['loading', []],
    ['error', []],
    ['ready', []],
    ['ready', [boca, chelsea]],
  ])('shows the cover without a catalog summary (%s)', (status, articulos) => {
    const html = render({ status, articulos })

    expect(html).toContain('class="portada"')
    expect(html).toContain('Elegí la tuya y consultala por WhatsApp.')
    expect(html).not.toContain('con stock')
    expect(html).not.toContain('portada__resumen')
  })

  it.each(['loading', 'error', 'ready'])('draws the N background once, hidden from screen readers (%s)', (status) => {
    const html = render({ status, articulos: [] })

    expect(html.match(/class="fondo-n"/g)).toHaveLength(1)
    expect(html).toMatch(/<div class="fondo-n" aria-hidden="true">/)
  })

  // The top bar replaces the floating button (HU09): the general query appears once, and only there.
  it.each(['loading', 'error', 'ready'])('has no floating WhatsApp button (%s)', (status) => {
    const html = render({ status, articulos: [] })

    expect(html).not.toContain('whatsapp-flotante')
    expect(html.split(`href="${armarEnlaceConsulta('5493511234567')}"`)).toHaveLength(2)
  })
})

// HU11: the team panel. Which team is chosen and whether the panel is open live in the container,
// so each state is one snapshot here; the clicks themselves are checked in the browser.
describe('CatalogoView team panel (HU11)', () => {
  const conEquipos = { status: 'ready', articulos: [boca, chelsea], equipos: ['Boca', 'Chelsea'] }
  const textoDelBoton = (html) =>
    html.match(/<button[^>]*class="equipos__abrir"[^>]*>(.*?)<\/button>/)?.[1].replace(/<[^>]+>/g, '')
  const opciones = (html) =>
    [...html.matchAll(/class="equipos__opcion" aria-pressed="(true|false)"[^>]*>([^<]*)</g)].map((m) => ({
      nombre: m[2],
      elegida: m[1] === 'true',
    }))

  it('shows the "Equipo: Todos" button above the grid, with the panel closed', () => {
    const html = render(conEquipos)

    expect(textoDelBoton(html)).toBe('Equipo: Todos')
    expect(html.indexOf('equipos__abrir')).toBeLessThan(html.indexOf('catalogo__grid'))
    expect(html).not.toContain('role="dialog"')
  })

  it.each([[[]], [['Boca']]])('hides the team button with one team or none (%j)', (equipos) => {
    expect(render({ ...conEquipos, equipos })).not.toContain('equipos__abrir')
  })

  it('names the chosen team on the button', () => {
    expect(textoDelBoton(render({ ...conEquipos, equipoElegido: 'Boca' }))).toBe('Equipo: Boca')
  })

  it('shows the open panel with its title, a close button and "Todos" before the teams', () => {
    const html = render({ ...conEquipos, panelAbierto: true })

    expect(html).toContain('role="dialog"')
    expect(html).toContain('Elegí un equipo')
    expect(html).toContain('aria-label="Cerrar"')
    expect(opciones(html).map((o) => o.nombre)).toEqual(['Todos', 'Boca', 'Chelsea'])
  })

  it('marks only the chosen team in the open panel', () => {
    const html = render({ ...conEquipos, panelAbierto: true, equipoElegido: 'Boca' })

    expect(opciones(html).filter((o) => o.elegida).map((o) => o.nombre)).toEqual(['Boca'])
  })
})
