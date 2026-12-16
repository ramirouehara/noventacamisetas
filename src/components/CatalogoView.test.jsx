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

  it('shows the cover with the catalog summary when there are articles', () => {
    const html = render({ status: 'ready', articulos: [boca, chelsea] })

    expect(html).toContain('class="portada"')
    expect(html).toContain('[ 2 artículos · 1 con stock ]')
  })

  it.each(['loading', 'error'])('shows the cover without a summary while there is no catalog (%s)', (status) => {
    const html = render({ status, articulos: [] })

    expect(html).toContain('class="portada"')
    expect(html).not.toContain('con stock')
  })

  it('shows the cover without a summary when the catalog is empty', () => {
    expect(render({ status: 'ready', articulos: [] })).not.toContain('con stock')
  })

  // The top bar replaces the floating button (HU09): the general query appears once, and only there.
  it.each(['loading', 'error', 'ready'])('has no floating WhatsApp button (%s)', (status) => {
    const html = render({ status, articulos: [] })

    expect(html).not.toContain('whatsapp-flotante')
    expect(html.split(`href="${armarEnlaceConsulta('5493511234567')}"`)).toHaveLength(2)
  })
})
