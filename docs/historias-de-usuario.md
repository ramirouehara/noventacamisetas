# Product Backlog — Catálogo Noventa Camisetas

> Versión 2 (15/12/2026). Basada en `modelo-de-dominio.md` y el pedido del cliente.
>
> **Cambio de la versión 2**: el dueño edita el catálogo en el CRM (DeskcommCRM), que pasa a ser la
> fuente de verdad. La página solo lo muestra. HU03, HU04 y HU05 pasan a Won't y se agrega HU07.

## Cómo leer este backlog

- Cada historia es un **slice vertical**: atraviesa base de datos, acceso a datos y pantalla, y al terminarla se puede mostrar funcionando.
- **Estimación** en días ideales (una jornada de una persona sin interrupciones).
- **Prioridad**: número (mayor = más importante) y MoSCoW.
- **Pantalla**: número del boceto en `docs/wireframes/`.
- **TDD**: reglas de negocio que se escriben primero como test.
- **Fuera de esta historia**: lo que esa historia no incluye, aunque esté relacionado.
- **Plan**: las historias complejas (HU07) publican su plan de implementación en el issue antes de programar.

---

## Resumen

| ID | Historia | Est. | Prioridad | Depende de |
|---|---|---|---|---|
| HT01 | Repositorio, tablero y CLAUDE.md | 0,5 | 1000 Must | — |
| HT02 | Esqueleto desplegado con Supabase | 1 | 990 Must | HT01 |
| HU01 | Ver el catálogo de artículos | 1 | 950 Must | HT02 |
| HU02 | Consultar un artículo por WhatsApp | 1 | 930 Must | HU01 |
| HU07 | Ver en la página el catálogo del CRM | ⚠️ | 900 Must | HU01, CRM en un servidor público |
| HU11 | Ver las camisetas por equipo | 1 | 850 Must | HU07 |
| HU10 | Usar pesos argentinos en el CRM | 0,5 | 800 Must | fork del CRM |
| HU12 | Registrar una venta en el CRM | 2 | 780 Must | HU10, módulo Financiero del CRM |
| HU14 | Ver los resultados del mes en el CRM | 1,5 | 750 Must | HU12 |
| HU08 | Ver el catálogo con la identidad de la marca | 1 | 600 Should | HU01, HU02 |
| HU13 | Registrar una compra al proveedor en el CRM | 1 | 600 Should | HU12 |
| HU15 | Registrar devoluciones en el CRM | 1,5 | 580 Should | HU12, HU13 |
| HU09 | Ver el catálogo con la estructura de una tienda | 1 | 550 Should | HU08 |
| HU06 | Buscar artículos por nombre | 0,5 | 400 Could | HU01 |
| HU03 | Iniciar sesión como dueño | — | Won't | el dueño edita en el CRM |
| HU04 | Cargar un artículo con nombre e imagen | — | Won't | el dueño edita en el CRM |
| HU05 | Marcar sin stock, editar y dar de baja | — | Won't | el dueño edita en el CRM |
| — | Carrito y pagos online | — | Won't | la venta es por WhatsApp |
| — | Talles | — | Won't | el stock se controla por camiseta, sin talles (cliente, 16/12/2026) |
| — | Precios en la página | — | ⚠️ | pendiente con el cliente |

**Totales**: Must 3,5 días + HU07 (⚠️ se estima cuando se decida cómo lee del CRM) · Should 2 · Could 0,5.
Pedido del cliente del 16/12/2026 (categorías, pesos, ventas y resultados): Must 5 días (HU10, HU11,
HU12, HU14) · Should 2,5 (HU13, HU15).

---

## Historias técnicas

### HT01 · Repositorio, tablero y CLAUDE.md
**Como** desarrollador **quiero** el repositorio con `main` y `dev`, el tablero y las instrucciones **para** trabajar con la metodología desde el primer día.
**Estimación**: 0,5 · **Prioridad**: 1000 Must · **Depende de**: —

**Pruebas de aceptación**
- El repositorio existe en GitHub, es público y tiene las ramas `main` y `dev`, ambas protegidas contra push directo (los cambios entran solo por pull request).
- El tablero tiene una tarjeta (issue) por historia de este backlog.
- `CLAUDE.md`, `docs/modelo-de-dominio.md`, `docs/historias-de-usuario.md`, `.gitignore` y `.env.example` están en `dev`.

**TDD**: no aplica.

**Fuera de esta historia**: código de la aplicación (HT02).

### HT02 · Esqueleto desplegado con Supabase
**Como** desarrollador **quiero** una app React + Vite conectada a Supabase y desplegada **para** que cada historia se pueda mostrar funcionando en staging.
**Estimación**: 1 · **Prioridad**: 990 Must · **Depende de**: HT01

**Slice**: proyecto Supabase · `src/lib/supabase.js` · página de inicio con el logo.

**Pruebas de aceptación**
- `npm run dev` muestra una página con el logo de Noventa Camisetas.
- `npm test` corre Vitest con un test de ejemplo en verde.
- Render publica staging desde `dev` y producción desde `main`.
- `.env.example` lista `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_WHATSAPP_NUMERO` sin valores.
- Una tarea de cron-job.org hace una consulta mínima a Supabase una vez por día y responde 200, para que el plan gratuito no pause el proyecto por inactividad (7 días). No se usa GitHub Actions porque el repositorio es público y GitHub desactiva los workflows programados de repos públicos sin actividad en 60 días.
- Todo funciona con los planes gratuitos de Supabase, Render y GitHub: costo $0.

**TDD**: no aplica.

**Fuera de esta historia**: tabla `articulos` (HU01), login (HU03), dominio propio (lo decide el cliente).

---

## Historias de usuario

### HU01 · Ver el catálogo de artículos
**Como** visitante **quiero** ver los artículos con su foto, su nombre y si hay stock **para** elegir qué consultar.
**Estimación**: 1 · **Prioridad**: 950 Must · **Depende de**: HT02 · **Pantalla**: 01, 02, 03

**Slice**: tabla `articulos` + política RLS de lectura · `articulos.api.js` (`listarCatalogo`) · página Catálogo (`/`).

**Pruebas de aceptación**
- Hay artículos: se ven en una grilla con foto y nombre; primero los disponibles y después los sin stock, cada grupo del más nuevo al más viejo.
- Un artículo con `disponible = false`: aparece con la foto atenuada y la etiqueta "Sin stock".
- Un artículo con `baja_en`: no aparece.
- No hay artículos: se ve el mensaje "Por ahora no hay artículos cargados. Escribinos por WhatsApp."
- En el celular la grilla se ve en dos columnas y sin scroll horizontal.

**TDD**: R1, qué artículos se muestran y en qué orden (`ordenarCatalogo`).

**Fuera de esta historia**: botón de WhatsApp (HU02), carga de artículos (HU04). Para probar se cargan artículos a mano en Supabase.

### HU02 · Consultar un artículo por WhatsApp
**Como** visitante **quiero** presionar **Consultar** en un artículo **para** abrir WhatsApp con el dueño y un mensaje ya escrito.
**Estimación**: 1 · **Prioridad**: 930 Must · **Depende de**: HU01 · **Pantalla**: 01, 03, 04

**Slice**: `whatsapp.rules.js` · botón **Consultar** en cada tarjeta del catálogo.

**Pruebas de aceptación**
- Presionar **Consultar** en "Camiseta Argentina 1986": se abre `https://wa.me/<numero>?text=Hola!%20Quiero%20consultar%20por%3A%20Camiseta%20Argentina%201986` en una pestaña nueva (o la app en el celular).
- Un nombre con tildes, `&` o `#`: el mensaje llega completo y bien escrito.
- Presionar **Consultar** en un artículo sin stock "Camiseta Boca 2000": el mensaje es "Hola! ¿Te vuelve a entrar Camiseta Boca 2000?".
- Hay un botón flotante de WhatsApp sin artículo: abre el chat con "Hola! Quiero hacer una consulta." (Desde la HU09 este botón está en la barra de arriba.)

**TDD**: R4, normalizar el número; R5, armar el enlace con el mensaje según haya o no stock, codificado (`armarEnlaceConsulta`).

**Fuera de esta historia**: guardar o contar las consultas.

### HU07 · Ver en la página el catálogo del CRM
**Como** dueño **quiero** editar el catálogo en el CRM **para** que la página se actualice sola, sin cargar
los artículos dos veces.
**Estimación**: ⚠️ · **Prioridad**: 900 Must · **Depende de**: HU01, el CRM en un servidor público (VPS)

**Slice**: servicio en el servidor (VPS) que lee el catálogo del CRM con un token guardado como secreto ·
`articulos.api.js` (`listarCatalogo`) lee de esa función · página Catálogo (`/`) sin cambios visibles.

**Pruebas de aceptación**
- El dueño cambia un producto en el CRM (nombre, foto o cantidad): el cambio se ve en la página.
- Un producto inactivo en el CRM (`ativo = false`): no aparece.
- Un producto que controla stock y tiene cantidad 0: aparece con "Sin stock".
- El token del CRM no aparece en el navegador: ni en el código que descarga la página ni en sus pedidos.
- La respuesta que recibe el navegador no trae el costo (`custo_cents`) ni otros datos internos.
- Si el CRM no responde: se ve "No pudimos cargar el catálogo. Probá de nuevo en un rato."

**TDD**: R8, convertir un producto del CRM en artículo del catálogo (`desdeProductoDelCrm`); se reutiliza R1.

**Fuera de esta historia**: mostrar precios, talles o categorías (pendiente con el cliente); escribir en
el CRM desde la página; contratar el servidor.

**Plan**: publicado en el issue #17. Decidido (15/12/2026): el servicio lee `GET /api/v1/vitrine`, una
ruta nueva en una copia propia (fork) del CRM, con un token de la organización Noventa, con rol admin y
solo el scope `config:read` (lee la configuración, no escribe). La ruta devuelve solo los productos
activos, sin precio ni costo, con el link temporal de la foto (el bucket de fotos del CRM es privado y
`GET /api/v1/products` devuelve rutas, no links). `/api/mcp` no sirve: busca con un término y devuelve
hasta 20 productos, no lista el catálogo. Se puede desarrollar en local (CRM
y página en la Mac); el servidor hace falta para publicarla.

### HU08 · Ver el catálogo con la identidad de la marca
**Como** visitante **quiero** ver el catálogo con una identidad visual cuidada **para** confiar en la tienda y encontrar rápido qué consultar.
**Estimación**: 1 · **Prioridad**: 600 Should · **Depende de**: HU01, HU02

**Slice**: `src/index.css` (colores, letras, tarjetas, animación) · `index.html` (fuentes) · `Header` y portada · `ArticuloCard` · `articulos.rules.js` (`resumirCatalogo`).

**Dirección**: la referencia editorial de ropa urbana, en negro. Fondo casi negro, marfil del logo, títulos grandes en Inter Tight, texto en Host Grotesk y datos entre corchetes en JetBrains Mono. Tarjetas con una esquina cortada en el ángulo de la "N" del logo y una textura de aerosol tenue detrás del título. Sin verde.

**Pruebas de aceptación**
- Se conserva el logo y la paleta es solo negro y marfil, sin otros colores.
- La portada muestra el título y el resumen del catálogo: con 12 artículos y 9 con stock se lee `[ 12 artículos · 9 con stock ]`; con 1 artículo, `[ 1 artículo · 1 con stock ]`. (Desde la HU09 la portada ya no muestra el resumen.)
- Cada tarjeta tiene la esquina cortada (desde la HU09 las tarjetas son rectas); un artículo sin stock muestra `[ Sin stock ]`, foto atenuada y el botón "¿Vuelve a entrar?".
- Al cargar, las tarjetas entran una sola vez en cascada en menos de medio segundo; con "reducir movimiento" activado no hay animación y todo se ve igual.
- Al pasar el mouse por una tarjeta, la foto hace un zoom leve y el botón se invierte; con teclado, el foco se ve claro.
- En el celular la grilla sigue en dos columnas y sin scroll horizontal.
- Los mensajes de carga, vacío y error siguen iguales.

**TDD**: resumen del catálogo, total y con stock, en singular o plural (`resumirCatalogo`).

**Fuera de esta historia**: pie de página, filtros, búsqueda (HU06), precios y talles, la foto que no carga de un artículo del CRM.

### HU09 · Ver el catálogo con la estructura de una tienda
**Como** visitante **quiero** que la página esté ordenada como una tienda (barra de arriba, portada y grilla) **para** recorrer el catálogo y consultar sin perderme.
**Estimación**: 1 · **Prioridad**: 550 Should · **Depende de**: HU08

**Slice**: `Header` (barra con logo y botón de WhatsApp) · `Portada` · `FondoN` (fondo de la página) · grilla de tarjetas pegadas · `src/index.css`.

**Dirección**: se parte del diseño de la HU08 y se lo mejora; primero se diseña en Claude Design y después se pasa al código. Detrás de toda la página, muchas "N" del logo deformadas, desenfocadas y con un grano apenas visible. Tamaños mínimos tomados de Taste Skill: botones de 44 px de alto y ningún texto menor a 13 px.

**Pruebas de aceptación**
- Barra de arriba: el logo y NOVENTA CAMISETAS a la izquierda; a la derecha el botón "Consultar por WhatsApp" (en el celular, "Consultar"), que abre el chat con "Hola! Quiero hacer una consulta.".
- El botón de la barra reemplaza al botón flotante de la HU02: abren el mismo chat y la barra queda siempre visible al hacer scroll.
- La portada muestra "CAMISETAS / DE FUTBOL" y "Elegí la tuya y consultala por WhatsApp." a la derecha; no muestra el resumen del catálogo.
- El "90" de aerosol se ve en el celular, completo y sin recortes; en desktop no aparece.
- Las tarjetas van pegadas, separadas por una línea fina, con la foto cuadrada: 4 columnas en desktop y 2 en el celular, sin scroll horizontal.
- Detrás de toda la página se ven las "N" del logo deformadas y desenfocadas, con grano; los lectores de pantalla las saltean.
- Los botones miden al menos 44 px de alto y ningún texto mide menos de 13 px.
- Solo negro, marfil y grises; se conservan las letras de la HU08.
- Los mensajes de carga, vacío y error siguen iguales.

**TDD**: no hay reglas de negocio nuevas. La R9 (resumen de la portada) deja de usarse y se borra.

**Fuera de esta historia**: filtros por equipo o categoría del CRM (van en la HU11), carrito (Won't), precios y talles, franja de cierre, búsqueda (HU06).

### HU03 · Iniciar sesión como dueño
**Estado**: Won't (15/12/2026): el dueño edita el catálogo en el CRM, la página no tiene login.

**Como** dueño **quiero** entrar a un panel con mi email y contraseña **para** administrar mis artículos sin que otro pueda hacerlo.
**Estimación**: 1 · **Prioridad**: 900 Must · **Depende de**: HT02 · **Pantalla**: 05

**Slice**: Supabase Auth · `auth.api.js` · páginas Login (`/admin/login`) y Panel (`/admin`) protegida.

**Pruebas de aceptación**
- Email y contraseña correctos: entra al panel.
- Datos incorrectos: se ve "Email o contraseña incorrectos." y sigue en el login.
- Entrar a `/admin` sin sesión: redirige a `/admin/login`.
- **Cerrar sesión**: vuelve al login y `/admin` deja de estar accesible.
- El registro de usuarios está desactivado en Supabase: intentar crear una cuenta desde la API con la clave pública devuelve error. El único usuario es el dueño, creado a mano.

**TDD**: no aplica (lo resuelve Supabase Auth).

**Fuera de esta historia**: registro desde la web y recuperación de contraseña (el usuario se crea en el panel de Supabase).

### HU04 · Cargar un artículo con nombre e imagen
**Estado**: Won't (15/12/2026): los artículos se cargan en el CRM.

**Como** dueño **quiero** cargar un artículo con nombre y foto **para** que aparezca en el catálogo.
**Estimación**: 2 · **Prioridad**: 880 Must · **Depende de**: HU03 · **Pantalla**: 06, 07

**Slice**: bucket `articulos` + políticas RLS de escritura · `articulos.api.js` (`crearArticulo`) · formulario en el Panel.

**Pruebas de aceptación**
- Nombre válido y foto JPG de 4 MB sacada con el celular: se guarda comprimida (WEBP, lado mayor de 1200 px, menos de 300 KB) y se ve en el panel y en el catálogo público.
- Desde el celular, el campo de foto ofrece sacar una foto con la cámara o elegirla de la galería.
- Nombre vacío o de menos de 3 caracteres: "El nombre debe tener entre 3 y 80 caracteres."
- Archivo PDF o de más de 10 MB: "La imagen debe ser JPG, PNG o WEBP de hasta 10 MB."
- Mientras sube: el botón muestra "Guardando…" y no se puede presionar dos veces.
- Un visitante sin sesión que intenta insertar en la tabla o subir al bucket: Supabase lo rechaza.
- Un usuario con sesión cuyo id no es el del dueño: Supabase también lo rechaza (las políticas comparan `auth.uid()` con el id del dueño, no solo "tiene sesión").

**TDD**: R2, validar el nombre (`validarNombre`); R3, validar la imagen (`validarImagen`); R7, calcular las medidas de la foto comprimida (`calcularMedidas`).

**Fuera de esta historia**: editar, marcar sin stock o dar de baja (HU05); recortar la foto a mano.

**Plan**: antes de programar, publicar el plan de implementación en el issue (políticas RLS y Storage).

### HU05 · Marcar sin stock, editar y dar de baja
**Estado**: Won't (15/12/2026): el stock, la edición y la baja se manejan en el CRM.

**Como** dueño **quiero** marcar un artículo sin stock, cambiar su nombre o foto, o darlo de baja **para** que el catálogo muestre solo lo que tengo.
**Estimación**: 1,5 · **Prioridad**: 850 Must · **Depende de**: HU04 · **Pantalla**: 06, 07, 08

**Slice**: `articulos.api.js` (`actualizarArticulo`, `darDeBaja`) · listado del Panel con acciones.

**Pruebas de aceptación**
- **Sin stock**: el artículo pasa al final del catálogo con la etiqueta "Sin stock" y su **Consultar** pregunta si vuelve a entrar; **Volver a stock** lo deja disponible de nuevo.
- Editar nombre o foto: el cambio se ve en el catálogo, con las mismas validaciones de HU04.
- **Dar de baja**: pide confirmación "¿Dar de baja este artículo? No se va a mostrar más."; al confirmar desaparece del panel y del catálogo, pero sigue en la base con `baja_en`.

**TDD**: reutiliza R2 y R3; no hay regla nueva.

**Fuera de esta historia**: recuperar artículos dados de baja; ordenar a mano el catálogo.

### HU06 · Buscar artículos por nombre
**Como** visitante **quiero** buscar por nombre **para** encontrar rápido la camiseta que quiero.
**Estimación**: 0,5 · **Prioridad**: 400 Could · **Depende de**: HU01 · **Pantalla**: 01, 03

**Slice**: campo de búsqueda en el Catálogo.

**Pruebas de aceptación**
- Escribir "boca": se ven solo los artículos cuyo nombre contiene "boca", sin importar mayúsculas ni tildes.
- Sin resultados: "No encontramos artículos con ese nombre."

**TDD**: buscar por nombre ignorando mayúsculas y tildes (`buscarPorNombre`).

**Fuera de esta historia**: filtrar por equipo (HU11); talles (Won't).

---

## Pedido del cliente del 16/12/2026

El dueño atiende el WhatsApp a mano, sin agente de IA (en el CRM no se crea ningún agente). Pidió:
camisetas por equipo en la página, y en el CRM registrar ventas y compras y ver cuánto gana. El stock
se controla por camiseta, sin talles. Lo del CRM se hace en el fork como **agregado** (tablas, rutas y
pantallas nuevas, sin modificar las del autor) para que traer sus actualizaciones no genere conflictos.

**Caja no es ganancia**: comprar mercadería saca plata de la caja pero no es pérdida; la ganancia de una
camiseta se calcula recién cuando se vende (precio menos el costo guardado en esa venta).

### HU10 · Usar pesos argentinos en el CRM
**Como** dueño **quiero** que el CRM use pesos argentinos **para** ver precios, ventas y gastos en la
moneda en que vendo.
**Estimación**: 0,5 · **Prioridad**: 800 Must · **Depende de**: fork del CRM

**Slice**: fork: `ARS` en la lista de monedas del CRM (`lib/money.ts`) con el formato argentino · la
organización Noventa y sus productos pasan a pesos.

**Pruebas de aceptación**
- Donde el CRM deja elegir la moneda, aparece el peso argentino (ARS).
- Un producto de 50.000 pesos se ve `$ 50.000,00`.
- Las monedas que ya existían (BRL, EUR, MXN, USD, AOA) se siguen viendo igual.
- Lo que ya estaba guardado en otra moneda no cambia solo.

**TDD**: R11, formato de pesos: `formatCents(5000000, "ARS")` da `$ 50.000,00`.

**Fuera de esta historia**: convertir montos entre monedas o la cotización del dólar; cambiar la moneda
de lo ya guardado; mostrar precios en la página.

**Plan**: es el único cambio en un archivo del autor (una línea en `lib/money.ts` más sus tests). Como le
sirve a cualquiera en Argentina, se le propone también como PR al repo original. Cierra el issue #20.

### HU11 · Ver las camisetas por equipo
**Como** visitante **quiero** ver las camisetas agrupadas por equipo **para** encontrar rápido las de mi
club.
**Estimación**: 1 · **Prioridad**: 850 Must · **Depende de**: HU07

**Slice**: fork: `GET /api/v1/vitrine` devuelve también la categoría (con su test) · el servicio la pasa
como `equipo` · `articulos.rules.js` (R12, R13) · panel de equipos en el Catálogo.

**Pruebas de aceptación**
- El dueño escribe "Boca" en la categoría de una camiseta en el CRM: en la página aparece "Boca" en el
  panel de equipos, y al elegirlo se ven solo las camisetas de Boca.
- Arriba de la grilla hay un botón "Equipo: Todos". Al tocarlo se abre un panel encima de la página con la
  lista de equipos, sin correr las camisetas de lugar.
- Al elegir un equipo el panel se cierra, el botón dice su nombre ("Equipo: Boca") y se ven solo sus
  camisetas. El panel también se cierra con la cruz o tocando afuera, sin cambiar lo elegido.
- Al entrar está elegido "Todos", que muestra todo el catálogo en el orden de siempre (R1).
- "Boca", "boca" y " Boca " son el mismo equipo: aparece una sola vez en la lista.
- La lista va en orden alfabético después de "Todos"; las camisetas sin categoría van en "Otros", al
  final.
- Un equipo con todas sus camisetas sin stock igual aparece en la lista; sus camisetas se ven con "Sin
  stock".
- Con un solo equipo o ninguno, no se muestra el botón de equipos.
- En el celular el panel ocupa toda la pantalla y, si hay muchos equipos, la lista se desliza hacia abajo,
  sin que la página tenga scroll horizontal.
- La respuesta del servicio sigue sin traer precio ni costo.

**TDD**: R12, a qué equipo pertenece una camiseta y la lista de equipos (`listarEquipos`); R13, filtrar
por equipo (`filtrarPorEquipo`).

**Fuera de esta historia**: talles (Won't); precios; filtrar por marca; búsqueda (HU06); guardar el equipo
elegido en el link; editar categorías desde la página.

### HU12 · Registrar una venta en el CRM
**Como** dueño **quiero** registrar en el CRM cada venta que cierro por WhatsApp **para** que el stock
baje solo y la plata quede anotada como ingreso.
**Estimación**: 2 · **Prioridad**: 780 Must · **Depende de**: HU10, módulo Financiero del CRM

**Slice**: fork: tabla propia de ventas de productos (migración nueva) · rutas para registrar y anular ·
botón "Registrar venta" en Productos.

**Pruebas de aceptación**
- El dueño registra 2 camisetas de Boca a $ 50.000 pagadas por transferencia: el stock de Boca baja 2 y
  en la caja entra un ingreso de $ 100.000 con la descripción de la venta.
- El precio aparece cargado con el del producto y se puede cambiar (por ejemplo, un descuento).
- Si el producto controla stock, no deja vender más de lo que hay: "Solo quedan 3 unidades."
- Si el stock llega a 0, la página pública la muestra con "Sin stock".
- Se puede elegir el contacto de WhatsApp que compró (opcional).
- Cada venta guarda el costo del producto en ese momento: si después cambia el costo, la venta no cambia.
- Un regalo es una venta a $ 0: baja el stock, no pide forma de pago y no anota nada en la caja.
- Anular una venta pide un motivo: el stock vuelve y en la caja queda un movimiento que compensa el
  ingreso. La venta no se borra, queda como anulada.
- Un usuario de solo lectura no puede registrar ni anular ventas.

**TDD**: R14, calcular la venta (`calcularVenta`): total = cantidad × precio, costo guardado, no vender
sin stock; R15, anular una venta: el stock vuelve y la caja se compensa.

**Fuera de esta historia**: varios productos distintos en una misma venta (se registran por separado);
talles; facturación; cobrar online; comisiones; envíos.

**Plan**: antes de programar, ver cómo arma el módulo Financiero sus movimientos de caja (cuentas, formas
de pago, categorías) para reusarlo en vez de reescribirlo, y publicarlo en el issue.

### HU13 · Registrar una compra al proveedor en el CRM
**Como** dueño **quiero** registrar lo que le compro al proveedor **para** que el stock suba y el pago
quede anotado como egreso.
**Estimación**: 1 · **Prioridad**: 600 Should · **Depende de**: HU12

**Slice**: fork: tabla propia de compras de productos (migración nueva) · rutas para registrar y anular ·
botón "Registrar compra" y lista de compras en Productos.

**Pruebas de aceptación**
- El dueño registra 20 camisetas de Boca a $ 30.000 cada una al proveedor "Textil Sur": el stock sube 20
  y en la caja sale un egreso de $ 600.000 con la categoría "Compra de mercadería".
- El costo del producto pasa a ser el **costo promedio** de todo lo que hay en stock. Ejemplo: tenía
  5 de Boca a $ 30.000 y compra 20 a $ 35.000: (5 × 30.000 + 20 × 35.000) ÷ 25 = $ 34.000. Si el stock
  estaba en 0, el costo es el de la compra.
- Anular una compra sirve para corregir un error de carga; lo recomendable es registrar cada compra
  bien en el momento en que se hace. Cada compra guarda el costo que tenía el producto antes de ella.
- Solo se puede anular la **última** compra de cada producto. Si hay una más nueva, no deja: "Primero
  anulá la compra más nueva de este producto."
- Al anular, el stock baja, la caja se compensa y el costo vuelve al guardado. Ejemplo: tenía 5 a
  $ 30.000, carga por error 20 a $ 35.000 (costo $ 34.000), vende 3 y anula: quedan 2 a $ 30.000.
- Si el stock quedara negativo no deja: "No se puede anular: ya se vendieron unidades de esta compra."
- Para corregir una compra más vieja, primero se anulan las más nuevas de ese producto, de la última hacia
  atrás, y después se vuelven a cargar bien. Las que se cargan de nuevo quedan en la caja con la fecha de
  ese día.
- Anular una compra pide un motivo. La compra no se borra, queda como anulada.
- El proveedor se escribe como texto y es obligatorio.
- La compra pide la forma de pago, que indica de qué cuenta sale la plata.
- Una compra a $ 0 (un regalo del proveedor) sube el stock y baja el costo promedio, pero no pide forma de
  pago ni anota nada en la caja.
- Si el producto tiene stock y no tiene costo cargado, no deja: "Antes de registrar la compra, cargá el
  costo de este producto." Un costo de $ 0 es válido.
- Si el producto no controla stock, las unidades no cambian y el costo pasa a ser el de esa compra. Para una
  compra por encargo que todavía no se vendió, conviene activar antes el control de stock.
- La compra queda en la caja con la fecha de Argentina, aunque se cargue de noche.
- La lista de compras de cada producto muestra el costo antes y después de cada una.
- Solo un Gerente o un Administrador ve, registra y anula compras.

**TDD**: R16, calcular la compra (`calcularCompra`): total, stock nuevo y costo promedio nuevo; al
anular, solo la última compra, y el costo vuelve al que guardó.

**Fuera de esta historia**: ficha de proveedores; deudas o pagos en cuotas; costear por la compra más
vieja (PEPS); devoluciones al proveedor, por ejemplo si se cae un encargo (HU15).

### HU14 · Ver los resultados del mes en el CRM
**Como** dueño **quiero** ver cuánto vendí, cuánto gané y cuánto gasté cada mes **para** saber si el
negocio funciona.
**Estimación**: 1,5 · **Prioridad**: 750 Must · **Depende de**: HU12

**Slice**: fork: pantalla "Resultados" que lee las ventas (HU12) y los movimientos de caja.

**Pruebas de aceptación**
- Para el mes elegido muestra: ventas, costo de lo vendido, ganancia bruta, otros gastos y resultado.
  Ejemplo: vendió 2 de Boca a $ 50.000 con costo $ 30.000 y gastó $ 10.000 en envíos: ventas
  $ 100.000, costo $ 60.000, ganancia bruta $ 40.000, gastos $ 10.000, resultado $ 30.000.
- Si el resultado es negativo se muestra como pérdida.
- Las compras de mercadería (HU13) no cuentan como gasto del mes: ya están en el costo de lo vendido.
- Las ventas anuladas no cuentan.
- Por producto: unidades vendidas, ventas y ganancia, de mayor a menor ganancia.
- Stock: unidades que quedan y cuánto valen al costo.
- Solo lo ven los usuarios con rol Gerente o Administrador.

**TDD**: R17, resultado del mes (`resultadoDelMes`); R18, ganancia por producto.

**Fuera de esta historia**: gráficos; comparar meses; exportar a Excel; impuestos; proyecciones.

### HU15 · Registrar devoluciones en el CRM
**Como** dueño **quiero** registrar las devoluciones de clientes y las que le hago al proveedor **para**
que el stock y la caja queden bien.
**Estimación**: 1,5 · **Prioridad**: 580 Should · **Depende de**: HU12, HU13

**Slice**: fork: devoluciones ligadas a la venta o a la compra (tabla propia) · botón "Registrar
devolución" en la venta y en la compra.

**Pruebas de aceptación**
- Devolver no es anular: anular corrige un error de carga; la devolución pasó de verdad, en otra
  fecha, y queda registrada.
- **Cambios**: un cambio por otra camiseta se registra como una devolución y después una venta nueva (si
  es con un cliente) o una compra nueva (si es con el proveedor). No hay una pantalla aparte de cambios.

*Devolución de un cliente*
- Se parte de la venta: el cliente devuelve 1 de las 2 de Boca que compró a $ 50.000. El stock sube 1
  con el motivo "Devolución" y en la caja sale un egreso de $ 50.000 con la categoría "Devolución a
  cliente".
- La plata a devolver aparece cargada con lo que pagó y se puede cambiar (por ejemplo, si no se le
  devuelve el envío).
- No deja devolver más de lo que se vendió, contando devoluciones anteriores: "De esta venta solo
  queda 1 unidad para devolver."
- La camiseta vuelve con el costo guardado en la venta y el costo promedio se recalcula como en una
  compra. Ejemplo: quedan 4 a $ 35.000 y vuelve 1 vendida a costo $ 30.000:
  (4 × 35.000 + 1 × 30.000) ÷ 5 = $ 34.000.
- En los resultados (HU14) la devolución cuenta en el mes en que se hace: resta la venta, el costo y
  las unidades de ese producto.

*Devolución al proveedor*
- Se parte de la compra: el dueño le devuelve a "Textil Sur" 3 de las 20 de Boca que le compró a
  $ 30.000. El stock baja 3 con el motivo "Devolución" y en la caja entra un ingreso de $ 90.000 con la
  categoría "Devolución de proveedor".
- La plata aparece cargada con lo que se pagó y se puede cambiar.
- No deja devolver más de lo que se compró ni más de lo que hay en stock: "Solo hay 2 unidades en
  stock."
- Las camisetas salen al costo promedio, así que el costo promedio no cambia.
- No cuenta en los resultados (HU14), igual que las compras.
- Ejemplo de cambio: le devuelve 3 falladas y el proveedor le manda 3 nuevas; registra la devolución
  (entra $ 90.000) y una compra de 3 a $ 30.000 (sale $ 90.000). La caja queda igual y el stock también.

*Las dos*
- Si fue un error de carga se puede anular, con el mismo criterio que una compra (HU13): solo la última
  del producto y el costo vuelve al que tenía antes.
- Un usuario de solo lectura no puede registrar ni anular devoluciones.

**TDD**: R19, calcular la devolución (`calcularDevolucion`): unidades que quedan para devolver, monto,
stock y costo promedio nuevo, para clientes y para el proveedor; R20, el resultado del mes resta las
devoluciones de clientes.

**Fuera de esta historia**: una pantalla de cambios; camisetas falladas que no vuelven al stock; notas
de crédito.
