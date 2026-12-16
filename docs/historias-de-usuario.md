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
| HU08 | Ver el catálogo con la identidad de la marca | 1 | 600 Should | HU01, HU02 |
| HU09 | Ver el catálogo con la estructura de una tienda | 1 | 550 Should | HU08 |
| HU06 | Buscar artículos por nombre | 0,5 | 400 Could | HU01 |
| HU03 | Iniciar sesión como dueño | — | Won't | el dueño edita en el CRM |
| HU04 | Cargar un artículo con nombre e imagen | — | Won't | el dueño edita en el CRM |
| HU05 | Marcar sin stock, editar y dar de baja | — | Won't | el dueño edita en el CRM |
| — | Carrito y pagos online | — | Won't | la venta es por WhatsApp |
| — | Precios, talles y categorías | — | ⚠️ | pendiente con el cliente |

**Totales**: Must 3,5 días + HU07 (⚠️ se estima cuando se decida cómo lee del CRM) · Should 2 · Could 0,5.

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

**Fuera de esta historia**: filtros por equipo o categoría del CRM (va en otra historia), carrito (Won't), precios y talles, franja de cierre, búsqueda (HU06).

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

**Fuera de esta historia**: filtros por categoría o talle.
