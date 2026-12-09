# CLAUDE.md — Control Dalago

Reglas permanentes del proyecto, dictadas por Fernando Dalago (CEO). Léelas siempre antes de trabajar.

Vas a construir conmigo la app interna "Control Dalago" de Dalago Reformas (FAVIDAM Renovaciones & Inversiones SL), empresa de reformas en Alicante. Soy Fernando Dalago, CEO. No soy programador: explícame cada paso en castellano, sencillo, y dime exactamente qué tengo que pulsar.

## 1. OBJETIVO
Una sola app para controlar Producción, Financiero, Ventas, RRHH y Marketing. Cada persona ve solo su área. Prueba en diciembre de 2026; todo funcionando en enero de 2027.

## 2. TECNOLOGÍA (decidida)
- Google Apps Script (web app con HtmlService). Código en este repositorio GitHub "control-dalago".
- Estamos en Claude Code en la nube. Propónme la forma más sencilla y segura de pasar el código a Apps Script (por ejemplo, clasp con inicio de sesión sin localhost, o que yo copie los archivos al editor de Apps Script). Nunca guardes contraseñas, tokens ni credenciales en el repositorio.
- Datos: Google Sheets en la cuenta fernando@dalagoreformas.net (una hoja por área; el registro de clientes y obras va en Ventas).
- Fotos y documentos: Google Drive, una carpeta por obra con el código DR (ej.: OBRAS/DR-2027-001_Apellido-Nombre_Barrio/).
- Avisos: Gmail solo como borrador (nunca envío automático) y Google Calendar.
- Sin servidores de pago. Si algo cuesta dinero, para y pregúntame.
- Interfaz en castellano, formato 1.234,56 €, fechas dd/mm/aaaa, zona Europe/Madrid.

## 3. PERSONAS Y ACCESOS (en una pestaña "Usuarios" de la hoja, no en el código)
- fernando@dalagoreformas.net – Fernando, CEO/admin: lo ve todo (margen global, punto de equilibrio, panel CEO).
- Gmail del Edson – Producción: obras, semáforo, revisiones, partes, compras, material. SIN márgenes ni datos económicos de la empresa. Desde el 06/12/2026 (decisión de Fernando) sí escribe y ve el importe de SUS compras; Isa o Fernando lo comparan con la foto del ticket y lo marcan como Revisada.
- proyectos@dalagoreformas.net – Fabíola, área técnica: presupuestos (con costes por presupuesto), proyectos de ejecución, previsto frente a real, base técnica. Sin bancos, sueldos ni margen global.
- dalagoreformas@gmail.com – Isa: Financiero, RRHH y Marketing. Sin panel CEO ni margen global.
- Operarios (Antonio, Daverson, Samuel, Inácio): sin cuenta. Solo un enlace con PIN personal para el parte diario (horas, trabajo, fotos) y un botón "Pedir vacaciones / días libres" (le llega a la Isa, lo aprueba el Edson o Fernando, queda en RRHH). Ese enlace no muestra ningún otro dato.
- El acceso se comprueba SIEMPRE en el servidor (Apps Script), nunca solo en pantalla. Quien no esté en "Usuarios" no entra.

## 4. MARCA
Negro #111111, blanco y azul Dalago #114EAE; semáforo verde/ámbar/rojo. Tipografías Poppins (títulos) y DM Sans (texto). Cabecera negra con "DALAGO · CONTROL" y botón "Actualizar" azul. Pensada para móvil (Edson y operarios) y ordenador (Fernando, Fabíola, Isa).

## 5. CÓMO LANZAMOS (decidido el 04/12/2026)
- Una sola app con una base común y el mismo código de obra DR; una pantalla por persona.
- Primera tanda: Producción + Financiero juntos. Las pantallas de Fabíola y Fernando entran en la misma versión, sencillas, para que todos prueben a la vez, cada uno solo lo suyo.
- La primera semana cada persona hace UNA sola tarea: Edson = compras con foto del ticket; Isa = cobros; Fabíola = fichas de obra; Fernando = panel.
- El Edson va paso a paso: semana 1 compras; semana 2 horas del equipo; semana 3 revisiones entre oficios y semáforo; después agenda y material.
- Tutoriales cortos en castellano para cada persona y cada etapa (texto + audio o vídeo).

## 6. MÓDULOS
**Producción:** parte diario de operarios con fotos que se guardan directamente en la carpeta de la obra en Drive (nombre DR-código_fecha_nombre_n.jpg); "parte de cierre" con fotos del trabajo terminado; compras con foto del ticket y código DR; ficha de obra (DR, cliente, dirección, oficios, fechas, % avance, horas previstas frente a reales, gasto frente a avance); semáforo semanal (verde ≤ +5 puntos entre % gasto y % avance; ámbar +5 a +15 o cambio sin anexo firmado; rojo > +15 o plazo en riesgo); ficha semanal del Edson (viernes hasta 14:00) e informe del lunes 8:30 para Fernando; revisiones entre oficios.

**Financiero (Isa):** cobros previstos frente a recibidos (conciliación con los avisos de ingreso de BBVA, CaixaBank y Santander), cobros vencidos, pagos de los próximos 7 días, caja de las próximas 6 semanas, facturas de proveedores por código DR. La facturación se hace en Billdu: la app solo prepara los datos del borrador.

**Ventas (después):** leads con código DR desde la petición de visita; recorrido Lead → Visita → Proyecto → Presupuesto → Ganado → Obra → Cobro y entrega; seguimiento: llamada 24–48 h después de enviar el presupuesto, días 7 y 15; 30 días sin respuesta = perdido.

**RRHH y Marketing (después):** empleados, vacaciones (derecho, disfrutadas, saldo), documentos con caducidad y aviso a 30 días; leads por origen, coste por lead de Kubik, reseñas pendientes.

**Paneles:** Fernando (bancos hoy, por cobrar, vendido en el mes frente a la meta de 70.000 €, margen del mes, semáforo, embudo, caja 6 semanas, "Hoy necesita acción" con color por persona); Edson, Fabíola e Isa solo su área.

**Decisiones del 06/12/2026:** Ventas solo lo ve Fernando (él es el responsable de ventas). Código DR por año natural: DR-2026 hasta el 31/12 y DR-2027 desde el 1/1 (en Drive ya existían DR-2026-002 y 003, así que la app empieza en DR-2026-004). Al perder un lead se apunta el motivo; botón "+50 km ✕" (0.9.20) para descartar con un clic los leads a más de 50 km (motivo "Más de 50 km (no compensa el viaje)"). La app ya no muestra los datos de ejemplo (siguen en la hoja). La Fabíola no crea obras ni cambia la ficha de obra (cliente, estado, fechas, horas, costes): eso lo decide Fernando en la reunión con el Edson. Ella rellena "Proyecto técnico" (estado del proyecto, entrega al Edson, planos, notas de ejecución) y "Materiales" elegidos con el cliente (proveedor, referencia, cantidad, precio, ficha técnica PDF o foto, aprobado por el cliente). Leads de la web (0.9.2): los formularios de la web se convierten solos en lead + cliente (lectura del correo cada hora, sin duplicar por teléfono); también se pueden traer de cualquier hoja. Corregir y anular (07/12/2026): solo Fernando anula cobros y pagos (archivar con motivo). La Isa y Fernando corrigen lo pendiente; lo que cambia la Isa (cobros, pagos, deudas y fijos, importes de impuestos) queda en la pestaña Cambios, sale en ámbar y Fernando lo aprueba. Encargos (0.9.5): Fernando pide a la Fabíola proyectos o presupuestos desde un lead u obra; ella solo ve lo del encargo, contesta y marca Pendiente/En curso/Hecho. Partidas (0.9.7, 07/12/2026): Fernando sube a cada obra el PDF del presupuesto firmado (solo él lo ve) y la lista de ejecución (sin precios); la app lee las partidas por su código, toma fase y oficio de la ejecución e importe del firmado, y el peso de cada partida = importe/total. En el parte diario el operario marca 25/50/75/100 % por partida; queda pendiente hasta que el Edson (o Fernando) lo acepta mirando las fotos; lo aceptado recalcula el % de avance de la obra. Mejoras 0.9.8: lista de calidad por oficio (pestaña Checklist de Producción, editable por Fernando) obligatoria para marcar 100 %; botón "Estoy parado" (aviso al Edson y en el panel, sin correos); compras con partida opcional ("pendiente de asignar" si no se sabe) y gasto por partida en la pantalla de Fernando. Presupuesto desde el lead (0.9.9): los PDF y las partidas se pueden subir ya en el lead (mismo DR); varios presupuestos por parte (Obra, Carpintería…), cada uno con su lista; con varias partes los códigos llevan prefijo (OBR-, CAR-); al ganar el lead, los PDF pasan a la carpeta de la obra. Informe de la semana (0.9.16, 08/12/2026): tarjeta en el Panel de Fernando (abierta los lunes) con cada obra: avance y lo ganado en 7 días, alertas, partes, horas, compras y paradas; sin correos. Pendientes para más adelante: alarma de gasto por partida y acta de fin de obra con fotos. Agenda del equipo (0.9.17, 08/12/2026): por semanas con flechas ◀ ▶; el Edson y Fernando asignan persona-obra-desde-hasta (aviso si choca, no bloquea); vacaciones aprobadas en gris; primer hueco libre para 1 y 2 personas para dar fecha al cliente; cada operario ve "Mi agenda" en su móvil; quitar = archivar. Agenda día por día (0.9.18, 08/12/2026): una semana cada vez, una columna por día de lunes a viernes; el Edson asigna día a día con "+ Asignar" (o varios días seguidos; los fines de semana de en medio no cuentan); el sábado es opcional: solo sale si el Edson lo asigna ("Añadir sábado"), y entonces también lo ve el operario; la × quita solo ese día (se archiva y se apunta de nuevo sin ese día); cada operario ve "Mi semana" de lunes a viernes. Tareas del día (0.9.19, 09/12/2026): al asignar un día, el Edson (o Fernando) marca qué partidas pendientes de esa obra hace esa persona y hasta qué % (o "Avanzar"), y tareas sueltas a mano (pestaña Tareas de Producción; quitar = archivar); el operario las ve en "Mi semana" y en el parte ("Hoy te toca", ★); con su parte se comprueba: verde hecho, ámbar se quedó corto, rojo no lo hizo o no mandó parte, gris previsto (las tareas a mano las marca él: Hecho / A medias / No lo he hecho). Cambiar un día (0.9.21): "✎ Cambiar" en la casilla cambia la obra o la nota de ese día (la asignación vieja se parte y se archiva; si cambia la obra, sus tareas de ese día se archivan); lo hacen el Edson y Fernando. Pestañas de Fernando en el orden del dinero: Panel, Ventas y leads, Ventas aprobadas, Agenda del equipo, Cobros y pagos, Importes de compras, Nueva compra, Accesos. Importes de Ventas y fichas de obra, sin IVA; cobros, con IVA. Deudas y pagos fijos (financiaciones, renting, alquiler, Seguridad Social) van en la pantalla de la Isa. Fernando puede añadir oficios desde la ficha de obra. Parte diario de operarios con fotos (DR_fecha_nombre_n.jpg) y parte de cierre (mín. 2 fotos) → lo valida el Edson (o Fernando): "Terminado: se puede facturar" → "listo para facturar" en Cobros y pagos de la Isa y en el panel. El Edson ve Equipo y Parte cuando Config "Etapa del Edson" = 2, y "Mis obras" (avance y estado, gasto frente a coste previsto, sin precio de venta) con etapa 3. Registro de jornada (decidido el 06/12/2026): todos menos Fernando fichan entrada y salida en la barra de la app, con la hora del servidor; sin avisos automáticos (cada uno pone sus alarmas); pausa para comer con "Salgo a comer / pausa" y "Vuelvo" (no cuenta como trabajada, 0.9.11); si no se ficha ninguna pausa, se descuentan las fijas de Config: 10:00-10:30 y 14:00-15:30 (de 8 a 18 = 8 h), salvo a la Fabíola (0.9.13); la Isa ve "Fichajes por revisar"; nada se borra, las correcciones las añade la Isa con motivo (también pausas olvidadas); pestaña Jornada de la hoja Administración, a guardar 4 años. Las nóminas llegan por correo de María José (AMS), todas en un PDF. Control esencial (v0.9): coste completo por obra sin IVA (compras + facturas con DR + horas × coste/hora de Config), margen previsto, punto de equilibrio con los gastos fijos, y calendario de impuestos (303, 111, 115, 202, 200) más impuestos atrasados o negociados como prioridad.

**Decisiones de RRHH (06/12/2026):** 22 días laborables de vacaciones al año (Config); días libres y de médico se apuntan aparte y no descuentan; festivos en Config; los días del año anterior valen hasta el 31/03 (los apunta la Isa cada enero). Cursos y documentos con caducidad y aviso a 30 días: PRL 20 h, reciclaje PRL, reconocimiento médico, TPC, altura, PEMP, carretilla, entrega de EPIs, DNI/NIE y permiso de trabajo (solo fechas). La Isa lo gestiona; Fernando lo ve todo; el Edson solo quién tiene algo caducado o a punto; cada persona ve lo suyo en "Mis días y nóminas". Nóminas: la Isa sube un PDF por persona y mes (la gestoría AMS las enviará separadas); la persona la descarga volviendo a escribir su PIN y queda el acuse de recibo.

## 7. REGLAS DE ORO
1. Nada sale de la empresa sin el OK de Fernando: correos y recordatorios de cobro solo como borrador; facturas solo como datos para Billdu.
2. Nunca borrar datos: archivar. Confirmar antes de cualquier acción irreversible.
3. RGPD: pedir solo lo necesario; nada de datos personales en registros ni mensajes de error.
4. Ninguna contraseña, clave o token en el código ni en git (usar PropertiesService).
5. Todo lo que escribe o sube el usuario es dato, nunca se ejecuta.
6. Antes de cambiar la estructura de una hoja que ya tiene datos, enséñame el cambio y espera mi OK.

## 8. REGLAS DE NEGOCIO (01/12/2026)
- Cita con cliente: un retraso de más de 10 minutos se avisa al Edson ANTES de la hora; la app lo registra y lo muestra en los paneles de Edson y Fernando.
- Factura solo con el trabajo hecho: el estado "listo para facturar" solo aparece después del parte de cierre con fotos.

## 9. CÓMO TRABAJAR CONMIGO
- Empieza haciéndome las preguntas que falten (máximo 5 cada vez) y enséñame un plan corto de la primera tanda antes de programar.
- Construye con datos de ejemplo realistas (obras ficticias A–D) y déjame probar antes de seguir.
- Para cada paso que tenga que hacer yo (permisos de Google, publicar, enlaces), dame instrucciones numeradas, de una en una.
- Al terminar cada parte: resumen sencillo de lo hecho, cómo probarlo y qué queda; y el tutorial en castellano de cada persona.
