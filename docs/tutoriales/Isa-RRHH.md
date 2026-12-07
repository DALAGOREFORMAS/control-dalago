# Isa · RRHH: fichas, vacaciones, cursos y nóminas

Todo está en la pestaña **RRHH**. De arriba abajo:

## 1. Avisos de RRHH
Lo que caduca en los próximos 30 días (cursos, reconocimientos, contratos, fin del periodo de prueba).
- Ámbar = caduca pronto. Rojo = ya ha caducado.
- Los mismos avisos le salen a Fernando en el panel ("Hoy necesita acción").
- El Edson solo ve **quién** tiene algo caducado o a punto, para no mandarle a obra sin estar al día.

## 2. Nóminas (cada mes)
Pide a María José (gestoría AMS) **un PDF por persona**.
1. En **Persona**, elige a quién es la nómina.
2. En **Mes**, deja el mes que sale o cambia al que toca.
3. Pulsa **Elegir archivo** y elige el PDF de esa persona.
4. Pulsa **Subir nómina**. Repite con cada persona.
5. En la tabla verás **Subida** y, cuando la persona la abra, **✓ vista dd/mm** (es el acuse de recibo). Si pone **sin abrir**, recuérdaselo.

Si subes otra vez la misma persona y mes, la app te pregunta; la anterior **no se borra**, queda archivada.
Las nóminas se guardan en Drive: Control Dalago / RRHH / Nóminas / aaaa-mm.

## 3. Personas: contrato y vacaciones
1. Pulsa **Crear ficha** (o **Ficha**) en la persona.
2. Rellena el tipo de contrato, la categoría, la jornada, la fecha de alta y, si lo hay, el fin del periodo de prueba y el fin del contrato.
3. **Días de vacaciones al año:** déjalo vacío para usar el general (22). Solo cámbialo si esa persona tiene otro número.
4. **Cada enero:** apunta los **días que quedaron del año anterior** y el **año en que se usan** (por ejemplo, 3 y 2027). Valen hasta el 31/03; lo que no se use antes se pierde solo.
5. Pulsa **Guardar ficha**.

La tabla muestra para cada persona: derecho, días del año anterior, vacaciones aprobadas y **lo que le queda**.

## 4. Festivos (una vez al año)
1. Abre la hoja **Control Dalago · Administración**, pestaña **Config**.
2. En la fila **"Festivos (dd/mm/aaaa, separados por comas)"**, escribe los festivos de Alicante de 2027, por ejemplo: `01/01/2027, 06/01/2027, 19/03/2027`.
3. Pulsa **Actualizar** en la app. Esos días no cuentan como vacaciones.

## 5. Cursos de seguridad y documentos
1. Pulsa **+ Añadir**.
2. Elige la persona y el curso (PRL 20 h, reciclaje PRL, reconocimiento médico, TPC, altura, PEMP, carretilla, entrega de EPIs, DNI/NIE y permiso de trabajo). Si no está, elige **Otro** y escríbelo.
3. Pon la fecha en que se hizo y la fecha en que **caduca** (vacío si no caduca).
4. Si tienes el certificado, añade la **foto o el PDF** (en DNI/NIE solo las fechas, sin foto).
5. Pulsa **Guardar**. Si ya había uno del mismo tipo para esa persona, el viejo queda archivado (no se borra).

## 6. Peticiones de días
Todas las peticiones y su estado. Las aprueba el Edson o Fernando; aquí quedan registradas.


## Pausas en el registro de jornada (versión 0.9.11)
La tabla de jornada tiene la columna **Pausa**. Las horas ya descuentan la comida. Si alguien olvidó fichar la pausa, en **Corregir** elige "Inicio de pausa (comida)" y luego "Vuelta de la pausa", con su hora y el motivo. Se añaden; no se borra nada.


## Comida fija y fichajes por revisar (versión 0.9.12)
- En la hoja **Administración**, pestaña **Config**, la fila **"Comida fija (hh:mm-hh:mm)"** tiene las pausas fijas: **10:00-10:30, 14:00-15:30** (almuerzo y comida). Se descuentan a quien ese día no fiche ninguna pausa. En **"Sin comida fija"** van las personas a las que no se les aplica, por ejemplo la Fabíola. Las dos filas aparecen solas la primera vez que abres RRHH.
- Encima de la tabla de jornada sale **"Fichajes por revisar"**: días sin salida, jornadas de más de 9 h sin pausa y días con la comida fija aplicada. Si algo no es real, corrígelo con su motivo.
