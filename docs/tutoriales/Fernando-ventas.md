# Fernando · Ventas (solo lo ves tú)

## Apuntar un lead (llamada, Kubik, web, recomendado…)
1. Pestaña **Ventas** → **+ Nuevo lead**.
2. Escribe el cliente, el teléfono, el origen y qué quiere. Pulsa **Crear lead y cliente**.
3. La app le da su **código DR** (DR-2026-004, DR-2026-005…) y crea también la ficha del cliente.

## Ir moviendo el lead
- Pulsa **Abrir** y cambia el **Estado**: Visita agendada → Visita hecha → Proyecto → Presupuesto enviado.
- Pon siempre la **próxima acción** y su fecha: así no se olvida ningún lead.

## Seguimiento de presupuestos (automático)
- Al poner **Presupuesto enviado** con su fecha, la app te avisa en **Hoy toca llamar** a los 2, 7 y 15 días.
- Después de llamar, pulsa **Llamada hecha** y apunta qué te ha dicho.
- A los 30 días sin respuesta te propone **Dar por perdido**: elige el motivo.

## Cuando el cliente acepta
- **Abrir** → **Ganado → crear obra**: escribe el importe aceptado (sin IVA, como en las fichas de obra y la meta de 70.000 €).
- Se crea la ficha de obra con el mismo DR y su carpeta en Drive. Ya la ven el Edson (compras), la Isa (cobros) y la Fabíola (ficha).

## Tus leads antiguos
- **Traer de la hoja antigua** → escribe desde qué fecha (por ejemplo 01/11/2026). La hoja antigua no se toca y no se repite ningún lead.


## Leads de la web que entran solos (desde la versión 0.9.2)

Los formularios de la web ("Lead LP Reformas Dalago" y "Nuevo presupuesto web") llegan a dalagoreformas@gmail.com. La app los lee cada hora desde tu correo fernando@dalagoreformas.net y crea el lead con su cliente, en estado **Lead** y con la tarea "Llamar" para hoy. Si el mismo teléfono vuelve a escribir, no se duplica: se añade una nota al lead que ya existe.

**Preparación (una sola vez):**
1. En dalagoreformas@gmail.com: Configuración → Reenvío y correo POP/IMAP → "Añadir una dirección de reenvío" → fernando@dalagoreformas.net. Abre el correo de confirmación en fernando@ y pulsa el enlace.
2. En dalagoreformas@gmail.com: crea un filtro con "De: email@dalagoreformas.com" → "Reenviar a: fernando@dalagoreformas.net".
3. En el editor de Apps Script: elige la función `activarLeadsDelCorreo` arriba y pulsa **Ejecutar**. Acepta los permisos de Gmail.

**A mano:** en Ventas y leads, botón **"Traer leads del correo"** (lee los últimos 30 días que haya en fernando@).

**Desde una hoja:** botón **"Traer de una hoja"**, pega el enlace de la hoja y la fecha desde la que quieres traerlos. Si lo dejas vacío, usa la hoja antigua de leads.

Después, en cada lead, pulsa **Editar** y ponlo en su etapa real (Visita agendada, Presupuesto enviado, Perdido con motivo…).


## Quién nos recomendó (versión 0.9.10)
Si en **Origen** eliges **Recomendado**, sale la casilla **"¿Quién nos recomendó?"**. Si eliges **Otro**, sale **"¿De dónde viene?"**. Se guarda como "Recomendado (Antonio Pérez)" u "Otro (Feria de Alicante)". En las cuentas por origen siguen contando como "Recomendado" y "Otro".


## Descartar un lead lejano (versión 0.9.20)
Si un lead está a más de 50 km y no compensa el viaje para lo que quiere gastar, pulsa **"+50 km ✕"** en su fila y confirma. Pasa a **Perdido** con el motivo "Más de 50 km (no compensa el viaje)". No se borra: lo ves en el filtro "Perdido" y en los motivos de pérdida.
