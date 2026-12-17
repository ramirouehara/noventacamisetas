# Modelo de dominio — Catálogo Noventa Camisetas

> Versión 2 (15/12/2026). Basada en el pedido del cliente.
> Los puntos marcados con ⚠️ están pendientes de confirmación con el cliente.
>
> **Fuente de verdad**: el catálogo se edita en el CRM (DeskcommCRM, tabla `catalog_products`). La
> página solo lo lee (HU07). Hasta entonces, la tabla `articulos` de Supabase se carga a mano.

## 1. Diagrama de clases

```mermaid
classDiagram
    direction LR

    class Articulo {
        id
        codigo
        nombre
        imagenPath
        disponible
        creadoEn
        bajaEn
    }

    class Duenio {
        email
    }

    class ConsultaWhatsApp {
        numero
        mensaje
    }

    Duenio "1" --> "*" Articulo : carga y administra en el CRM
    Articulo "1" ..> "1" ConsultaWhatsApp : genera
```

## 2. Entidades

### Articulo
Un producto que el dueño tiene para vender (camiseta, short, botines, etc.).

| Atributo | Tipo | Regla |
|---|---|---|
| `id` | uuid | Generado por la base. |
| `codigo` | texto | Código del producto en el CRM, único. Llega con HU07; la tabla `articulos` no lo tiene. |
| `nombre` | texto | Obligatorio, entre 3 y 80 caracteres, sin espacios al inicio ni al final. |
| `imagen_path` | texto | Ruta del archivo en el bucket `articulos` de Supabase Storage. Obligatoria. |
| `disponible` | booleano | `true` al crearlo. El dueño lo pasa a `false` cuando se queda sin stock. |
| `creado_en` | fecha y hora | Generado por la base. |
| `baja_en` | fecha y hora o nulo | Baja lógica: si tiene fecha, el artículo ya no existe para nadie. |

⚠️ Pendiente con el cliente: ¿mostrar precio?, ¿talles?, ¿categorías (selecciones, clubes, retro)?

Desde el CRM (HU07) cada artículo es un producto de `catalog_products`. El CRM no tiene variantes:
cada talle es un producto aparte con su propio `codigo` (y puede usar la columna `capacidade`).

| CRM (`catalog_products`) | Articulo |
|---|---|
| `codigo` | `codigo` |
| `nome` | `nombre` |
| `imagem_url` / `fotos` | foto |
| `ativo = false` | no se muestra (como `baja_en`) |
| `controla_estoque`, `quantidade` | `disponible` (R8) |
| `created_at` | `creado_en` |
| `preco_cents`, `custo_cents` | no se muestran |

### Dueño
Edita el catálogo en el CRM. No tiene login en la página.

### ConsultaWhatsApp (no se guarda)
Es el enlace que se arma al presionar **Consultar**: `https://wa.me/<numero>?text=<mensaje>`.
El número sale de la variable `VITE_WHATSAPP_NUMERO`.

## 3. Reglas de negocio

| ID | Regla | Dónde |
|---|---|---|
| R1 | El catálogo público muestra los artículos con `baja_en` nulo: primero los disponibles y después los sin stock, cada grupo del más nuevo al más viejo. Los sin stock llevan la etiqueta "Sin stock". | `articulos.rules.js` + política RLS |
| R2 | ~~El nombre es obligatorio, se recorta y debe tener entre 3 y 80 caracteres.~~ Won't: la carga es en el CRM (HU04). | — |
| R3 | ~~La imagen original debe ser JPG, PNG o WEBP y pesar como máximo 10 MB.~~ Won't: la carga es en el CRM (HU04). | — |
| R7 | ~~Antes de subirla, la foto se comprime a WEBP con el lado mayor en 1200 px como máximo.~~ Won't: la carga es en el CRM (HU04). | — |
| R4 | El número de WhatsApp se normaliza a solo dígitos con código de país (ej. `5493511234567`). | `whatsapp.rules.js` |
| R5 | El mensaje de consulta va codificado en la URL. Artículo disponible: `Hola! Quiero consultar por: <nombre del artículo>`. Artículo sin stock: `Hola! ¿Te vuelve a entrar <nombre del artículo>?`. | `whatsapp.rules.js` |
| R6 | La página solo lee: nadie crea, edita ni da de baja artículos desde la web. Cualquiera lee los artículos no dados de baja. | Políticas RLS (solo `select`) |
| R8 | Un producto del CRM se muestra solo si está activo (`ativo`). Está disponible si no controla stock o si su cantidad es mayor que 0 (la misma regla que usa el bot). El token del CRM nunca llega al navegador. | Función de servidor + `articulos.rules.js` |
| R9 | ~~La portada resume el catálogo: cuántos artículos hay y cuántos tienen stock, en singular o plural (ej. `12 artículos · 9 con stock`, `1 artículo · 1 con stock`). Se calcula, no se guarda.~~ Won't: desde la HU09 la portada no muestra el resumen. | — |
