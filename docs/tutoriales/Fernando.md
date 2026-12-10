# Tutorial de Fernando · Primera semana: el panel

**Tu tarea de esta semana:** mirar el **Panel** cada mañana y dar de alta los accesos del equipo.

Abre la app desde tu marcador (la dirección que termina en **/exec**). Arriba tienes 4 pestañas.

## 1. Panel

![Panel de Fernando](../imagenes/fernando-panel.png)

- **Bancos hoy:** suma de los saldos de la pestaña *Bancos* (hoja Financiero).
- **Por cobrar:** lo que falta por cobrar. En rojo, lo **vencido**.
- **Vendido en el mes:** obras firmadas este mes frente a la meta de **70.000 €** (la meta se cambia en *Config*).
- **Margen del mes:** llega en la segunda tanda.
- **Hoy necesita acción:** tareas pendientes, con el color de cada persona (Isa morado, Edson naranja, Fabíola verde azulado).
- **Semáforo de obras:** compara el **% gastado** del coste previsto con el **% de avance**.
  Verde: hasta 5 puntos por encima · Ámbar: de 5 a 15, o cambio sin anexo firmado · Rojo: más de 15, o plazo en riesgo.
- **Caja de las próximas 6 semanas:** saldo de hoy + cobros previstos − pagos previstos, semana a semana.

Pulsa el botón azul **Actualizar** (arriba a la derecha) para ver los últimos datos.

## 2. Importes de compras

Aquí aparecen las compras **por revisar**, con el importe que escribió el Edson.

![Importes de compras](../imagenes/fernando-importes.png)

1. Pulsa **Ver foto 1** para abrir el ticket.
2. Compara el importe con el **total del ticket (con IVA)**. Si está mal, corrígelo en la casilla.
3. Pulsa **OK · Revisada**. Su gasto se suma al semáforo de la obra.

**Si el Edson se equivocó en otra cosa** (forma de pago, obra, proveedor o qué compró): pulsa **✎ Corregir** junto a la foto, cambia lo que esté mal y pulsa **Guardar corrección**. Se corrige la misma compra, con su foto; lo de antes queda en Notas. Después pulsa **OK · Revisada** como siempre. No crees una compra nueva: se contaría dos veces.

(A partir del lunes 14, esto lo hará la Isa.)

## 3. Nueva compra

Es la misma pantalla que ve el Edson. Sirve para que tú también puedas apuntar una compra.

## 4. Accesos: dar el enlace y el PIN al Edson (antes del lunes 7)

![Accesos](../imagenes/fernando-accesos.png)

1. Pestaña **Accesos** → en la fila de **Edson** pulsa **Crear enlace y PIN**.
2. Sale una ventana con el **enlace** y el **PIN** (6 números). **Apunta el PIN ahora**: no se puede volver a ver.
3. Pulsa **Copiar enlace** y envíaselo al Edson por WhatsApp.
4. En **otro mensaje** distinto, envíale el PIN.
5. Pulsa **Hecho**.

**Dar acceso a un operario (Antonio, Daverson, Samuel, Inácio) o a alguien que sale "inactivo":**
pulsa **Activar y crear enlace y PIN** en su fila → **Aceptar**. Sale su enlace y su PIN, igual que arriba. No hace falta tocar la hoja.

**Quitar el acceso a alguien:** pulsa **Quitar acceso** (en rojo) → **Aceptar**. Su enlace deja de funcionar. No se borra nada: lo puedes volver a activar cuando quieras.

Si alguien pierde el PIN o el móvil: pulsa **Renovar enlace y PIN**. El anterior deja de funcionar al momento.

**Para ver lo que ve el Edson:** abre su enlace en tu ordenador y escribe su PIN. Para volver a tu panel, pulsa **Salir** y abre tu marcador normal.

## 5. RRHH (versión 0.8)
En tu pestaña **RRHH** ves lo mismo que la Isa: avisos de cursos y contratos, nóminas subidas (y si la persona ya la ha abierto), saldo de vacaciones de cada uno y cursos con su caducidad. Los avisos también salen en tu panel, en "Hoy necesita acción". La explicación completa está en **Isa-RRHH.md**.

## Qué puedes cambiar tú en las hojas (sin miedo)

- **Usuarios:** nombre, rol y **Activo** (Sí/No) de cada persona.
- **Listas:** proveedores (los que aparecen al Edson), formas de pago, oficios, bancos.
- **Config:** meta de ventas del mes.
- **Bancos** (hoja Financiero): saldos de hoy, hasta que la Isa lo haga.

**No cambies los títulos de las columnas** (fila negra de arriba): la app los usa para encontrar los datos. Para **quitar** algo, no borres la fila: pon **Sí** en **Archivado**.

## Margen, punto de equilibrio e impuestos (versión 0.9)
- **Margen previsto en obras** (arriba en el panel) y **Margen por obra**: coste = compras + facturas de proveedores con su código DR + horas de los partes × coste por hora, todo **sin IVA**. "Coste al final" estima lo que costará la obra si el gasto sigue al ritmo del avance. Si una obra baja del 10 % de margen te sale en "Hoy necesita acción" (en rojo si pierde dinero).
- En **Ventas aprobadas** ves en cada obra el coste real, las horas y el margen previsto. Sin coste previsto la app no puede estimarlo: pon el coste previsto en la ficha.
- **Punto de equilibrio**: lo mínimo que hay que vender al mes para cubrir los gastos fijos (todo lo que la Isa apunta en "Deudas y pagos fijos": nóminas, Seguridad Social, alquiler, renting, cuotas…).
- **Ajustes** (hoja Administración, pestaña Config; añade la fila si no está):
  - `Coste por hora del equipo (€)` → por defecto 20 (sueldo + Seguridad Social por hora trabajada; pídeselo a AMS).
  - `IVA de compras y facturas (%)` → por defecto 21.
  - `Otros gastos fijos al mes (€)` → gestoría, seguros, móviles, gasoil… lo que no esté en "Deudas y pagos fijos".
  - `Margen bruto objetivo (%)` → por defecto 30 (se usa mientras no haya obras con datos).
- **Impuestos**: la Isa los ve en Cobros y pagos. Con el importe puesto entran solos en la caja; los atrasados salen como PRIORIDAD en rojo en tu panel.


## Corregir o anular un cobro o un pago (desde la versión 0.9.4)

**Anular** solo puedes tú. **Corregir** también puede la Isa (desde la 0.9.5): lo que ella cambia sale **en ámbar** con lo de antes tachado y lo de ahora, y te aparece en "Hoy necesita acción". Pulsa **Aprobar cambio** y vuelve al color normal. En **Cobros y pagos**:
- **Corregir**: cambia obra, proveedor, concepto, importe (por ejemplo, un descuento al cliente) o fecha. En la hoja queda apuntado qué había antes, quién lo cambió y cuándo.
- **Anular (duplicado o error)**: escribe el motivo. No se borra: queda archivado en la hoja con el motivo y deja de contar en la caja, en los pagos y en el margen.
- Solo se puede cambiar lo que está pendiente. Un pago ya pagado o un cobro con dinero recibido no se toca.
- Los botones de guardar ya no crean dos apuntes aunque se pulsen dos veces.


## Pedir algo a la Fabíola (desde la versión 0.9.5)

En **Ventas y leads**, cada lead tiene el botón **"Pedir a la Fabíola"**. Escribe qué necesitas (proyecto, planos, presupuesto de materiales…) y, si quieres, para cuándo. Pulsa **Enviar a la Fabíola**.
- Ella solo ve el nombre, teléfono, zona, servicio y lo que le escribes. No entra en Ventas.
- Lo verás en la tarjeta **"Encargos a la Fabíola"**: Pendiente, En curso o Hecho, con su respuesta y un enlace a los planos o al presupuesto en Drive.
- Cuando lo termina, o si se le pasa la fecha, te sale en "Hoy necesita acción".


## Presupuesto en PDF y partidas (desde la versión 0.9.7)

En **Ventas aprobadas**, cada obra tiene el botón **"Presupuesto y partidas"**:
1. Sube el **presupuesto firmado** (PDF con precios; solo lo ves tú) y la **lista de ejecución** (PDF sin precios). Se guardan en la carpeta de la obra, en "Presupuesto".
2. Pulsa **"Leer las partidas de los PDF"**. La app saca cada partida con su código (01.01, 02.03…), la fase y el oficio de la lista de ejecución, y el importe del presupuesto. Si un PDF no se deja leer, usa **"Pegar el texto"**.
3. Revisa la tabla (te avisa si una partida está en un PDF y no en el otro) y pulsa **"Guardar partidas"**. Cada partida pesa en la obra lo que vale: su importe sobre el total.
4. Los operarios, en su parte diario, dicen cómo dejan cada partida (25, 50 —falta rematar—, 75 o 100 %). El Edson lo acepta o lo rechaza mirando las fotos. Solo lo aceptado sube el **% de avance de la obra**, que se calcula solo y se apunta en la ficha.


### Mejoras de la versión 0.9.8
- **Lista de calidad**: para dar una partida al 100 %, el operario marca los puntos de su oficio. Los puntos están en la hoja **Producción**, pestaña **"Checklist"** (oficio y punto): puedes cambiarlos, añadir o poner "No" en Activo.
- **Estoy parado**: si alguien está parado te sale en rojo en "Hoy necesita acción", y al Edson en su pantalla.
- **Compras por partida**: en "Presupuesto y partidas" ves las compras de cada partida (en rojo si superan su importe) y las que faltan por asignar.


### Desde el lead (versión 0.9.9)
El botón **"Presupuesto y partidas"** también está en cada lead de **Ventas y leads**. Puedes subir los PDF el mismo día que mandas el presupuesto:
1. En "¿De qué parte es?" escribe la parte (**Obra**, **Carpintería**…). En "¿Qué PDF es?" elige **Presupuesto firmado** o **Lista de ejecución**, y pulsa **Subir**. Repite con cada PDF.
2. Si hay dos presupuestos, la app junta cada uno con su lista de la misma parte. Los códigos llevan delante la parte (OBR-01.01, CAR-01.01) para que no se mezclen.
3. Pulsa **"Leer las partidas de los PDF"**, revisa y guarda.
4. Cuando el cliente acepte, marca el lead como **Ganado**. La app te propone como importe la suma de las partidas (pon el que aceptó, con descuento si lo hubo). La obra nace con los PDF, ya movidos a su carpeta, y con las partidas.


### Subir los PDF más fácil (versión 0.9.14)
En el lead, pulsa **"Abrir"** y luego **"Presupuesto y partidas (PDF)"**, o pulsa directamente **"PDF y partidas"** en la fila del lead.
- **Paso 1 · Sube los PDF**: cada parte (Obra, Carpintería…) tiene dos huecos: **1. Presupuesto firmado** y **2. Lista de ejecución**. Pulsa **"Subir PDF"** en el hueco que toque. Sale ✓ en verde cuando está subido y "Falta" en rojo si no.
- **"+ Añadir otra parte"**: para un segundo presupuesto, por ejemplo Carpintería.
- **Paso 2 · Saca las partidas**: **"Leer las partidas de los PDF"**, revisa y guarda.


## Informe de la semana de las obras (versión 0.9.16)
En el **Panel** está la tarjeta **"Informe de la semana de las obras"**. Los lunes sale ya abierta; el resto de días pulsa **"Ver informe"**. De cada obra en marcha, en los últimos 7 días:
- **% de avance** y cuánto ha subido esa semana (sale de las partidas que el Edson ha aceptado).
- **En rojo, lo que pide atención**: gente parada, obra sin partes, avances sin revisar y compras sin partida.
- Partes, horas y quién ha ido; compras y su importe; partidas que avanzaron; si alguien estuvo parado y por qué.
No manda ningún correo: lo ves tú en la app.


## Material de cada partida (versión 0.9.26)
En **Presupuesto y partidas** de cada obra, la tabla tiene la columna **Material**: escribe cuánto material lleva cada partida (sin IVA) y pulsa **Guardar material**. La app calcula la **mano de obra** (importe − material). La barra "¿paga el día?" del Edson cuenta solo la mano de obra, porque el material no lo produce el operario.

## Agenda del equipo (versión 0.9.18)
Pestaña **"Agenda del equipo"**: la semana entera de todos, de lunes a viernes, con una columna por día y una fila por operario. Con **◀ ▶** cambias de semana y **"Esta semana"** te devuelve a hoy. El sábado solo sale si alguien tiene algo ese día (o si pulsas **"Añadir sábado"**).
- Arriba ves el **primer hueco libre** para 1 y para 2 personas. Es la fecha que le puedes dar al cliente antes de cerrar la venta.
- Para **asignar un día**: pulsa **"+ Asignar"** en la casilla y elige la obra. Para varios días seguidos, usa **"Varios días seguidos"** (persona, obra, desde y hasta). Si esa persona ya tenía otra obra o vacaciones, te avisa, pero te deja.
- La **×** quita a esa persona de esa obra solo ese día. No se borra: queda archivado en la hoja.
- Las vacaciones aprobadas salen solas, en gris.
- **Qué tiene que hacer** (versión 0.9.19): al asignar un día se abre la lista de partidas pendientes de la obra. Marca las que le tocan (y hasta qué %) y añade tareas a mano si hace falta. Con el parte de ese día, cada tarea sale con su color: verde hecho, ámbar se quedó corto, rojo no lo hizo o no mandó parte, gris previsto.
