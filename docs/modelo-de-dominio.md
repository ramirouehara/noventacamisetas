# Modelo de dominio — Catálogo Noventa Camisetas

> Versión 6 (21/12/2026). Basada en el pedido del cliente. Suma la venta de productos (HU12), los
> resultados del mes (HU14) y del año (#45), la compra al proveedor (HU13) y el historial de
> movimientos (#46).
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

    class VentaDeProducto {
        cantidad
        precioUnitario
        total
        costoUnitario
        formaDePago
        contacto
        estado
        motivoDeAnulacion
        creadaEn
    }

    class CompraDeProducto {
        proveedor
        cantidad
        precioUnitario
        total
        costoAnterior
        costoNuevo
        formaDePago
        estado
        motivoDeAnulacion
        creadaEn
    }

    Duenio "1" --> "*" Articulo : carga y administra en el CRM
    Articulo "1" ..> "1" ConsultaWhatsApp : genera
    Duenio "1" --> "*" VentaDeProducto : registra y anula en el CRM
    Articulo "1" --> "*" VentaDeProducto : se vende en
    Duenio "1" --> "*" CompraDeProducto : registra y anula en el CRM
    Articulo "1" --> "*" CompraDeProducto : se compra en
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

### VentaDeProducto (solo en el CRM)
La venta de un artículo que el dueño cerró por WhatsApp y anotó en el CRM (HU12). Baja el stock y anota
la plata como ingreso en la caja del CRM. Una venta es de un solo artículo: si se venden varios
distintos, se registran por separado. La página no muestra las ventas.

| Atributo | Tipo | Regla |
|---|---|---|
| `cantidad` | entero | 1 o más. Si el artículo controla stock, no puede pasar de lo que hay (R14). |
| `precio_unitario` | dinero | Viene con el precio del artículo y se puede cambiar (un descuento). $ 0 o más. |
| `total` | dinero | `cantidad × precio_unitario`. Se calcula al vender y queda guardado con la venta. |
| `costo_unitario` | dinero o nulo | El costo del artículo en el momento de la venta. Si después cambia el costo, la venta no cambia. Nulo solo en ventas anteriores a R23. |
| `forma_de_pago` | referencia o nula | Una de las del módulo Financiero del CRM: cada una manda la plata a su cuenta. Un regalo no tiene. |
| `contacto` | referencia o nula | El contacto de WhatsApp que compró. Opcional. |
| `estado` | `registrada` o `anulada` | Nada se borra: la venta anulada queda con su motivo y su fecha (R15). |
| `motivo_de_anulacion` | texto o nulo | Obligatorio al anular. |
| `creada_en` | fecha y hora | Generada por la base. |

En el CRM es la tabla `catalog_product_sales`. Los montos van en centavos enteros, como en todo el CRM.

| CRM (`catalog_product_sales`) | VentaDeProducto |
|---|---|
| `product_id` | el artículo |
| `quantity` | `cantidad` |
| `unit_price_cents` | `precio_unitario` |
| `total_cents` | `total` |
| `unit_cost_cents` | `costo_unitario` |
| `payment_method_id` | `forma_de_pago` |
| `contact_id` | `contacto` |
| `status` (`registered` / `voided`) | `estado` |
| `void_reason`, `voided_at` | `motivo_de_anulacion` y la fecha de la anulación |
| `stock_discounted` | si la venta bajó el stock (para devolver solo eso al anular) |
| `entry_id`, `reversal_entry_id` | el ingreso en la caja y el egreso que lo compensa |
| `created_at` | `creada_en` |

Quién puede hacer qué: registra cualquier usuario del CRM menos el de solo lectura; anula solo un
Gerente o un Administrador.

### CompraDeProducto (solo en el CRM)
Lo que el dueño le compra a un proveedor y anota en el CRM (HU13). Sube el stock, recalcula el costo del
artículo y anota la plata como egreso en la caja del CRM. Una compra es de un solo artículo. No cuenta como
gasto en los resultados del mes: ya está en el costo de lo vendido (R17).

| Atributo | Tipo | Regla |
|---|---|---|
| `proveedor` | texto | Obligatorio. Se escribe a mano: no hay ficha de proveedores. |
| `cantidad` | entero | 1 o más. |
| `precio_unitario` | dinero | Lo que se le pagó al proveedor por cada unidad. $ 0 o más. |
| `total` | dinero | `cantidad × precio_unitario`. Se calcula al comprar y queda guardado con la compra. |
| `costo_anterior` | dinero o nulo | El costo del artículo antes de la compra. Al anularla, el costo vuelve a este. |
| `costo_nuevo` | dinero | El costo del artículo después de la compra (R16). |
| `forma_de_pago` | referencia o nula | Indica de qué cuenta sale la plata. Una compra a $ 0 no tiene. |
| `estado` | `registrada` o `anulada` | Nada se borra: la compra anulada queda con su motivo y su fecha. |
| `motivo_de_anulacion` | texto o nulo | Obligatorio al anular. |
| `creada_en` | fecha y hora | Generada por la base. |

En el CRM es la tabla `catalog_product_purchases`, con los montos en centavos enteros.

| CRM (`catalog_product_purchases`) | CompraDeProducto |
|---|---|
| `product_id` | el artículo |
| `supplier` | `proveedor` |
| `quantity` | `cantidad` |
| `unit_price_cents` | `precio_unitario` |
| `total_cents` | `total` |
| `cost_before_cents`, `cost_after_cents` | `costo_anterior` y `costo_nuevo` |
| `payment_method_id` | `forma_de_pago` |
| `status` (`registered` / `voided`) | `estado` |
| `void_reason`, `voided_at` | `motivo_de_anulacion` y la fecha de la anulación |
| `stock_added` | si la compra sumó stock (para restar solo eso al anular) |
| `entry_id`, `reversal_entry_id` | el egreso en la caja y el ingreso que lo compensa |
| `created_at` | `creada_en` |

Quién puede hacer qué: ve, registra y anula compras solo un Gerente o un Administrador.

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
| R14 | Calcular una venta: total = cantidad × precio unitario, y se guarda el costo del artículo de ese momento; sin costo cargado no se vende (R23). La cantidad es un entero de 1 o más y el precio, de $ 0 o más. Si el artículo controla stock, no se vende más de lo que hay: "Solo quedan 3 unidades." (en singular: "Solo queda 1 unidad."). Un **regalo** es una venta a $ 0: baja el stock y guarda el costo, pero no pide forma de pago ni anota nada en la caja. | CRM: `lib/ventas-de-productos/venta.ts` (`calcularVenta`) + `fn_registrar_venta_de_producto` |
| R15 | Anular una venta: pide un motivo; vuelve al stock solo lo que la venta restó; en la caja se anota un egreso del mismo monto que compensa el ingreso (un regalo no tiene egreso); la venta no se borra, queda anulada. Una venta anulada no se anula de nuevo. | CRM: `lib/ventas-de-productos/venta.ts` (`calcularAnulacion`) + `fn_anular_venta_de_producto` |
| R16 | Calcular una compra: total = cantidad × precio unitario, stock nuevo = stock + cantidad y costo nuevo = **costo promedio**: (stock × costo + total) ÷ stock nuevo, redondeado al centavo. Con el stock en 0, el costo es el de la compra. Si hay stock sin costo cargado, no deja: "Antes de registrar la compra, cargá el costo de este producto." (un costo de $ 0 es válido). Si el artículo no controla stock, las unidades no cambian y el costo es el precio de esa compra. Una compra a $ 0 no pide forma de pago ni anota nada en la caja. **Anular**: pide un motivo y solo se puede con la última compra registrada de cada artículo; el stock baja lo que la compra sumó, el costo vuelve al que había antes y en la caja se anota un ingreso que compensa el egreso. No deja si el stock quedara negativo. Las ventas ya hechas conservan su costo. | CRM: `lib/compras-de-productos/compra.ts` (`calcularCompra`, `calcularAnulacionDeCompra`) + `fn_registrar_compra_de_producto` y `fn_anular_compra_de_producto` |
| R17 | Resultado del mes: ventas − costo de lo vendido = ganancia bruta; ganancia bruta + otros ingresos − otros gastos = resultado (ganancia o, si da negativo, pérdida). Cuentan las ventas registradas del mes (no las anuladas), en hora de Argentina; el costo de cada venta es el que se guardó al venderla, y una venta sin costo cargado se cuenta con costo $ 0 y se avisa de qué productos son. Los otros gastos son los egresos manuales y recurrentes de la caja con fecha en el mes, pagados o pendientes; no cuentan las anulaciones de ventas ni los gastos anulados (R25). Los otros ingresos son las entradas de plata manuales y recurrentes de la caja con fecha en el mes, pagadas o pendientes; no cuentan los ingresos de las ventas (ya están en las ventas) ni los ingresos anulados (R25). Se calcula, no se guarda. | CRM: `lib/resultados-del-mes/resultado.ts` (`resultadoDelMes`) |
| R18 | Ganancia por producto: por cada producto vendido en el mes, unidades, ventas y ganancia (ventas − costo de lo vendido), ordenados de mayor a menor ganancia. Se calcula, no se guarda. | CRM: `lib/resultados-del-mes/resultado.ts` (`gananciaPorProducto`) |
| R21 | Resultado del año: una fila por mes, del más nuevo al más viejo, con sus ventas y su resultado (R17), y el total del año, que es la suma de esas filas. Los meses sin ventas se muestran en $ 0 (o como pérdida, si tuvieron gastos) y los que todavía no llegaron no aparecen. Se calcula, no se guarda. | CRM: `lib/resultados-del-mes/resultado-del-anio.ts` (`resultadoDelAnio`, `mesesDelAnio`) |
| R22 | Stock sin costo: si un artículo que controla stock tiene unidades y no tiene costo cargado, esas unidades valen $ 0 en el stock y se avisa cuántas son y de qué artículos. Un costo de $ 0 cargado no se avisa. | CRM: `lib/resultados-del-mes/resultado.ts` (`stockSinCosto`) |
| R23 | Costo obligatorio: no se puede crear, editar ni importar un artículo con el costo vacío: "Cargá el costo. Si no te costó nada, poné 0." Un costo de $ 0 es válido y el costo se puede cambiar cuando haga falta. En una planilla se rechazan solo las filas sin costo; si falta la columna, no entra nada. Un artículo sin costo (cargado antes de esta regla o traído de una fuente externa) no se vende ni se regala: "Antes de registrar la venta, cargá el costo de este producto." | CRM: `lib/schemas/produtos.ts`, `lib/catalogo/edicao-do-produto.ts`, `lib/catalogo/planilha.ts` y `lib/ventas-de-productos/venta.ts` (`calcularVenta`) |
| R24 | Historial de movimientos: la plata que entró y salió de la caja (ventas, compras, anulaciones y otros gastos, pagados o pendientes), de lo más nuevo a lo más viejo, con + lo que entra y − lo que sale. Los pendientes llevan "Pendiente de pago". Se ve por mes, por año (con un título por mes) o todo, de a 50 con "Ver más movimientos". Los regalos y las compras a $ 0 no aparecen porque no mueven la caja. No muestra totales: la suma no es la ganancia. Solo se mira, y solo lo ven Gerente y Administrador. Se calcula, no se guarda. | CRM: `lib/resultados-del-mes/movimientos.ts` (`aRenglon`, `agruparPorMes`) y `lib/resultados-del-mes/datos-de-movimientos.ts` (`leerMovimientos`) |
| R25 | Anular un movimiento cargado a mano en Facturación: solo un gasto o ingreso manual ya pagado y que no esté anulado. Pide un motivo y no se borra ni se modifica: se anota el movimiento opuesto (mismo monto y cuenta, al revés, con la fecha de hoy), ligado al original y con el motivo en la descripción ("Anulación: <descripción> (motivo: <motivo>)"). El original se ve como anulado. Un movimiento se anula una sola vez; una anulación no se anula. Un pendiente no se anula: se borra. Las ventas y compras se anulan desde Productos (R15 y R16). Un gasto o ingreso anulado no cuenta en el resultado (R17). Solo Gerente y Administrador. | CRM: `lib/financeiro/anulacion-de-movimiento.ts` (`calcularAnulacionDeMovimiento`) + `fn_anular_movimiento_manual` |
| R26 | Foto de reemplazo: una camiseta sin foto cargada en el CRM (sin foto, vacía o solo con espacios) se muestra igual, con la N de Noventa en lugar de la foto. Si la foto existe pero no carga, también se ve la N. Sin stock, la N se ve apagada como cualquier foto. | `articulos.rules.js` (`fotoDe`) + `ArticuloCard.jsx` |
