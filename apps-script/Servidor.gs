/**
 * CONTROL DALAGO · Servidor (Google Apps Script)
 * Dalago Reformas · FAVIDAM Renovaciones & Inversiones SL
 *
 * Reglas de seguridad de este archivo:
 *  - El acceso se comprueba SIEMPRE aquí, en el servidor, en cada llamada.
 *  - Solo hay 4 funciones públicas: doGet, llamar, entrar, instalar (y onOpen).
 *    Todas las demás terminan en "_" para que no se puedan llamar desde fuera.
 *  - Ninguna contraseña, PIN ni clave está en el código: se guardan cifrados
 *    (huella SHA-256) en las Propiedades del script (PropertiesService).
 *  - Lo que escribe o sube el usuario se guarda como texto/archivo, nunca se ejecuta.
 *  - Nunca se borra nada: se archiva.
 */

var ZONA = 'Europe/Madrid';
var VERSION = '0.9.115 · Las deudas nuevas enseñan todos sus cargos pasados para revisarlos en el banco · 0.9.114 · Pantallas de Fernando y la Isa en líneas que se despliegan; nóminas por mes; los pagos fijos se marcan como pagados al verlos en el banco · 0.9.113 · Las visitas de obra del Edson salen en el Panel de Fernando en cuanto se guardan · 0.9.112 · Notas entre la oficina: se elige a quién va, sale en su botón «✉ Notas» hasta «Hecho»; Fernando las ve todas · 0.9.111 · El botón grande de fichar del Edson y la Fabíola abre «Fichar»; la salida abre el cierre del día y se puede cancelar · 0.9.110 · Se dice «reproceso» en todas las pantallas; agendar y cambiar el motivo de los reprocesos ya pasados · 0.9.109 · Lo rechazado de los partes solo en «Retrabajos» (con los cerrados y pasados a reproceso) · 0.9.108 · Retrabajos con motivo, horas perdidas y furgoneta · 0.9.107 · Revisión del día de Fernando en una frase por operario · 0.9.106 · Cambios del Edson: visita con archivos, texto para el operario, jornadas por partida, adelantar fases, fichaje solo en Fichar, compras por obra, valoración proporcional · 0.9.105 · Extra de obra con precio, correo al cliente y cobro para la Isa · 0.9.104 · «Extras de obra» y «Retrabajos» del Edson en su propia pantalla · 0.9.103 · Partes por revisar solo desde el 17/12; la visita de obra solo en Inicio · 0.9.102 · Pantalla de la técnica en pestañas · 0.9.101 · Mejoras del taller como obras internas (no se facturan) · 0.9.100 · Hasta 2 vídeos de 30 segundos en el parte diario · 0.9.99 · Horas extra por horas enteras; obras terminadas salen solas de la lista de la técnica · 0.9.98 · Peticiones entre el Edson y la Fabíola · 0.9.97 · «Hoy tienes que hacer» de la técnica y nombres técnicos de los entregables · 0.9.96 · Compra técnica: objetivo de precio frente a lo conseguido · 0.9.95 · Los 15 entregables de cada proyecto con casilla y % · 0.9.94 · La técnica solo ve las obras donde tiene trabajo; «Proyecto terminado» · 0.9.93 · Panel de ejecución de la obra: cronograma por fases y poner gente · 0.9.92 · Plan de cobros: varios cobros de una obra de una vez · 0.9.91 · Recuadros de próximas nóminas y paga extra; «Pagos» solo con facturas de proveedores · 0.9.90 · Las nóminas solo salen en su tarjeta «Nóminas y pagas extra» · 0.9.89 · «Pedir a la Fabíola» también en Ventas aprobadas · 0.9.88 · Proponer el material de las partidas · 0.9.87 · Importes de partidas leídos aunque Google los junte · 0.9.86 · Las partidas se leen solas al cambiar un PDF · 0.9.85 · Arreglo al leer partidas: «Pa», bonificaciones y opcionales · 0.9.84 · Los PDF antiguos de la obra van a «Antiguos (no usar)» · 0.9.83 · Quitar una parte (p. ej. Carpintería) en los PDF de la obra · 0.9.82 · Botón de foto visible al decir «Algo no cuadra» · 0.9.81 · Visita de obra en su propia pantalla; el Edson no revisa su propio parte · 0.9.80 · App más rápida al abrir (fichaje con el inicio, contador aparte) · 0.9.79 · Correcciones en rojo y pendientes de la obra para todo el equipo · 0.9.78 · Visita de obra del Edson y valoración desde el 17/12 · 0.9.77 · Correcciones: el operario ve lo que no cuadra y responde con foto · 0.9.76 · La nota del Edson sale en la revisión del día anterior · 0.9.75 · Valoración mensual de los operarios (ficha y reprocesos) · 0.9.74 · Trabajos extra: los apunta el operario y el Edson decide si se cobran · 0.9.73 · El Edson valida cada parte y el % de partidas es obligatorio · 0.9.72 · «Revisar partes» enseña los partes de los últimos días · 0.9.71 · Revisión del día anterior: tareas cumplidas y si se pagó el día · 0.9.70 · Corregir una pausa o una jornada entera de una vez · 0.9.69 · La Isa ve lo suyo de «Hoy necesita acción» · 0.9.68 · Lista de pendientes de la Isa con casillas · 0.9.67 · Adelantos también en la nómina de cada mes · 0.9.66 · Horas extra sin aprobar en «Hoy necesita acción» · 0.9.65 · Horas extra: las aprueban la Isa y Fernando · 0.9.64 · Hasta 12 fotos por parte · 0.9.63 · La salida se ficha sin esperar al cierre del día · 0.9.62 · El Edson puede cambiar, añadir y quitar partidas · 0.9.61 · Cierre del día de la técnica: solo los proyectos trabajados hoy · 0.9.60 · Hoja de material para el Edson y la Fabíola · 0.9.59 · Abajo solo sale el número de la versión · 0.9.58 · Paga extra con adelantos y previsión de junio y diciembre · 0.9.57 · Botón «Inicio» siempre visible arriba · 0.9.56 · Casillas para dar por hechas las tareas del día · 0.9.55 · «Falta algo» en el parte de cierre pide qué falta · 0.9.54 · Horas extra del área técnica: solo las aprueba Fernando · 0.9.53 · Arreglo: el cierre del día se ve también desde Inicio · 0.9.52 · Captura o PDF del avance de cada proyecto de la Fabíola · 0.9.51 · Cierre del día del Edson, la Fabíola y la Isa · 0.9.50 · Más rápida: Panel en caché y cada hoja se lee una vez · 0.9.49 · Partidas solo con la lista de ejecución · 0.9.48 · Nóminas y pagas extra, con previsión de los próximos meses · 0.9.47 · Anular impuestos apuntados por error · 0.9.46 · Pestaña «Revisar partes» para el Edson · 0.9.45 · Revisar partes con pantalla propia · 0.9.44 · «Revisar partes» abre solo lo pendiente · 0.9.43 · Botón de vídeo de ayuda · 0.9.42 · La Fabíola ve todas las obras (como antes) · 0.9.40 · Aviso de horas extra en el fichaje · 0.9.39 · Horas del fichaje y horas extra con OK del Edson · 0.9.38 · Corregir compras antes de aprobarlas · 0.9.37 · Pagos separados por tipo · 0.9.36 · Arreglo: impuestos que no salían · 0.9.35 · Fotos sin pedir permiso y partida compartida · 0.9.34 · Parte de cierre más claro · 0.9.33 · Encargo hecho con entrega y enlace · 0.9.32 · Encargos hechos: Visto y fuera · 0.9.31 · Llamada hecha con próxima cita (también En espera) · 0.9.30 · Agenda que cabe en el móvil · 0.9.29 · Logo en la app · 0.9.28 · Ventas: lo enviado arriba · 0.9.27 · Inicio con botones grandes · 0.9.26 · Material por partida · 0.9.25 · Aviso si las partidas no pagan el día · 0.9.24 · Urgencias, reprocesos y gastos generales · 0.9.23 · Aviso de herramientas para operarios · 0.9.22 · Partidas solas al ganar el lead · 0.9.21 · Cambiar la obra de un día en la agenda · 0.9.20 · Descartar lead a más de 50 km · 0.9.19 · Tareas del día por operario · 0.9.18 · Agenda semanal día por día · 0.9.17 · Agenda del equipo por semanas · 0.9.16 · Informe de la semana de las obras · 0.9.15 · PDF a la vista en la ficha del lead · 0.9.14 · Subir PDF más claro · 0.9.13 · Dos pausas fijas (almuerzo y comida) · 0.9.12 · Comida fija y fichajes por revisar · 0.9.11 · Pausa para comer en el fichaje · 0.9.10 · Quién recomendó el lead · 0.9.9 · Partidas desde el lead · 0.9.8 · Lista de calidad, Estoy parado y compras por partida · 0.9.7 · Partidas y avance de obra desde el parte diario · 0.9.6 · Editar y quitar deudas y fijos · 0.9.5 · Encargos a la Fabíola y cambios de la Isa para aprobar · 0.9.4 · Corregir y anular cobros y pagos · 0.9.3 · Las obras nuevas salen al momento en Cobros y pagos · 0.9.2 · Leads de la web desde el correo · El Edson valida el cierre y la Isa factura desde Cobros y pagos · Margen, punto de equilibrio e impuestos · RRHH: fichas, vacaciones con saldo, cursos con caducidad, nóminas y registro de jornada · Activar operarios desde Accesos · Avance del Edson · Parte diario, cierre y vacaciones · Proyecto técnico · Ventas (leads, seguimiento y paso a obra) · deudas y pagos fijos · sin ejemplos';
var DIAS_SESION = 30;          // el móvil del Edson recuerda el PIN 30 días
var MAX_FALLOS_PIN = 5;        // tras 5 PIN erróneos, bloqueo de 15 minutos
var MAX_FOTOS = 5;

/* ------------------------------------------------------------------ */
/* ESTRUCTURA DE LAS HOJAS                                             */
/* [clave interna, título de la columna, tipo]                         */
/* tipos: t texto · e euros · f fecha · fh fecha y hora · n número ·   */
/*        p porcentaje · s Sí/No                                       */
/* ------------------------------------------------------------------ */
var ESQUEMA = {
  admin: {
    archivo: 'Control Dalago · Administración',
    hojas: {
      Usuarios: [
        ['id', 'ID', 't'], ['nombre', 'Nombre', 't'],
        ['email', 'Correo (solo si entra con cuenta de empresa)', 't'],
        ['rol', 'Rol', 't'], ['acceso', 'Acceso', 't'], ['activo', 'Activo', 's'],
        ['notas', 'Notas', 't']
      ],
      Config: [['clave', 'Ajuste', 't'], ['valor', 'Valor', 't'], ['nota', 'Explicación', 't']],
      Listas: [
        ['proveedor', 'Proveedores', 't'], ['pago', 'Formas de pago', 't'],
        ['oficio', 'Oficios', 't'], ['banco', 'Bancos', 't'], ['estadoObra', 'Estados de obra', 't']
      ],
      Registro: [
        ['fecha', 'Fecha y hora', 'fh'], ['usuario', 'Usuario (ID)', 't'],
        ['accion', 'Acción', 't'], ['ref', 'Referencia', 't']
      ],
      Jornada: [
        ['id', 'ID', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['fecha', 'Día', 'f'],
        ['tipo', 'Entrada / Salida', 't'], ['hora', 'Hora registrada', 'fh'], ['corrige', 'Corrección de (ID)', 't'],
        ['motivo', 'Motivo de la corrección', 't'], ['registradoPor', 'Registrado por (ID)', 't'], ['momento', 'Momento del registro', 'fh']
      ],
      // 0.9.51: cierre del día del Edson, la Fabíola y la Isa (obligatorio para fichar la salida; solo lo ve Fernando)
      CierreDia: [
        ['id', 'ID', 't'], ['fecha', 'Día', 'f'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'],
        ['hecho', 'Qué he hecho hoy', 't'], ['pendiente', 'Qué queda pendiente / mañana', 't'], ['bloqueo', 'Bloqueado o necesito de Fernando', 't'],
        ['dr', 'Obra (DR)', 't'], ['enlace', 'Enlace', 't'],
        // Reparto del día del Edson (horas), para saber cuánto tiempo va en furgoneta/material
        ['hMaterial', 'Furgoneta y material (h)', 'n'], ['hObra', 'En obra: organizar, revisar y resolver (h)', 'n'], ['hMano', 'Trabajando con las manos (h)', 'n'],
        ['hClientes', 'Clientes y presupuestos (h)', 'n'], ['hOficina', 'Oficina, papeles y app (h)', 'n'],
        ['momento', 'Guardado el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.112: notas entre la oficina (Fernando, la Fabíola, el Edson y la Isa); Fernando las ve todas
      Notas: [
        ['id', 'ID', 't'], ['fecha', 'Enviada el', 'fh'], ['de', 'De (ID)', 't'], ['deNombre', 'De', 't'], ['para', 'Para (ID)', 't'], ['paraNombre', 'Para', 't'],
        ['dr', 'Obra (DR)', 't'], ['texto', 'Nota', 't'], ['respuestas', 'Respuestas', 't'], ['estado', 'Estado', 't'], ['hecho', 'Hecho el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.51: avance de cada proyecto de la Fabíola, apuntado en su cierre del día
      AvanceProyecto: [
        ['id', 'ID', 't'], ['fecha', 'Día', 'f'], ['dr', 'Obra o lead (DR)', 't'], ['avance', 'Avance del proyecto (%)', 'n'],
        ['nota', 'Qué ha avanzado', 't'], ['archivo', 'Captura o PDF del avance', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['momento', 'Guardado el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      HorasExtra: [
        ['id', 'ID', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['fecha', 'Día', 'f'],
        ['extra', 'Horas de más', 'n'], ['decision', 'Decisión', 't'], ['decididoPor', 'Decidido por', 't'], ['momento', 'Momento', 'fh']
      ],
      Vacaciones: [
        ['id', 'ID', 't'], ['registro', 'Pedida el', 'fh'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'],
        ['desde', 'Desde', 'f'], ['hasta', 'Hasta', 'f'], ['dias', 'Días laborables', 'n'], ['tipo', 'Tipo', 't'],
        ['motivo', 'Comentario', 't'], ['estado', 'Estado', 't'], ['decidePor', 'Decidido por (ID)', 't'],
        ['decision', 'Decidido el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      // RRHH (12/2026): ficha de cada empleado con su contrato y sus días de vacaciones.
      Empleados: [
        ['id', 'ID', 't'], ['nombre', 'Nombre', 't'], ['contrato', 'Tipo de contrato', 't'], ['categoria', 'Categoría', 't'],
        ['jornada', 'Jornada', 't'], ['horasSemana', 'Horas a la semana', 'n'], ['alta', 'Fecha de alta', 'f'],
        ['finPrueba', 'Fin del periodo de prueba', 'f'], ['finContrato', 'Fin de contrato', 'f'],
        ['diasVac', 'Días de vacaciones al año', 'n'], ['pendAnt', 'Días que quedaron del año anterior', 'n'],
        ['anioPend', 'Año en que se usan esos días', 'n'], ['notas', 'Notas', 't'], ['actualizado', 'Actualizado el', 'fh'],
        ['archivado', 'Archivado', 's']
      ],
      // Cursos de seguridad y documentos con caducidad (aviso 30 días antes).
      'Formación': [
        ['id', 'ID', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['tipo', 'Curso o documento', 't'],
        ['realizado', 'Fecha de realización', 'f'], ['caduca', 'Caduca el', 'f'], ['archivo', 'Certificado (enlace)', 't'],
        ['notas', 'Notas', 't'], ['registro', 'Apuntado el', 'fh'], ['registradoPor', 'Apuntado por (ID)', 't'],
        ['archivado', 'Archivado', 's']
      ],
      // Nóminas en PDF: solo las ven la persona, la Isa y Fernando.
      'Nóminas': [
        ['id', 'ID', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['mes', 'Mes (aaaa-mm)', 't'],
        ['archivo', 'Archivo (enlace)', 't'], ['subida', 'Subida el', 'fh'], ['subidaPor', 'Subida por (ID)', 't'],
        ['vista', 'Descargada por la persona el', 'fh'], ['archivado', 'Archivado', 's']
      ]
    }
  },
  ventas: {
    archivo: 'Control Dalago · Ventas (clientes y obras)',
    hojas: {
      Clientes: [
        ['id', 'ID cliente', 't'], ['apellidos', 'Apellidos', 't'], ['nombre', 'Nombre', 't'],
        ['telefono', 'Teléfono', 't'], ['email', 'Correo', 't'], ['barrio', 'Barrio', 't'],
        ['origen', 'Origen', 't'], ['alta', 'Fecha de alta', 'f'],
        ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ],
      Obras: [
        ['dr', 'Código DR', 't'], ['cliente', 'Cliente', 't'], ['idCliente', 'ID cliente', 't'],
        ['direccion', 'Dirección', 't'], ['barrio', 'Barrio', 't'], ['tipo', 'Tipo de obra', 't'],
        ['oficios', 'Oficios', 't'], ['estado', 'Estado', 't'],
        ['firma', 'Fecha de firma', 'f'], ['inicio', 'Fecha de inicio', 'f'], ['fin', 'Fin previsto', 'f'],
        ['avance', '% avance', 'n'], ['horasPrev', 'Horas previstas', 'n'], ['horasReal', 'Horas reales', 'n'],
        ['presupuesto', 'Importe presupuesto (€)', 'e'], ['costePrev', 'Coste previsto (€)', 'e'],
        ['otrosGastos', 'Otros gastos (€)', 'e'],
        ['cambioSinAnexo', 'Cambio sin anexo firmado', 's'], ['plazoRiesgo', 'Plazo en riesgo', 's'],
        ['carpeta', 'Carpeta Drive', 't'], ['notas', 'Notas', 't'],
        ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ],
      Proyectos: [
        ['dr', 'Código DR', 't'], ['estado', 'Estado del proyecto', 't'], ['entrega', 'Entrega al Edson', 'f'],
        ['planos', 'Enlace a planos y detalles', 't'], ['notas', 'Notas de ejecución para el Edson', 't'],
        ['actualizado', 'Actualizado el', 'fh'], ['usuario', 'Por', 't']
      ],
      // 0.9.102: en qué pestaña de la técnica va cada obra (Proyecto o Compra y gestión, si el proyecto es de otro arquitecto)
      TrabajoTecnico: [
        ['dr', 'Código DR', 't'], ['categoria', 'Categoría', 't'], ['actualizado', 'Actualizado el', 'fh'], ['usuario', 'Por', 't']
      ],
      // 0.9.96: compra técnica: objetivo de precio (hoja de costes) frente a lo que consigue la Fabíola
      CompraTecnica: [
        ['dr', 'Código DR', 't'], ['codigo', 'Partida', 't'], ['descripcion', 'Descripción', 't'], ['objetivo', 'Objetivo máx. (€)', 'n'],
        ['conseguido', 'Precio conseguido (€)', 'n'], ['proveedor', 'Proveedor', 't'], ['actualizado', 'Actualizado el', 'fh'], ['usuario', 'Por', 't']
      ],
      // 0.9.95: los 15 entregables de cada proyecto (casilla + %), decididos por Fernando el 18/12/2026
      Entregables: [
        ['dr', 'Código DR', 't'], ['n', 'N.º', 'n'], ['entregable', 'Entregable', 't'], ['pct', '% hecho', 'n'], ['noAplica', 'No aplica', 's'],
        ['enlace', 'Enlace (Drive)', 't'], ['actualizado', 'Actualizado el', 'fh'], ['usuario', 'Por', 't']
      ],
      Materiales: [
        ['id', 'ID', 't'], ['dr', 'Código DR', 't'], ['estancia', 'Estancia / partida', 't'], ['material', 'Material', 't'],
        ['proveedor', 'Proveedor', 't'], ['referencia', 'Referencia / modelo', 't'], ['cantidad', 'Cantidad', 'n'],
        ['unidad', 'Unidad', 't'], ['precio', 'Precio unidad (€)', 'e'], ['aprobado', 'Aprobado por el cliente', 's'],
        ['fechaAprobado', 'Aprobado el', 'f'], ['ficha', 'Ficha técnica', 't'], ['notas', 'Notas', 't'],
        ['registro', 'Registrado el', 'fh'], ['usuario', 'Por', 't'], ['archivado', 'Archivado', 's']
      ],
      Presupuestos: [
        ['id', 'ID', 't'], ['dr', 'Código DR', 't'], ['tipo', 'Tipo', 't'], ['nombre', 'Archivo', 't'], ['url', 'Enlace', 't'],
        ['fileId', 'ID del archivo', 't'], ['subido', 'Subido el', 'fh'], ['usuario', 'Subido por', 't'], ['archivado', 'Archivado', 's']
      ],
      Encargos: [
        ['id', 'ID', 't'], ['fecha', 'Pedido el', 'fh'], ['dr', 'Código DR', 't'], ['cliente', 'Cliente', 't'],
        ['telefono', 'Teléfono', 't'], ['zona', 'Zona / dirección', 't'], ['servicio', 'Obra / servicio', 't'],
        ['pedido', 'Lo que pide Fernando', 't'], ['para', 'Para el', 'f'], ['estado', 'Estado', 't'],
        ['respuesta', 'Respuesta de la Fabíola', 't'], ['enlace', 'Enlace (planos, presupuesto…)', 't'],
        ['hecho', 'Hecho el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      Leads: [
        ['dr', 'Código DR', 't'], ['alta', 'Fecha de entrada', 'f'], ['nombre', 'Cliente / Lead', 't'],
        ['telefono', 'Teléfono', 't'], ['email', 'Correo', 't'], ['origen', 'Origen', 't'],
        ['servicio', 'Obra / Servicio', 't'], ['zona', 'Zona / dirección', 't'], ['valor', 'Valor estimado (€)', 'e'],
        ['estado', 'Estado', 't'], ['fechaVisita', 'Fecha de visita', 'f'], ['fechaEnvio', 'Presupuesto enviado el', 'f'],
        ['importe', 'Importe presupuesto (€)', 'e'], ['llamadas', 'Llamadas de seguimiento hechas', 'n'],
        ['proxima', 'Próxima acción', 't'], ['proximaFecha', 'Fecha próxima acción', 'f'],
        ['fechaCierre', 'Fecha de cierre', 'f'], ['motivo', 'Motivo si se pierde', 't'],
        ['observaciones', 'Observaciones', 't'], ['idCliente', 'ID cliente', 't'], ['importado', 'Importado de', 't'],
        ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ]
    }
  },
  produccion: {
    archivo: 'Control Dalago · Producción',
    hojas: {
      Compras: [
        ['id', 'ID', 't'], ['registro', 'Registrada el', 'fh'], ['fecha', 'Fecha de compra', 'f'],
        ['dr', 'Obra (DR)', 't'], ['proveedor', 'Proveedor', 't'], ['descripcion', 'Qué se compró', 't'],
        ['pago', 'Forma de pago', 't'], ['usuario', 'Registrada por (ID)', 't'],
        ['nombreUsuario', 'Registrada por', 't'], ['numFotos', 'Nº fotos', 'n'],
        ['fotos', 'Fotos (enlaces)', 't'], ['notas', 'Notas', 't'],
        ['importe', 'Importe (€)', 'e'], ['estado', 'Estado', 't'],
        ['revisadoPor', 'Revisada por (ID)', 't'], ['revision', 'Revisada el', 'fh'],
        ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ],
      Agenda: [
        ['id', 'ID', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['dr', 'Obra (DR)', 't'],
        ['desde', 'Desde', 'f'], ['hasta', 'Hasta', 'f'], ['nota', 'Nota', 't'], ['creadoPor', 'Asignado por', 't'],
        ['creado', 'Asignado el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      MaterialPartida: [
        ['dr', 'Código DR', 't'], ['codigo', 'Código partida', 't'], ['material', 'Material (€, sin IVA)', 'e'],
        ['por', 'Puesto por', 't'], ['actualizado', 'Actualizado', 'fh']
      ],
      Tareas: [
        ['id', 'ID', 't'], ['dia', 'Día', 'f'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['dr', 'Obra (DR)', 't'],
        ['codigo', 'Partida', 't'], ['descripcion', 'Qué tiene que hacer', 't'], ['objetivo', 'Hasta (%)', 'n'],
        ['resultado', 'Lo que dice el operario', 't'], ['creadoPor', 'Puesto por', 't'], ['creado', 'Puesto el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      Partidas: [
        ['id', 'ID', 't'], ['dr', 'Código DR', 't'], ['codigo', 'Código partida', 't'], ['fase', 'Fase', 't'], ['orden', 'Orden', 'n'],
        ['descripcion', 'Partida', 't'], ['oficio', 'Oficio', 't'], ['cantidad', 'Cantidad', 't'], ['importe', 'Importe sin IVA (€)', 'e'],
        ['peso', 'Peso en la obra (%)', 'n'], ['avance', 'Avance validado (%)', 'n'], ['actualizado', 'Actualizado', 'fh'], ['archivado', 'Archivado', 's']
      ],
      Checklist: [
        ['oficio', 'Oficio', 't'], ['punto', 'Qué hay que revisar', 't'], ['activo', 'Activo', 's']
      ],
      Calidad: [
        ['id', 'ID', 't'], ['fecha', 'Fecha', 'fh'], ['avance', 'Avance (ID)', 't'], ['dr', 'Código DR', 't'], ['codigo', 'Código partida', 't'],
        ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['puntos', 'Puntos revisados', 't']
      ],
      // 0.9.98: peticiones entre el Edson y la técnica (extras, falta de proyecto o de medidas…)
      Peticiones: [
        ['id', 'ID', 't'], ['fecha', 'Pedido el', 'fh'], ['dr', 'Código DR', 't'], ['de', 'De (ID)', 't'], ['deNombre', 'De', 't'], ['para', 'Para (área)', 't'],
        ['texto', 'Qué se pide', 't'], ['estado', 'Estado', 't'], ['respuesta', 'Respuesta', 't'], ['cerrado', 'Hecho el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.93: cronograma de ejecución de cada obra (fechas previstas por fase); lo ven y cambian el Edson y Fernando
      Cronograma: [
        ['id', 'ID', 't'], ['dr', 'Código DR', 't'], ['fase', 'Fase', 't'], ['orden', 'Orden', 'n'], ['desde', 'Empieza', 'f'], ['hasta', 'Termina', 'f'],
        ['nota', 'Nota', 't'], ['guardadoPor', 'Guardado por', 't'], ['guardado', 'Guardado el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.78: lo que ve el Edson cuando pasa por la obra (dictado en la furgoneta), por operario
      Visitas: [
        ['id', 'ID', 't'], ['fecha', 'Fecha', 'f'], ['hora', 'Hora de llegada', 't'], ['dr', 'Código DR', 't'], ['usuario', 'Operario (ID)', 't'],
        ['nombre', 'Operario', 't'], ['observacion', 'Lo que ha visto', 't'], ['registradoPor', 'Apuntado por', 't'], ['registrado', 'Apuntado el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.77: correcciones que el Edson pide sobre un parte («Algo no cuadra») y la respuesta del operario
      Correcciones: [
        ['id', 'ID', 't'], ['parte', 'Parte', 't'], ['dr', 'Código DR', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'],
        ['fechaParte', 'Fecha del parte', 'f'], ['nota', 'Qué no cuadra', 't'], ['fotoEdson', 'Foto del Edson', 't'], ['pedidoPor', 'Pedido por', 't'],
        ['pedido', 'Pedido el', 'fh'], ['estado', 'Estado', 't'], ['respuesta', 'Respuesta del operario', 't'], ['fotoOperario', 'Foto del operario', 't'],
        ['respondido', 'Respondido el', 'fh'], ['cerradoPor', 'Cerrado por', 't'], ['cerrado', 'Cerrado el', 'fh'], ['archivado', 'Archivado', 's'],
        ['notaOperario', 'Texto para el operario', 't'],   // 0.9.106: lo que le llega al operario (el Edson lo puede cambiar); «Qué no cuadra» queda interno
        // 0.9.108: motivo del retrabajo y lo que costó el despiste (horas perdidas × coste por hora + viaje de furgoneta)
        ['motivo', 'Motivo', 't'], ['horasPerdidas', 'Horas perdidas', 'n'], ['gastoFurgoneta', 'Gasto de furgoneta (€)', 'e']
      ],
      // 0.9.75: valoración mensual de los operarios (ficha VALORIZAÇÃO): fallos del día, faltas injustificadas y responsables de reprocesos
      Valoracion: [
        ['id', 'ID', 't'], ['fecha', 'Fecha', 'f'], ['tipo', 'Tipo (Día / Falta / Reproceso)', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'],
        ['parte', 'Parte', 't'], ['dr', 'Código DR', 't'], ['fallos', 'Lo que ha fallado', 't'], ['nota', 'Nota', 't'],
        ['registradoPor', 'Apuntado por', 't'], ['registrado', 'Apuntado el', 'fh'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.74: trabajos extra (lo que no está en las partidas): los apunta el operario en su parte y el Edson decide si se cobra
      Extras: [
        ['id', 'ID', 't'], ['fecha', 'Fecha', 'f'], ['parte', 'Parte', 't'], ['dr', 'Código DR', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'],
        ['descripcion', 'Qué hizo de más', 't'], ['estado', 'Estado', 't'], ['decididoPor', 'Decidido por', 't'], ['decidido', 'Decidido el', 'fh'],
        ['nota', 'Nota', 't'], ['archivado', 'Archivado', 's'],
        // 0.9.105: extra de obra con precio, correo al cliente y confirmación (pasa a la Isa como cobro)
        ['importe', 'Importe (€, sin IVA)', 'e'], ['foto', 'Foto', 't'], ['creadoPor', 'Creado por', 't'], ['correo', 'Correo preparado el', 'fh'],
        ['confirmacion', 'Confirmación del cliente', 't'], ['confirmado', 'Confirmado el', 'fh'], ['cobro', 'Cobro (ID)', 't']
      ],
      Paradas: [
        ['id', 'ID', 't'], ['fecha', 'Avisado el', 'fh'], ['dr', 'Código DR', 't'], ['codigo', 'Partida', 't'], ['usuario', 'Persona (ID)', 't'],
        ['nombre', 'Persona', 't'], ['motivo', 'Motivo', 't'], ['detalle', 'Detalle', 't'], ['estado', 'Estado', 't'],
        ['resueltoPor', 'Resuelto por', 't'], ['resuelto', 'Resuelto el', 'fh'], ['nota', 'Cómo se resolvió', 't']
      ],
      CompraPartida: [
        ['compra', 'Compra (ID)', 't'], ['dr', 'Código DR', 't'], ['codigo', 'Código partida', 't'], ['asignadoPor', 'Asignada por', 't'], ['fecha', 'Asignada el', 'fh']
      ],
      Avances: [
        ['id', 'ID', 't'], ['fecha', 'Fecha', 'f'], ['parte', 'Parte', 't'], ['dr', 'Código DR', 't'], ['codigo', 'Código partida', 't'],
        ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['porcentaje', 'Dice que va al (%)', 'n'], ['anterior', 'Antes (%)', 'n'],
        ['estado', 'Estado', 't'], ['revisadoPor', 'Revisado por', 't'], ['revisado', 'Revisado el', 'fh']
      ],
      Partes: [
        ['id', 'ID', 't'], ['registro', 'Enviado el', 'fh'], ['fecha', 'Fecha del trabajo', 'f'], ['dr', 'Obra (DR)', 't'],
        ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['horas', 'Horas', 'n'], ['trabajo', 'Trabajo hecho', 't'],
        ['numFotos', 'Nº fotos', 'n'], ['fotos', 'Fotos (enlaces)', 't'], ['cierre', 'Parte de cierre', 's'],
        ['facturado', 'Factura preparada', 's'], ['archivado', 'Archivado', 's'],
        ['falta', 'Qué falta (observación)', 't'],   // 0.9.55: lo escribe el Edson (o Fernando) al pulsar «Falta algo»
        ['revisado', 'Revisado por el Edson', 't'], ['notaRevision', 'Nota de la revisión', 't'],   // 0.9.73: el Edson valida cada parte
        ['videos', 'Vídeos (enlaces)', 't']   // 0.9.100: hasta 2 vídeos de 30 s (OK de Fernando para la columna, 18/12/2026)
      ]
    }
  },
  financiero: {
    archivo: 'Control Dalago · Financiero',
    hojas: {
      Cobros: [
        ['id', 'ID', 't'], ['dr', 'Obra (DR)', 't'], ['concepto', 'Concepto', 't'],
        ['previsto', 'Importe previsto (€)', 'e'], ['fechaPrevista', 'Fecha prevista', 'f'],
        ['recibido', 'Importe recibido (€)', 'e'], ['fechaRecibido', 'Fecha recibido', 'f'],
        ['banco', 'Banco', 't'], ['notas', 'Notas', 't'],
        ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ],
      Cambios: [
        ['id', 'ID', 't'], ['fecha', 'Cambiado el', 'fh'], ['usuario', 'Por', 't'], ['hoja', 'Dónde', 't'], ['ref', 'Apunte', 't'],
        ['antes', 'Antes', 't'], ['despues', 'Ahora', 't'], ['aprobado', 'Aprobado por Fernando', 's'], ['fechaAprobado', 'Aprobado el', 'fh']
      ],
      Pagos: [
        ['id', 'ID', 't'], ['dr', 'Obra (DR)', 't'], ['proveedor', 'Proveedor', 't'],
        ['concepto', 'Concepto', 't'], ['importe', 'Importe (€)', 'e'], ['vence', 'Vencimiento', 'f'],
        ['pagado', 'Pagado', 's'], ['fechaPago', 'Fecha de pago', 'f'], ['notas', 'Notas', 't'],
        ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ],
      Bancos: [
        ['banco', 'Banco', 't'], ['saldo', 'Saldo (€)', 'e'], ['fecha', 'Actualizado el', 'f'],
        ['notas', 'Notas', 't'], ['ejemplo', 'Ejemplo', 's']
      ],
      Impuestos: [
        ['id', 'ID', 't'], ['tipo', 'Tipo', 't'], ['modelo', 'Modelo', 't'], ['concepto', 'Concepto', 't'], ['periodo', 'Periodo', 't'],
        ['vence', 'Último día para pagar', 'f'], ['importe', 'Importe (€)', 'e'], ['pagado', 'Pagado', 's'],
        ['fechaPago', 'Fecha de pago', 'f'], ['notas', 'Notas', 't'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.48: nóminas y pagas extra a pagar (lo que sale del banco). Los PDF de cada persona siguen en Administración › Nóminas.
      Sueldos: [
        ['id', 'ID', 't'], ['mes', 'Mes (aaaa-mm)', 't'], ['usuario', 'Persona (ID)', 't'], ['nombre', 'Persona', 't'], ['tipo', 'Tipo', 't'],
        ['importe', 'Importe a pagar, neto (€)', 'e'], ['coste', 'Coste para la empresa (€)', 'e'], ['vence', 'Fecha de pago', 'f'],
        ['real', 'Importe confirmado con AMS', 's'], ['pagado', 'Pagado', 's'], ['fechaPago', 'Pagado el', 'f'], ['notas', 'Notas', 't'], ['archivado', 'Archivado', 's'],
        ['adelantado', 'Adelantado (€)', 'e']   // 0.9.58: lo que ya se ha adelantado de la paga extra durante el año
      ],
      'Deudas y fijos': [
        ['id', 'ID', 't'], ['tipo', 'Tipo', 't'], ['entidad', 'Con quién', 't'],
        ['concepto', 'Concepto', 't'], ['cuota', 'Cuota (€)', 'e'], ['cadaMeses', 'Cada cuántos meses', 'n'],
        ['proxima', 'Próximo cargo', 'f'], ['cuotas', 'Cuotas que quedan', 'n'], ['banco', 'Banco', 't'],
        ['notas', 'Notas', 't'], ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ],
      // 0.9.114 (decisión de Fernando): cada cargo de una deuda o pago fijo lo marca como pagado la Isa o Fernando tras mirarlo en el banco
      CargosFijos: [
        ['id', 'ID', 't'], ['fijo', 'Deuda o fijo (ID)', 't'], ['concepto', 'Concepto', 't'], ['cargo', 'Fecha del cargo', 'f'], ['importe', 'Importe (€)', 'e'],
        ['fechaPago', 'Pagado el', 'f'], ['por', 'Marcado por', 't'], ['marcado', 'Marcado el', 'fh'], ['archivado', 'Archivado', 's']
      ]
    }
  }
};

/* Datos de ejemplo: la app ya no los muestra (siguen en la hoja, no se borran). */
var OCULTAR_EJEMPLOS = true;

/* Pestañas nuevas que la app crea sola (vacías) si aún no existen */
var CREAR_SI_FALTA = ['admin/Jornada', 'admin/HorasExtra', 'admin/CierreDia', 'admin/AvanceProyecto', 'admin/Vacaciones', 'admin/Empleados', 'admin/Formación', 'admin/Nóminas', 'produccion/Partes', 'financiero/Deudas y fijos', 'financiero/Impuestos', 'financiero/Cambios', 'financiero/Sueldos', 'ventas/Leads', 'ventas/Proyectos', 'ventas/Materiales', 'ventas/Encargos', 'ventas/Presupuestos', 'produccion/Partidas', 'produccion/Avances', 'produccion/Checklist', 'produccion/Calidad', 'produccion/Paradas', 'produccion/CompraPartida', 'produccion/Agenda', 'produccion/Tareas', 'produccion/MaterialPartida', 'produccion/Extras', 'produccion/Valoracion', 'produccion/Correcciones', 'produccion/Visitas', 'produccion/Cronograma', 'ventas/Entregables', 'ventas/CompraTecnica', 'produccion/Peticiones', 'ventas/TrabajoTecnico', 'admin/Notas', 'financiero/CargosFijos'];

/* Qué pantallas ve cada rol en esta versión */
var PANTALLAS = {
  ADMIN: ['panel', 'ventas', 'obras', 'agenda', 'ejecucion', 'cobros', 'revisar', 'equipo', 'rrhh', 'compra', 'accesos'],
  PRODUCCION: ['compra', 'revisarPartes', 'agenda', 'ejecucion', 'equipo', 'parte', 'obras', 'personal'],
  FINANCIERO: ['cobros', 'revisar', 'rrhh', 'personal'],
  TECNICA: ['obras', 'compraTec', 'pedidos', 'mejoras', 'terminados', 'personal'],   // 0.9.102: pestañas de la técnica
  OPERARIO: ['parte', 'personal']
};

/* Qué acciones puede pedir cada rol (ADMIN puede todas) */
var ACCIONES = {
  inicio:        { roles: '*' },
  pendRevisar:   { roles: ['PRODUCCION'] },   // 0.9.80
  salir:         { roles: '*' },
  misCompras:    { roles: ['PRODUCCION'] },
  comprasSemana: { roles: ['PRODUCCION'] },   // 0.9.106
  misPartes:     { roles: ['OPERARIO', 'PRODUCCION'] },
  fichar:        { roles: ['OPERARIO', 'PRODUCCION', 'FINANCIERO', 'TECNICA'] },
  miCierre:      { roles: ['PRODUCCION', 'FINANCIERO', 'TECNICA'] },   // 0.9.51: cierre del día
  guardarCierre: { roles: ['PRODUCCION', 'FINANCIERO', 'TECNICA'] },
  miJornada:     { roles: ['OPERARIO', 'PRODUCCION', 'FINANCIERO', 'TECNICA'] },
  jornadaEquipo: { roles: ['FINANCIERO'] },
  corregirJornada: { roles: ['FINANCIERO'] },
  olvideFichar:  { roles: ['OPERARIO', 'PRODUCCION', 'FINANCIERO', 'TECNICA'] },
  horasExtra:    { roles: ['FINANCIERO'] },   // 0.9.65: las aprueban la Isa y Fernando (ya no el Edson)
  decidirExtra:  { roles: ['FINANCIERO'] },
  guardarParte:  { roles: ['OPERARIO', 'PRODUCCION'] },
  pedirVacaciones: { roles: ['OPERARIO', 'PRODUCCION', 'FINANCIERO', 'TECNICA'] },
  equipo:        { roles: ['PRODUCCION'] },
  partesRecientes: { roles: ['PRODUCCION'] },
  revisarParte:  { roles: ['PRODUCCION'] },
  extras:        { roles: ['PRODUCCION', 'FINANCIERO'] },   // 0.9.105: la Isa también gestiona el cobro de los extras
  valoracionMes: { roles: ['PRODUCCION', 'FINANCIERO'] },   // 0.9.75 (el Edson solo ve %, sin euros)
  faltaInjustificada: { roles: ['PRODUCCION', 'FINANCIERO'] },
  quitarValoracion: { roles: ['PRODUCCION', 'FINANCIERO'] },
  responsablesReproceso: { roles: ['PRODUCCION'] },
  miValoracion:  { roles: ['OPERARIO'] },
  misCorrecciones: { roles: ['OPERARIO'] },
  responderCorreccion: { roles: ['OPERARIO'] },
  correcciones:  { roles: ['PRODUCCION'] },
  guardarVisita: { roles: ['PRODUCCION'] },   // 0.9.78
  cerrarCorreccion: { roles: ['PRODUCCION'] },
  textoCorreccion: { roles: ['PRODUCCION'] },   // 0.9.106
  motivoRetrabajo: { roles: ['PRODUCCION'] },   // 0.9.108
  visitas: { roles: ['PRODUCCION'] },   // Fernando también (0.9.113: tarjeta en su Panel)
  subirArchivoVisita: { roles: ['PRODUCCION'] },
  correccionAReproceso: { roles: ['PRODUCCION'] },   // 0.9.79   // 0.9.74: trabajos extra
  nuevoExtra: { roles: ['PRODUCCION', 'FINANCIERO'] },          // 0.9.105
  importeExtra: { roles: ['PRODUCCION', 'FINANCIERO'] },
  correoExtra: { roles: ['PRODUCCION', 'FINANCIERO'] },
  confirmarExtra: { roles: ['PRODUCCION', 'FINANCIERO'] },
  decidirExtraObra: { roles: ['PRODUCCION'] },   // 0.9.73: «✓ Validado» / «Algo no cuadra»   // 0.9.72: partes de los últimos días en «Revisar partes»
  decidirVacaciones: { roles: ['PRODUCCION'] },
  rrhh:          { roles: ['FINANCIERO'] },
  facturaPreparada: { roles: ['FINANCIERO'] },
  validarCierre: { roles: ['PRODUCCION'] },
  subirPresupuesto: { roles: [] },            // solo Fernando
  quitarPartePresupuesto: { roles: [] },      // 0.9.83: solo Fernando
  presupuestoObra: { roles: [] },
  leerPartidas:  { roles: [] },
  guardarPartidas: { roles: [] },
  partidasParte: { roles: ['OPERARIO', 'PRODUCCION'] },   // sin precios
  marcarPendiente: { roles: ['FINANCIERO', 'TECNICA'] },
  hoyTecnica:    { roles: ['TECNICA'] },
  nuevaMejoraTaller: { roles: ['TECNICA'] },
  categoriaTecnica: { roles: ['TECNICA'] },           // 0.9.102: Proyecto o Compra y gestión          // 0.9.101: Fernando y la técnica crean mejoras del taller
  subirVideoParte: { roles: ['OPERARIO', 'PRODUCCION'] },   // 0.9.100: vídeos del parte diario (a la carpeta de la obra)
  notas:         { roles: ['PRODUCCION', 'TECNICA', 'FINANCIERO'] },   // 0.9.112: notas entre la oficina
  nuevaNota:     { roles: ['PRODUCCION', 'TECNICA', 'FINANCIERO'] },
  responderNota: { roles: ['PRODUCCION', 'TECNICA', 'FINANCIERO'] },
  notaHecha:     { roles: ['PRODUCCION', 'TECNICA', 'FINANCIERO'] },
  peticiones:    { roles: ['PRODUCCION', 'TECNICA'] },  // 0.9.98: lo que se piden el Edson y la técnica
  pedirArea:     { roles: ['PRODUCCION', 'TECNICA'] },
  responderPeticion: { roles: ['PRODUCCION', 'TECNICA'] },              // 0.9.97: «Hoy tienes que hacer» de la técnica
  misAcciones:   { roles: ['FINANCIERO'] },   // 0.9.69: lo de la Isa de «Hoy necesita acción», también para ella   // 0.9.68: lista de pendientes de la Isa
  marcarTarea:   { roles: ['OPERARIO', 'PRODUCCION'] },   // 0.9.56: casilla «Hecho» de las tareas del día
  avancesPorValidar: { roles: ['PRODUCCION'] },
  validarAvance: { roles: ['PRODUCCION'] },
  estoyParado:   { roles: ['OPERARIO', 'PRODUCCION'] },
  paradas:       { roles: ['PRODUCCION'] },
  resolverParada: { roles: ['PRODUCCION'] },
  comprasSinPartida: { roles: ['PRODUCCION'] },
  partidasEditar: { roles: ['PRODUCCION'] },   // 0.9.62: el Edson (y Fernando) cambian, añaden o archivan partidas, sin importes
  editarPartida:  { roles: ['PRODUCCION'] },
  asignarPartida: { roles: ['PRODUCCION'] },
  cierres:       { roles: ['PRODUCCION'] },
  guardarCompra: { roles: ['PRODUCCION'] },
  comprasTodas:  { roles: ['FINANCIERO'] },
  ponerImporte:  { roles: ['FINANCIERO'] },
  corregirCompra: { roles: ['FINANCIERO'] },
  finanzas:      { roles: ['FINANCIERO'] },
  cobrar:        { roles: ['FINANCIERO'] },
  pagar:         { roles: ['FINANCIERO'] },
  nuevoCobro:    { roles: ['FINANCIERO'] },
  nuevosCobros:  { roles: ['FINANCIERO'] },
  nuevoPago:     { roles: ['FINANCIERO'] },
  anularMovimiento: { roles: [] },   // solo Fernando: la Isa le avisa
  anularImpuesto: { roles: ['FINANCIERO'] },
  sueldos:       { roles: ['FINANCIERO'] },   // 0.9.48: nóminas y pagas extra (la Isa y Fernando; nadie más ve sueldos)
  guardarSueldo: { roles: ['FINANCIERO'] },
  pagarSueldo:   { roles: ['FINANCIERO'] },
  preverSueldos: { roles: ['FINANCIERO'] },
  anularSueldo:  { roles: ['FINANCIERO'] },
  adelantoSueldo: { roles: ['FINANCIERO'] },  // 0.9.58: adelantos a cuenta de la paga extra   // 0.9.47: la Isa o Fernando, siempre con motivo; lo de la Isa le sale a Fernando para aprobar
  editarMovimiento: { roles: ['FINANCIERO'] },   // la Isa corrige; Fernando lo ve en otro color y lo aprueba
  aprobarCambio: { roles: [] },
  saldos:        { roles: ['FINANCIERO'] },
  impuestos:     { roles: ['FINANCIERO'] },
  crearCalendarioFiscal: { roles: ['FINANCIERO'] },
  guardarImpuesto: { roles: ['FINANCIERO'] },
  guardarFijo:   { roles: ['FINANCIERO'] },
  pagarCargoFijo: { roles: ['FINANCIERO'] },   // 0.9.114
  archivarFijo:  { roles: ['FINANCIERO'] },
  obras:         { roles: ['TECNICA', 'PRODUCCION'] },
  avanceObra:    { roles: ['PRODUCCION'] },
  guardarObra:   { roles: ['TECNICA'] },
  proyecto:      { roles: ['TECNICA'] },
  hojaCostes:    { roles: ['PRODUCCION', 'TECNICA'] },   // 0.9.60: hoja de costes y material (Fernando decidió que la vean)
  encargar:      { roles: [] },              // solo Fernando pide
  encargos:      { roles: ['TECNICA'] },
  responderEncargo: { roles: ['TECNICA'] },
  archivarEncargo: { roles: [] },
  verFoto:       { roles: ['PRODUCCION', 'FINANCIERO', 'TECNICA', 'OPERARIO'] },   // 0.9.77: el operario solo las de sus correcciones
  guardarProyecto: { roles: ['TECNICA'] },
  terminarProyecto: { roles: ['TECNICA'] },
  guardarEntregables: { roles: ['TECNICA'] },
  compraTecnica: { roles: ['TECNICA'] },              // 0.9.96: objetivos de compra de la hoja de costes
  guardarCompraTecnica: { roles: ['TECNICA'] },          // 0.9.95: casillas y % de los 15 entregables             // 0.9.94: la Fabíola da su parte por terminada (la obra sale de su lista)
  guardarMaterial: { roles: ['TECNICA'] },
  archivarMaterial: { roles: ['TECNICA'] },
  panel:         { roles: [] },
  informeSemana: { roles: [] },   // solo Fernando
  agenda:        { roles: ['PRODUCCION'] },             // el Edson (y Fernando) ven a todo el equipo y asignan
  asignarAgenda: { roles: ['PRODUCCION'] },
  cronograma:    { roles: ['PRODUCCION'] },             // 0.9.93: panel de ejecución de la obra (Edson y Fernando)
  guardarCronograma: { roles: ['PRODUCCION'] },
  adelantarFases: { roles: ['PRODUCCION'] },   // 0.9.106
  ponerGenteFase: { roles: ['PRODUCCION'] },
  cambiarPersonaDia: { roles: ['PRODUCCION'] },
  quitarAgenda:  { roles: ['PRODUCCION'] },
  cambiarAgenda: { roles: ['PRODUCCION'] },
  obraRapida:    { roles: ['PRODUCCION'] },
  obrasTodas:    { roles: ['PRODUCCION'] },
  miAgenda:      { roles: ['OPERARIO', 'PRODUCCION', 'TECNICA', 'FINANCIERO'] },   // cada uno, la suya
  tareasDia:     { roles: ['PRODUCCION'] },
  guardarTareas: { roles: ['PRODUCCION'] },
  ventas:        { roles: [] },
  anadirLista:   { roles: [] },
  guardarLead:   { roles: [] },
  llamadaHecha:  { roles: [] },
  descartarLejos: { roles: [] },
  guardarMaterialPartida: { roles: [] },
  proponerMaterial: { roles: [] },   // 0.9.88: solo Fernando
  ganarLead:     { roles: [] },
  importarLeads: { roles: [] },
  leadsCorreo:   { roles: [] },
  misDias:       { roles: ['OPERARIO', 'PRODUCCION', 'FINANCIERO', 'TECNICA'] },
  verArchivo:    { roles: ['OPERARIO', 'PRODUCCION', 'FINANCIERO', 'TECNICA'] },
  guardarEmpleado: { roles: ['FINANCIERO'] },
  guardarFormacion: { roles: ['FINANCIERO'] },
  archivarFormacion: { roles: ['FINANCIERO'] },
  subirNomina:   { roles: ['FINANCIERO'] },
  usuarios:      { roles: [] },
  activarUsuario: { roles: [] },
  crearEnlace:   { roles: [] }
};

/* ================================================================== */
/* PUNTOS DE ENTRADA PÚBLICOS                                          */
/* ================================================================== */

/** Abre la web app. El parámetro ?u= es el enlace personal (Edson, Isa, operarios). */
function doGet(e) {
  var enlace = '';
  if (e && e.parameter && e.parameter.u) {
    var u = String(e.parameter.u).toLowerCase();
    if (/^[a-f0-9]{64}$/.test(u)) enlace = u;
  }
  var t = HtmlService.createTemplateFromFile('Index');
  t.enlace = enlace;
  return t.evaluate()
    .setTitle('Dalago · Control')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/**
 * Única puerta para todas las acciones de la app.
 * ctx.s = sesión (solo para quien entra con enlace + PIN).
 * Devuelve siempre {ok:true, datos} o {ok:false, codigo, mensaje}.
 */
function llamar(ctx, accion, datos) {
  try {
    reiniciarMemoria_();
    accion = String(accion || '');
    var def = ACCIONES[accion];
    if (!def) throw errorUsuario_('NO_EXISTE', 'Acción no disponible.');
    var u = identificar_(ctx || {});
    if (def.roles !== '*' && u.rol !== 'ADMIN' && def.roles.indexOf(u.rol) === -1) {
      throw errorUsuario_('SIN_PERMISO', 'No tienes permiso para esto.');
    }
    var fn = {
      inicio: accInicio_, pendRevisar: function (u) { return { n: pendientesEdson_(u.rol === 'ADMIN' ? '' : u.id), extras: extrasEdson_(), retrabajos: retrabajosEdson_() }; }, salir: accSalir_, misCompras: accMisCompras_, comprasSemana: accComprasSemana_,
      guardarCompra: accGuardarCompra_, comprasTodas: accComprasTodas_,
      ponerImporte: accPonerImporte_, corregirCompra: accCorregirCompra_, panel: accPanel_, usuarios: accUsuarios_,
      crearEnlace: accCrearEnlace_, activarUsuario: accActivarUsuario_, misDias: accMisDias_, verArchivo: accVerArchivo_,
      guardarEmpleado: accGuardarEmpleado_, guardarFormacion: accGuardarFormacion_, archivarFormacion: accArchivarFormacion_, subirNomina: accSubirNomina_, finanzas: accFinanzas_, cobrar: accCobrar_,
      pagar: accPagar_, nuevoCobro: accNuevoCobro_, nuevosCobros: accNuevosCobros_, nuevoPago: accNuevoPago_, anularMovimiento: accAnularMovimiento_, anularImpuesto: accAnularImpuesto_, sueldos: accSueldos_, guardarSueldo: accGuardarSueldo_, pagarSueldo: accPagarSueldo_, preverSueldos: accPreverSueldos_, anularSueldo: accAnularSueldo_, adelantoSueldo: accAdelantoSueldo_, editarMovimiento: accEditarMovimiento_, aprobarCambio: accAprobarCambio_, saldos: accSaldos_, impuestos: accImpuestos_, crearCalendarioFiscal: accCrearCalendarioFiscal_, guardarImpuesto: accGuardarImpuesto_, guardarFijo: accGuardarFijo_, pagarCargoFijo: accPagarCargoFijo_, archivarFijo: accArchivarFijo_,
      obras: accObras_, guardarObra: accGuardarObra_, avanceObra: accAvanceObra_, proyecto: accProyecto_, encargar: accEncargar_, encargos: accEncargos_, responderEncargo: accResponderEncargo_, archivarEncargo: accArchivarEncargo_, verFoto: accVerFoto_, partesRecientes: accPartesRecientes_, revisarParte: accRevisarParte_, extras: accExtras_, valoracionMes: accValoracionMes_, faltaInjustificada: accFaltaInjustificada_, quitarValoracion: accQuitarValoracion_, responsablesReproceso: accResponsablesReproceso_, miValoracion: accMiValoracion_, misCorrecciones: accMisCorrecciones_, responderCorreccion: accResponderCorreccion_, correcciones: accCorrecciones_, guardarVisita: accGuardarVisita_, cerrarCorreccion: accCerrarCorreccion_, motivoRetrabajo: accMotivoRetrabajo_, adelantarFases: accAdelantarFases_, textoCorreccion: accTextoCorreccion_, visitas: accVisitas_, subirArchivoVisita: accSubirArchivoVisita_, correccionAReproceso: accCorreccionAReproceso_, decidirExtraObra: accDecidirExtraObra_, nuevoExtra: accNuevoExtra_, importeExtra: accImporteExtra_, correoExtra: accCorreoExtra_, confirmarExtra: accConfirmarExtra_, guardarProyecto: accGuardarProyecto_, terminarProyecto: accTerminarProyecto_, guardarEntregables: accGuardarEntregables_, compraTecnica: accCompraTecnica_, guardarCompraTecnica: accGuardarCompraTecnica_,
      guardarMaterial: accGuardarMaterial_, proponerMaterial: accProponerMaterial_, archivarMaterial: accArchivarMaterial_,
      anadirLista: accAnadirLista_, misPartes: accMisPartes_, guardarParte: accGuardarParte_, marcarTarea: accMarcarTarea_, marcarPendiente: accMarcarPendiente_, hoyTecnica: accHoyTecnica_, nuevaMejoraTaller: accNuevaMejoraTaller_, categoriaTecnica: accCategoriaTecnica_, subirVideoParte: accSubirVideoParte_, notas: accNotas_, nuevaNota: accNuevaNota_, responderNota: accResponderNota_, notaHecha: accNotaHecha_, peticiones: accPeticiones_, pedirArea: accPedirArea_, responderPeticion: accResponderPeticion_, misAcciones: accMisAcciones_,
      fichar: accFichar_, miJornada: accMiJornada_, miCierre: accMiCierre_, guardarCierre: accGuardarCierre_, jornadaEquipo: accJornadaEquipo_, corregirJornada: accCorregirJornada_, olvideFichar: accOlvideFichar_, horasExtra: accHorasExtra_, decidirExtra: accDecidirExtra_,
      pedirVacaciones: accPedirVacaciones_, equipo: accEquipo_, decidirVacaciones: accDecidirVacaciones_,
      rrhh: accRrhh_, quitarPartePresupuesto: accQuitarPartePresupuesto_, facturaPreparada: accFacturaPreparada_, validarCierre: accValidarCierre_, informeSemana: accInformeSemana_, agenda: accAgenda_, asignarAgenda: accAsignarAgenda_, cronograma: accCronograma_, guardarCronograma: accGuardarCronograma_, ponerGenteFase: accPonerGenteFase_, cambiarPersonaDia: accCambiarPersonaDia_, quitarAgenda: accQuitarAgenda_, cambiarAgenda: accCambiarAgenda_, obraRapida: accObraRapida_, obrasTodas: accObrasTodas_, miAgenda: accMiAgenda_, tareasDia: accTareasDia_, guardarTareas: accGuardarTareas_, hojaCostes: accHojaCostes_, partidasEditar: accPartidasEditar_, editarPartida: accEditarPartida_, subirPresupuesto: accSubirPresupuesto_, presupuestoObra: accPresupuestoObra_,
    leerPartidas: accLeerPartidas_, guardarPartidas: accGuardarPartidas_, partidasParte: accPartidasParte_,
    avancesPorValidar: accAvancesPorValidar_, validarAvance: accValidarAvance_,
    estoyParado: accEstoyParado_, paradas: accParadas_, resolverParada: accResolverParada_,
    comprasSinPartida: accComprasSinPartida_, asignarPartida: accAsignarPartida_, cierres: function () { return { cierres: cierresPorValidar_() }; }, ventas: accVentas_, guardarLead: accGuardarLead_, llamadaHecha: accLlamadaHecha_, descartarLejos: accDescartarLejos_, guardarMaterialPartida: accGuardarMaterialPartida_,
      ganarLead: accGanarLead_, importarLeads: accImportarLeads_, leadsCorreo: function () { return leerLeadsDelCorreo(); }
    }[accion];
    var res = fn(u, datos || {}, ctx || {});
    return { ok: true, datos: redondear_(res) };
  } catch (err) {
    return respuestaError_(err);
  }
}

/** Entrada con enlace personal + PIN. Devuelve una sesión. */
function entrar(enlace, pin) {
  try {
    enlace = String(enlace || '').toLowerCase();
    pin = String(pin || '');
    if (!/^[a-f0-9]{64}$/.test(enlace)) throw errorUsuario_('ENLACE', 'Este enlace no es válido. Pide uno nuevo a Fernando.');
    if (!/^\d{6}$/.test(pin)) throw errorUsuario_('PIN', 'El PIN son 6 números.');
    var props = PropertiesService.getScriptProperties();
    var uid = props.getProperty('TOK_' + huella_(enlace));
    if (!uid) throw errorUsuario_('ENLACE', 'Este enlace ya no funciona. Pide uno nuevo a Fernando.');
    var reg = JSON.parse(props.getProperty('ENL_' + uid) || 'null');
    var u = buscarUsuario_(uid);
    if (!reg || !u || !u.activo || u.acceso !== 'enlace') {
      throw errorUsuario_('ENLACE', 'Este enlace ya no funciona. Pide uno nuevo a Fernando.');
    }
    var cache = CacheService.getScriptCache();
    var claveFallos = 'FALLOS_' + uid;
    var fallos = Number(cache.get(claveFallos) || 0);
    if (fallos >= MAX_FALLOS_PIN) throw errorUsuario_('BLOQUEO', 'Demasiados intentos. Espera 15 minutos y vuelve a probar.');
    if (huella_(reg.salt + pin) !== reg.pin) {
      cache.put(claveFallos, String(fallos + 1), 900);
      registrar_(uid, 'PIN incorrecto', '');
      throw errorUsuario_('PIN', 'PIN incorrecto. Te quedan ' + (MAX_FALLOS_PIN - fallos - 1) + ' intentos.');
    }
    cache.remove(claveFallos);
    limpiarSesiones_();
    var s = tokenAleatorio_();
    props.setProperty('SES_' + huella_(s), JSON.stringify({
      uid: uid, gen: reg.gen, exp: Date.now() + DIAS_SESION * 86400000
    }));
    registrar_(uid, 'Entrada con PIN', '');
    return { ok: true, datos: { s: s } };
  } catch (err) {
    return respuestaError_(err);
  }
}

/* ================================================================== */
/* ACCESO                                                              */
/* ================================================================== */

function identificar_(ctx) {
  if (ctx.s) {
    var s = String(ctx.s);
    if (!/^[a-f0-9]{64}$/.test(s)) throw errorUsuario_('SESION', 'Vuelve a escribir tu PIN.');
    var props = PropertiesService.getScriptProperties();
    var ses = JSON.parse(props.getProperty('SES_' + huella_(s)) || 'null');
    if (!ses || ses.exp < Date.now()) throw errorUsuario_('SESION', 'Vuelve a escribir tu PIN.');
    var reg = JSON.parse(props.getProperty('ENL_' + ses.uid) || 'null');
    var u = buscarUsuario_(ses.uid);
    if (!reg || reg.gen !== ses.gen || !u || !u.activo || u.acceso !== 'enlace') {
      throw errorUsuario_('SESION', 'Tu acceso ha cambiado. Abre el enlace nuevo que te dio Fernando.');
    }
    u.sesion = s;
    return u;
  }
  var email = '';
  try { email = String(Session.getActiveUser().getEmail() || '').toLowerCase().trim(); } catch (e) { email = ''; }
  if (email) {
    var lista = usuarios_();
    for (var i = 0; i < lista.length; i++) {
      var x = lista[i];
      if (x.activo && x.acceso === 'cuenta' && x.email === email) return x;
    }
  }
  throw errorUsuario_('SIN_ACCESO', 'No tienes acceso a Control Dalago. Si trabajas en Dalago Reformas, habla con Fernando.');
}

function usuarios_() {
  var cache = CacheService.getScriptCache();
  var c = cache.get('USUARIOS');
  if (c) return JSON.parse(c);
  var filas = leer_('admin', 'Usuarios');
  var lista = filas.filter(function (f) { return f.id; }).map(function (f) {
    return {
      id: String(f.id).trim(),
      nombre: String(f.nombre || '').trim(),
      email: String(f.email || '').toLowerCase().trim(),
      rol: normalizarRol_(f.rol),
      acceso: /cuenta/i.test(String(f.acceso)) ? 'cuenta' : (/pin|enlace/i.test(String(f.acceso)) ? 'enlace' : ''),
      activo: siNo_(f.activo)
    };
  });
  cache.put('USUARIOS', JSON.stringify(lista), 60);
  return lista;
}

function buscarUsuario_(uid) {
  var l = usuarios_();
  for (var i = 0; i < l.length; i++) if (l[i].id === uid) return JSON.parse(JSON.stringify(l[i]));
  return null;
}

function normalizarRol_(r) {
  var s = sinAcentos_(String(r || '')).toLowerCase();
  if (s.indexOf('admin') === 0) return 'ADMIN';
  if (s.indexOf('produc') === 0) return 'PRODUCCION';
  if (s.indexOf('tecnic') === 0) return 'TECNICA';
  if (s.indexOf('financ') === 0) return 'FINANCIERO';
  if (s.indexOf('operari') === 0) return 'OPERARIO';
  return '';
}

function limpiarSesiones_() {
  var props = PropertiesService.getScriptProperties();
  var todas = props.getProperties();
  var ahora = Date.now();
  Object.keys(todas).forEach(function (k) {
    if (k.indexOf('SES_') !== 0) return;
    try { if (JSON.parse(todas[k]).exp < ahora) props.deleteProperty(k); } catch (e) { props.deleteProperty(k); }
  });
}

/* ================================================================== */
/* ACCIONES                                                            */
/* ================================================================== */

function accInicio_(u, d) {
  var r = {
    usuario: { nombre: u.nombre, rol: u.rol, porEnlace: !!u.sesion },
    pantallas: pantallasDe_(u),
    version: VERSION,
    hoy: iso_(new Date()),
    videoAyuda: videoAyuda_(u.rol)
  };
  if (r.pantallas.indexOf('cobros') !== -1 || r.pantallas.indexOf('obras') !== -1) {
    var ls = listas_();
    r.bancos = ls.banco;
    r.oficios = ls.oficio;
    r.estadosObra = ls.estadoObra;
    r.obrasLista = obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o), ini: isoFecha_(o.inicio), fin: isoFecha_(o.fin) }; });
  }
  if (r.pantallas.indexOf('parte') !== -1 && !r.obras) {
    r.obras = obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; });
  }
  // 0.9.80: el contador rojo del Edson se pide aparte (la app se abre sin esperarlo) y el fichaje viene ya con el inicio
  if (d && d.conJornada && u.rol !== 'ADMIN') { try { r.jornada = accMiJornada_(u); } catch (e) {} }
  if (ROLES_OFICINA.indexOf(u.rol) !== -1) { try { r.notasPend = notasVivas_().filter(function (x) { return x.para === u.id; }).length; } catch (e) { r.notasPend = 0; } }   // 0.9.112
  if (r.pantallas.indexOf('compra') !== -1) {
    r.obras = obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; });
    r.gastosGenerales = GASTOS_GENERALES;
    var listas = listas_();
    r.proveedores = listas.proveedor;
    r.pagos = listas.pago;
  }
  return r;
}

/**
 * El Edson va paso a paso (decidido el 04/12/2026): semana 1 solo compras; desde la etapa 2,
 * también su parte y el equipo (horas y vacaciones). Fernando lo cambia en Config: "Etapa del Edson".
 */
function pantallasDe_(u) {
  var p = (PANTALLAS[u.rol] || ['pronto']).slice();
  if (u.rol === 'PRODUCCION') {
    var cfg = config_();
    // La instalación antigua escribía "Etapa de Edson": se aceptan las dos formas.
    var etapa = num_(cfg['Etapa del Edson']) || num_(cfg['Etapa de Edson']) || 1;
    if (etapa < 2) p = p.filter(function (x) { return x === 'compra' || x === 'revisarPartes' || x === 'agenda' || x === 'ejecucion' || x === 'personal'; });   // la agenda del equipo, desde el principio
    else if (etapa < 3) p = p.filter(function (x) { return x !== 'obras'; });
  }
  return p;
}

function accSalir_(u) {
  if (u.sesion) PropertiesService.getScriptProperties().deleteProperty('SES_' + huella_(u.sesion));
  return { hecho: true };
}

/** Compras del propio usuario, con el importe que él mismo puso (decidido por Fernando el 06/12/2026). */
/** 0.9.106: resumen de lo que ha comprado el Edson por obra, esta semana y la anterior (solo sus compras). */
function accComprasSemana_(u) {
  var hoy = iso_(new Date()), lun = lunesDe_(hoy), lunAnt = sumarDias_(lun, -7);
  var obras = {}; leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  var semanas = [{ titulo: 'Esta semana', desde: lun, hasta: sumarDias_(lun, 6) }, { titulo: 'Semana pasada', desde: lunAnt, hasta: sumarDias_(lunAnt, 6) }];
  var mias = leer_('produccion', 'Compras').filter(function (c) { return c.usuario === u.id && !siNo_(c.archivado) && !siNo_(c.ejemplo); });
  return { semanas: semanas.map(function (w) {
    var por = {};
    mias.forEach(function (c) {
      var f = iso_(c.fecha); if (!f || f < w.desde || f > w.hasta) return;
      var k = c.dr || '—', x = por[k] || (por[k] = { dr: k, obra: obras[k] ? nombreCortoObra_(obras[k]) : k, n: 0, total: 0, sinImporte: 0 });
      x.n++; if (c.importe === '' || c.importe === null) x.sinImporte++; else x.total += num_(c.importe);
    });
    var lista = Object.keys(por).map(function (k) { por[k].total = Math.round(por[k].total * 100) / 100; return por[k]; }).sort(function (a, b) { return b.total - a.total; });
    return { titulo: w.titulo, desde: fmtFecha_(parseISO_(w.desde)), hasta: fmtFecha_(parseISO_(w.hasta)), obras: lista,
      total: Math.round(lista.reduce(function (t, x) { return t + x.total; }, 0) * 100) / 100 };
  }) };
}
function accMisCompras_(u) {
  return leer_('produccion', 'Compras')
    .filter(function (c) { return c.usuario === u.id && !siNo_(c.archivado) && !siNo_(c.ejemplo); })
    .sort(function (a, b) { return fechaNum_(b.registro) - fechaNum_(a.registro); })
    .slice(0, 30)
    .map(function (c) {
      return {
        id: c.id, fecha: fmtFecha_(c.fecha), dr: c.dr, proveedor: c.proveedor,
        descripcion: c.descripcion, numFotos: Number(c.numFotos) || 0,
        importe: c.importe === '' || c.importe === null ? '' : num_(c.importe),
        estado: c.estado || 'Pendiente de revisar'
      };
    });
}

/** Gastos que no son de una obra (se guardan en Compras con este código en lugar del DR). */
var GASTOS_GENERALES = [
  { dr: 'GASTO-COMBUSTIBLE', nombre: 'Gasto general · Combustible (furgoneta)' },
  { dr: 'GASTO-OFICINA', nombre: 'Gasto general · Oficina y local de Mutxamel' },
  { dr: 'GASTO-HERRAMIENTAS', nombre: 'Gasto general · Herramientas' }
];
function gastoGeneral_(dr) { return GASTOS_GENERALES.filter(function (g) { return g.dr === dr; })[0] || null; }

/** Carpeta de Drive para los tickets de gastos generales: GASTOS GENERALES/<tipo> junto a las obras. */
function carpetaGastos_(g) {
  var raiz = DriveApp.getFolderById(prop_('CARPETA_OBRAS'));
  return subcarpeta_(subcarpeta_(raiz, 'GASTOS GENERALES'), g.nombre.replace('Gasto general · ', ''));
}

function accGuardarCompra_(u, d) {
  var obras = obrasActivas_();
  var dr = String(d.dr || '');
  var obra = null, gasto = gastoGeneral_(dr);
  for (var i = 0; i < obras.length; i++) if (obras[i].dr === dr) obra = obras[i];
  if (gasto) obra = { dr: gasto.dr, gasto: true };
  if (!obra) throw errorUsuario_('DATOS', 'Elige una obra de la lista (o un gasto general).');

  var fecha = parseISO_(d.fecha);
  if (!fecha) throw errorUsuario_('DATOS', 'La fecha de compra no es correcta.');
  var dias = (fecha.getTime() - Date.now()) / 86400000;
  if (dias > 1 || dias < -90) throw errorUsuario_('DATOS', 'La fecha de compra debe ser de los últimos 3 meses.');

  var proveedor = texto_(d.proveedor, 80);
  var descripcion = texto_(d.descripcion, 300);
  var notas = texto_(d.notas, 300);
  if (proveedor.length < 2) throw errorUsuario_('DATOS', 'Escribe el proveedor.');
  if (descripcion.length < 3) throw errorUsuario_('DATOS', 'Escribe qué has comprado.');
  var pagos = listas_().pago;
  var pago = String(d.pago || '');
  if (pagos.indexOf(pago) === -1) throw errorUsuario_('DATOS', 'Elige la forma de pago.');

  // Partida de la compra: opcional; si el Edson no la sabe, queda "pendiente de asignar"
  var codigoPartida = '';
  if (d.codigo && !obra.gasto) {
    codigoPartida = texto_(d.codigo, 12);
    if (!partidasDe_(obra.dr).some(function (p) { return p.codigo === codigoPartida; })) throw errorUsuario_('DATOS', 'Esa partida no es de esta obra.');
  }
  var fotos = Array.isArray(d.fotos) ? d.fotos : [];
  if (fotos.length < 1) throw errorUsuario_('DATOS', 'Falta la foto del ticket.');
  if (fotos.length > MAX_FOTOS) throw errorUsuario_('DATOS', 'Máximo ' + MAX_FOTOS + ' fotos por compra.');
  var importe = num_(d.importe);
  if (!(importe > 0 && importe < 1000000)) throw errorUsuario_('DATOS', 'Escribe el importe del ticket (por ejemplo 125,40).');
  importe = Math.round(importe * 100) / 100;
  var blobs = fotos.map(function (b64, n) {
    if (typeof b64 !== 'string' || b64.length > 8000000) throw errorUsuario_('DATOS', 'Una foto es demasiado grande.');
    var bytes;
    try { bytes = Utilities.base64Decode(b64); } catch (e) { throw errorUsuario_('DATOS', 'Una foto no se ha podido leer.'); }
    // Solo se aceptan imágenes JPEG (empiezan por FF D8). Se guardan como archivo, nunca se ejecutan.
    if (bytes.length < 100 || (bytes[0] & 255) !== 0xFF || (bytes[1] & 255) !== 0xD8) {
      throw errorUsuario_('DATOS', 'Una de las fotos no es una imagen válida.');
    }
    return bytes;
  });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var carpeta = obra.gasto ? carpetaGastos_(gasto) : subcarpeta_(carpetaObra_(obra), 'Tickets de compras');
    var fechaTxt = iso_(fecha);
    var quien = nombreArchivo_(u.nombre);
    var urls = blobs.map(function (bytes, n) {
      var nombre = obra.dr + '_' + fechaTxt + '_ticket-' + quien + '_' + (n + 1) + '.jpg';
      var f = carpeta.createFile(Utilities.newBlob(bytes, 'image/jpeg', nombre));
      return f.getUrl();
    });
    var sh = hoja_('produccion', 'Compras');
    var id = 'C-' + ('0000' + sh.getLastRow()).slice(-5);
    anadir_('produccion', 'Compras', {
      id: id, registro: new Date(), fecha: fecha, dr: obra.dr, proveedor: proveedor,
      descripcion: descripcion, pago: pago, usuario: u.id, nombreUsuario: u.nombre,
      numFotos: urls.length, fotos: urls.join(' '), notas: notas,
      importe: importe, estado: 'Pendiente de revisar', ejemplo: '', archivado: ''
    });
    registrar_(u.id, 'Compra registrada', id + ' · ' + obra.dr);
    if (codigoPartida) anadir_('produccion', 'CompraPartida', { compra: id, dr: obra.dr, codigo: codigoPartida, asignadoPor: u.nombre, fecha: new Date() });
    return { id: id };
  } finally {
    lock.releaseLock();
  }
}

/** 0.9.38: Fernando o la Isa corrigen una compra ya registrada (forma de pago, obra, proveedor, qué se compró)
 *  sobre la misma fila, con su foto. Lo de antes queda escrito en Notas; nada se borra. */
function accCorregirCompra_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var c = buscarPorId_('produccion', 'Compras', texto_(d.id, 20));
    if (siNo_(c.archivado)) throw errorUsuario_('DATOS', 'Esa compra está archivada.');
    var pago = String(d.pago || c.pago || '');
    if (listas_().pago.indexOf(pago) === -1) throw errorUsuario_('DATOS', 'Elige la forma de pago.');
    var proveedor = texto_(d.proveedor, 80), descripcion = texto_(d.descripcion, 300);
    if (proveedor.length < 2) throw errorUsuario_('DATOS', 'Escribe el proveedor.');
    if (descripcion.length < 3) throw errorUsuario_('DATOS', 'Escribe qué se compró.');
    var dr = String(d.dr || c.dr || '');
    if (dr !== c.dr) {
      var ok = !!gastoGeneral_(dr) || obrasActivas_().some(function (o) { return o.dr === dr; });
      if (!ok) throw errorUsuario_('DATOS', 'Elige una obra de la lista (o un gasto general).');
    }
    var antes = [];
    if (pago !== c.pago) antes.push('pago: ' + c.pago);
    if (dr !== c.dr) antes.push('obra: ' + c.dr);
    if (proveedor !== c.proveedor) antes.push('proveedor: ' + c.proveedor);
    if (descripcion !== c.descripcion) antes.push('qué: ' + c.descripcion);
    if (!antes.length) return { id: c.id, sinCambios: true };
    var nota = 'Corregida el ' + fmtFecha_(new Date()) + ' por ' + u.nombre + ' (antes ' + antes.join('; ') + ')';
    actualizarFila_('produccion', 'Compras', c._fila, {
      pago: pago, dr: dr, proveedor: proveedor, descripcion: descripcion,
      notas: (c.notas ? c.notas + ' | ' : '') + nota
    });
    if (dr !== c.dr) {
      // La partida era de la otra obra: queda "pendiente de asignar" en la obra nueva
      leer_('produccion', 'CompraPartida').filter(function (a) { return a.compra === c.id; }).forEach(function (a) {
        actualizarFila_('produccion', 'CompraPartida', a._fila, { dr: dr, codigo: '', asignadoPor: u.nombre, fecha: new Date() });
      });
    }
    registrar_(u.id, 'Compra corregida', c.id);
    return { id: c.id, pago: pago, dr: dr, proveedor: proveedor, descripcion: descripcion };
  } finally { lock.releaseLock(); }
}

/** Todas las compras (Fernando / Isa), con importe. */
function accComprasTodas_(u, d) {
  var soloPendientes = d.filtro !== 'todas';
  var lista = leer_('produccion', 'Compras')
    .filter(function (c) { return c.id && !siNo_(c.archivado) && (!soloPendientes || c.estado !== 'Revisada'); })
    .sort(function (a, b) { return fechaNum_(b.registro) - fechaNum_(a.registro); })
    .slice(0, 200)
    .map(function (c) {
      return {
        id: c.id, fecha: fmtFecha_(c.fecha), dr: c.dr, proveedor: c.proveedor,
        descripcion: c.descripcion, pago: c.pago, quien: c.nombreUsuario,
        fotos: String(c.fotos || '').split(/\s+/).filter(function (x) { return /^https:\/\//.test(x); }),
        importe: c.importe === '' || c.importe === null ? '' : num_(c.importe), estado: c.estado || '',
        ejemplo: siNo_(c.ejemplo), notas: c.notas || ''
      };
    });
  if (!d.conListas) return lista;
  // 0.9.38: con las listas para el formulario «✎ Corregir»
  return {
    compras: lista, pagos: listas_().pago, gastosGenerales: GASTOS_GENERALES,
    obras: obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; })
  };
}

function accPonerImporte_(u, d) {
  var id = String(d.id || '');
  var importe = num_(d.importe);
  if (!(importe > 0 && importe < 1000000)) throw errorUsuario_('DATOS', 'Escribe un importe correcto (por ejemplo 125,40).');
  importe = Math.round(importe * 100) / 100;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var filas = leer_('produccion', 'Compras');
    var c = null;
    for (var i = 0; i < filas.length; i++) if (filas[i].id === id) c = filas[i];
    if (!c) throw errorUsuario_('DATOS', 'No encuentro esa compra. Pulsa Actualizar.');
    actualizarFila_('produccion', 'Compras', c._fila, {
      importe: importe, estado: 'Revisada', revisadoPor: u.id, revision: new Date()
    });
    registrar_(u.id, 'Importe de compra', id);
    return { id: id, importe: importe };
  } finally {
    lock.releaseLock();
  }
}

/* ================================================================== */
/* FINANCIERO (Isa): cobros, pagos y bancos                            */
/* ================================================================== */

function accFinanzas_() {
  var hoy = iso_(new Date());
  var en7 = sumarDias_(hoy, 7);
  var hace30 = sumarDias_(hoy, -30);
  var diasEntre = function (a, b) { return Math.round((parseISO_(b).getTime() - parseISO_(a).getTime()) / 86400000); };

  var cobros = leer_('financiero', 'Cobros').filter(function (c) { return c.id && !siNo_(c.archivado); });
  var pendientes = cobros.map(function (c) {
    var previsto = num_(c.previsto), recibido = num_(c.recibido), f = iso_(c.fechaPrevista);
    return {
      id: c.id, dr: c.dr, concepto: c.concepto, previsto: previsto, recibido: recibido,
      falta: Math.round((previsto - recibido) * 100) / 100, fecha: fmtFecha_(c.fechaPrevista),
      diasVencido: f && f < hoy ? diasEntre(f, hoy) : 0, iso: f, ejemplo: siNo_(c.ejemplo)
    };
  }).filter(function (c) { return c.falta > 0.005; })
    .sort(function (a, b) { return (a.iso || '9') < (b.iso || '9') ? -1 : 1; });
  var recibidos = cobros.filter(function (c) { return num_(c.recibido) > 0 && iso_(c.fechaRecibido) >= hace30; })
    .map(function (c) { return { id: c.id, dr: c.dr, concepto: c.concepto, recibido: num_(c.recibido), fecha: fmtFecha_(c.fechaRecibido), banco: c.banco || '' }; });

  var pagos = leer_('financiero', 'Pagos').filter(function (p) { return p.id && !siNo_(p.archivado) && !siNo_(p.pagado); })
    .map(function (p) {
      var f = iso_(p.vence);
      return {
        id: p.id, dr: p.dr, proveedor: p.proveedor, concepto: p.concepto, importe: num_(p.importe), grupo: 'Proveedores y materiales',
        vence: fmtFecha_(p.vence), iso: f, vencido: !!(f && f < hoy), en7: !!(f && f <= en7), ejemplo: siNo_(p.ejemplo)
      };
    }).sort(function (a, b) { return (a.iso || '9') < (b.iso || '9') ? -1 : 1; });

  var bancos = leer_('financiero', 'Bancos').filter(function (b) { return b.banco; })
    .map(function (b) { return { banco: b.banco, saldo: num_(b.saldo), fecha: fmtFecha_(b.fecha) }; });
  var fijos = fijosCalculados_(hoy);
  fijos.forEach(function (x) {
    x.cargos.forEach(function (c) {
      if (c <= en7) pagos.push({ id: '', fijo: true, grupo: 'Deudas y pagos fijos', dr: '', proveedor: x.entidad, concepto: x.concepto + (x.tipo === 'Deuda' ? ' (cuota)' : ''),
        importe: x.cuota, vence: fmtFecha_(parseISO_(c)), iso: c, vencido: c < hoy, en7: true, ejemplo: false });
    });
  });
  impuestosPendientes_().forEach(function (x) {
    // 0.9.37: los seguros sociales son de la Seguridad Social, no de Hacienda; y se enseña el concepto tal como lo apuntó la Isa
    var esSS = /^SS/i.test(String(x.modelo || '')) || /seguros? social|seguridad social/i.test(String(x.concepto || ''));
    if (x.importe && x.iso <= en7) pagos.push({ id: '', fijo: true, impuesto: true, grupo: 'Impuestos y Seguridad Social', dr: '', proveedor: esSS ? 'Seguridad Social' : 'Hacienda',
      concepto: (x.modelo && !esSS ? 'Modelo ' + x.modelo + ' · ' : '') + x.concepto + (x.periodo ? ' · ' + x.periodo : ''),
      importe: x.importe, vence: x.vence, iso: x.iso, vencido: x.iso < hoy, en7: true, ejemplo: false });
  });
  // 0.9.48: nóminas y pagas extra pendientes (todas, como las facturas)
  sueldosPendientes_().forEach(function (x) {
    if (!x.iso || x.iso > en7) return;   // las de más adelante (previsión) están en su tarjeta y en la caja
    pagos.push({ id: '', fijo: true, sueldo: true, grupo: 'Nóminas y pagas extra', dr: '', proveedor: x.nombre, concepto: x.tipo + ' de ' + mesTexto_(x.mes) + (x.real ? '' : ' (previsión)'),
      importe: x.falta, vence: x.vence, iso: x.iso, vencido: !!(x.iso && x.iso < hoy), en7: !!(x.iso && x.iso <= en7), ejemplo: false });
  });
  pagos.sort(function (a, b) { return (a.iso || '9') < (b.iso || '9') ? -1 : 1; });
  var porRevisar = leer_('produccion', 'Compras').filter(function (c) { return !siNo_(c.archivado) && c.estado !== 'Revisada'; }).length;

  var suma = function (l, k) { return Math.round(l.reduce(function (s, x) { return s + x[k]; }, 0) * 100) / 100; };
  return {
    obrasLista: obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o), ini: isoFecha_(o.inicio), fin: isoFecha_(o.fin) }; }),   // siempre al día (obras creadas después de entrar)
    cambios: cambiosPendientes_(),
    resumen: {
      bancos: suma(bancos, 'saldo'),
      porCobrar: suma(pendientes, 'falta'),
      vencido: suma(pendientes.filter(function (c) { return c.diasVencido > 0; }), 'falta'),
      pagos7: suma(pagos.filter(function (p) { return p.en7; }), 'importe'),
      porRevisar: porRevisar, proxNomina: proximoSueldo_('Nómina'), proxPagaExtra: proximoSueldo_('Paga extra'),   // 0.9.91
      deudaPendiente: suma(fijos.filter(function (x) { return x.tipo === 'Deuda'; }), 'pendiente')
    },
    pendientes: pendientes, recibidos: recibidos, pagos: pagos, bancos: bancos, listos: listosParaFacturar_(),
    fijos: fijos.map(function (x) { var y = {}; Object.keys(x).forEach(function (k) { if (k !== 'cargos') y[k] = x[k]; }); return y; })
  };
}

function buscarPorId_(area, hoja, id) {
  var filas = leer_(area, hoja);
  for (var i = 0; i < filas.length; i++) if (String(filas[i].id) === String(id)) return filas[i];
  throw errorUsuario_('DATOS', 'No lo encuentro. Pulsa Actualizar.');
}

/** 0.9.91: la próxima fecha con nóminas (o pagas extra) pendientes: total que falta, cuántas y la fecha. */
function proximoSueldo_(tipo) {
  var l = sueldosPendientes_().filter(function (x) { return x.tipo === tipo && x.iso && x.falta > 0; });
  if (!l.length) return null;
  var iso = l.map(function (x) { return x.iso; }).sort()[0];
  var mes = iso.slice(0, 7), delMes = l.filter(function (x) { return x.iso.slice(0, 7) === mes; });
  return { fecha: fmtFecha_(parseISO_(iso)), total: Math.round(delMes.reduce(function (t, x) { return t + x.falta; }, 0) * 100) / 100, n: delMes.length,
    vencido: iso < iso_(new Date()), prevision: delMes.some(function (x) { return !x.real; }) };
}

/** La Isa apunta un cobro recibido (total o parcial). */
function accCobrar_(u, d) {
  var fecha = parseISO_(d.fecha);
  if (!fecha || fecha.getTime() > Date.now() + 86400000) throw errorUsuario_('DATOS', 'La fecha del cobro no es correcta.');
  var bancos = listas_().banco;
  var banco = String(d.banco || '');
  if (bancos.indexOf(banco) === -1) throw errorUsuario_('DATOS', 'Elige el banco donde ha entrado.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var c = buscarPorId_('financiero', 'Cobros', d.id);
    var falta = num_(c.previsto) - num_(c.recibido);
    var importe = Math.round(num_(d.importe) * 100) / 100;
    if (!(importe > 0) || importe > falta + 0.01) throw errorUsuario_('DATOS', 'El importe debe ser mayor que 0 y como mucho lo que falta por cobrar.');
    var total = Math.round((num_(c.recibido) + importe) * 100) / 100;
    actualizarFila_('financiero', 'Cobros', c._fila, { recibido: total, fechaRecibido: fecha, banco: banco });
    registrar_(u.id, 'Cobro recibido', c.id + ' · ' + c.dr);
    return { id: c.id, recibido: total };
  } finally { lock.releaseLock(); }
}

/** La Isa apunta el saldo de hoy de cada banco (BBVA, CaixaBank, Santander). Solo cambia los que rellena. */
function accSaldos_(u, d) {
  var bancos = listas_().banco;
  var entrada = (d && typeof d.saldos === 'object' && d.saldos) || {};
  var cambios = [];
  bancos.forEach(function (b) {
    var v = entrada[b];
    if (v === undefined || v === null || String(v).trim() === '') return;
    var limpio = String(v).replace(/[€\s]/g, '');
    if (!/^-?\d[\d.,]*$/.test(limpio)) throw errorUsuario_('DATOS', 'El saldo de ' + b + ' no es correcto.');
    var saldo = Math.round(num_(limpio) * 100) / 100;
    if (!isFinite(saldo) || Math.abs(saldo) >= 100000000) throw errorUsuario_('DATOS', 'El saldo de ' + b + ' no es correcto.');
    cambios.push({ banco: b, saldo: saldo });
  });
  if (!cambios.length) throw errorUsuario_('DATOS', 'Escribe el saldo de al menos un banco.');
  var hoy = parseISO_(iso_(new Date()));
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var filas = leer_('financiero', 'Bancos');
    cambios.forEach(function (c) {
      var f = filas.filter(function (x) { return x.banco === c.banco; })[0];
      var datos = { saldo: c.saldo, fecha: hoy, notas: '', ejemplo: 'No' };
      if (f) actualizarFila_('financiero', 'Bancos', f._fila, datos);
      else { datos.banco = c.banco; anadir_('financiero', 'Bancos', datos); }
    });
    registrar_(u.id, 'Saldos de bancos', cambios.map(function (c) { return c.banco; }).join(', '));
    return { guardados: cambios.length };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* DEUDAS Y PAGOS FIJOS (financiaciones, renting, alquiler)            */
/* ------------------------------------------------------------------ */

/** Suma meses a 'aaaa-mm-dd' (si el día no existe, usa el último del mes). */
function sumarMeses_(isoTxt, n) {
  var a = Number(isoTxt.slice(0, 4)), m = Number(isoTxt.slice(5, 7)) - 1 + n, d = Number(isoTxt.slice(8, 10));
  a += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
  var ultimo = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
  var dd = Math.min(d, ultimo);
  return a + '-' + (m < 9 ? '0' : '') + (m + 1) + '-' + (dd < 10 ? '0' : '') + dd;
}

/**
 * Calcula cada deuda o pago fijo sin escribir en la hoja:
 * los cargos con fecha anterior a hoy se dan por pagados.
 * Devuelve los próximos cargos (hasta 1 año) y lo que queda por pagar.
 */
var FIJOS_MARCAR_DESDE = '2026-12-01';
var FIJOS_REVISAR_TODO_DESDE_N = 26;   // DF-0026 y siguientes: todos sus cargos pasados salen para revisar en el banco   // 0.9.114: los cargos de antes se dan por pagados; desde aquí los marca la Isa o Fernando
function fijosCalculados_(hoy) {
  var hasta = sumarMeses_(hoy, 12);
  var marcados = {};
  leer_('financiero', 'CargosFijos').forEach(function (c) { if (c.id && c.fijo && !siNo_(c.archivado)) marcados[c.fijo + '|' + iso_(c.cargo)] = true; });
  return leer_('financiero', 'Deudas y fijos').filter(function (x) { return x.id && !siNo_(x.archivado); }).map(function (x) {
    var esDeuda = x.tipo === 'Deuda';
    // 0.9.115 (decisión de Fernando): las deudas y fijos dados de alta desde el 23/12/2026 (DF-0026 en adelante) se revisan desde su primer cargo
    var revisarTodo = (parseInt(String(x.id || '').replace(/\D/g, ''), 10) || 0) >= FIJOS_REVISAR_TODO_DESDE_N;
    var cada = Math.max(1, Math.round(num_(x.cadaMeses)) || 1);
    var inicio = iso_(x.proxima);
    var total = esDeuda ? Math.max(0, Math.round(num_(x.cuotas))) : Infinity;
    var pasados = 0, cargos = [];
    if (inicio) {
      for (var i = 0; i < 600 && i < total; i++) {
        var f = sumarMeses_(inicio, i * cada);
        if ((f < FIJOS_MARCAR_DESDE && !revisarTodo) || marcados[x.id + '|' + f]) { pasados++; continue; }   // pagado: de antes de diciembre de 2026 o marcado en el banco
        if (f > hasta) break;
        cargos.push(f);   // 0.9.114: los cargos ya pasados sin marcar siguen pendientes (vencidos)
      }
    }
    var quedan = esDeuda ? Math.max(0, total - pasados) : null;
    var cuota = num_(x.cuota);
    return {
      id: x.id, tipo: esDeuda ? 'Deuda' : 'Pago fijo', entidad: x.entidad || '', concepto: x.concepto || '',
      cuota: cuota, cadaMeses: cada, banco: x.banco || '', notas: x.notas || '',
      proximaISO: cargos[0] || '', proxima: cargos[0] ? fmtFecha_(parseISO_(cargos[0])) : '',
      porMarcar: cargos.filter(function (c) { return c <= sumarDias_(hoy, 7); }).map(function (c) { return { iso: c, fecha: fmtFecha_(parseISO_(c)), vencido: c < hoy }; }),
      inicioISO: inicio, quedan: quedan, pendiente: esDeuda ? Math.round(quedan * cuota * 100) / 100 : null,
      terminada: esDeuda && quedan === 0, cargos: cargos, ejemplo: siNo_(x.ejemplo)
    };
  });
}

/** 0.9.114: la Isa (o Fernando) marca un cargo de una deuda o pago fijo como pagado, después de verlo en el banco. */
function accPagarCargoFijo_(u, d) {
  var hoy = iso_(new Date());
  var x = fijosCalculados_(hoy).filter(function (f) { return f.id === String(d.id || ''); })[0];
  if (!x) throw errorUsuario_('NO_EXISTE', 'No encuentro esa deuda o pago fijo. Pulsa Actualizar.');
  var cargo = String(d.cargo || '');
  if (x.cargos.indexOf(cargo) === -1) throw errorUsuario_('DATOS', 'Ese cargo ya está marcado o no existe. Pulsa Actualizar.');
  var fp = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha || '')) ? String(d.fecha) : hoy;
  if (fp > hoy) throw errorUsuario_('DATOS', 'La fecha de pago no puede ser futura.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'CF-' + ('00000' + hoja_('financiero', 'CargosFijos').getLastRow()).slice(-5);
    anadir_('financiero', 'CargosFijos', { id: id, fijo: x.id, concepto: x.entidad + ' · ' + x.concepto, cargo: parseISO_(cargo), importe: x.cuota,
      fechaPago: parseISO_(fp), por: u.nombre, marcado: new Date(), archivado: 'No' });
    registrar_(u.id, 'Cargo fijo pagado', x.id);
    return { id: id };
  } finally { lock.releaseLock(); }
}

/** Nueva deuda o pago fijo, o edición de uno existente (con id). */
function accGuardarFijo_(u, d) {
  var tipo = d.tipo === 'Deuda' ? 'Deuda' : (d.tipo === 'Pago fijo' ? 'Pago fijo' : '');
  if (!tipo) throw errorUsuario_('DATOS', 'Elige si es una deuda o un pago fijo.');
  var entidad = texto_(d.entidad, 80);
  if (entidad.length < 2) throw errorUsuario_('DATOS', 'Escribe con quién es (banco, financiera, casero…).');
  var concepto = texto_(d.concepto, 120);
  if (concepto.length < 2) throw errorUsuario_('DATOS', 'Escribe el concepto (ej.: Furgoneta Transporter).');
  var cuota = Math.round(num_(d.cuota) * 100) / 100;
  if (!(cuota > 0 && cuota < 10000000)) throw errorUsuario_('DATOS', 'Escribe la cuota de cada cargo.');
  var cada = Math.round(num_(d.cadaMeses));
  if ([1, 2, 3, 4, 6, 12].indexOf(cada) === -1) throw errorUsuario_('DATOS', 'Elige cada cuántos meses se paga.');
  var proxima = parseISO_(d.proxima);
  if (!proxima) throw errorUsuario_('DATOS', 'Pon la fecha del próximo cargo.');
  var cuotas = '';
  if (tipo === 'Deuda') {
    cuotas = Math.round(num_(d.cuotas));
    if (!(cuotas >= 1 && cuotas <= 600)) throw errorUsuario_('DATOS', 'Escribe cuántas cuotas quedan por pagar.');
  }
  var banco = String(d.banco || '');
  if (banco && listas_().banco.indexOf(banco) === -1) throw errorUsuario_('DATOS', 'Elige un banco de la lista.');
  var datos = { tipo: tipo, entidad: entidad, concepto: concepto, cuota: cuota, cadaMeses: cada,
    proxima: proxima, cuotas: cuotas, banco: banco, notas: texto_(d.notas || '', 200) };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (d.id) {
      var x = buscarPorId_('financiero', 'Deudas y fijos', d.id);
      if (u.rol !== 'ADMIN') registrarCambio_(u, 'Deudas y fijos', x.id,
        [x.entidad, x.concepto, fmtEuro_(x.cuota), 'cada ' + x.cadaMeses + ' mes(es)', fmtFecha_(x.proxima), x.cuotas ? x.cuotas + ' cuotas' : ''],
        [entidad, concepto, fmtEuro_(cuota), 'cada ' + cada + ' mes(es)', fmtFecha_(proxima), cuotas ? cuotas + ' cuotas' : '']);
      actualizarFila_('financiero', 'Deudas y fijos', x._fila, datos);
      registrar_(u.id, 'Deuda/pago fijo editado', x.id);
      return { id: x.id };
    }
    var max = 0;
    leer_('financiero', 'Deudas y fijos').forEach(function (r) {
      var m = /^DF-(\d+)$/.exec(String(r.id)); if (m) max = Math.max(max, Number(m[1]));
    });
    datos.id = 'DF-' + ('0000' + (max + 1)).slice(-4);
    datos.ejemplo = 'No'; datos.archivado = 'No';
    anadir_('financiero', 'Deudas y fijos', datos);
    registrar_(u.id, 'Deuda/pago fijo nuevo', datos.id);
    return { id: datos.id };
  } finally { lock.releaseLock(); }
}

/** Archivar (nunca borrar) una deuda terminada o un pago fijo que ya no se paga. */
function accArchivarFijo_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = buscarPorId_('financiero', 'Deudas y fijos', d.id);
    actualizarFila_('financiero', 'Deudas y fijos', x._fila, { archivado: 'Sí' });
    registrar_(u.id, 'Deuda/pago fijo archivado', x.id);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

/** La Isa marca un pago como hecho. */
function accPagar_(u, d) {
  var fecha = parseISO_(d.fecha);
  if (!fecha || fecha.getTime() > Date.now() + 86400000) throw errorUsuario_('DATOS', 'La fecha del pago no es correcta.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = buscarPorId_('financiero', 'Pagos', d.id);
    actualizarFila_('financiero', 'Pagos', p._fila, { pagado: 'Sí', fechaPago: fecha });
    registrar_(u.id, 'Pago hecho', p.id + ' · ' + (p.dr || ''));
    return { id: p.id };
  } finally { lock.releaseLock(); }
}

function obraValida_(dr, permitirVacio) {
  dr = String(dr || '');
  if (!dr && permitirVacio) return '';
  var ok = leer_('ventas', 'Obras').some(function (o) { return o.dr === dr && !siNo_(o.archivado); });
  if (!ok) throw errorUsuario_('DATOS', 'Elige una obra de la lista.');
  return dr;
}

/** Nuevo cobro previsto (hito de pago del cliente). */
function accNuevoCobro_(u, d) {
  var dr = obraValida_(d.dr, false);
  var concepto = texto_(d.concepto, 120);
  if (concepto.length < 3) throw errorUsuario_('DATOS', 'Escribe el concepto (ej.: 2º hito, 30 %).');
  var previsto = Math.round(num_(d.importe) * 100) / 100;
  if (!(previsto > 0 && previsto < 10000000)) throw errorUsuario_('DATOS', 'Escribe el importe previsto.');
  var fecha = parseISO_(d.fecha);
  if (!fecha) throw errorUsuario_('DATOS', 'Pon la fecha prevista.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'CB-' + ('0000' + hoja_('financiero', 'Cobros').getLastRow()).slice(-5);
    anadir_('financiero', 'Cobros', { id: id, dr: dr, concepto: concepto, previsto: previsto, fechaPrevista: fecha, recibido: 0, notas: texto_(d.notas, 300), ejemplo: '', archivado: '' });
    registrar_(u.id, 'Cobro previsto', id + ' · ' + dr);
    return { id: id };
  } finally { lock.releaseLock(); }
}

function isoFecha_(v) { var d = v instanceof Date ? v : parseISO_(v); return d && !isNaN(d.getTime()) ? iso_(d) : ''; }

/** Plan de cobros: varios cobros previstos de una obra de una vez (todo o nada). */
function accNuevosCobros_(u, d) {
  var dr = obraValida_(d.dr, false);
  var lineas = Array.isArray(d.lineas) ? d.lineas.slice(0, 30) : [];
  var ok = [];
  lineas.forEach(function (l, i) {
    var concepto = texto_(l && l.concepto, 120), importe = Math.round(num_(l && l.importe) * 100) / 100, fecha = parseISO_(l && l.fecha);
    if (!concepto && !importe) return;   // línea vacía
    if (concepto.length < 3) throw errorUsuario_('DATOS', 'Línea ' + (i + 1) + ': escribe el concepto.');
    if (!(importe > 0 && importe < 10000000)) throw errorUsuario_('DATOS', 'Línea ' + (i + 1) + ': falta el importe.');
    if (!fecha) throw errorUsuario_('DATOS', 'Línea ' + (i + 1) + ': pon la fecha prevista.');
    ok.push({ concepto: concepto, importe: importe, fecha: fecha });
  });
  if (!ok.length) throw errorUsuario_('DATOS', 'Escribe al menos un cobro.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ids = ok.map(function (l) {
      var id = 'CB-' + ('0000' + hoja_('financiero', 'Cobros').getLastRow()).slice(-5);
      anadir_('financiero', 'Cobros', { id: id, dr: dr, concepto: l.concepto, previsto: l.importe, fechaPrevista: l.fecha, recibido: 0, notas: '', ejemplo: '', archivado: '' });
      return id;
    });
    registrar_(u.id, 'Plan de cobros', ids.length + ' cobros · ' + dr);
    return { n: ids.length, ids: ids };
  } finally { lock.releaseLock(); }
}

/** Nuevo pago a proveedor (factura recibida). */
/** Anula un cobro o un pago apuntado por error (por ejemplo, duplicado). No se borra: queda archivado con el motivo. */
function accAnularMovimiento_(u, d) {
  var hoja = d.tipo === 'cobro' ? 'Cobros' : d.tipo === 'pago' ? 'Pagos': '';
  if (!hoja) throw errorUsuario_('DATOS', 'No sé qué quieres anular.');
  var motivo = texto_(d.motivo, 200);
  if (motivo.length < 3) throw errorUsuario_('DATOS', 'Escribe el motivo (por ejemplo: duplicado).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = buscarPorId_('financiero', hoja, texto_(d.id, 20));
    if (!x || siNo_(x.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese apunte ya no está.');
    if (hoja === 'Pagos' && siNo_(x.pagado)) throw errorUsuario_('DATOS', 'Ese pago ya está marcado como pagado: no se puede anular.');
    if (hoja === 'Cobros' && num_(x.recibido) > 0) throw errorUsuario_('DATOS', 'Ese cobro ya tiene dinero recibido: no se puede anular.');
    actualizarFila_('financiero', hoja, x._fila, { archivado: 'Sí',
      notas: texto_((x.notas ? x.notas + ' | ' : '') + 'Anulado el ' + fmtFecha_(new Date()) + ' por ' + u.nombre + ': ' + motivo, 600) });
    registrar_(u.id, 'Anulado', x.id + ' · ' + motivo);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

/** 0.9.47: anula un impuesto apuntado por error. No se borra: queda archivado con el motivo (obligatorio).
 *  Si lo hace la Isa, queda en Cambios: a Fernando le sale en «Hoy necesita acción» y en ámbar en Cobros y pagos. */
function accAnularImpuesto_(u, d) {
  var motivo = texto_(d.motivo, 200);
  if (motivo.length < 3) throw errorUsuario_('DATOS', 'Escribe el motivo (por ejemplo: apuntado por error, ya estaba pagado).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = buscarPorId_('financiero', 'Impuestos', texto_(d.id, 20));
    if (!x || siNo_(x.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese impuesto ya no está.');
    if (siNo_(x.pagado)) throw errorUsuario_('DATOS', 'Ese impuesto ya está marcado como pagado: no se puede anular.');
    actualizarFila_('financiero', 'Impuestos', x._fila, { archivado: 'Sí',
      notas: texto_((x.notas ? x.notas + ' | ' : '') + 'Anulado el ' + fmtFecha_(new Date()) + ' por ' + u.nombre + ': ' + motivo, 600) });
    if (u.rol !== 'ADMIN') registrarCambio_(u, 'Impuestos', x.id,
      ['Pendiente: ' + x.concepto + (x.periodo ? ' · ' + x.periodo : '') + ' · ' + fmtEuro_(x.importe)], ['ANULADO. Motivo: ' + motivo]);
    registrar_(u.id, 'Impuesto anulado', x.id);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* NÓMINAS Y PAGAS EXTRA (0.9.48): lo que hay que pagar a cada persona */
/* cada mes. La Isa lo apunta con el PDF de AMS; sale en Pagos y en la */
/* caja. Lo que la Isa corrige o anula lo aprueba Fernando (Cambios).  */
/* ------------------------------------------------------------------ */
var TIPOS_SUELDO = ['Nómina', 'Paga extra', 'Finiquito', 'Otro'];

function mesValido_(m) {
  m = String(m || '');
  var x = m.match(/^(\d{4})-(\d{2})$/);
  if (!x || Number(x[2]) < 1 || Number(x[2]) > 12) throw errorUsuario_('DATOS', 'Elige el mes.');
  return m;
}
function finDeMes_(mes) {
  var y = Number(mes.slice(0, 4)), m = Number(mes.slice(5, 7));
  return iso_(new Date(y, m, 0, 12));
}
function mesTexto_(mes) { return String(mes || '').slice(5, 7) + '/' + String(mes || '').slice(0, 4); }
function mesAnterior_(mes) {
  var y = Number(mes.slice(0, 4)), m = Number(mes.slice(5, 7)) - 1;
  if (m === 0) { m = 12; y--; }
  return y + '-' + ('0' + m).slice(-2);
}
function sueldosActivos_() {
  return leer_('financiero', 'Sueldos').filter(function (x) { return x.id && !siNo_(x.archivado); }).map(function (x) {
    var mes = String(x.mes || '');
    if (esFecha_(x.mes)) mes = Utilities.formatDate(x.mes, ZONA, 'yyyy-MM');
    return { id: x.id, mes: mes, usuario: String(x.usuario || ''), nombre: x.nombre || '', tipo: x.tipo || 'Nómina',
      importe: num_(x.importe), coste: x.coste === '' || x.coste === null ? null : num_(x.coste),
      adelantado: num_(x.adelantado), falta: Math.round((num_(x.importe) - num_(x.adelantado)) * 100) / 100,
      iso: iso_(x.vence), vence: fmtFecha_(x.vence), real: siNo_(x.real), pagado: siNo_(x.pagado), fechaPago: fmtFecha_(x.fechaPago), notas: x.notas || '', _fila: x._fila };
  });
}
/** Pendientes de pagar (para Pagos, la caja y el panel). */
function sueldosPendientes_() {
  return sueldosActivos_().filter(function (x) { return !x.pagado && x.falta > 0; });
}

function accSueldos_(u, d) {
  var hoy = iso_(new Date()), mesHoy = hoy.slice(0, 7);
  var gente = usuarios_().filter(function (x) { return x.activo; }).map(function (x) { return { id: x.id, nombre: x.nombre }; });
  var todos = sueldosActivos_();
  // Resumen de los últimos 6 meses: lo que se paga (neto) y lo que cuesta a la empresa
  var meses = [], m = mesHoy;
  for (var i = 0; i < 6; i++) { meses.push(m); m = mesAnterior_(m); }
  var futuros = todos.map(function (x) { return x.mes; }).filter(function (mm, k, a) { return mm > mesHoy && a.indexOf(mm) === k; }).sort().reverse();
  var mesesResumen = futuros.concat(meses);
  var resumen = mesesResumen.map(function (mm) {
    var l = todos.filter(function (x) { return x.mes === mm; });
    var r2 = function (v) { return Math.round(v * 100) / 100; };
    return { mes: mm, texto: mesTexto_(mm), apuntes: l.length,
      neto: r2(l.reduce(function (t, x) { return t + x.importe; }, 0)),
      coste: r2(l.reduce(function (t, x) { return t + (x.coste === null ? 0 : x.coste); }, 0)),
      sinCoste: l.filter(function (x) { return x.coste === null; }).length,
      previstas: l.filter(function (x) { return !x.real; }).length,
      pendiente: r2(l.filter(function (x) { return !x.pagado; }).reduce(function (t, x) { return t + x.falta; }, 0)) };
  });
  var limpio = function (x) { var y = {}; Object.keys(x).forEach(function (k) { if (k !== '_fila') y[k] = x[k]; }); y.mesTexto = mesTexto_(x.mes); y.vencido = !x.pagado && !!x.iso && x.iso < hoy; return y; };
  return {
    personas: gente, tipos: TIPOS_SUELDO, mesHoy: mesHoy, resumen: resumen,
    pendientes: todos.filter(function (x) { return !x.pagado; }).sort(function (a, b) { return a.iso < b.iso ? -1 : 1; }).map(limpio),
    pagados: todos.filter(function (x) { return x.pagado && x.mes >= meses[2]; }).sort(function (a, b) { return a.mes < b.mes ? 1 : -1; }).map(limpio)
  };
}

/** Apuntar una nómina o paga extra nueva, o corregir una pendiente (con id). */
function accGuardarSueldo_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var importe = Math.round(num_(d.importe) * 100) / 100;
    if (!(importe > 0 && importe < 1000000)) throw errorUsuario_('DATOS', 'Escribe el importe a pagar (neto, el que sale en la nómina).');
    var coste = d.coste === undefined || d.coste === null || String(d.coste).trim() === '' ? '' : Math.round(num_(d.coste) * 100) / 100;
    if (coste !== '' && !(coste >= importe && coste < 1000000)) throw errorUsuario_('DATOS', 'El coste para la empresa tiene que ser igual o mayor que el neto (o déjalo vacío).');
    if (d.id) {
      var x = buscarPorId_('financiero', 'Sueldos', texto_(d.id, 20));
      if (siNo_(x.archivado) || siNo_(x.pagado)) throw errorUsuario_('DATOS', 'Ya está pagada o anulada: no se puede cambiar.');
      if (importe < num_(x.adelantado)) throw errorUsuario_('DATOS', 'Ya se han adelantado ' + fmtEuro_(num_(x.adelantado)) + ': el importe no puede ser menor.');
      var vence2 = d.vence ? parseISO_(d.vence) : x.vence;
      if (!vence2) throw errorUsuario_('DATOS', 'Pon la fecha de pago.');
      var antes = [fmtEuro_(x.importe), x.coste === '' ? 'sin coste' : fmtEuro_(x.coste), fmtFecha_(x.vence)];
      var despues = [fmtEuro_(importe), coste === '' ? 'sin coste' : fmtEuro_(coste), fmtFecha_(vence2)];
      // Poner el importe real a una previsión es el trabajo normal de la Isa; cambiar uno ya confirmado lo aprueba Fernando.
      if (u.rol !== 'ADMIN' && siNo_(x.real)) registrarCambio_(u, 'Nóminas', x.id, antes, despues);
      actualizarFila_('financiero', 'Sueldos', x._fila, { importe: importe, coste: coste, vence: vence2, real: 'Sí',
        notas: texto_((x.notas ? x.notas + ' | ' : '') + (siNo_(x.real) ? 'Corregido' : 'Importe real puesto') + ' el ' + fmtFecha_(new Date()) + ' por ' + u.nombre + ' (antes: ' + antes.join(', ') + ')', 600) });
      registrar_(u.id, 'Nómina corregida', x.id);
      return { id: x.id };
    }
    var mes = mesValido_(d.mes);
    var p = usuarios_().filter(function (y) { return y.id === String(d.usuario || '') && y.activo; })[0];
    if (!p) throw errorUsuario_('DATOS', 'Elige la persona.');
    var tipo = TIPOS_SUELDO.indexOf(d.tipo) !== -1 ? d.tipo : '';
    if (!tipo) throw errorUsuario_('DATOS', 'Elige si es nómina, paga extra, finiquito u otro.');
    if (tipo !== 'Otro' && sueldosActivos_().some(function (y) { return y.usuario === p.id && y.mes === mes && y.tipo === tipo; }))
      throw errorUsuario_('DATOS', p.nombre + ' ya tiene ' + tipo.toLowerCase() + ' de ' + mesTexto_(mes) + '. Si está mal, corrígela en la lista.');
    var vence = d.vence ? parseISO_(d.vence) : parseISO_(finDeMes_(mes));
    if (!vence) throw errorUsuario_('DATOS', 'Pon la fecha de pago.');
    var id = 'SU-' + ('0000' + hoja_('financiero', 'Sueldos').getLastRow()).slice(-5);
    anadir_('financiero', 'Sueldos', { id: id, mes: mes, usuario: p.id, nombre: p.nombre, tipo: tipo, importe: importe, coste: coste,
      vence: vence, real: d.prevision ? 'No' : 'Sí', pagado: 'No', fechaPago: '', notas: texto_(d.notas || '', 200), archivado: 'No' });
    registrar_(u.id, 'Nómina apuntada', id + ' · ' + mes);
    return { id: id };
  } finally { lock.releaseLock(); }
}

function accPagarSueldo_(u, d) {
  var fecha = d.fecha ? parseISO_(d.fecha) : parseISO_(iso_(new Date()));
  if (!fecha || fecha.getTime() > Date.now() + 86400000) throw errorUsuario_('DATOS', 'La fecha del pago no es correcta.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ids = d.ids && d.ids.length ? d.ids.slice(0, 60) : [d.id];
    var hechos = 0;
    ids.forEach(function (id) {
      var x = buscarPorId_('financiero', 'Sueldos', texto_(id, 20));
      if (siNo_(x.archivado) || siNo_(x.pagado)) return;
      actualizarFila_('financiero', 'Sueldos', x._fila, { pagado: 'Sí', fechaPago: fecha });
      hechos++;
    });
    registrar_(u.id, 'Nóminas pagadas', String(hechos));
    return { pagados: hechos };
  } finally { lock.releaseLock(); }
}

/** Previsión: para cada persona, la última nómina apuntada se repite en los próximos meses (hasta 6 desde este).
 *  Salen como «Previsión» en los pagos y la caja; cuando llega el PDF de AMS, la Isa pone el importe real. */
function accPreverSueldos_(u, d) {
  var meses = Math.min(12, Math.max(1, Number(d.meses) || 6));
  var mesHoy = iso_(new Date()).slice(0, 7), todos = sueldosActivos_();
  var activos = {}; usuarios_().forEach(function (y) { if (y.activo) activos[y.id] = y; });
  var ultima = {};
  todos.filter(function (x) { return x.tipo === 'Nómina' && activos[x.usuario]; }).forEach(function (x) {
    var y = ultima[x.usuario];
    if (!y || x.mes > y.mes || (x.mes === y.mes && x.real && !y.real)) ultima[x.usuario] = x;
  });
  if (!Object.keys(ultima).length) throw errorUsuario_('DATOS', 'Primero apunta la nómina de cada persona de un mes (con el PDF de AMS). Luego la app la repite en los meses siguientes.');
  var lista = [], m = mesHoy;
  for (var i = 0; i < meses; i++) { lista.push(m); var yy = Number(m.slice(0, 4)), mm = Number(m.slice(5, 7)) + 1; if (mm === 13) { mm = 1; yy++; } m = yy + '-' + ('0' + mm).slice(-2); }
  var creadas = 0, yaEstaban = 0;
  Object.keys(ultima).forEach(function (uid) {
    var base = ultima[uid];
    lista.forEach(function (mes) {
      if (mes <= base.mes) return;
      if (todos.some(function (y) { return y.usuario === uid && y.mes === mes && y.tipo === 'Nómina'; })) { yaEstaban++; return; }
      accGuardarSueldo_(u, { usuario: uid, mes: mes, tipo: 'Nómina', importe: base.importe, coste: base.coste === null ? '' : base.coste, prevision: true,
        notas: 'Previsión (copiada de ' + mesTexto_(base.mes) + ')' });
      creadas++;
    });
  });
  // 0.9.58: pagas extra de junio y diciembre: se repite entera la última paga extra de cada persona
  var ultimaPaga = {};
  todos.filter(function (x) { return x.tipo === 'Paga extra' && activos[x.usuario]; }).forEach(function (x) {
    var y = ultimaPaga[x.usuario];
    if (!y || x.mes > y.mes || (x.mes === y.mes && x.real && !y.real)) ultimaPaga[x.usuario] = x;
  });
  Object.keys(ultimaPaga).forEach(function (uid) {
    var base = ultimaPaga[uid];
    lista.forEach(function (mes) {
      if (mes <= base.mes || ['06', '12'].indexOf(mes.slice(5, 7)) === -1) return;
      if (todos.some(function (y) { return y.usuario === uid && y.mes === mes && y.tipo === 'Paga extra'; })) { yaEstaban++; return; }
      accGuardarSueldo_(u, { usuario: uid, mes: mes, tipo: 'Paga extra', importe: base.importe, coste: base.coste === null ? '' : base.coste, prevision: true,
        notas: 'Previsión (paga extra entera, copiada de ' + mesTexto_(base.mes) + ')' });
      creadas++;
    });
  });
  registrar_(u.id, 'Previsión de nóminas', creadas + ' creadas');
  return { creadas: creadas, yaEstaban: yaEstaban };
}

/** 0.9.58: adelanto a cuenta de la paga extra. Se va sumando en «Adelantado»; en la paga se paga solo la diferencia. */
function accAdelantoSueldo_(u, d) {
  var importe = Math.round(num_(d.importe) * 100) / 100;
  if (!(importe > 0 && importe < 100000)) throw errorUsuario_('DATOS', 'Escribe cuánto se ha adelantado.');
  var fecha = d.fecha ? parseISO_(d.fecha) : parseISO_(iso_(new Date()));
  if (!fecha || fecha.getTime() > Date.now() + 86400000) throw errorUsuario_('DATOS', 'La fecha del adelanto no es correcta.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = buscarPorId_('financiero', 'Sueldos', texto_(d.id, 20));
    if (siNo_(x.archivado) || siNo_(x.pagado)) throw errorUsuario_('DATOS', 'Ya está pagada o anulada.');
    // 0.9.67: también adelantos a cuenta de la nómina del mes (y de cualquier otro pago de sueldo)
    var nuevo = Math.round((num_(x.adelantado) + importe) * 100) / 100;
    if (nuevo > num_(x.importe) + 0.001) throw errorUsuario_('DATOS', 'Con este adelanto se pasaría de lo que hay que pagar (' + fmtEuro_(x.importe) + '). Ya lleva adelantado ' + fmtEuro_(num_(x.adelantado)) + '.');
    actualizarFila_('financiero', 'Sueldos', x._fila, { adelantado: nuevo,
      notas: texto_((x.notas ? x.notas + ' | ' : '') + 'Adelanto de ' + (x.tipo === 'Nómina' ? 'nómina' : x.tipo.toLowerCase()) + ' de ' + fmtEuro_(importe) + ' el ' + fmtFecha_(fecha) + ' (' + u.nombre + ')', 600) });
    registrar_(u.id, 'Adelanto de ' + x.tipo.toLowerCase(), x.id);
    return { id: x.id, adelantado: nuevo, falta: Math.round((num_(x.importe) - nuevo) * 100) / 100 };
  } finally { lock.releaseLock(); }
}

/** Anular una nómina apuntada por error: motivo obligatorio; si lo hace la Isa, Fernando lo aprueba. */
function accAnularSueldo_(u, d) {
  var motivo = texto_(d.motivo, 200);
  if (motivo.length < 3) throw errorUsuario_('DATOS', 'Escribe el motivo (por ejemplo: apuntada dos veces).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = buscarPorId_('financiero', 'Sueldos', texto_(d.id, 20));
    if (siNo_(x.archivado)) throw errorUsuario_('NO_EXISTE', 'Ya estaba anulada.');
    if (siNo_(x.pagado)) throw errorUsuario_('DATOS', 'Ya está pagada: no se puede anular.');
    actualizarFila_('financiero', 'Sueldos', x._fila, { archivado: 'Sí',
      notas: texto_((x.notas ? x.notas + ' | ' : '') + 'Anulado el ' + fmtFecha_(new Date()) + ' por ' + u.nombre + ': ' + motivo, 600) });
    if (u.rol !== 'ADMIN') registrarCambio_(u, 'Nóminas', x.id, ['Pendiente: ' + x.tipo + ' de ' + x.nombre + ' · ' + fmtEuro_(x.importe)], ['ANULADA. Motivo: ' + motivo]);
    registrar_(u.id, 'Nómina anulada', x.id);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

/** Corrige un cobro o un pago todavía pendiente (obra, proveedor, concepto, importe, fecha). */
function accEditarMovimiento_(u, d) {
  var esCobro = d.tipo === 'cobro';
  if (!esCobro && d.tipo !== 'pago') throw errorUsuario_('DATOS', 'No sé qué quieres corregir.');
  var hoja = esCobro ? 'Cobros' : 'Pagos';
  var dr = obraValida_(d.dr, !esCobro);
  var concepto = texto_(d.concepto, 120);
  var importe = Math.round(num_(d.importe) * 100) / 100;
  if (!(importe > 0 && importe < 10000000)) throw errorUsuario_('DATOS', 'Escribe el importe.');
  var fecha = parseISO_(d.fecha);
  if (!fecha) throw errorUsuario_('DATOS', 'Pon la fecha.');
  var cambios;
  if (esCobro) cambios = { dr: dr, concepto: concepto, previsto: importe, fechaPrevista: fecha };
  else {
    var proveedor = texto_(d.proveedor, 80);
    if (proveedor.length < 2) throw errorUsuario_('DATOS', 'Escribe el proveedor.');
    cambios = { dr: dr, proveedor: proveedor, concepto: concepto, importe: importe, vence: fecha };
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = buscarPorId_('financiero', hoja, texto_(d.id, 20));
    if (!x || siNo_(x.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese apunte ya no está.');
    if (!esCobro && siNo_(x.pagado)) throw errorUsuario_('DATOS', 'Ese pago ya está pagado: no se puede cambiar.');
    if (esCobro && num_(x.recibido) > 0) throw errorUsuario_('DATOS', 'Ese cobro ya tiene dinero recibido: no se puede cambiar.');
    cambios.notas = texto_((x.notas ? x.notas + ' | ' : '') + 'Corregido el ' + fmtFecha_(new Date()) + ' por ' + u.nombre + ' (antes: ' +
      (esCobro ? num_(x.previsto) : x.proveedor + ', ' + num_(x.importe)) + ' €' + ')', 600);
    if (u.rol !== 'ADMIN') registrarCambio_(u, hoja, x.id,
      esCobro ? [x.dr, x.concepto, fmtEuro_(x.previsto), fmtFecha_(x.fechaPrevista)] : [x.proveedor, x.dr, x.concepto, fmtEuro_(x.importe), fmtFecha_(x.vence)],
      esCobro ? [dr, concepto, fmtEuro_(importe), fmtFecha_(fecha)] : [cambios.proveedor, dr, concepto, fmtEuro_(importe), fmtFecha_(fecha)]);
    actualizarFila_('financiero', hoja, x._fila, cambios);
    registrar_(u.id, 'Corregido', x.id);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

// ---------- Cambios de la Isa que Fernando aprueba ----------
function fmtEuro_(n) {
  var v = Math.round(num_(n) * 100) / 100, neg = v < 0, p = Math.abs(v).toFixed(2).split('.');
  return (neg ? '-' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + p[1] + ' €';
}

/** Apunta qué cambió (solo los datos que cambian) para que Fernando lo vea en otro color y lo apruebe. */
function registrarCambio_(u, hoja, ref, antes, despues) {
  var a = [], b = [];
  for (var i = 0; i < Math.max(antes.length, despues.length); i++) {
    var x = String(antes[i] === undefined || antes[i] === null ? '' : antes[i]), y = String(despues[i] === undefined || despues[i] === null ? '' : despues[i]);
    if (x !== y) { a.push(x || '—'); b.push(y || '—'); }
  }
  if (!a.length) return;
  var id = 'CA-' + ('0000' + hoja_('financiero', 'Cambios').getLastRow()).slice(-5);
  anadir_('financiero', 'Cambios', { id: id, fecha: new Date(), usuario: u.nombre, hoja: hoja, ref: ref,
    antes: texto_(a.join(' · '), 600), despues: texto_(b.join(' · '), 600), aprobado: 'No', fechaAprobado: '' });
}

function cambiosPendientes_() {
  return leer_('financiero', 'Cambios').filter(function (c) { return c.id && !siNo_(c.aprobado); }).map(function (c) {
    return { id: c.id, fecha: fmtFecha_(c.fecha), usuario: c.usuario, hoja: c.hoja, ref: c.ref, antes: c.antes, despues: c.despues };
  });
}

function accAprobarCambio_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ids = d.todosDe ? cambiosPendientes_().filter(function (c) { return c.ref === d.todosDe; }).map(function (c) { return c.id; }) : [texto_(d.id, 20)];
    ids.forEach(function (id) {
      var c = buscarPorId_('financiero', 'Cambios', id);
      actualizarFila_('financiero', 'Cambios', c._fila, { aprobado: 'Sí', fechaAprobado: new Date() });
    });
    registrar_(u.id, 'Cambio aprobado', ids.join(', '));
    return { aprobados: ids.length };
  } finally { lock.releaseLock(); }
}

function accNuevoPago_(u, d) {
  var dr = obraValida_(d.dr, true);
  var proveedor = texto_(d.proveedor, 80);
  if (proveedor.length < 2) throw errorUsuario_('DATOS', 'Escribe el proveedor.');
  var concepto = texto_(d.concepto, 120);
  var importe = Math.round(num_(d.importe) * 100) / 100;
  if (!(importe > 0 && importe < 10000000)) throw errorUsuario_('DATOS', 'Escribe el importe de la factura.');
  var vence = parseISO_(d.fecha);
  if (!vence) throw errorUsuario_('DATOS', 'Pon la fecha de vencimiento.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'PG-' + ('0000' + hoja_('financiero', 'Pagos').getLastRow()).slice(-5);
    anadir_('financiero', 'Pagos', { id: id, dr: dr, proveedor: proveedor, concepto: concepto, importe: importe, vence: vence, pagado: 'No', notas: texto_(d.notas, 300), ejemplo: '', archivado: '' });
    registrar_(u.id, 'Pago previsto', id + ' · ' + (dr || 'general'));
    return { id: id };
  } finally { lock.releaseLock(); }
}

/* ================================================================== */
/* TÉCNICA (Fabíola): fichas de obra                                   */
/* ================================================================== */

function accObras_(u) {
  var obras = leer_('ventas', 'Obras').filter(function (o) { return o.dr && !siNo_(o.archivado); });
  var gasto = {};
  leer_('produccion', 'Compras').forEach(function (c) { if (!siNo_(c.archivado) && c.importe !== '') gasto[c.dr] = (gasto[c.dr] || 0) + num_(c.importe); });
  var costes = costesObras_();
  var tel = {};
  leer_('ventas', 'Clientes').forEach(function (c) { if (c.id) tel[c.id] = c.telefono || ''; });
  var proy = {}; leer_('ventas', 'Proyectos').forEach(function (p) { if (p.dr) proy[p.dr] = p.estado || ''; });
  var entFilas = leer_('ventas', 'Entregables');
  var pideTec = {}; peticionesAbiertas_('TECNICA').forEach(function (x) { pideTec[x.dr] = true; });
  var catTec = {}; leer_('ventas', 'TrabajoTecnico').forEach(function (t) { if (t.dr) catTec[t.dr] = t.categoria || ''; });
  return {
    obras: obras.map(function (o) {
      return {
        dr: o.dr, cliente: o.cliente || '', direccion: o.direccion || '', barrio: o.barrio || '', tipo: o.tipo || '',
        oficios: o.oficios || '', estado: o.estado || '', firma: iso_(o.firma), inicio: iso_(o.inicio), fin: iso_(o.fin),
        avance: o.avance === '' ? '' : num_(o.avance), horasPrev: o.horasPrev === '' ? '' : num_(o.horasPrev),
        presupuesto: o.presupuesto === '' ? '' : num_(o.presupuesto), costePrev: o.costePrev === '' ? '' : num_(o.costePrev),
        notas: o.notas || '', carpeta: o.carpeta || '', ejemplo: siNo_(o.ejemplo), telefono: tel[o.idCliente] || '',
        gasto: Math.round(((gasto[o.dr] || 0) + num_(o.otrosGastos)) * 100) / 100,
        costes: costes[o.dr] || { compras: 0, facturas: 0, horas: 0, horasEur: 0, otros: 0, total: 0 },
        margen: margenObra_(o, costes[o.dr]),
        catTec: catTec[o.dr] || 'Proyecto', mejora: esMejoraTaller_(o), pideTecnica: !!pideTec[o.dr], proyEstado: proy[o.dr] || '', pctProyecto: (function (e) { return e.empezado ? e.total : null; })(entregablesDe_(o.dr, entFilas)), urgencia: /^(URGENCIA|REPROCESO)\b/i.test(String(o.tipo || ''))   // 0.9.94
      };
    }).map(function (x) {
      if (u && u.rol === 'PRODUCCION') {   // el Edson: sin importe del presupuesto ni margen (decidido el 06/12/2026)
        var coste = x.costePrev === '' ? 0 : x.costePrev;
        x.pctGasto = coste > 0 ? Math.round(x.gasto / coste * 100) : null;
        delete x.presupuesto; delete x.costePrev; delete x.notas; delete x.costes; delete x.margen;
      }
      return x;
    }),
    siguiente: siguienteDR_()
  };
}

/* Último número DR ya usado fuera de la app (carpetas de Drive creadas a mano). */
var DR_YA_USADOS = { 2026: 3 };

/**
 * Siguiente código DR del año en curso (decidido por Fernando el 06/12/2026:
 * DR-2026 hasta el 31/12 y DR-2027 desde el 1/1). Mira obras y leads, archivados incluidos.
 */
function siguienteDR_() {
  var anio = Number(iso_(new Date()).slice(0, 4));
  var max = DR_YA_USADOS[anio] || 0;
  var mirar = function (lista) {
    lista.forEach(function (o) {
      var m = String(o.dr).match(/^DR-(\d{4})-(\d{3})$/);
      if (m && Number(m[1]) === anio) max = Math.max(max, Number(m[2]));
    });
  };
  mirar(leer_('ventas', 'Obras'));
  mirar(leer_('ventas', 'Leads'));
  return 'DR-' + anio + '-' + ('00' + (max + 1)).slice(-3);
}

/** Guarda el teléfono en la ficha del cliente (pestaña Clientes); la crea si la obra no tenía. Devuelve el ID. */
function telefonoCliente_(obra, nombre, telefono, datos) {
  telefono = texto_(telefono, 30);
  var id = obra.idCliente || '';
  var c = id ? leer_('ventas', 'Clientes').filter(function (x) { return x.id === id; })[0] : null;
  if (c) { actualizarFila_('ventas', 'Clientes', c._fila, { telefono: telefono }); return id; }
  if (!telefono) return id;
  return nuevoCliente_({ nombre: nombre, telefono: telefono, email: '', zona: datos.barrio || datos.direccion || '', origen: '', alta: parseISO_(iso_(new Date())) });
}

/** La Fabíola crea o edita una ficha de obra. Nunca se borra: se puede archivar desde la hoja. */
function accGuardarObra_(u, d) {
  var esAdmin = u.rol === 'ADMIN';
  if (!esAdmin && !d.dr) throw errorUsuario_('SIN_PERMISO', 'Las obras nuevas las crea Fernando desde Ventas.');
  if (!esAdmin) {   // decidido el 06/12/2026: la Fabíola no cambia los datos del cliente
    var actual = leer_('ventas', 'Obras').filter(function (x) { return x.dr === d.dr && !siNo_(x.archivado); })[0];
    if (!actual) throw errorUsuario_('DATOS', 'No encuentro esa obra. Pulsa Actualizar.');
    // y desde el mismo día: estado, fechas, horas, costes y presupuesto los decide Fernando en la reunión con el Edson
    throw errorUsuario_('SIN_PERMISO', 'La ficha de la obra la cambia Fernando. Tú rellenas "Proyecto técnico" y "Materiales".');
  }
  var cliente = texto_(d.cliente, 120);
  if (cliente.length < 3) throw errorUsuario_('DATOS', 'Escribe el cliente como "Apellidos, Nombre".');
  var estados = listas_().estadoObra;
  var estado = String(d.estado || '');
  if (estados.indexOf(estado) === -1) throw errorUsuario_('DATOS', 'Elige el estado de la obra.');
  var fecha = function (v, nombre) {
    if (!v) return '';
    var f = parseISO_(v); if (!f) throw errorUsuario_('DATOS', 'La fecha de ' + nombre + ' no es correcta.'); return f;
  };
  var numero = function (v, max, nombre) {
    if (v === '' || v === null || v === undefined) return '';
    var n = num_(v); if (n < 0 || n > max) throw errorUsuario_('DATOS', 'Revisa ' + nombre + '.'); return n;
  };
  var datos = {
    cliente: cliente, direccion: texto_(d.direccion, 160), barrio: texto_(d.barrio, 60), tipo: texto_(d.tipo, 60),
    oficios: texto_(d.oficios, 200), estado: estado,
    firma: fecha(d.firma, 'firma'), inicio: fecha(d.inicio, 'inicio'), fin: fecha(d.fin, 'fin previsto'),
    avance: numero(d.avance, 100, 'el % de avance'), horasPrev: numero(d.horasPrev, 100000, 'las horas previstas'),
    presupuesto: numero(d.presupuesto, 10000000, 'el importe del presupuesto'), costePrev: numero(d.costePrev, 10000000, 'el coste previsto'),
    notas: texto_(d.notas, 500)
  };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var obras = leer_('ventas', 'Obras');
    if (d.dr) {
      var o = null;
      for (var i = 0; i < obras.length; i++) if (obras[i].dr === d.dr && !siNo_(obras[i].archivado)) o = obras[i];
      if (!o) throw errorUsuario_('DATOS', 'No encuentro esa obra. Pulsa Actualizar.');
      if (esAdmin && d.telefono !== undefined) datos.idCliente = telefonoCliente_(o, cliente, d.telefono, datos);
      actualizarFila_('ventas', 'Obras', o._fila, datos);
      registrar_(u.id, 'Ficha de obra editada', o.dr);
      return { dr: o.dr };
    }
    var dr = siguienteDR_();
    datos.dr = dr; datos.ejemplo = ''; datos.archivado = '';
    if (d.telefono !== undefined) datos.idCliente = telefonoCliente_({}, cliente, d.telefono, datos);
    anadir_('ventas', 'Obras', datos);
    registrar_(u.id, 'Ficha de obra nueva', dr);
    return { dr: dr };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* VENTAS (solo Fernando): leads, visitas, presupuestos y seguimiento  */
/* ------------------------------------------------------------------ */

var ESTADOS_LEAD = ['Lead', 'Visita agendada', 'Visita hecha', 'Proyecto', 'Presupuesto enviado', 'En espera', 'Ganado', 'Perdido'];
/** "Recomendado" u "Otro" + el detalle → "Recomendado (Nombre)", "Otro (Feria de Alicante)". */
function origenLeadForm_(origen, detalle) {
  var o = texto_(origen, 60).replace(/\s*\(.*\)\s*$/, '');
  var q = texto_(detalle || '', 50).replace(/[()]/g, '');
  return (o === 'Recomendado' || o === 'Otro') && q ? o + ' (' + q + ')' : o;
}
var ORIGENES_LEAD = ['Kubik', 'DAMI', 'Web / landing page', 'Recomendado', 'Instagram', 'Facebook', 'Google', 'Cliente anterior', 'Otro'];
var MOTIVO_LEJOS = 'Más de 50 km (no compensa el viaje)';
var MOTIVOS_PERDIDO = ['Precio', MOTIVO_LEJOS, 'No contesta', 'Se va con otro', 'Lo deja para más adelante', 'No era viable', 'Otro'];
var SEGUIMIENTO_DIAS = [2, 7, 15];   // llamadas tras enviar el presupuesto (regla de negocio)
var DIAS_PERDIDO = 30;               // 30 días sin respuesta = proponer perdido
var HOJA_LEADS_ANTIGUA = '1IQoNe5GndH8jy-RsVrzEzLjiN7RPhs5fPHqjGGLFqqc'; // Control_Leads_Ventas_DALAGO (solo lectura)

/** Próxima llamada de seguimiento, o la próxima acción que puso Fernando. */
function tocaLead_(l, hoy) {
  var r = { fecha: '', que: '', perdidoPropuesto: false };
  if (l.estado === 'Presupuesto enviado' && iso_(l.fechaEnvio)) {
    var envio = iso_(l.fechaEnvio);
    var hechas = Math.max(0, Math.round(num_(l.llamadas)));
    if (hechas < SEGUIMIENTO_DIAS.length) {
      r.fecha = sumarDias_(envio, SEGUIMIENTO_DIAS[hechas]);
      r.que = 'Llamada de seguimiento ' + (hechas + 1) + ' de ' + SEGUIMIENTO_DIAS.length + ' (presupuesto)';
    }
    if (sumarDias_(envio, DIAS_PERDIDO) <= hoy) r.perdidoPropuesto = true;
  }
  // 0.9.31: si Fernando ha puesto una próxima acción con fecha (p. ej. "reunión el lunes"), manda ella, no la llamada automática;
  // y mientras esa fecha no haya pasado, no se propone dar el lead por perdido.
  var manual = iso_(l.proximaFecha);
  if (manual) { r.fecha = manual; r.que = l.proxima || 'Próxima acción'; if (manual >= hoy) r.perdidoPropuesto = false; }
  return r;
}

function leadParaPantalla_(l, hoy) {
  var t = tocaLead_(l, hoy);
  return {
    dr: l.dr, alta: fmtFecha_(l.alta), altaISO: iso_(l.alta), nombre: l.nombre || '', telefono: l.telefono || '', email: l.email || '',
    origen: l.origen || '', servicio: l.servicio || '', zona: l.zona || '', valor: num_(l.valor), estado: l.estado || 'Lead',
    fechaVisita: iso_(l.fechaVisita), fechaEnvio: iso_(l.fechaEnvio), importe: num_(l.importe), llamadas: Math.round(num_(l.llamadas)),
    proxima: l.proxima || '', proximaFecha: iso_(l.proximaFecha), motivo: l.motivo || '', observaciones: l.observaciones || '',
    fechaCierre: iso_(l.fechaCierre), toca: t.fecha, tocaTexto: t.fecha ? fmtFecha_(parseISO_(t.fecha)) : '', tocaQue: t.que,
    perdidoPropuesto: t.perdidoPropuesto, obraCreada: false
  };
}

/* Orden de la lista de leads (0.9.28, decidido por Fernando el 09/12/2026): primero los presupuestos enviados
   (lo más cerca de cobrar), luego el resto por lo avanzado que va; dentro de cada estado, el más reciente arriba. */
var ORDEN_LEAD = { 'Presupuesto enviado': 0, 'En espera': 1, 'Proyecto': 2, 'Visita hecha': 3, 'Visita agendada': 4, 'Lead': 5, 'Ganado': 6, 'Perdido': 7 };
function ordenLeads_(a, b) {
  var pa = ORDEN_LEAD[a.estado] !== undefined ? ORDEN_LEAD[a.estado] : 5, pb = ORDEN_LEAD[b.estado] !== undefined ? ORDEN_LEAD[b.estado] : 5;
  if (pa !== pb) return pa - pb;
  var fa = a.fechaEnvio || a.altaISO || '', fb = b.fechaEnvio || b.altaISO || '';
  return fa < fb ? 1 : fa > fb ? -1 : 0;
}

/** Pantalla de Ventas: leads, "hoy toca llamar" y resumen (embudo, cierre, origen, motivos). */
function accVentas_() {
  var hoy = iso_(new Date());
  var mes = hoy.slice(0, 7);
  var obras = leer_('ventas', 'Obras');
  var drObras = {}; obras.forEach(function (o) { drObras[o.dr] = true; });
  var todos = leer_('ventas', 'Leads').filter(function (l) { return l.dr && !siNo_(l.archivado); });
  var pdfsPorDr = {};
  leer_('ventas', 'Presupuestos').filter(function (x) { return x.dr && !siNo_(x.archivado); }).forEach(function (x) {
    var k = claveTipo_(x.tipo).split('|');
    (pdfsPorDr[x.dr] = pdfsPorDr[x.dr] || []).push({ tipo: k[0] === 'firmado' ? 'Presupuesto firmado' : 'Lista de ejecución', grupo: k[1], url: x.url, subido: fmtFecha_(x.subido) });
  });
  var totalPart = {};
  leer_('produccion', 'Partidas').filter(function (p) { return !siNo_(p.archivado); }).forEach(function (p) { totalPart[p.dr] = (totalPart[p.dr] || 0) + num_(p.importe); });
  var leads = todos.map(function (l) {
    var x = leadParaPantalla_(l, hoy); x.obraCreada = !!drObras[l.dr];
    x.totalPartidas = totalPart[l.dr] ? Math.round(totalPart[l.dr] * 100) / 100 : 0;   // para proponer el importe al ganarlo
    x.pdfs = pdfsPorDr[l.dr] || [];
    return x;
  });
  var abiertos = leads.filter(function (l) { return l.estado !== 'Ganado' && l.estado !== 'Perdido'; });
  var hoyToca = abiertos.filter(function (l) { return (l.toca && l.toca <= hoy) || l.perdidoPropuesto; })
    .sort(function (a, b) { return (a.toca || '9') < (b.toca || '9') ? -1 : 1; });
  var embudo = ESTADOS_LEAD.map(function (e) {
    var ls = leads.filter(function (l) { return l.estado === e; });
    return { estado: e, cantidad: ls.length, valor: ls.reduce(function (t, l) { return t + (l.importe || l.valor); }, 0) };
  });
  var ganados = leads.filter(function (l) { return l.estado === 'Ganado'; });
  var perdidos = leads.filter(function (l) { return l.estado === 'Perdido'; });
  var delMes = function (l, k) { return String(l[k] || '').slice(0, 7) === mes; };
  var conVisita = leads.filter(function (l) { return l.fechaVisita && l.fechaVisita <= hoy; });
  var origenes = {};
  leads.forEach(function (l) {
    var o = String(l.origen || 'Sin origen').replace(/\s*\(.*\)\s*$/, '');   // "Recomendado (Juan)" cuenta como Recomendado
    origenes[o] = origenes[o] || { origen: o, total: 0, ganados: 0, perdidos: 0 };
    origenes[o].total++;
    if (l.estado === 'Ganado') origenes[o].ganados++;
    if (l.estado === 'Perdido') origenes[o].perdidos++;
  });
  var motivos = {};
  perdidos.forEach(function (l) { var m = l.motivo || 'Sin motivo'; motivos[m] = (motivos[m] || 0) + 1; });
  return {
    encargos: encargosLista_(),
    leads: leads.sort(ordenLeads_),
    hoyToca: hoyToca,
    resumen: {
      abiertos: abiertos.length,
      nuevosMes: leads.filter(function (l) { return delMes(l, 'altaISO'); }).length,
      visitasMes: conVisita.filter(function (l) { return delMes(l, 'fechaVisita'); }).length,
      visitasSinVenta: conVisita.filter(function (l) { return l.estado === 'Perdido'; }).length,
      ganadosMes: ganados.filter(function (l) { return delMes(l, 'fechaCierre'); }).length,
      vendidoMes: ganados.filter(function (l) { return delMes(l, 'fechaCierre'); }).reduce(function (t, l) { return t + l.importe; }, 0),
      cierre: (ganados.length + perdidos.length) ? Math.round(ganados.length / (ganados.length + perdidos.length) * 100) : null,
      enviadoPendiente: leads.filter(function (l) { return l.estado === 'Presupuesto enviado'; }).reduce(function (t, l) { return t + l.importe; }, 0)
    },
    embudo: embudo,
    origenes: Object.keys(origenes).map(function (k) { return origenes[k]; }).sort(function (a, b) { return b.total - a.total; }),
    motivos: Object.keys(motivos).map(function (k) { return { motivo: k, cantidad: motivos[k] }; }),
    listas: { estados: ESTADOS_LEAD, origenes: ORIGENES_LEAD, motivos: MOTIVOS_PERDIDO },
    siguiente: siguienteDR_()
  };
}

/** Nuevo lead (crea también el cliente y su código DR) o edición de uno existente. */
function accGuardarLead_(u, d) {
  var nombre = texto_(d.nombre, 120);
  if (nombre.length < 2) throw errorUsuario_('DATOS', 'Escribe el nombre del cliente.');
  var estado = String(d.estado || 'Lead');
  if (ESTADOS_LEAD.indexOf(estado) === -1) throw errorUsuario_('DATOS', 'Elige el estado.');
  if (estado === 'Ganado') throw errorUsuario_('DATOS', 'Para marcarlo como ganado usa el botón "Ganado → crear obra".');
  var fecha = function (v, que) {
    if (!v) return '';
    var f = parseISO_(v); if (!f) throw errorUsuario_('DATOS', 'La fecha de ' + que + ' no es correcta.'); return f;
  };
  var euros = function (v, que) {
    if (v === '' || v === null || v === undefined) return '';
    var n = Math.round(num_(v) * 100) / 100; if (!(n >= 0 && n < 100000000)) throw errorUsuario_('DATOS', 'Revisa ' + que + '.'); return n;
  };
  var datos = {
    nombre: nombre, telefono: texto_(d.telefono, 30), email: texto_(d.email, 120), origen: origenLeadForm_(d.origen, d.origenDetalle),
    servicio: texto_(d.servicio, 120), zona: texto_(d.zona, 160), valor: euros(d.valor, 'el valor estimado'), estado: estado,
    fechaVisita: fecha(d.fechaVisita, 'visita'), fechaEnvio: fecha(d.fechaEnvio, 'envío del presupuesto'),
    importe: euros(d.importe, 'el importe del presupuesto'), proxima: texto_(d.proxima, 160),
    proximaFecha: fecha(d.proximaFecha, 'la próxima acción'), observaciones: texto_(d.observaciones, 1000)
  };
  if (estado === 'Presupuesto enviado' && !datos.fechaEnvio) throw errorUsuario_('DATOS', 'Pon la fecha en que se envió el presupuesto.');
  if (estado === 'Perdido') {
    var motivo = String(d.motivo || '');
    if (MOTIVOS_PERDIDO.indexOf(motivo) === -1) throw errorUsuario_('DATOS', 'Elige por qué se ha perdido.');
    datos.motivo = motivo;
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (d.dr) {
      var l = buscarLead_(d.dr);
      if (l.estado === 'Ganado') throw errorUsuario_('DATOS', 'Este lead ya es obra: cámbialo en Fichas de obra.');
      if (estado === 'Perdido' && l.estado !== 'Perdido') datos.fechaCierre = parseISO_(iso_(new Date()));
      if (estado !== 'Perdido') { datos.motivo = ''; datos.fechaCierre = ''; }
      if (estado === 'Presupuesto enviado' && iso_(l.fechaEnvio) !== iso_(datos.fechaEnvio)) datos.llamadas = 0;
      actualizarFila_('ventas', 'Leads', l._fila, datos);
      registrar_(u.id, 'Lead editado', l.dr);
      return { dr: l.dr };
    }
    var dr = siguienteDR_();
    datos.dr = dr;
    datos.alta = fecha(d.alta, 'entrada') || parseISO_(iso_(new Date()));
    datos.llamadas = 0; datos.ejemplo = 'No'; datos.archivado = 'No';
    if (estado === 'Perdido') datos.fechaCierre = parseISO_(iso_(new Date()));
    datos.idCliente = nuevoCliente_(datos);
    anadir_('ventas', 'Leads', datos);
    registrar_(u.id, 'Lead nuevo', dr);
    return { dr: dr };
  } finally { lock.releaseLock(); }
}

function buscarLead_(dr) {
  var ls = leer_('ventas', 'Leads');
  for (var i = 0; i < ls.length; i++) if (ls[i].dr === String(dr) && !siNo_(ls[i].archivado)) return ls[i];
  throw errorUsuario_('DATOS', 'No encuentro ese lead. Pulsa Actualizar.');
}

/** Crea la ficha del cliente (pestaña Clientes) y devuelve su ID. */
function nuevoCliente_(l) {
  var max = 0;
  leer_('ventas', 'Clientes').forEach(function (c) { var m = /^CL-(\d+)$/.exec(String(c.id)); if (m) max = Math.max(max, Number(m[1])); });
  var id = 'CL-' + ('0000' + (max + 1)).slice(-4);
  anadir_('ventas', 'Clientes', { id: id, apellidos: '', nombre: l.nombre, telefono: l.telefono, email: l.email,
    barrio: l.zona, origen: l.origen, alta: l.alta, ejemplo: 'No', archivado: 'No' });
  return id;
}

/** Un clic: lead descartado por estar a más de 50 km (no compensa el viaje para lo que quiere gastar). */
function accDescartarLejos_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var l = buscarLead_(d.dr);
    if (l.estado === 'Ganado') throw errorUsuario_('DATOS', 'Este lead ya es obra.');
    if (l.estado === 'Perdido') throw errorUsuario_('DATOS', 'Este lead ya estaba descartado.');
    actualizarFila_('ventas', 'Leads', l._fila, { estado: 'Perdido', motivo: MOTIVO_LEJOS, fechaCierre: parseISO_(iso_(new Date())), proxima: '', proximaFecha: '' });
    registrar_(u.id, 'Lead descartado (+50 km)', l.dr);
    return { dr: l.dr };
  } finally { lock.releaseLock(); }
}

/** Fernando apunta que ha hecho la llamada de seguimiento que tocaba. */
function accLlamadaHecha_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var l = buscarLead_(d.dr);
    if (l.estado !== 'Presupuesto enviado' && l.estado !== 'En espera') throw errorUsuario_('DATOS', 'Solo hay llamadas de seguimiento con el presupuesto enviado o en espera.');
    var n = Math.round(num_(l.llamadas)) + 1;
    var cambios = { llamadas: n };
    // 0.9.31: al apuntar la llamada se puede dejar la siguiente cita (reunión, volver a llamar...). Si no se pone y la
    // próxima acción que había ya ha pasado, se quita para que siga el calendario de llamadas.
    var hoyIso = iso_(new Date());
    if (d.proximaFecha) {
      var pf = parseISO_(d.proximaFecha);
      if (!pf || iso_(pf) < hoyIso) throw errorUsuario_('DATOS', 'La fecha de la próxima acción tiene que ser de hoy en adelante.');
      cambios.proximaFecha = pf;
      cambios.proxima = texto_(d.proxima || 'Volver a llamar', 200);
    } else if (iso_(l.proximaFecha) && iso_(l.proximaFecha) <= hoyIso) {
      cambios.proximaFecha = ''; cambios.proxima = '';
    }
    var nota = texto_(d.nota || '', 300);
    if (nota) cambios.observaciones = (l.observaciones ? l.observaciones + ' | ' : '') + fmtFecha_(new Date()) + ': ' + nota;
    actualizarFila_('ventas', 'Leads', l._fila, cambios);
    registrar_(u.id, 'Llamada de seguimiento', l.dr);
    return { dr: l.dr, llamadas: n };
  } finally { lock.releaseLock(); }
}

/** Ganado: el lead pasa a ficha de obra con el mismo código DR (y su carpeta en Drive). */
function accGanarLead_(u, d) {
  var importe = Math.round(num_(d.importe) * 100) / 100;
  if (!(importe > 0 && importe < 100000000)) throw errorUsuario_('DATOS', 'Escribe el importe aceptado del presupuesto.');
  var firma = parseISO_(d.firma || iso_(new Date()));
  if (!firma) throw errorUsuario_('DATOS', 'La fecha de firma no es correcta.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var l = buscarLead_(d.dr);
    if (l.estado === 'Ganado') throw errorUsuario_('DATOS', 'Este lead ya es obra.');
    if (leer_('ventas', 'Obras').some(function (o) { return o.dr === l.dr; })) throw errorUsuario_('DATOS', 'Ya hay una obra con el código ' + l.dr + '.');
    var estados = listas_().estadoObra;
    var obra = { dr: l.dr, cliente: l.nombre, idCliente: l.idCliente || '', direccion: l.zona || '', tipo: l.servicio || '',
      estado: estados[0] || 'Pendiente de inicio', firma: firma, presupuesto: importe,
      notas: 'Viene de Ventas' + (l.origen ? ' (origen: ' + l.origen + ')' : ''), ejemplo: 'No', archivado: 'No' };
    anadir_('ventas', 'Obras', obra);
    actualizarFila_('ventas', 'Leads', l._fila, { estado: 'Ganado', importe: importe, fechaCierre: firma, motivo: '' });
    try {
      var o = leer_('ventas', 'Obras').filter(function (x) { return x.dr === l.dr; })[0];
      if (o) { carpetaObra_(o); moverPresupuestosAObra_(o); }
    } catch (e) { console.error('No se pudo crear la carpeta de la obra'); }
    if (partidasDe_(l.dr).length) recalcularAvanceObra_(l.dr);
    registrar_(u.id, 'Lead ganado → obra', l.dr);
    var dr = l.dr;
  } finally { lock.releaseLock(); }
  return { dr: dr, partidas: partidasAutomaticas_(u, dr) };
}

/** Al ganar el lead: si se subieron los PDF (presupuesto firmado y lista de ejecución) pero no se guardaron las partidas,
 *  la app las lee y las guarda sola, para que el Edson las tenga en la agenda y en los partes. Devuelve cuántas. */
function partidasAutomaticas_(u, dr) {
  try {
    if (partidasDe_(dr).length) return partidasDe_(dr).length;
    if (!pdfsObra_(dr).some(function (x) { return x.tipo === 'firmado'; })) return 0;
    var r = accLeerPartidas_(u, { dr: dr });
    if (!r.partidas || !r.partidas.length) return 0;
    accGuardarPartidas_(u, { dr: dr, partidas: r.partidas });
    registrar_(u.id, 'Partidas cargadas solas al ganar', dr);
    return r.partidas.length;
  } catch (e) { console.error('No se pudieron cargar solas las partidas'); return 0; }
}

/** Trae los leads de la hoja antigua (solo lectura) desde una fecha. No repite los ya traídos. */
function accImportarLeads_(u, d) {
  var desde = String(d.desde || '');
  if (!parseISO_(desde)) throw errorUsuario_('DATOS', 'Elige desde qué fecha traerlos.');
  var hoja, idHoja = HOJA_LEADS_ANTIGUA;
  if (d.hoja) {
    var mId = /\/d\/([a-zA-Z0-9_-]{20,})/.exec(String(d.hoja)) || /^([a-zA-Z0-9_-]{20,})$/.exec(String(d.hoja).trim());
    if (!mId) throw errorUsuario_('DATOS', 'Pega el enlace de una hoja de Google.');
    idHoja = mId[1];
  }
  try { hoja = SpreadsheetApp.openById(idHoja).getSheets()[0]; }
  catch (e) { throw errorUsuario_('DATOS', 'No puedo abrir la hoja antigua de leads.'); }
  var valores = hoja.getDataRange().getValues();
  var cab = -1;
  for (var i = 0; i < valores.length && cab === -1; i++) {
    if (String(valores[i][0]).trim().toLowerCase() === 'fecha de entrada') cab = i;
  }
  if (cab === -1) throw errorUsuario_('DATOS', 'La hoja antigua no tiene la columna "Fecha de entrada".');
  var ya = {};
  leer_('ventas', 'Leads').forEach(function (l) { if (l.importado) ya[l.importado] = true; });
  var mapaEstado = function (t) {
    t = String(t || '').toUpperCase();
    if (/AGENDAD|VISITA/.test(t)) return 'Visita agendada';
    if (/PROJE|PROYEC/.test(t)) return 'Proyecto';
    if (/PRESUP|ENVIAD/.test(t)) return 'Presupuesto enviado';
    if (/APROB|GANAD/.test(t)) return 'En espera';
    if (/DENEG|PERDID/.test(t)) return 'Perdido';
    if (/AGUARD|ESPER|REUNI/.test(t)) return 'En espera';
    return 'Lead';
  };
  var fechaCelda = function (v) {
    if (esFecha_(v)) return parseISO_(iso_(v));
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '').trim())) return parseISO_(String(v).trim());
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v || '').trim());
    if (!m) return null;
    return parseISO_(m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2));
  };
  var traidos = [], saltados = 0;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    for (var r = cab + 1; r < valores.length; r++) {
      var f = valores[r];
      var nombre = texto_(f[1], 120);
      if (!nombre) continue;
      var clave = (idHoja === HOJA_LEADS_ANTIGUA ? 'Hoja antigua' : 'Hoja ' + idHoja.slice(0, 8)) + ' fila ' + (r + 1);
      if (ya[clave]) continue;
      var alta = fechaCelda(f[0]);
      if (!alta || iso_(alta) < desde) { saltados++; continue; }
      var estadoAntiguo = texto_(f[6], 60);
      var datos = {
        dr: siguienteDR_(), alta: alta, nombre: nombre, telefono: texto_(f[2], 30), email: texto_(f[3], 120),
        origen: texto_(f[4], 60), servicio: texto_(f[5], 120), zona: texto_(f[11] || '', 160), valor: f[7] === '' ? '' : num_(f[7]),
        estado: mapaEstado(estadoAntiguo), fechaVisita: fechaCelda(f[8]) || '', proximaFecha: fechaCelda(f[9]) || '',
        proxima: /LLAMAR/i.test(estadoAntiguo) ? 'Llamar' : '', llamadas: 0,
        observaciones: texto_([estadoAntiguo ? 'Estado en la hoja antigua: ' + estadoAntiguo : '', f[10]].filter(String).join(' · '), 1000),
        importado: clave, ejemplo: 'No', archivado: 'No'
      };
      datos.idCliente = nuevoCliente_(datos);
      anadir_('ventas', 'Leads', datos);
      traidos.push(datos.dr);
    }
  } finally { lock.releaseLock(); }
  registrar_(u.id, 'Leads importados', String(traidos.length));
  return { traidos: traidos.length, saltados: saltados };
}

/* ------------------------------------------------------------------ */
/* PROYECTO TÉCNICO Y MATERIALES (Fabíola)                             */
/* ------------------------------------------------------------------ */

var ENTREGABLES_PROYECTO = ['Levantamiento del estado actual y plano de demoliciones', 'Planta de distribución reformada (estado proyectado)',
  'Planta de tabiquería de pladur: replanteo y tipología de tabiques', 'Planta de referencia de alzados de pladur', 'Alzados y detalles constructivos de la tabiquería de pladur',
  'Planta de falsos techos: replanteo, cotas y registros', 'Planta de pavimentos: despiece y acabados', 'Revestimientos verticales y alzados interiores por estancia',
  'Planta de mobiliario y equipamiento', 'Instalación eléctrica: esquema unifilar y cuadros', 'Ventilación y climatización: trazado de conductos',
  'Planta de iluminación', 'Fontanería y saneamiento', 'Carpintería interior: cuadro de puertas', 'Memoria de calidades y acabados'];
/** Los 15 entregables de una obra con su % (los «No aplica» no cuentan) y el % total. */
function entregablesDe_(dr, filas) {
  var por = {}; (filas || leer_('ventas', 'Entregables')).forEach(function (e) { if (e.dr === dr) por[num_(e.n)] = e; });
  var lista = ENTREGABLES_PROYECTO.map(function (t, i) {
    var e = por[i + 1] || {};
    return { n: i + 1, entregable: t, pct: e.pct === '' || e.pct === undefined ? 0 : num_(e.pct), noAplica: siNo_(e.noAplica), enlace: e.enlace || '' };
  });
  var cuentan = lista.filter(function (x) { return !x.noAplica; });
  var total = cuentan.length ? Math.round(cuentan.reduce(function (t, x) { return t + x.pct; }, 0) / cuentan.length) : 0;
  return { lista: lista, total: total, empezado: Object.keys(por).length > 0 };
}

var ESTADOS_PROYECTO = ['Pendiente', 'En diseño', 'Aprobado por el cliente', 'Entregado al Edson', 'Terminado'];   // 0.9.94: «Terminado» = la Fabíola ya no tiene nada que hacer en esa obra

function obraExiste_(dr) {
  var o = leer_('ventas', 'Obras').filter(function (x) { return x.dr === String(dr || '') && !siNo_(x.archivado); })[0];
  if (!o) throw errorUsuario_('DATOS', 'Elige una obra de la lista.');
  return o;
}

/** Proyecto técnico y materiales de una obra. */
// ---------- Encargos de Fernando a la Fabíola (proyectos, presupuestos, planos…) ----------
var ESTADOS_ENCARGO = ['Pendiente', 'En curso', 'Hecho'];

/** Fernando pide algo a la Fabíola sobre un lead o una obra. Ella solo ve lo que va en el encargo. */
function accEncargar_(u, d) {
  var dr = texto_(d.dr, 20), pedido = texto_(d.pedido, 1500);
  if (pedido.length < 3) throw errorUsuario_('DATOS', 'Escribe qué necesitas de la Fabíola.');
  var lead = leer_('ventas', 'Leads').filter(function (l) { return l.dr === dr && !siNo_(l.archivado); })[0];
  var obra = lead ? null : leer_('ventas', 'Obras').filter(function (o) { return o.dr === dr && !siNo_(o.archivado); })[0];
  if (!lead && !obra) throw errorUsuario_('NO_EXISTE', 'No encuentro ese código DR.');
  var para = d.para ? parseISO_(d.para) : '';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'EN-' + ('0000' + hoja_('ventas', 'Encargos').getLastRow()).slice(-5);
    anadir_('ventas', 'Encargos', { id: id, fecha: new Date(), dr: dr,
      cliente: lead ? lead.nombre : obra.cliente, telefono: lead ? lead.telefono : telObra_(obra),
      zona: lead ? lead.zona : [obra.direccion, obra.barrio].filter(String).join(', '), servicio: lead ? lead.servicio : obra.tipo,
      pedido: pedido, para: para || '', estado: 'Pendiente', respuesta: '', enlace: '', hecho: '', archivado: '' });
    registrar_(u.id, 'Encargo a la Fabíola', id + ' · ' + dr);
    return { id: id };
  } finally { lock.releaseLock(); }
}

function telObra_(o) {
  var c = o.idCliente ? leer_('ventas', 'Clientes').filter(function (x) { return x.id === o.idCliente; })[0] : null;
  return c ? c.telefono || '' : '';
}

function encargosLista_() {
  var hoy = iso_(new Date());
  return leer_('ventas', 'Encargos').filter(function (e) { return e.id && !siNo_(e.archivado); }).map(function (e) {
    var p = iso_(e.para);
    return { id: e.id, fecha: fmtFecha_(e.fecha), dr: e.dr, cliente: e.cliente || '', telefono: e.telefono || '', zona: e.zona || '',
      servicio: e.servicio || '', pedido: e.pedido || '', para: fmtFecha_(e.para), atrasado: !!(p && p < hoy && e.estado !== 'Hecho'),
      estado: e.estado || 'Pendiente', respuesta: e.respuesta || '', enlace: e.enlace || '', hecho: fmtFecha_(e.hecho) };
  }).sort(function (a, b) { return (a.estado === 'Hecho') - (b.estado === 'Hecho') || (a.id < b.id ? 1 : -1); });
}

function accEncargos_() { return { encargos: encargosLista_(), estados: ESTADOS_ENCARGO }; }

/** La Fabíola cambia el estado y contesta (con un enlace opcional a planos o presupuesto en Drive). */
function accResponderEncargo_(u, d) {
  var estadoNuevo = ESTADOS_ENCARGO.indexOf(d.estado) >= 0 ? d.estado : '';
  if (!estadoNuevo) throw errorUsuario_('DATOS', 'Elige el estado.');
  var enlace = texto_(d.enlace, 400);
  if (enlace && !/^https:\/\//.test(enlace)) throw errorUsuario_('DATOS', 'El enlace tiene que empezar por https://');
  // 0.9.33: para dar un encargo por Hecho hay que decir qué se entrega y dejar el enlace a la carpeta (así Fernando sabe qué mirar)
  if (estadoNuevo === 'Hecho') {
    if (texto_(d.respuesta, 1500).length < 10) throw errorUsuario_('DATOS', 'Para marcarlo como Hecho, escribe qué entregas (por ejemplo: planos, presupuesto y lista de materiales).');
    if (!enlace) throw errorUsuario_('DATOS', 'Para marcarlo como Hecho, pega el enlace a la carpeta de Drive con lo entregado.');
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var e = buscarPorId_('ventas', 'Encargos', texto_(d.id, 20));
    if (!e || siNo_(e.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese encargo ya no está.');
    actualizarFila_('ventas', 'Encargos', e._fila, { estado: estadoNuevo, respuesta: texto_(d.respuesta, 1500), enlace: enlace,
      hecho: estadoNuevo === 'Hecho' ? new Date() : '' });
    registrar_(u.id, 'Encargo ' + estadoNuevo, e.id);
    return { id: e.id };
  } finally { lock.releaseLock(); }
}

/** 0.9.35: las fotos de partes y tickets se ven DENTRO de la app (la app las lee con la cuenta de Fernando), así nadie
    tiene que pedir permiso en Drive. Solo se sirven fotos que estén apuntadas en Partes o en Compras. */
/** 0.9.72: el Edson ve en «Revisar partes» todos los partes de los últimos 3 días (aunque no haya nada que aprobar). */
function accPartesRecientes_(u) {
  var yo = u && u.rol !== 'ADMIN' ? u.id : '';   // 0.9.81: el Edson no revisa su propio parte (lo ve Fernando)
  var desde = sumarDias_(iso_(new Date()), -3);
  var todos = leer_('produccion', 'Partes'), horasDe = horasDePartesFn_(todos);
  var falloDe = {}; leer_('produccion', 'Valoracion').forEach(function (v) { if (v.tipo === 'Día' && !siNo_(v.archivado)) falloDe[v.parte] = String(v.fallos || '').split(',').filter(String); });
  var ops = {}; usuarios_().forEach(function (x) { if (x.rol === 'OPERARIO') ops[x.id] = true; });
  var vis = visitasPorDia_();   // 0.9.78
  return { operarios: usuarios_().filter(function (x) { return x.activo && x.rol === 'OPERARIO'; }).map(function (x) { return { id: x.id, nombre: x.nombre }; }),
    obras: obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; }), items: VAL_ITEMS.map(function (x) { return { codigo: x[0], grupo: x[1], texto: x[2] }; }), partes: todos.filter(function (p) { if (yo && p.usuario === yo) return false; return p.id && !siNo_(p.archivado) && iso_(p.fecha) >= desde; })
    .map(function (p) {
      return { id: p.id, iso: iso_(p.fecha), fecha: fmtFecha_(p.fecha), dr: p.dr, nombre: p.nombre, horas: horasDe(p), trabajo: p.trabajo,
        fotos: String(p.fotos || '').split(' ').filter(String), videos: String(p.videos || '').split(' ').filter(String), cierre: siNo_(p.cierre), falta: p.falta || '', revisado: p.revisado || '', notaRevision: p.notaRevision || '',
        operario: !!ops[p.usuario], fallos: falloDe[p.id] || [], visitas: vis[p.usuario + '|' + iso_(p.fecha)] || [] };
    }).sort(function (a, b) { return a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : (a.nombre < b.nombre ? -1 : 1); }) };
}

/** 0.9.73: el Edson (o Fernando) da por bueno un parte, o dice qué no cuadra (nota obligatoria). */
function accRevisarParte_(u, d) {
  var ok = d.ok === true, nota = texto_(d.nota || '', 300);
  if (!ok && nota.length < 5) throw errorUsuario_('DATOS', 'Escribe qué no cuadra (por ejemplo: trabajó en otra obra, faltan fotos…).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = buscarPorId_('produccion', 'Partes', texto_(d.id, 20));
    if (siNo_(p.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese parte ya no está.');
    var ahora = Utilities.formatDate(new Date(), ZONA, 'dd/MM/yyyy HH:mm');
    actualizarFila_('produccion', 'Partes', p._fila, { revisado: u.nombre + ' · ' + ahora, notaRevision: ok ? '' : 'Algo no cuadra: ' + nota });
    // 0.9.77: «Algo no cuadra» le llega al operario como corrección (con foto opcional del Edson); «Validado» cierra la que hubiera
    leer_('produccion', 'Correcciones').filter(function (c) { return c.parte === p.id && c.estado !== 'Cerrado' && !siNo_(c.archivado); })
      .forEach(function (c) { actualizarFila_('produccion', 'Correcciones', c._fila, { estado: 'Cerrado', cerradoPor: u.nombre, cerrado: new Date() }); });
    if (!ok && (buscarUsuario_(p.usuario) || {}).rol === 'OPERARIO') {
      var urlFoto = d.foto ? guardarFotoCorreccion_(p.dr, d.foto, p.id + '_edson') : '';
      anadir_('produccion', 'Correcciones', { id: 'CO-' + ('0000' + hoja_('produccion', 'Correcciones').getLastRow()).slice(-5), parte: p.id, dr: p.dr,
        usuario: p.usuario, nombre: p.nombre, fechaParte: p.fecha, nota: nota, fotoEdson: urlFoto, pedidoPor: u.nombre, pedido: new Date(), estado: 'Pendiente', archivado: 'No',
        notaOperario: texto_(d.notaOperario || '', 1000) || nota,   // 0.9.106: texto para el operario (si no se cambia, el mismo)
        motivo: MOTIVOS_RETRABAJO.indexOf(String(d.motivo || '')) >= 0 ? d.motivo : MOTIVOS_RETRABAJO[0],   // 0.9.108
        horasPerdidas: Math.max(0, Math.min(200, num_(d.horasPerdidas))) || '', gastoFurgoneta: Math.max(0, Math.min(5000, num_(d.gastoFurgoneta))) || '' });
    }
    // 0.9.75: lo que ha fallado de la ficha de valoración (solo partes de operarios)
    var quien = buscarUsuario_(p.usuario);
    if (quien && quien.rol === 'OPERARIO' && Array.isArray(d.fallos)) {
      var codigos = VAL_ITEMS.map(function (x) { return x[0]; });
      var fallos = d.fallos.map(String).filter(function (c, i, a) { return codigos.indexOf(c) >= 0 && a.indexOf(c) === i; });
      leer_('produccion', 'Valoracion').filter(function (v) { return v.tipo === 'Día' && v.parte === p.id && !siNo_(v.archivado); })
        .forEach(function (v) { actualizarFila_('produccion', 'Valoracion', v._fila, { archivado: 'Sí' }); });
      anadir_('produccion', 'Valoracion', { id: 'VA-' + ('0000' + hoja_('produccion', 'Valoracion').getLastRow()).slice(-5), fecha: p.fecha, tipo: 'Día',
        usuario: p.usuario, nombre: p.nombre, parte: p.id, dr: p.dr, fallos: fallos.join(','), registradoPor: u.nombre, registrado: new Date(), archivado: 'No' });
    }
    registrar_(u.id, ok ? 'Parte validado' : 'Parte con algo que no cuadra', p.id);
    return { id: p.id, ok: ok };
  } finally { lock.releaseLock(); }
}

/** 0.9.74: trabajos extra: los pendientes de decidir y los decididos de los últimos 30 días. */
function extrasActivos_() {
  return leer_('produccion', 'Extras').filter(function (x) { return x.id && !siNo_(x.archivado); }).map(function (x) {
    return { id: x.id, _fila: x._fila, iso: iso_(x.fecha), fecha: fmtFecha_(x.fecha), dr: x.dr, nombre: x.nombre, descripcion: x.descripcion,
      estado: x.estado || 'Pendiente', decididoPor: x.decididoPor || '', nota: x.nota || '',
      importe: Math.round(num_(x.importe) * 100) / 100, foto: x.foto || '', creadoPor: x.creadoPor || '',
      correo: x.correo ? Utilities.formatDate(new Date(x.correo), ZONA, 'dd/MM/yyyy') : '', confirmacion: x.confirmacion || '',
      confirmado: x.confirmado ? Utilities.formatDate(new Date(x.confirmado), ZONA, 'dd/MM/yyyy') : '', cobro: x.cobro || '' };
  });
}
function accExtras_() {
  var desde = sumarDias_(iso_(new Date()), -30);
  return { obras: obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; }),
    extras: extrasActivos_().filter(function (x) { return x.estado === 'Pendiente' || x.estado === 'Cobrar al cliente' || x.iso >= desde; }).map(function (x) { delete x._fila; return x; })
    .sort(function (a, b) { return a.iso < b.iso ? 1 : -1; }) };
}
/** El Edson (o Fernando) decide si el trabajo extra se cobra al cliente. Fernando marca «Ya está con el cliente» cuando lo ha pasado. */
function accDecidirExtraObra_(u, d) {
  var opciones = ['Cobrar al cliente', 'No se cobra'];
  if (u.rol === 'ADMIN') opciones.push('Ya está con el cliente');
  var estadoN = opciones.indexOf(d.estado) >= 0 ? d.estado : '';
  if (!estadoN) throw errorUsuario_('DATOS', 'Elige si se cobra al cliente o no.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = buscarPorId_('produccion', 'Extras', texto_(d.id, 20));
    if (siNo_(x.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese trabajo extra ya no está.');
    actualizarFila_('produccion', 'Extras', x._fila, { estado: estadoN, decididoPor: u.nombre, decidido: new Date(),
      nota: texto_(d.nota || '', 300) || x.nota || '' });
    registrar_(u.id, 'Trabajo extra: ' + estadoN, x.id);
    return { id: x.id, estado: estadoN };
  } finally { lock.releaseLock(); }
}

/** 0.9.105: el Edson (o Fernando) crea un extra de obra: obra, qué es, precio (opcional) y foto. Queda «Cobrar al cliente». */
function accNuevoExtra_(u, d) {
  var dr = obraValida_(d.dr, false);
  var desc = texto_(d.descripcion, 400);
  if (desc.length < 5) throw errorUsuario_('DATOS', 'Escribe qué es el extra.');
  var importe = Math.round(num_(d.importe) * 100) / 100;
  if (importe < 0 || importe > 1000000) throw errorUsuario_('DATOS', 'El precio no es válido.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'EX-' + ('0000' + hoja_('produccion', 'Extras').getLastRow()).slice(-5);
    var foto = d.foto ? guardarFotoCorreccion_(dr, d.foto, id, 'Extras') : '';
    anadir_('produccion', 'Extras', { id: id, fecha: parseISO_(iso_(new Date())), parte: '', dr: dr, usuario: u.id, nombre: u.nombre, descripcion: desc,
      estado: 'Cobrar al cliente', decididoPor: u.nombre, decidido: new Date(), nota: '', archivado: 'No', importe: importe || '', foto: foto, creadoPor: u.nombre });
    registrar_(u.id, 'Extra de obra nuevo', id + ' · ' + dr);
    return { id: id };
  } finally { lock.releaseLock(); }
}
function extraParaCobrar_(id) {
  var x = buscarPorId_('produccion', 'Extras', texto_(id, 20));
  if (!x || siNo_(x.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese extra ya no está.');
  if (x.estado !== 'Cobrar al cliente') throw errorUsuario_('DATOS', 'Ese extra no está para cobrar al cliente.');
  return x;
}
/** 0.9.105: poner o cambiar el precio de un extra (el Edson o Fernando), mientras no esté confirmado por el cliente. */
function accImporteExtra_(u, d) {
  var importe = Math.round(num_(d.importe) * 100) / 100;
  if (!(importe > 0 && importe < 1000000)) throw errorUsuario_('DATOS', 'Pon el precio del extra.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = extraParaCobrar_(d.id);
    actualizarFila_('produccion', 'Extras', x._fila, { importe: importe });
    registrar_(u.id, 'Precio del extra', x.id);
    return { id: x.id, importe: importe };
  } finally { lock.releaseLock(); }
}
/** 0.9.105: prepara el texto del correo al cliente para que apruebe el extra. No envía nada: lo manda el Edson o Fernando desde su correo. */
function accCorreoExtra_(u, d) {
  var x = extraParaCobrar_(d.id);
  var importe = num_(x.importe);
  if (!(importe > 0)) throw errorUsuario_('DATOS', 'Primero pon el precio del extra.');
  var obra = leer_('ventas', 'Obras').filter(function (o) { return o.dr === x.dr; })[0] || {};
  var cli = obra.idCliente ? leer_('ventas', 'Clientes').filter(function (c) { return c.id === obra.idCliente; })[0] : null;
  var ivaC = config_()['IVA de compras y facturas (%)'];
  var iva = ivaC === undefined || ivaC === '' ? 21 : num_(ivaC);
  var euros = function (n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; };
  var cuerpo = 'Hola' + (cli && cli.nombre ? ' ' + cli.nombre : '') + ':\n\n' +
    'En la obra ' + x.dr + (obra.direccion ? ' (' + obra.direccion + ')' : '') + ' hay un trabajo que no estaba en el presupuesto:\n\n' +
    '· ' + x.descripcion + '\n\n' +
    'Precio: ' + euros(importe) + ' + IVA (' + iva + ' %) = ' + euros(Math.round(importe * (1 + iva / 100) * 100) / 100) + '.\n\n' +
    (x.foto ? 'Foto: ' + x.foto + '\n\n' : '') +
    '¿Nos confirma por escrito, respondiendo a este correo, que está de acuerdo? Se añadirá a la factura de la obra.\n\nUn saludo,\n' + u.nombre + '\nDalago Reformas';
  actualizarFila_('produccion', 'Extras', x._fila, { correo: new Date() });
  registrar_(u.id, 'Correo del extra preparado', x.id);
  return { para: cli && cli.email ? String(cli.email) : '', asunto: 'Trabajo extra en su obra ' + x.dr + ' · confirmación', cuerpo: cuerpo };
}
/** 0.9.105: el cliente ha dicho que sí: se apunta su confirmación y a la Isa le sale como cobro pendiente (con IVA). */
function accConfirmarExtra_(u, d) {
  var conf = texto_(d.confirmacion, 300);
  if (conf.length < 5) throw errorUsuario_('DATOS', 'Pega el enlace del correo del cliente o escribe cómo lo confirmó.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = extraParaCobrar_(d.id);
    var importe = num_(x.importe);
    if (!(importe > 0)) throw errorUsuario_('DATOS', 'Primero pon el precio del extra.');
    var ivaC = config_()['IVA de compras y facturas (%)'];
    var iva = ivaC === undefined || ivaC === '' ? 21 : num_(ivaC);
    var cb = 'CB-' + ('0000' + hoja_('financiero', 'Cobros').getLastRow()).slice(-5);
    anadir_('financiero', 'Cobros', { id: cb, dr: x.dr, concepto: texto_('Extra: ' + x.descripcion, 120), previsto: Math.round(importe * (1 + iva / 100) * 100) / 100,
      fechaPrevista: parseISO_(iso_(new Date())), recibido: 0, notas: 'Extra ' + x.id + ' confirmado por el cliente (' + u.nombre + ')', ejemplo: '', archivado: '' });
    actualizarFila_('produccion', 'Extras', x._fila, { estado: 'Confirmado por el cliente', confirmacion: conf, confirmado: new Date(), cobro: cb });
    registrar_(u.id, 'Extra confirmado por el cliente', x.id + ' · ' + cb);
    return { id: x.id, cobro: cb };
  } finally { lock.releaseLock(); }
}

/** 0.9.73: cuánto tiene el Edson por revisar (contador rojo de «Revisar partes»). */
/** 0.9.103: validar partes empezó el 17/12/2026; los partes de antes no cuentan como «sin revisar» (decisión de Fernando). */
var VALIDAR_PARTES_DESDE = '2026-12-17';
function pendientesEdson_(yo) {
  var desde = sumarDias_(iso_(new Date()), -7); if (desde < VALIDAR_PARTES_DESDE) desde = VALIDAR_PARTES_DESDE;
  var partes = leer_('produccion', 'Partes').filter(function (p) { return p.id && (!yo || p.usuario !== yo) && !siNo_(p.archivado) && iso_(p.fecha) >= desde && !p.revisado; }).length;
  var avances = leer_('produccion', 'Avances').filter(function (a) { return a.id && a.estado === 'Pendiente'; }).length;
  return partes + avances + cierresPorValidar_().length + paradasAbiertas_().length;   // 0.9.104: extras y retrabajos van aparte
}
/** 0.9.104: «Retrabajos» del Edson: correcciones que el operario dice que ya arregló y que el Edson tiene que cerrar. */
function retrabajosEdson_() {
  return leer_('produccion', 'Correcciones').filter(function (c) { return c.id && c.estado === 'Corregido' && !siNo_(c.archivado); }).length;   // 0.9.77
}
/** 0.9.104: «Extras de obra» del Edson: trabajos extra de los partes por decidir + peticiones de la Fabíola abiertas para él. */
function extrasEdson_() {
  return extrasActivos_().filter(function (x) { return x.estado === 'Pendiente' || x.estado === 'Cobrar al cliente'; }).length + peticionesAbiertas_('PRODUCCION').length;   // 0.9.105: también los que esperan al cliente
}

function accVerFoto_(u, d) {
  var id = String(d.id || '');
  if (!/^[\w-]{5,80}$/.test(id)) throw errorUsuario_('DATOS', 'Foto no válida.');
  var apuntada = function (hoja, tabla) {
    return leer_(hoja, tabla).some(function (x) { return String(x.fotos || '').indexOf('/d/' + id + '/') !== -1 || String(x.fotos || '').indexOf('id=' + id) !== -1; });
  };
  var enCorreccion = function (soloDe) {   // 0.9.77
    return leer_('produccion', 'Correcciones').some(function (x) { return (!soloDe || x.usuario === soloDe) && (String(x.fotoEdson) + ' ' + String(x.fotoOperario)).indexOf(id) !== -1; });
  };
  var enAbierta = function () { return leer_('produccion', 'Correcciones').some(function (x) { return x.estado !== 'Cerrado' && !siNo_(x.archivado) && String(x.fotoEdson).indexOf(id) !== -1; }); };
  if (u.rol === 'OPERARIO') { if (!enCorreccion(u.id) && !enAbierta()) throw errorUsuario_('SIN_PERMISO', 'No puedes abrir esa foto.'); }
  else if (!apuntada('produccion', 'Partes') && !apuntada('produccion', 'Compras') && !enCorreccion('') && !leer_('produccion', 'Extras').some(function (x) { return String(x.foto || '').indexOf(id) !== -1; })) throw errorUsuario_('NO_EXISTE', 'Esa foto no está en ningún parte ni compra.');
  var blob;
  try { blob = DriveApp.getFileById(id).getBlob(); } catch (e) { throw errorUsuario_('NO_EXISTE', 'No se ha encontrado la foto en Drive.'); }
  var tipo = blob.getContentType() || 'image/jpeg';
  if (!/^image\//.test(tipo)) throw errorUsuario_('DATOS', 'Ese archivo no es una foto.');
  return { tipo: tipo, b64: Utilities.base64Encode(blob.getBytes()) };
}

/** 0.9.32: Fernando da por visto un encargo terminado y sale de la lista (no se borra: queda archivado en la hoja). */
function accArchivarEncargo_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var e = buscarPorId_('ventas', 'Encargos', texto_(d.id, 20));
    if (!e || siNo_(e.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese encargo ya no está.');
    if (e.estado !== 'Hecho') throw errorUsuario_('DATOS', 'Solo se archivan los encargos que la Fabíola ha marcado como Hecho.');
    actualizarFila_('ventas', 'Encargos', e._fila, { archivado: 'Sí' });
    registrar_(u.id, 'Encargo archivado', e.id);
    return { id: e.id };
  } finally { lock.releaseLock(); }
}

function accProyecto_(u, d) {
  var o = obraExiste_(d.dr);
  var p = leer_('ventas', 'Proyectos').filter(function (x) { return x.dr === o.dr; })[0] || {};
  var mats = leer_('ventas', 'Materiales').filter(function (m) { return m.dr === o.dr && !siNo_(m.archivado); }).map(function (m) {
    var cant = num_(m.cantidad), precio = num_(m.precio);
    return { id: m.id, estancia: m.estancia || '', material: m.material || '', proveedor: m.proveedor || '', referencia: m.referencia || '',
      cantidad: m.cantidad === '' ? '' : cant, unidad: m.unidad || '', precio: m.precio === '' ? '' : precio,
      total: Math.round(cant * precio * 100) / 100, aprobado: siNo_(m.aprobado), fechaAprobado: fmtFecha_(m.fechaAprobado),
      ficha: m.ficha || '', notas: m.notas || '' };
  });
  return {
    dr: o.dr, carpeta: o.carpeta || '',
    proyecto: { estado: p.estado || 'Pendiente', entrega: iso_(p.entrega), planos: p.planos || '', notas: p.notas || '',
      actualizado: p.actualizado ? Utilities.formatDate(p.actualizado, ZONA, 'dd/MM/yyyy HH:mm') : '' },
    materiales: mats,
    totalMateriales: Math.round(mats.reduce(function (t, m) { return t + m.total; }, 0) * 100) / 100,
    estados: ESTADOS_PROYECTO, hojaCostes: !!hojaCostesDe_(o.dr),
    entregables: entregablesDe_(o.dr)
  };
}

/** 0.9.96: objetivos de compra (Máx. a pagar de la hoja de costes) de una obra, guardados en caché por archivo. */
function objetivosCompra_(dr) {
  var hoja = hojaCostesDe_(dr);
  if (!hoja) return null;
  var cache = CacheService.getScriptCache(), k = 'OBJ_COMPRA_' + hoja.fileId, g = cache.get(k);
  if (g) return JSON.parse(g);
  var max = materialDeCostes_(textoDePdf_(hoja.fileId));
  try { cache.put(k, JSON.stringify(max), 21600); } catch (e) { /* demasiado grande: se vuelve a leer */ }
  return max;
}

function accCompraTecnica_(u, d) {
  var o = obraExiste_(d.dr);
  var max = objetivosCompra_(o.dr);
  if (!max) return { dr: o.dr, hayHoja: false, lineas: [] };
  var hecho = {}; leer_('ventas', 'CompraTecnica').forEach(function (c) { if (c.dr === o.dr) hecho[c.codigo] = c; });
  var lineas = partidasDe_(o.dr).filter(function (p) { return max[p.codigo] !== undefined; }).map(function (p) {
    var c = hecho[p.codigo] || {};
    return { codigo: p.codigo, descripcion: p.descripcion || '', tipo: tipoPartidaMaterial_(p.descripcion), objetivo: Math.round(num_(max[p.codigo]) * 100) / 100,
      conseguido: c.conseguido === '' || c.conseguido === undefined ? '' : num_(c.conseguido), proveedor: c.proveedor || '' };
  });
  return { dr: o.dr, hayHoja: true, lineas: lineas };
}

function accGuardarCompraTecnica_(u, d) {
  var o = obraExiste_(d.dr);
  var max = objetivosCompra_(o.dr) || {};
  var desc = {}; partidasDe_(o.dr).forEach(function (p) { desc[p.codigo] = p.descripcion || ''; });
  var lineas = (Array.isArray(d.lineas) ? d.lineas : []).slice(0, 400).filter(function (x) { return x && max[String(x.codigo)] !== undefined; });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var hay = {}; leer_('ventas', 'CompraTecnica').forEach(function (c) { if (c.dr === o.dr) hay[c.codigo] = c; });
    var n = 0;
    lineas.forEach(function (x) {
      var cod = String(x.codigo), cons = x.conseguido === '' || x.conseguido === null || x.conseguido === undefined ? '' : Math.round(num_(x.conseguido) * 100) / 100;
      if (cons !== '' && !(cons >= 0 && cons < 10000000)) throw errorUsuario_('DATOS', 'Precio no válido en ' + cod + '.');
      var prov = texto_(x.proveedor, 120), e = hay[cod];
      if (e && String(e.conseguido) === String(cons) && (e.proveedor || '') === prov) return;
      if (!e && cons === '' && !prov) return;
      var datos = { descripcion: texto_(desc[cod], 300), objetivo: num_(max[cod]), conseguido: cons, proveedor: prov, actualizado: new Date(), usuario: u.id };
      if (e) actualizarFila_('ventas', 'CompraTecnica', e._fila, datos);
      else { datos.dr = o.dr; datos.codigo = cod; anadir_('ventas', 'CompraTecnica', datos); }
      n++;
    });
    registrar_(u.id, 'Compra técnica', o.dr + ' · ' + n + ' líneas');
    return { n: n };
  } finally { lock.releaseLock(); }
}

/** 0.9.95: guarda las casillas y el % de los entregables de una obra (se actualiza la misma fila; nada se borra). */
function accGuardarEntregables_(u, d) {
  var o = obraExiste_(d.dr);
  var lista = Array.isArray(d.lista) ? d.lista.slice(0, ENTREGABLES_PROYECTO.length) : [];
  var limpio = lista.map(function (x) {
    var n = Math.round(num_(x && x.n));
    if (!(n >= 1 && n <= ENTREGABLES_PROYECTO.length)) throw errorUsuario_('DATOS', 'Entregable no válido.');
    var pct = Math.round(num_(x.pct));
    if (!(pct >= 0 && pct <= 100)) throw errorUsuario_('DATOS', 'El % tiene que estar entre 0 y 100.');
    var enlace = texto_(x.enlace, 500);
    if (enlace && !/^https:\/\/(drive|docs)\.google\.com\//.test(enlace)) throw errorUsuario_('DATOS', 'El enlace del punto ' + n + ' debe ser de Google Drive.');
    return { n: n, pct: pct, noAplica: x.noAplica ? 'Sí' : 'No', enlace: enlace };
  });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var hay = {}; leer_('ventas', 'Entregables').forEach(function (e) { if (e.dr === o.dr) hay[num_(e.n)] = e; });
    limpio.forEach(function (x) {
      var datos = { entregable: ENTREGABLES_PROYECTO[x.n - 1], pct: x.pct, noAplica: x.noAplica, enlace: x.enlace, actualizado: new Date(), usuario: u.id };
      var e = hay[x.n];
      if (e) {
        if (num_(e.pct) === x.pct && siNo_(e.noAplica) === (x.noAplica === 'Sí') && (e.enlace || '') === x.enlace) return;
        actualizarFila_('ventas', 'Entregables', e._fila, datos);
      } else { datos.dr = o.dr; datos.n = x.n; anadir_('ventas', 'Entregables', datos); }
    });
    registrar_(u.id, 'Entregables del proyecto', o.dr);
    return entregablesDe_(o.dr);
  } finally { lock.releaseLock(); }
}

/** 0.9.94: «✓ Proyecto terminado» (o «Reabrir»): solo cambia el estado del proyecto; lo demás se queda igual. */
function accTerminarProyecto_(u, d) {
  var o = obraExiste_(d.dr);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = leer_('ventas', 'Proyectos').filter(function (x) { return x.dr === o.dr; })[0];
    var nuevo = d.reabrir ? 'Entregado al Edson' : 'Terminado';
    if (p) actualizarFila_('ventas', 'Proyectos', p._fila, { estado: nuevo, actualizado: new Date(), usuario: u.id });
    else anadir_('ventas', 'Proyectos', { dr: o.dr, estado: nuevo, entrega: '', planos: '', notas: '', actualizado: new Date(), usuario: u.id });
    registrar_(u.id, d.reabrir ? 'Proyecto reabierto' : 'Proyecto terminado', o.dr);
    return { dr: o.dr, estado: nuevo };
  } finally { lock.releaseLock(); }
}

function accGuardarProyecto_(u, d) {
  var o = obraExiste_(d.dr);
  var estado = String(d.estado || '');
  if (ESTADOS_PROYECTO.indexOf(estado) === -1) throw errorUsuario_('DATOS', 'Elige el estado del proyecto.');
  var entrega = d.entrega ? parseISO_(d.entrega) : '';
  if (d.entrega && !entrega) throw errorUsuario_('DATOS', 'La fecha de entrega no es correcta.');
  var planos = texto_(d.planos, 500);
  if (planos && !/^https:\/\/(drive|docs)\.google\.com\//.test(planos)) throw errorUsuario_('DATOS', 'El enlace de los planos debe ser de Google Drive.');
  var datos = { estado: estado, entrega: entrega, planos: planos, notas: texto_(d.notas, 2000), actualizado: new Date(), usuario: u.id };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = leer_('ventas', 'Proyectos').filter(function (x) { return x.dr === o.dr; })[0];
    if (p) actualizarFila_('ventas', 'Proyectos', p._fila, datos);
    else { datos.dr = o.dr; anadir_('ventas', 'Proyectos', datos); }
    registrar_(u.id, 'Proyecto técnico', o.dr);
    return { dr: o.dr };
  } finally { lock.releaseLock(); }
}

/** Material elegido con el cliente (con su ficha técnica en la carpeta de la obra). */
function accGuardarMaterial_(u, d) {
  var o = obraExiste_(d.dr);
  var material = texto_(d.material, 160);
  if (material.length < 2) throw errorUsuario_('DATOS', 'Escribe el material.');
  var cantidad = d.cantidad === '' || d.cantidad === undefined ? '' : num_(d.cantidad);
  if (cantidad !== '' && !(cantidad > 0 && cantidad < 1000000)) throw errorUsuario_('DATOS', 'Revisa la cantidad.');
  var precio = d.precio === '' || d.precio === undefined ? '' : Math.round(num_(d.precio) * 100) / 100;
  if (precio !== '' && !(precio >= 0 && precio < 1000000)) throw errorUsuario_('DATOS', 'Revisa el precio.');
  var aprobado = d.aprobado === true || d.aprobado === 'Sí';
  var bytes = null, tipo = '', ext = '';
  if (d.ficha) {
    if (typeof d.ficha !== 'string' || d.ficha.length > 14000000) throw errorUsuario_('DATOS', 'La ficha técnica es demasiado grande (máx. 10 MB).');
    try { bytes = Utilities.base64Decode(d.ficha); } catch (e) { throw errorUsuario_('DATOS', 'La ficha técnica no se ha podido leer.'); }
    // Solo PDF (%PDF) o JPEG (FF D8). Se guarda como archivo y nunca se ejecuta.
    if (bytes.length > 100 && (bytes[0] & 255) === 0x25 && (bytes[1] & 255) === 0x50 && (bytes[2] & 255) === 0x44 && (bytes[3] & 255) === 0x46) { tipo = 'application/pdf'; ext = 'pdf'; }
    else if (bytes.length > 100 && (bytes[0] & 255) === 0xFF && (bytes[1] & 255) === 0xD8) { tipo = 'image/jpeg'; ext = 'jpg'; }
    else throw errorUsuario_('DATOS', 'La ficha técnica debe ser un PDF o una foto.');
  }
  var datos = { estancia: texto_(d.estancia, 80), material: material, proveedor: texto_(d.proveedor, 80), referencia: texto_(d.referencia, 120),
    cantidad: cantidad, unidad: texto_(d.unidad, 20), precio: precio, aprobado: aprobado ? 'Sí' : 'No', notas: texto_(d.notas, 500) };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var actual = d.id ? leer_('ventas', 'Materiales').filter(function (m) { return m.id === String(d.id) && m.dr === o.dr && !siNo_(m.archivado); })[0] : null;
    if (d.id && !actual) throw errorUsuario_('DATOS', 'No encuentro ese material. Pulsa Actualizar.');
    if (aprobado && !(actual && siNo_(actual.aprobado))) datos.fechaAprobado = parseISO_(iso_(new Date()));
    if (!aprobado) datos.fechaAprobado = '';
    var id = actual ? actual.id : 'MT-' + ('0000' + (leer_('ventas', 'Materiales').length + 1)).slice(-5);
    if (bytes) {
      var carpeta = subcarpeta_(carpetaObra_(o), 'Materiales');
      var nombre = o.dr + '_' + id + '_' + (nombreArchivo_(material).slice(0, 40) || 'material') + '.' + ext;
      datos.ficha = carpeta.createFile(Utilities.newBlob(bytes, tipo, nombre)).getUrl();
    }
    if (actual) {
      actualizarFila_('ventas', 'Materiales', actual._fila, datos);
    } else {
      datos.id = id; datos.dr = o.dr; datos.registro = new Date(); datos.usuario = u.id; datos.archivado = 'No';
      anadir_('ventas', 'Materiales', datos);
    }
    registrar_(u.id, actual ? 'Material editado' : 'Material nuevo', id + ' · ' + o.dr);
    return { id: id };
  } finally { lock.releaseLock(); }
}

function accArchivarMaterial_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var m = buscarPorId_('ventas', 'Materiales', d.id);
    actualizarFila_('ventas', 'Materiales', m._fila, { archivado: 'Sí' });
    registrar_(u.id, 'Material archivado', m.id);
    return { id: m.id };
  } finally { lock.releaseLock(); }
}

/** Fernando añade una opción a una lista (oficios, proveedores…) desde la app, sin tocar la hoja. */
function accAnadirLista_(u, d) {
  var claves = { oficio: 'Oficios', proveedor: 'Proveedores', pago: 'Formas de pago', estadoObra: 'Estados de obra' };
  var lista = String(d.lista || '');
  if (!claves[lista]) throw errorUsuario_('DATOS', 'Lista no válida.');
  var valor = texto_(d.valor, 60);
  if (valor.length < 2) throw errorUsuario_('DATOS', 'Escribe el nombre.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var actuales = listas_()[lista];
    if (actuales.some(function (x) { return x.toLowerCase() === valor.toLowerCase(); })) throw errorUsuario_('DATOS', 'Ya está en la lista.');
    var filas = leer_('admin', 'Listas');
    var libre = filas.filter(function (f) { return f[lista] === '' || f[lista] === null; })[0];
    var cambio = {}; cambio[lista] = valor;
    if (libre) actualizarFila_('admin', 'Listas', libre._fila, cambio);
    else anadir_('admin', 'Listas', cambio);
    registrar_(u.id, 'Lista ampliada', claves[lista]);
    return { lista: listas_()[lista] };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* PARTE DIARIO, PARTE DE CIERRE Y VACACIONES                          */
/* ------------------------------------------------------------------ */

var MAX_FOTOS_PARTE = 12;   // 0.9.64: antes 6 (Fernando pidió más fotos)
var TIPOS_AUSENCIA = ['Vacaciones', 'Día libre / asuntos propios', 'Médico', 'Otro'];

/** Parte diario de un operario (o del Edson): horas, trabajo y fotos a la carpeta de la obra. */
function accGuardarParte_(u, d) {
  var obra = obrasActivas_().filter(function (o) { return o.dr === String(d.dr || ''); })[0];
  if (!obra) throw errorUsuario_('DATOS', 'Elige la obra.');
  var fecha = parseISO_(d.fecha);
  if (!fecha) throw errorUsuario_('DATOS', 'La fecha no es correcta.');
  var dias = (fecha.getTime() - Date.now()) / 86400000;
  if (dias > 1 || dias < -7) throw errorUsuario_('DATOS', 'El parte debe ser de esta semana (máximo 7 días atrás).');
  var trabajo = texto_(d.trabajo, 600);
  if (trabajo.length < 5) throw errorUsuario_('DATOS', 'Cuenta en una frase qué has hecho.');
  var cierre = d.cierre === true;
  var fotos = Array.isArray(d.fotos) ? d.fotos : [];
  if (fotos.length > MAX_FOTOS_PARTE) throw errorUsuario_('DATOS', 'Máximo ' + MAX_FOTOS_PARTE + ' fotos por parte.');
  if (cierre && fotos.length < 2) throw errorUsuario_('DATOS', 'El parte de cierre necesita al menos 2 fotos del trabajo terminado.');
  var videos = (Array.isArray(d.videos) ? d.videos : []).map(String).filter(function (x) { return /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+/.test(x); });
  if (videos.length > MAX_VIDEOS_PARTE) throw errorUsuario_('DATOS', 'Máximo ' + MAX_VIDEOS_PARTE + ' vídeos por parte.');
  revisarAvances_(String(d.dr || ''), d.avances);
  // 0.9.73 (decisión de Fernando): si la obra tiene partidas abiertas, hay que marcar el % de al menos una
  // o decir por qué hoy no se ha trabajado en ninguna partida
  var sinPartida = texto_(d.sinPartida || '', 200);
  var extra = texto_(d.extra || '', 400);   // 0.9.74: trabajo que no está en las partidas
  if (!cierre && extra.length < 5 && partidasDe_(obra.dr).some(function (p) { return num_(p.avance) < 100; }) && !(Array.isArray(d.avances) && d.avances.length)) {
    if (sinPartida.length < 5) throw errorUsuario_('DATOS', 'Marca el % de las partidas en las que has trabajado hoy (punto 5). Si no has trabajado en ninguna, marca «Hoy no he trabajado en ninguna partida» y di por qué.');
    trabajo = texto_(trabajo + ' · Sin partidas: ' + sinPartida, 800);
  }
  var blobs = fotos.map(function (b64) {
    if (typeof b64 !== 'string' || b64.length > 8000000) throw errorUsuario_('DATOS', 'Una foto es demasiado grande.');
    var bytes;
    try { bytes = Utilities.base64Decode(b64); } catch (e) { throw errorUsuario_('DATOS', 'Una foto no se ha podido leer.'); }
    if (bytes.length < 100 || (bytes[0] & 255) !== 0xFF || (bytes[1] & 255) !== 0xD8) throw errorUsuario_('DATOS', 'Una de las fotos no es una imagen válida.');
    return bytes;
  });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var urls = [];
    if (blobs.length) {
      var carpeta = subcarpeta_(carpetaObra_(obra), cierre ? 'Parte de cierre' : 'Partes diarios');
      var fechaTxt = iso_(fecha), quien = nombreArchivo_(u.nombre);
      urls = blobs.map(function (bytes, n) {
        // Nombre pedido por Fernando: DR-código_fecha_nombre_n.jpg
        var nombre = obra.dr + '_' + fechaTxt + '_' + quien + '_' + (n + 1) + (cierre ? '_cierre' : '') + '.jpg';
        return carpeta.createFile(Utilities.newBlob(bytes, 'image/jpeg', nombre)).getUrl();
      });
    }
    var id = 'PT-' + ('0000' + (leer_('produccion', 'Partes').length + 1)).slice(-5);
    anadir_('produccion', 'Partes', { id: id, registro: new Date(), fecha: fecha, dr: obra.dr, usuario: u.id, nombre: u.nombre,
      horas: '', trabajo: trabajo, numFotos: urls.length, fotos: urls.join(' '), cierre: cierre ? 'Sí' : 'No', facturado: 'No', archivado: 'No', videos: videos.join(' ') });
    registrar_(u.id, cierre ? 'Parte de cierre' : 'Parte diario', id + ' · ' + obra.dr);
    var nAv = apuntarAvances_(u, obra.dr, id, fecha, d.avances);
    apuntarResultadoTareas_(u, d.tareas);
    if (extra.length >= 5) {
      anadir_('produccion', 'Extras', { id: 'EX-' + ('0000' + hoja_('produccion', 'Extras').getLastRow()).slice(-5), fecha: fecha, parte: id, dr: obra.dr,
        usuario: u.id, nombre: u.nombre, descripcion: extra, estado: 'Pendiente', archivado: 'No' });
    }
    return { id: id, avances: nAv, extra: extra.length >= 5 };
  } finally { lock.releaseLock(); }
}

/** Los partes y las peticiones de días de la propia persona (últimos 30 días). */
function accMisPartes_(u) {
  var desde = sumarDias_(iso_(new Date()), -30);
  var mios = leer_('produccion', 'Partes').filter(function (p) { return p.usuario === u.id && !siNo_(p.archivado) && iso_(p.fecha) >= desde; });
  var horasDe = horasDePartesFn_(mios);
  var partes = mios
    .map(function (p) { return { id: p.id, fecha: fmtFecha_(p.fecha), iso: iso_(p.fecha), dr: p.dr, horas: horasDe(p), trabajo: p.trabajo, numFotos: num_(p.numFotos), cierre: siNo_(p.cierre), falta: p.facturado === 'Rechazado' ? String(p.falta || '') : '' }; })
    .sort(function (a, b) { return a.iso < b.iso ? 1 : -1; });
  var vac = leer_('admin', 'Vacaciones').filter(function (v) { return v.usuario === u.id && !siNo_(v.archivado); })
    .map(function (v) { return { id: v.id, desde: fmtFecha_(v.desde), hasta: fmtFecha_(v.hasta), dias: num_(v.dias), tipo: v.tipo, estado: v.estado }; })
    .reverse().slice(0, 10);
  return { partes: partes, vacaciones: vac, tipos: TIPOS_AUSENCIA };
}


/** "Pedir vacaciones / días libres": le llega a la Isa; lo aprueba el Edson o Fernando. */
function accPedirVacaciones_(u, d) {
  var desde = parseISO_(d.desde), hasta = parseISO_(d.hasta || d.desde);
  if (!desde || !hasta) throw errorUsuario_('DATOS', 'Elige las fechas.');
  if (iso_(hasta) < iso_(desde)) throw errorUsuario_('DATOS', 'La fecha final es anterior a la inicial.');
  if (iso_(desde) < sumarDias_(iso_(new Date()), -30)) throw errorUsuario_('DATOS', 'Las fechas son demasiado antiguas.');
  var tipo = String(d.tipo || '');
  if (TIPOS_AUSENCIA.indexOf(tipo) === -1) throw errorUsuario_('DATOS', 'Elige el tipo.');
  var dias = diasLaborables_(iso_(desde), iso_(hasta));
  if (dias < 1 || dias > 40) throw errorUsuario_('DATOS', 'Revisa las fechas (entre 1 y 40 días laborables).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'VC-' + ('0000' + (leer_('admin', 'Vacaciones').length + 1)).slice(-5);
    anadir_('admin', 'Vacaciones', { id: id, registro: new Date(), usuario: u.id, nombre: u.nombre, desde: desde, hasta: hasta,
      dias: dias, tipo: tipo, motivo: texto_(d.motivo, 200), estado: 'Pendiente', archivado: 'No' });
    registrar_(u.id, 'Petición de días', id);
    var aviso = '';
    if (tipo === 'Vacaciones') {
      var hoyTxt = iso_(new Date());
      var sv = saldoVacaciones_(u.id, Number(iso_(desde).slice(0, 4)), empleados_()[u.id] || null, leer_('admin', 'Vacaciones'), hoyTxt, config_());
      if (sv.saldo - sv.pendientesAprobar < 0) aviso = 'Ojo: con esta petición pides más días de los que te quedan (' + (sv.saldo) + '). Lo decidirá el Edson o Fernando.';
    }
    return { id: id, dias: dias, aviso: aviso };
  } finally { lock.releaseLock(); }
}

/** Pantalla de equipo del Edson (y Fernando): horas por persona y obra, partes de cierre y días pedidos. */
function accEquipo_() {
  var hoy = iso_(new Date());
  var lunes = lunesDe_(hoy);
  var desde = sumarDias_(lunes, -7);
  var todosPartes = leer_('produccion', 'Partes'), horasDe = horasDePartesFn_(todosPartes);
  var partes = todosPartes.filter(function (p) { return !siNo_(p.archivado) && iso_(p.fecha) >= desde; })
    .map(function (p) {
      return { id: p.id, iso: iso_(p.fecha), fecha: fmtFecha_(p.fecha), dr: p.dr, nombre: p.nombre, horas: horasDe(p), trabajo: p.trabajo,
        fotos: String(p.fotos || '').split(' ').filter(String), cierre: siNo_(p.cierre) };
    }).sort(function (a, b) { return a.iso < b.iso ? 1 : -1; });
  var semana = partes.filter(function (p) { return p.iso >= lunes; });
  var porPersona = {}, porObra = {};
  semana.forEach(function (p) {
    porPersona[p.nombre] = (porPersona[p.nombre] || 0) + p.horas;
    porObra[p.dr] = (porObra[p.dr] || 0) + p.horas;
  });
  var horasObra = {};
  todosPartes.forEach(function (p) { if (!siNo_(p.archivado)) horasObra[p.dr] = (horasObra[p.dr] || 0) + horasDe(p); });
  var obras = obrasActivas_().map(function (o) {
    return { dr: o.dr, nombre: nombreCortoObra_(o), horasPrev: num_(o.horasPrev), horasReal: Math.round((horasObra[o.dr] || 0) * 100) / 100, semana: Math.round((porObra[o.dr] || 0) * 100) / 100 };
  });
  var conParte = {}; partes.filter(function (p) { return p.iso === hoy; }).forEach(function (p) { conParte[p.nombre] = true; });
  var operarios = usuarios_().filter(function (x) { return x.activo && x.rol === 'OPERARIO'; }).map(function (x) { return { nombre: x.nombre, hoy: !!conParte[x.nombre] }; });
  var vac = leer_('admin', 'Vacaciones').filter(function (v) { return !siNo_(v.archivado) && (v.estado === 'Pendiente' || iso_(v.hasta) >= hoy); })
    .map(function (v) { return { id: v.id, usuario: v.usuario, nombre: v.nombre, desde: fmtFecha_(v.desde), hasta: fmtFecha_(v.hasta), dias: num_(v.dias), tipo: v.tipo, motivo: v.motivo || '', estado: v.estado }; });
  // Para aprobar con criterio: días de vacaciones que le quedan a cada persona que pide.
  var todasVac = leer_('admin', 'Vacaciones'), emps = empleados_(), cfg = config_(), anio = Number(hoy.slice(0, 4));
  vac.forEach(function (v) {
    if (v.tipo === 'Vacaciones') v.saldo = saldoVacaciones_(v.usuario, anio, emps[v.usuario] || null, todasVac, hoy, cfg).saldo;
    delete v.usuario;
  });
  // El Edson solo ve QUIÉN tiene un curso caducado o a punto de caducar (para no mandarle a obra), sin más datos.
  var avisosFormacion = formacionVigente_(hoy).filter(function (f) { return f.color !== 'verde'; })
    .map(function (f) { return { nombre: f.nombre, tipo: f.tipo, estado: f.estado, color: f.color }; });
  return {
    avisosFormacion: avisosFormacion,
    partes: partes,
    porPersona: Object.keys(porPersona).map(function (k) { return { nombre: k, horas: Math.round(porPersona[k] * 100) / 100 }; }),
    obras: obras, operarios: operarios, vacaciones: vac,
    semana: fmtFecha_(parseISO_(lunes)) + ' – ' + fmtFecha_(parseISO_(sumarDias_(lunes, 6)))
  };
}

function accDecidirVacaciones_(u, d) {
  var decision = d.aprobar === true ? 'Aprobada' : (d.aprobar === false ? 'Denegada' : '');
  if (!decision) throw errorUsuario_('DATOS', 'Elige aprobar o denegar.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = buscarPorId_('admin', 'Vacaciones', d.id);
    if (v.estado !== 'Pendiente') throw errorUsuario_('DATOS', 'Esta petición ya está decidida.');
    if (v.usuario === u.id && u.rol !== 'ADMIN') throw errorUsuario_('SIN_PERMISO', 'Tus propios días los aprueba Fernando.');
    actualizarFila_('admin', 'Vacaciones', v._fila, { estado: decision, decidePor: u.id, decision: new Date() });
    registrar_(u.id, 'Días ' + decision.toLowerCase(), v.id);
    return { id: v.id, estado: decision };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* RRHH: FICHA DE EMPLEADO, SALDO DE VACACIONES, CURSOS Y NÓMINAS      */
/* (decidido con Fernando el 06/12/2026)                               */
/* ------------------------------------------------------------------ */

var TIPOS_CONTRATO = ['Indefinido', 'Indefinido adscrito a obra', 'Temporal (circunstancias de la producción)', 'Fijo discontinuo', 'Formación', 'Otro'];
var CATEGORIAS = ['Encargado', 'Oficial 1ª', 'Oficial 2ª', 'Ayudante', 'Peón', 'Técnico', 'Administrativo', 'Otro'];
var JORNADAS = ['Completa', 'Parcial'];
var TIPOS_FORMACION = ['Curso PRL 20 h del oficio', 'Reciclaje PRL', 'Reconocimiento médico', 'Tarjeta Profesional de la Construcción (TPC)',
  'Trabajos en altura', 'Plataformas elevadoras (PEMP)', 'Carretilla elevadora', 'Entrega de EPIs', 'DNI / NIE (solo la fecha)', 'Permiso de trabajo (solo la fecha)'];
var DIAS_AVISO = 30;
var CONFIG_RRHH = [
  ['Días de vacaciones al año', '22', 'Días laborables de vacaciones por persona (convenio). En la ficha de cada empleado se puede poner otro número.'],
  ['Festivos (dd/mm/aaaa, separados por comas)', '', 'Festivos de Alicante del año. No cuentan como días de vacaciones. Ej.: 01/01/2027, 06/01/2027'],
  ['Días del año anterior: se pueden usar hasta (dd/mm)', '31/03', 'Los días que sobran de un año se pueden gastar hasta esta fecha del año siguiente.'],
  ['Comida fija (hh:mm-hh:mm)', '', 'Pausas que se descuentan a quien no fiche ninguna pausa ese día. Varias, separadas por comas. Vacío = solo cuenta lo fichado. Ej.: 10:00-10:30, 14:00-15:30'],
  ['Sin comida fija (nombres, separados por comas)', 'Fabíola', 'A estas personas no se les descuenta la comida fija: solo la pausa que fichen.'],
  ['Producción mínima por operario y día (€)', '350', 'Lo que tiene que sacar un operario al día (mano de obra) para pagar su coste y el margen. Con esto la agenda avisa al Edson si las partidas de un día no pagan la jornada (el Edson no ve euros, solo el %).'],
  ['Horas de la jornada', '8', 'Horas que cuentan cada día. Lo que pase de aquí son horas extra: solo cuentan si la Isa o Fernando las aprueban.'],
  ['Aviso diario a los operarios', 'Eres responsable de llevar las herramientas necesarias para hacer las partidas de cada día.', 'Sale cada día en el parte y en "Mi semana" de cada operario. Vacío = no sale.'],
  ['Vídeo de ayuda · Operarios', '', 'Enlace de Google Drive del vídeo tutorial. Sale como botón «▶ Vídeo de ayuda» abajo en su app. El vídeo tiene que estar compartido como «Cualquier persona con el enlace» (los operarios no tienen cuenta).'],
  ['Vídeo de ayuda · Edson', '', 'Enlace de Google Drive del vídeo tutorial del Edson.'],
  ['Vídeo de ayuda · Fabíola', '', 'Enlace de Google Drive del vídeo tutorial de la Fabíola.'],
  ['Vídeo de ayuda · Isa', '', 'Enlace de Google Drive del vídeo tutorial de la Isa.'],
  ['Vídeo de ayuda · Fernando', '', 'Enlace de Google Drive del vídeo tutorial de Fernando.']
  ,['Hora de entrada de los operarios', '08:00', 'Para la valoración mensual: entrar más de 5 minutos tarde cuenta como retraso.']
  ,['Valoración: contar desde (dd/mm/aaaa)', '17/12/2026', 'La valoración de los operarios solo cuenta partes, retrasos y faltas desde esta fecha.']
];

/** 0.9.43: enlace del vídeo tutorial de cada persona (Config). Solo enlaces de Google Drive. */
function videoAyuda_(rol) {
  var k = { OPERARIO: 8, PRODUCCION: 9, TECNICA: 10, FINANCIERO: 11, ADMIN: 12 }[rol];
  if (k === undefined) return '';
  var v = String(config_()[CONFIG_RRHH[k][0]] || '').trim();
  return /^https:\/\/(drive|docs)\.google\.com\//.test(v) ? v : '';
}

/** Aviso fijo para los operarios (Config): sale cada día en su parte y en "Mi semana". */
function avisoOperarios_() {
  var c = config_(), k = CONFIG_RRHH[7][0];
  return k in c ? String(c[k] || '') : CONFIG_RRHH[7][1];
}

/** Euros que tiene que producir un operario al día (Config). Nunca se envía a la pantalla del Edson: solo jornadas. */
function produccionDia_() {
  var v = num_(config_()[CONFIG_RRHH[5][0]]);
  return v > 0 ? v : num_(CONFIG_RRHH[5][1]);
}

/** Pausas fijas de Config ("10:00-10:30, 14:00-15:30"): lista de {ini, fin} en minutos del día, o null. */
function comidaFija_() {
  var tramos = [];
  String(config_()[CONFIG_RRHH[3][0]] || '').split(/[,;]+/).forEach(function (t) {
    var m = /^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(t);
    if (!m) return;
    var ini = Number(m[1]) * 60 + Number(m[2]), fin = Number(m[3]) * 60 + Number(m[4]);
    if (fin > ini) tramos.push({ ini: ini, fin: fin, texto: ('0' + m[1]).slice(-2) + ':' + m[2] + '–' + ('0' + m[3]).slice(-2) + ':' + m[4] });
  });
  if (!tramos.length) return null;
  var sin = String(config_()[CONFIG_RRHH[4][0]] || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(String);
  return { tramos: tramos, sin: sin };
}

/** Añade a Config los ajustes de RRHH que falten (solo filas nuevas; no cambia nada de lo que ya hay). */
function asegurarConfigRrhh_() {
  var c = config_();
  CONFIG_RRHH.forEach(function (x) {
    if (!(x[0] in c)) anadir_('admin', 'Config', { clave: x[0], valor: x[1], nota: x[2] });
  });
}

var _festivos = null;
function festivos_() {
  if (_festivos) return _festivos;
  _festivos = {};
  String(config_()[CONFIG_RRHH[1][0]] || '').split(/[,;\s]+/).forEach(function (t) {
    var m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) _festivos[m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2)] = true;
  });
  return _festivos;
}

/** Días laborables entre dos fechas (sin sábados, domingos ni festivos de Config). */
function diasLaborables_(desdeIso, hastaIso) {
  var n = 0, f = desdeIso, fest = festivos_();
  for (var i = 0; i < 400 && f <= hastaIso; i++) {
    var dia = parseISO_(f).getDay();
    if (dia !== 0 && dia !== 6 && !fest[f]) n++;
    f = sumarDias_(f, 1);
  }
  return n;
}

function diasEntre_(v, desdeIso, hastaIso) {
  var a = iso_(v.desde), b = iso_(v.hasta) || a;
  if (!a) return 0;
  if (a < desdeIso) a = desdeIso;
  if (b > hastaIso) b = hastaIso;
  return a > b ? 0 : diasLaborables_(a, b);
}

function empleados_() {
  var m = {};
  leer_('admin', 'Empleados').forEach(function (e) { if (e.id && !siNo_(e.archivado)) m[String(e.id).trim()] = e; });
  return m;
}

/**
 * Saldo de vacaciones de una persona en un año:
 * derecho (ficha o Config) + días del año anterior (válidos hasta la fecha de Config) − vacaciones aprobadas.
 * Los días libres, de médico u otros se cuentan aparte y NO descuentan (decisión de Fernando).
 */
function saldoVacaciones_(uid, anio, emp, vacs, hoy, cfg) {
  var derecho = emp && emp.diasVac !== '' && emp.diasVac !== null ? num_(emp.diasVac) : (num_(cfg[CONFIG_RRHH[0][0]]) || 22);
  var anterior = emp && num_(emp.anioPend) === anio ? num_(emp.pendAnt) : 0;
  var lim = String(cfg[CONFIG_RRHH[2][0]] || '31/03').match(/^(\d{1,2})\/(\d{1,2})$/) || [0, '31', '03'];
  var limite = anio + '-' + ('0' + lim[2]).slice(-2) + '-' + ('0' + lim[1]).slice(-2);
  var ini = anio + '-01-01', fin = anio + '-12-31';
  var propias = vacs.filter(function (v) { return v.usuario === uid && !siNo_(v.archivado); });
  var vacAprob = propias.filter(function (v) { return v.estado === 'Aprobada' && v.tipo === 'Vacaciones'; });
  var aprobadas = 0, disfrutadas = 0, antesLimite = 0, pendientes = 0, otros = {};
  vacAprob.forEach(function (v) {
    aprobadas += diasEntre_(v, ini, fin);
    disfrutadas += diasEntre_(v, ini, hoy < fin ? hoy : fin);
    antesLimite += diasEntre_(v, ini, limite);
  });
  propias.forEach(function (v) {
    if (v.estado === 'Pendiente' && v.tipo === 'Vacaciones') pendientes += diasEntre_(v, ini, fin);
    if (v.estado === 'Aprobada' && v.tipo !== 'Vacaciones') otros[v.tipo] = (otros[v.tipo] || 0) + diasEntre_(v, ini, fin);
  });
  var anteriorUsados = Math.min(anterior, antesLimite);
  var anteriorValidos = (hoy > limite && String(anio) === hoy.slice(0, 4)) || String(anio) < hoy.slice(0, 4) ? anteriorUsados : anterior;
  return {
    anio: anio, derecho: derecho, anterior: anterior, anteriorHasta: fmtFecha_(parseISO_(limite)),
    anteriorPerdidos: anterior - anteriorValidos, aprobadas: aprobadas, disfrutadas: disfrutadas,
    pendientesAprobar: pendientes, saldo: derecho + anteriorValidos - aprobadas,
    otros: Object.keys(otros).map(function (k) { return { tipo: k, dias: otros[k] }; })
  };
}

/** Estado de un curso o documento según su fecha de caducidad. */
function estadoFormacion_(f, hoy) {
  var c = iso_(f.caduca);
  if (!c) return { color: 'verde', texto: 'Sin caducidad' };
  if (c < hoy) return { color: 'rojo', texto: 'Caducado el ' + fmtFecha_(f.caduca) };
  if (c <= sumarDias_(hoy, DIAS_AVISO)) return { color: 'ambar', texto: 'Caduca el ' + fmtFecha_(f.caduca) };
  return { color: 'verde', texto: 'Al día hasta ' + fmtFecha_(f.caduca) };
}

function formacionVigente_(hoy) {
  return leer_('admin', 'Formación').filter(function (f) { return f.id && !siNo_(f.archivado); }).map(function (f) {
    var e = estadoFormacion_(f, hoy);
    return { id: f.id, usuario: f.usuario, nombre: f.nombre, tipo: f.tipo, realizado: fmtFecha_(f.realizado), caduca: fmtFecha_(f.caduca),
      cadIso: iso_(f.caduca), color: e.color, estado: e.texto, tieneArchivo: /^https:\/\//.test(String(f.archivo || '')), notas: f.notas || '' };
  }).sort(function (a, b) { return (a.cadIso || '9999') < (b.cadIso || '9999') ? -1 : 1; });
}

/** Avisos de RRHH (cursos, contratos, periodo de prueba) para la Isa y el panel de Fernando. Sin datos personales de más. */
function avisosRrhh_(hoy) {
  var av = [];
  formacionVigente_(hoy).forEach(function (f) {
    if (f.color !== 'verde') av.push({ persona: 'Isa', nivel: f.color, texto: f.nombre + ': ' + f.tipo + ' · ' + f.estado.toLowerCase() });
  });
  var lim = sumarDias_(hoy, DIAS_AVISO);
  var activos = {}; usuarios_().forEach(function (u) { if (u.activo) activos[u.id] = u; });
  var emps = empleados_();
  Object.keys(emps).forEach(function (id) {
    var e = emps[id];
    if (!activos[id]) return;
    var fc = iso_(e.finContrato), fp = iso_(e.finPrueba);
    if (fc && fc <= lim) av.push({ persona: 'Isa', nivel: fc < hoy ? 'rojo' : 'ambar', texto: 'Contrato de ' + e.nombre + (fc < hoy ? ' terminó el ' : ' termina el ') + fmtFecha_(e.finContrato) });
    if (fp && fp >= hoy && fp <= lim) av.push({ persona: 'Isa', nivel: 'ambar', texto: 'Periodo de prueba de ' + e.nombre + ' acaba el ' + fmtFecha_(e.finPrueba) });
  });
  return av;
}

/** Carpeta privada de RRHH en Drive (dentro de "Control Dalago"); nunca se comparte. */
function carpetaRrhh_(sub) {
  var raiz = DriveApp.getFolderById(prop_('CARPETA_RAIZ'));
  var c = subcarpeta_(raiz, 'RRHH');
  (sub || []).forEach(function (n) { c = subcarpeta_(c, n); });
  return c;
}

/** Comprueba el archivo subido: solo PDF (empieza por %PDF) o, si se permite, foto JPEG. */
function archivoSubido_(b64, permitirFoto, maxMb) {
  if (typeof b64 !== 'string' || b64.length > maxMb * 1400000) throw errorUsuario_('DATOS', 'El archivo es demasiado grande (máx. ' + maxMb + ' MB).');
  var bytes;
  try { bytes = Utilities.base64Decode(b64); } catch (e) { throw errorUsuario_('DATOS', 'El archivo no se ha podido leer.'); }
  if (bytes.length > 100 && (bytes[0] & 255) === 0x25 && (bytes[1] & 255) === 0x50 && (bytes[2] & 255) === 0x44 && (bytes[3] & 255) === 0x46) return { bytes: bytes, tipo: 'application/pdf', ext: 'pdf' };
  if (permitirFoto && bytes.length > 100 && (bytes[0] & 255) === 0xFF && (bytes[1] & 255) === 0xD8) return { bytes: bytes, tipo: 'image/jpeg', ext: 'jpg' };
  throw errorUsuario_('DATOS', permitirFoto ? 'El certificado debe ser un PDF o una foto.' : 'La nómina debe ser un archivo PDF.');
}

function personaRrhh_(id) {
  var u = buscarUsuario_(String(id || ''));
  if (!u || u.rol === 'ADMIN') throw errorUsuario_('DATOS', 'Elige una persona de la lista.');
  return u;
}

/** Comprueba otra vez el PIN de quien entra con enlace (antes de abrir una nómina). */
function verificarPin_(uid, pin) {
  pin = String(pin || '');
  if (!/^\d{6}$/.test(pin)) throw errorUsuario_('PIN', 'Escribe tu PIN de 6 números.');
  var reg = JSON.parse(PropertiesService.getScriptProperties().getProperty('ENL_' + uid) || 'null');
  if (!reg) throw errorUsuario_('SESION', 'Vuelve a escribir tu PIN.');
  var cache = CacheService.getScriptCache();
  var clave = 'FALLOS_' + uid;
  var fallos = Number(cache.get(clave) || 0);
  if (fallos >= MAX_FALLOS_PIN) throw errorUsuario_('BLOQUEO', 'Demasiados intentos. Espera 15 minutos y vuelve a probar.');
  if (huella_(reg.salt + pin) !== reg.pin) {
    cache.put(clave, String(fallos + 1), 900);
    registrar_(uid, 'PIN incorrecto (nómina)', '');
    throw errorUsuario_('PIN', 'PIN incorrecto. Te quedan ' + (MAX_FALLOS_PIN - fallos - 1) + ' intentos.');
  }
  cache.remove(clave);
}

function idDrive_(url) {
  var m = String(url || '').match(/[-\w]{25,}/);
  return m ? m[0] : '';
}

/* ---------- Pantalla "Mis días y nóminas" (cada persona, solo lo suyo) ---------- */
function accMisDias_(u) {
  asegurarConfigRrhh_();
  var hoy = iso_(new Date());
  var anio = Number(hoy.slice(0, 4));
  var cfg = config_();
  var vacs = leer_('admin', 'Vacaciones');
  var emp = empleados_()[u.id] || null;
  var peticiones = vacs.filter(function (v) { return v.usuario === u.id && !siNo_(v.archivado); })
    .map(function (v) { return { id: v.id, desde: fmtFecha_(v.desde), hasta: fmtFecha_(v.hasta), dias: num_(v.dias), tipo: v.tipo, estado: v.estado }; })
    .reverse().slice(0, 15);
  var cursos = formacionVigente_(hoy).filter(function (f) { return f.usuario === u.id; })
    .map(function (f) { return { id: f.id, tipo: f.tipo, realizado: f.realizado, caduca: f.caduca, color: f.color, estado: f.estado, tieneArchivo: f.tieneArchivo }; });
  var nominas = leer_('admin', 'Nóminas').filter(function (n) { return n.usuario === u.id && !siNo_(n.archivado); })
    .map(function (n) { return { id: n.id, mes: String(n.mes), vista: !!n.vista }; })
    .sort(function (a, b) { return a.mes < b.mes ? 1 : -1; }).slice(0, 24);
  return {
    saldo: saldoVacaciones_(u.id, anio, emp, vacs, hoy, cfg),
    peticiones: peticiones, tipos: TIPOS_AUSENCIA, cursos: cursos, nominas: nominas,
    pidePin: !!u.sesion
  };
}

/** Descarga de un certificado o una nómina. El servidor comprueba quién puede verlo. */
function accVerArchivo_(u, d) {
  var clase = String(d.clase || '');
  var hoja = clase === 'nomina' ? 'Nóminas' : (clase === 'formacion' ? 'Formación' : '');
  if (!hoja) throw errorUsuario_('DATOS', 'Archivo no disponible.');
  var fila = buscarPorId_('admin', hoja, d.id);
  var esSuyo = fila.usuario === u.id;
  var esRrhh = u.rol === 'ADMIN' || u.rol === 'FINANCIERO';
  if (siNo_(fila.archivado) || !(esSuyo || esRrhh)) throw errorUsuario_('SIN_PERMISO', 'No tienes permiso para ver este archivo.');
  // Nóminas: quien entra con enlace vuelve a escribir su PIN (por si pierde el móvil).
  if (clase === 'nomina' && u.sesion) verificarPin_(u.id, d.pin);
  var idArchivo = idDrive_(fila.archivo);
  if (!idArchivo) throw errorUsuario_('DATOS', 'Este registro no tiene archivo.');
  var blob = DriveApp.getFileById(idArchivo).getBlob();
  if (clase === 'nomina' && esSuyo && !fila.vista) actualizarFila_('admin', 'Nóminas', fila._fila, { vista: new Date() });
  registrar_(u.id, clase === 'nomina' ? 'Nómina descargada' : 'Certificado descargado', fila.id);
  var ext = /pdf/.test(blob.getContentType()) ? 'pdf' : 'jpg';
  var nombre = clase === 'nomina' ? 'Nomina_' + String(fila.mes) + '.' + ext : nombreArchivo_(fila.tipo) + '.' + ext;
  return { nombre: nombre, mime: blob.getContentType(), b64: Utilities.base64Encode(blob.getBytes()) };
}

/* ---------- Pantalla RRHH (Isa y Fernando) ---------- */
function accRrhh_() {
  asegurarConfigRrhh_();
  var hoy = iso_(new Date());
  var anio = Number(hoy.slice(0, 4));
  var cfg = config_();
  var vacs = leer_('admin', 'Vacaciones');
  var emps = empleados_();
  var gente = usuarios_().filter(function (x) { return x.activo && x.rol !== 'ADMIN'; });
  var personas = gente.map(function (x) {
    var e = emps[x.id] || null;
    var s = saldoVacaciones_(x.id, anio, e, vacs, hoy, cfg);
    return {
      id: x.id, nombre: x.nombre, saldo: s,
      ficha: e ? {
        contrato: e.contrato || '', categoria: e.categoria || '', jornada: e.jornada || '', horasSemana: e.horasSemana === '' ? '' : num_(e.horasSemana),
        alta: iso_(e.alta), finPrueba: iso_(e.finPrueba), finContrato: iso_(e.finContrato),
        diasVac: e.diasVac === '' ? '' : num_(e.diasVac), pendAnt: e.pendAnt === '' ? '' : num_(e.pendAnt), anioPend: e.anioPend === '' ? '' : num_(e.anioPend),
        notas: e.notas || ''
      } : null
    };
  });
  var lista = vacs.filter(function (v) { return !siNo_(v.archivado); }).map(function (v) {
    return { id: v.id, nombre: v.nombre, pedida: v.registro ? Utilities.formatDate(v.registro, ZONA, 'dd/MM/yyyy') : '', desde: fmtFecha_(v.desde), hasta: fmtFecha_(v.hasta),
      dias: num_(v.dias), tipo: v.tipo, motivo: v.motivo || '', estado: v.estado };
  }).reverse().slice(0, 60);
  // Nóminas de los últimos 3 meses: quién la tiene subida y quién la ha descargado.
  var meses = [];
  var y = Number(hoy.slice(0, 4)), mm = Number(hoy.slice(5, 7));
  for (var i = 0; i < 3; i++) { meses.push(y + '-' + ('0' + mm).slice(-2)); mm--; if (mm === 0) { mm = 12; y--; } }
  var nom = leer_('admin', 'Nóminas').filter(function (n) { return !siNo_(n.archivado); });
  var tabla = gente.map(function (x) {
    return { id: x.id, nombre: x.nombre, meses: meses.map(function (m) {
      var n = nom.filter(function (y) { return y.usuario === x.id && String(y.mes) === m; })[0];
      return n ? { id: n.id, vista: n.vista ? fmtFecha_(n.vista) : '' } : null;
    }) };
  });
  return {
    personas: personas, vacaciones: lista, listos: listosParaFacturar_(),
    formacion: formacionVigente_(hoy), tiposFormacion: TIPOS_FORMACION,
    contratos: TIPOS_CONTRATO, categorias: CATEGORIAS, jornadas: JORNADAS,
    nominas: { meses: meses, tabla: tabla }, avisos: avisosRrhh_(hoy),
    festivos: String(cfg[CONFIG_RRHH[1][0]] || ''), anio: anio
  };
}

function fechaOpcional_(v, nombre) {
  if (v === '' || v === null || v === undefined) return '';
  var f = parseISO_(v);
  if (!f) throw errorUsuario_('DATOS', 'La fecha "' + nombre + '" no es correcta.');
  return f;
}

function numeroOpcional_(v, min, max, nombre) {
  if (v === '' || v === null || v === undefined) return '';
  var n = num_(v);
  if (!(n >= min && n <= max)) throw errorUsuario_('DATOS', 'Revisa "' + nombre + '".');
  return n;
}

/** Ficha del empleado (contrato y días de vacaciones). Sin DNI, cuenta ni Seguridad Social: eso queda en la gestoría. */
function accGuardarEmpleado_(u, d) {
  var p = personaRrhh_(d.id);
  var contrato = String(d.contrato || ''), categoria = String(d.categoria || ''), jornada = String(d.jornada || '');
  if (contrato && TIPOS_CONTRATO.indexOf(contrato) === -1) throw errorUsuario_('DATOS', 'Elige el tipo de contrato.');
  if (categoria && CATEGORIAS.indexOf(categoria) === -1) throw errorUsuario_('DATOS', 'Elige la categoría.');
  if (jornada && JORNADAS.indexOf(jornada) === -1) throw errorUsuario_('DATOS', 'Elige la jornada.');
  var datos = {
    nombre: p.nombre, contrato: contrato, categoria: categoria, jornada: jornada,
    horasSemana: numeroOpcional_(d.horasSemana, 1, 60, 'Horas a la semana'),
    alta: fechaOpcional_(d.alta, 'Fecha de alta'), finPrueba: fechaOpcional_(d.finPrueba, 'Fin del periodo de prueba'),
    finContrato: fechaOpcional_(d.finContrato, 'Fin de contrato'),
    diasVac: numeroOpcional_(d.diasVac, 0, 60, 'Días de vacaciones al año'),
    pendAnt: numeroOpcional_(d.pendAnt, 0, 60, 'Días del año anterior'),
    anioPend: numeroOpcional_(d.anioPend, 2026, 2100, 'Año en que se usan esos días'),
    notas: texto_(d.notas, 500), actualizado: new Date()
  };
  if (datos.pendAnt !== '' && datos.anioPend === '') datos.anioPend = Number(iso_(new Date()).slice(0, 4));
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var actual = leer_('admin', 'Empleados').filter(function (e) { return String(e.id).trim() === p.id && !siNo_(e.archivado); })[0];
    if (actual) actualizarFila_('admin', 'Empleados', actual._fila, datos);
    else { datos.id = p.id; datos.archivado = 'No'; anadir_('admin', 'Empleados', datos); }
    registrar_(u.id, 'Ficha de empleado', p.id);
    return { id: p.id };
  } finally { lock.releaseLock(); }
}

/** Curso o documento con caducidad. Si ya había uno del mismo tipo para esa persona, el anterior se archiva (no se borra). */
function accGuardarFormacion_(u, d) {
  var p = personaRrhh_(d.usuario);
  var tipo = texto_(d.tipo, 80);
  if (tipo.length < 3) throw errorUsuario_('DATOS', 'Elige o escribe el curso o documento.');
  var realizado = fechaOpcional_(d.realizado, 'Fecha de realización');
  var caduca = fechaOpcional_(d.caduca, 'Caduca el');
  if (realizado && caduca && iso_(caduca) < iso_(realizado)) throw errorUsuario_('DATOS', 'La caducidad es anterior a la fecha de realización.');
  var arch = d.archivo ? archivoSubido_(d.archivo, true, 10) : null;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var filas = leer_('admin', 'Formación');
    var id = 'FO-' + ('0000' + (filas.length + 1)).slice(-5);
    var url = '';
    if (arch) {
      var carpeta = carpetaRrhh_(['Formación', p.id + '_' + nombreArchivo_(p.nombre)]);
      var nombre = p.id + '_' + nombreArchivo_(p.nombre) + '_' + (nombreArchivo_(tipo).slice(0, 40) || 'documento') + '_' + (realizado ? iso_(realizado) : iso_(new Date())) + '.' + arch.ext;
      url = carpeta.createFile(Utilities.newBlob(arch.bytes, arch.tipo, nombre)).getUrl();
    }
    var archivados = 0;
    filas.forEach(function (f) {
      if (f.usuario === p.id && String(f.tipo) === tipo && !siNo_(f.archivado)) { actualizarFila_('admin', 'Formación', f._fila, { archivado: 'Sí' }); archivados++; }
    });
    anadir_('admin', 'Formación', { id: id, usuario: p.id, nombre: p.nombre, tipo: tipo, realizado: realizado, caduca: caduca, archivo: url,
      notas: texto_(d.notas, 300), registro: new Date(), registradoPor: u.id, archivado: 'No' });
    registrar_(u.id, 'Curso o documento', id + ' · ' + p.id);
    return { id: id, renovado: archivados > 0 };
  } finally { lock.releaseLock(); }
}

function accArchivarFormacion_(u, d) {
  var f = buscarPorId_('admin', 'Formación', d.id);
  actualizarFila_('admin', 'Formación', f._fila, { archivado: 'Sí' });
  registrar_(u.id, 'Curso archivado', f.id);
  return { id: f.id };
}

/** La Isa sube la nómina (un PDF por persona y mes). Si ya había una, la anterior se archiva (no se borra). */
function accSubirNomina_(u, d) {
  var p = personaRrhh_(d.usuario);
  var mes = String(d.mes || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw errorUsuario_('DATOS', 'Elige el mes de la nómina.');
  var hoyMes = iso_(new Date()).slice(0, 7);
  if (mes > sumarDias_(hoyMes + '-01', 40).slice(0, 7) || mes < '2026-01') throw errorUsuario_('DATOS', 'Revisa el mes de la nómina.');
  var arch = archivoSubido_(d.pdf, false, 10);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var filas = leer_('admin', 'Nóminas');
    var previas = filas.filter(function (n) { return n.usuario === p.id && String(n.mes) === mes && !siNo_(n.archivado); });
    if (previas.length && d.reemplazar !== true) throw errorUsuario_('YA_EXISTE', 'Ya hay una nómina de ' + p.nombre + ' de ese mes. ¿Quieres cambiarla?');
    var carpeta = carpetaRrhh_(['Nóminas', mes]);
    var nombre = mes + '_' + p.id + '_' + nombreArchivo_(p.nombre) + '_nomina.pdf';
    var url = carpeta.createFile(Utilities.newBlob(arch.bytes, arch.tipo, nombre)).getUrl();
    previas.forEach(function (n) { actualizarFila_('admin', 'Nóminas', n._fila, { archivado: 'Sí' }); });
    var id = 'NO-' + ('0000' + (filas.length + 1)).slice(-5);
    anadir_('admin', 'Nóminas', { id: id, usuario: p.id, nombre: p.nombre, mes: mes, archivo: url, subida: new Date(), subidaPor: u.id, vista: '', archivado: 'No' });
    registrar_(u.id, 'Nómina subida', id + ' · ' + p.id);
    return { id: id, reemplazada: previas.length > 0 };
  } finally { lock.releaseLock(); }
}

/*
 * Facturar (decidido por Fernando el 06/12/2026): el operario manda el parte de cierre con fotos;
 * el Edson (o Fernando) lo valida: "trabajo terminado"; solo entonces la Isa lo ve "listo para facturar".
 * Columna "Factura preparada" de Partes: No → Validado → Sí (o Rechazado).
 */
function cierresPorValidar_() {
  var obras = {}; leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  return leer_('produccion', 'Partes').filter(function (p) {
    return siNo_(p.cierre) && !siNo_(p.archivado) && num_(p.numFotos) >= 2 && (p.facturado === 'No' || p.facturado === '' || p.facturado === null);
  }).map(function (p) { var o = obras[p.dr] || {}; return { id: p.id, dr: p.dr, nombre: o.dr ? nombreCortoObra_(o) : p.dr, quien: p.nombre, fecha: fmtFecha_(p.fecha), trabajo: p.trabajo, fotos: String(p.fotos || '').split(' ').filter(String) }; });
}

/** El Edson (o Fernando) valida o rechaza el parte de cierre. */
function accValidarCierre_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = buscarPorId_('produccion', 'Partes', d.id);
    if (!siNo_(p.cierre)) throw errorUsuario_('DATOS', 'Ese parte no es de cierre.');
    if (p.facturado === 'Validado' || siNo_(p.facturado)) throw errorUsuario_('DATOS', 'Ya está validado.');
    var ok = d.validar === true;
    var falta = ok ? '' : texto_(d.falta, 500);
    if (!ok && falta.length < 5) throw errorUsuario_('DATOS', 'Escribe qué falta para terminar la obra (el operario lo verá).');
    var cambios = { facturado: ok ? 'Validado' : 'Rechazado' };
    if (!ok) cambios.falta = falta + ' (' + u.nombre + ', ' + fmtFecha_(new Date()) + ')';
    actualizarFila_('produccion', 'Partes', p._fila, cambios);
    registrar_(u.id, ok ? 'Cierre validado' : 'Cierre rechazado', p.id + ' · ' + p.dr);
    return { id: p.id, estado: ok ? 'Validado' : 'Rechazado' };
  } finally { lock.releaseLock(); }
}

/* ================================================================== */
/* PRESUPUESTO Y PARTIDAS: el avance de la obra sale de los partes     */
/* ================================================================== */
var PORCENTAJES_PARTIDA = [25, 50, 75, 100];
var TIPOS_PRESUPUESTO = { firmado: 'Presupuesto firmado (con precios)', ejecucion: 'Lista de ejecución (sin precios)',
  costes: 'Costes y material (interno)' };   // 0.9.60: la hoja interna de costes; no se lee como precio; la ven Fernando, el Edson y la Fabíola

/** 0.9.60: la hoja de costes y material más reciente de un lead u obra (o null). */
function hojaCostesDe_(dr) {
  return pdfsObra_(dr).filter(function (x) { return x.tipo === 'costes'; }).sort(function (a, b) { return a.id < b.id ? 1 : -1; })[0] || null;
}

/** 0.9.60: el Edson y la Fabíola abren la hoja de costes (la app la lee con la cuenta de Fernando; ellos no necesitan permiso en Drive). */
function accHojaCostes_(u, d) {
  var dr = texto_(d.dr, 20);
  var x = hojaCostesDe_(dr);
  if (!x) throw errorUsuario_('NO_EXISTE', 'Esta obra todavía no tiene hoja de costes.');
  var blob = DriveApp.getFileById(x.fileId).getBlob();
  if (blob.getBytes().length > 12 * 1024 * 1024) throw errorUsuario_('DATOS', 'La hoja de costes es demasiado grande para abrirla aquí.');
  registrar_(u.id, 'Abre la hoja de costes', dr);
  return { nombre: x.nombre, pdf: Utilities.base64Encode(blob.getBytes()) };
}

/** Fernando sube el PDF del presupuesto firmado o el de la lista de ejecución. Se guarda en la carpeta de la obra. */
function accSubirPresupuesto_(u, d) {
  var o = objetivoPartidas_(d.dr);
  if (!TIPOS_PRESUPUESTO[d.tipo]) throw errorUsuario_('DATOS', 'Elige qué PDF es.');
  // un lead/obra puede tener varios presupuestos (ej.: "Obra" y "Carpintería"), cada uno con su lista de ejecución
  var grupo = texto_(d.grupo || 'Obra', 30) || 'Obra';
  var clave = d.tipo + '|' + grupo;
  var a = archivoSubido_(d.pdf, false, 15);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var carpeta = o.carpeta();
    var nombre = o.dr + '_' + nombreArchivo_(grupo) + '_' + (d.tipo === 'firmado' ? 'presupuesto_firmado' : 'lista_ejecucion') + '_' + iso_(new Date()) + '.pdf';
    var f = carpeta.createFile(Utilities.newBlob(a.bytes, 'application/pdf', nombre));
    // el anterior del mismo tipo queda archivado (no se borra)
    leer_('ventas', 'Presupuestos').filter(function (x) { return x.dr === o.dr && claveTipo_(x.tipo) === clave && !siNo_(x.archivado); })
      .forEach(function (x) { actualizarFila_('ventas', 'Presupuestos', x._fila, { archivado: 'Sí' }); });
    var id = 'PR-' + ('0000' + hoja_('ventas', 'Presupuestos').getLastRow()).slice(-5);
    anadir_('ventas', 'Presupuestos', { id: id, dr: o.dr, tipo: clave, nombre: nombre, url: f.getUrl(), fileId: f.getId(),
      subido: new Date(), usuario: u.nombre, archivado: 'No' });
    registrar_(u.id, 'PDF de presupuesto', id + ' · ' + o.dr);
    return { id: id, url: f.getUrl() };
  } finally { lock.releaseLock(); }
}

/** 0.9.83: quitar una parte entera (p. ej. «Carpintería» que ya va dentro del presupuesto de la Obra): sus PDF se archivan, no se borran.
 *  Después hay que volver a leer y guardar las partidas. */
function accQuitarPartePresupuesto_(u, d) {
  var o = objetivoPartidas_(d.dr);
  var norma = function (g) { return String(g || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); };
  var g = norma(d.grupo);
  if (!g) throw errorUsuario_('DATOS', 'Falta la parte.');
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var n = 0;
    leer_('ventas', 'Presupuestos').forEach(function (x) {
      if (x.dr === o.dr && !siNo_(x.archivado) && norma(claveTipo_(x.tipo).split('|')[1]) === g) { actualizarFila_('ventas', 'Presupuestos', x._fila, { archivado: 'Sí' }); n++; }
    });
    registrar_(u.id, 'Parte de presupuesto quitada', o.dr + ' · ' + n);
    return { n: n };
  } finally { lock.releaseLock(); }
}

/** "firmado" (antiguo, sin grupo) = "firmado|Obra". */
function claveTipo_(t) { t = String(t || ''); return t.indexOf('|') === -1 ? t + '|Obra' : t; }

function pdfsObra_(dr) {
  return leer_('ventas', 'Presupuestos').filter(function (x) { return x.dr === dr && !siNo_(x.archivado); }).map(function (x) {
    var k = claveTipo_(x.tipo).split('|');
    return { id: x.id, tipo: k[0], grupo: k[1], nombre: x.nombre, url: x.url, fileId: x.fileId, subido: fmtFecha_(x.subido) };
  });
}

function prefijoGrupo_(g) {
  return String(g || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'G';
}

/** Ejecútala UNA vez desde el editor tras pegar appsscript.json: pide los permisos nuevos (leer PDF con Drive y Documentos). No cambia nada. */
function autorizarLecturaPdf() {
  DocumentApp.getActiveDocument;  // pide el permiso de Documentos
  if (typeof Drive === 'undefined') throw new Error('Falta el servicio Drive API: revisa que has pegado appsscript.json entero.');
  Drive.About.get({ fields: 'user' });
  Logger.log('Listo: la app ya puede leer los PDF de los presupuestos.');
}

/** Presupuesto y partidas se pueden preparar ya en el lead: el lead y su obra comparten el código DR. */
function objetivoPartidas_(dr) {
  dr = String(dr || '');
  var o = leer_('ventas', 'Obras').filter(function (x) { return x.dr === dr && !siNo_(x.archivado); })[0];
  if (o) return { dr: dr, obra: o, carpeta: function () { return subcarpeta_(carpetaObra_(o), 'Presupuesto'); } };
  var l = leer_('ventas', 'Leads').filter(function (x) { return x.dr === dr && !siNo_(x.archivado); })[0];
  if (!l) throw errorUsuario_('DATOS', 'No encuentro ese código DR.');
  if (l.estado === 'Perdido') throw errorUsuario_('DATOS', 'Ese lead está perdido.');
  return { dr: dr, lead: l, carpeta: function () {
    // mientras es lead: carpeta "_Presupuestos de leads/DR-…"; al ganarlo, los PDF pasan a la carpeta de la obra
    return subcarpeta_(subcarpeta_(DriveApp.getFolderById(prop_('CARPETA_OBRAS')), '_Presupuestos de leads'), dr);
  } };
}

/** Al ganar un lead: los PDF del presupuesto se mueven a la carpeta de la obra (el enlace no cambia). */
function moverPresupuestosAObra_(obra) {
  var destino = subcarpeta_(carpetaObra_(obra), 'Presupuesto'), viejos = null;
  leer_('ventas', 'Presupuestos').filter(function (x) { return x.dr === obra.dr && x.fileId; }).forEach(function (x) {
    // 0.9.84: los PDF sustituidos o quitados van aparte, a «Presupuesto/Antiguos (no usar)», para que nadie los confunda
    var aqui = destino;
    if (siNo_(x.archivado)) { viejos = viejos || subcarpeta_(destino, 'Antiguos (no usar)'); aqui = viejos; }
    try { DriveApp.getFileById(x.fileId).moveTo(aqui); } catch (e) { console.error('No se pudo mover un PDF de presupuesto'); }
  });
}

function partidasDe_(dr) {
  return leer_('produccion', 'Partidas').filter(function (p) { return p.dr === dr && !siNo_(p.archivado); })
    .sort(function (a, b) { return num_(a.orden) - num_(b.orden); });
}

/** Avance de la obra: suma de (peso de cada partida × su avance validado). */
function avanceDePartidas_(partidas) {
  var t = 0, peso = 0;
  partidas.forEach(function (p) { peso += num_(p.peso); t += num_(p.peso) * num_(p.avance) / 100; });
  return peso > 0 ? Math.round(t / peso * 1000) / 10 : null;
}

/** Material de cada partida (lo último que puso Fernando): "codigo" → euros sin IVA. La mano de obra es importe − material. */
function materialDe_(dr) {
  var m = {};
  leer_('produccion', 'MaterialPartida').filter(function (x) { return x.dr === dr; }).forEach(function (x) { m[x.codigo] = num_(x.material); });
  return m;
}

/** Fernando apunta cuánto material lleva cada partida, para que la agenda cuente solo la mano de obra. */
/** 0.9.88: propone el material de cada partida desde la hoja de costes (objetivos de compra): el «Máx. a pagar».
 *  No guarda nada: Fernando lo revisa y pulsa «Guardar material». */
function accProponerMaterial_(u, d) {
  var o = objetivoPartidas_(d.dr);
  var hoja = pdfsObra_(o.dr).filter(function (x) { return x.tipo === 'costes'; }).sort(function (a, b) { return a.id < b.id ? 1 : -1; })[0];
  if (!hoja) throw errorUsuario_('DATOS', 'Esta obra no tiene hoja de costes subida (hueco 3).');
  var max = materialDeCostes_(textoDePdf_(hoja.fileId)), propuesta = {};
  // 0.9.88: solo material (lo suministra otro) → material = máximo; solo mano de obra → 0; las dos cosas → a revisar
  partidasDe_(o.dr).forEach(function (p) {
    if (max[p.codigo] === undefined) return;
    var tipo = tipoPartidaMaterial_(p.descripcion);
    propuesta[p.codigo] = { tipo: tipo, max: max[p.codigo], material: tipo === 'material' ? max[p.codigo] : tipo === 'mo' ? 0 : null };
  });
  return { propuesta: propuesta };
}

function tipoPartidaMaterial_(desc) {
  var d = sinAcentos_(String(desc || '')).toLowerCase().trim();
  if (/mano de obra/.test(d) || /^(retirada|demolicion|desmontaje|limpieza|montaje|colocacion|ayudas|gestion|boletin|tasa|carga|seguridad|proteccion|instalacion del cerramiento|inversion|adaptacion|lineas|cuadro|luminarias|registros)/.test(d)) return 'mo';
  if (/^(muebles?|columnas|encimera|fregadero|estantes|estanteria|panel de revestimiento|mesa|puerta|frentes|interior del|librerias?|armario|ventana|perfiles|equipo de climatizacion|conductos|aparatos sanitarios|revestimiento de paneles|gola|servicio de elevador|mampara|caldera|sanitarios)/.test(d)) return 'material';
  return 'mixto';
}

/** Lee la hoja de costes: por cada código, tres importes «venta · cobro con dto. · máximo a pagar» y se queda con el máximo. */
function materialDeCostes_(texto) {
  var t = String(texto || '').replace(/\r/g, '');
  var reN = /-?\d{1,3}(?:\.\d{3})*,\d{2}/g;
  var marcas = [], m, re = /(^|\s)(\d{2}\.\d{2})\s+(?=[A-Za-zÁÉÍÓÚÑÜáéíóúñü¿(])/g;
  while ((m = re.exec(t))) marcas.push({ codigo: m[2], desde: m.index });
  var res = {}, sueltos = [];
  // 1) en el trozo de cada partida (lo normal)
  marcas.forEach(function (k, i) {
    var trozo = t.slice(k.desde, i + 1 < marcas.length ? marcas[i + 1].desde : t.length);
    var nums = (trozo.match(reN) || []).map(num_);
    for (var j = 0; j + 2 < nums.length; j++) {
      if (nums[j] > 0 && Math.abs(nums[j] * 0.95 - nums[j + 1]) <= Math.max(0.05, nums[j] * 0.01) && nums[j + 2] <= nums[j]) { res[k.codigo] = nums[j + 2]; return; }
    }
    sueltos.push(k.codigo);
  });
  // 2) si Google juntó los números al final del bloque, se reparten en orden entre las partidas sin número
  if (sueltos.length > marcas.length * 0.2) {
    var todos = [], y; reN.lastIndex = 0;
    while ((y = reN.exec(t))) todos.push({ pos: y.index, v: num_(y[0]) });
    var tri = [];
    for (var j = 0; j + 2 < todos.length; j++) {
      var a = todos[j].v, b = todos[j + 1].v, c = todos[j + 2].v;
      if (a > 0 && Math.abs(a * 0.95 - b) <= Math.max(0.05, a * 0.01) && c <= a) { tri.push({ pos: todos[j].pos, max: c }); j += 2; }
    }
    var ev = marcas.map(function (k) { return { pos: k.desde, codigo: k.codigo }; }).concat(tri).sort(function (p, q) { return p.pos - q.pos; });
    var cola = [], res2 = {};
    ev.forEach(function (e) { if (e.codigo) cola.push(e.codigo); else if (cola.length) res2[cola.shift()] = e.max; });
    if (Object.keys(res2).length > Object.keys(res).length) res = res2;
  }
  return res;
}

function accGuardarMaterialPartida_(u, d) {
  var o = objetivoPartidas_(d.dr);
  var partidas = {}; partidasDe_(o.dr).forEach(function (p) { partidas[p.codigo] = p; });
  var lista = Array.isArray(d.materiales) ? d.materiales.slice(0, 400) : [];
  var antes = materialDe_(o.dr), cambios = 0;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    lista.forEach(function (x) {
      var p = partidas[String(x && x.codigo || '')];
      if (!p) return;
      var v = Math.round(num_(x.material) * 100) / 100;
      if (!(v >= 0) || v > num_(p.importe)) throw errorUsuario_('DATOS', 'El material de ' + p.codigo + ' no puede ser mayor que su importe.');
      if ((antes[p.codigo] || 0) === v) return;
      anadir_('produccion', 'MaterialPartida', { dr: o.dr, codigo: p.codigo, material: v, por: u.nombre, actualizado: new Date() });
      cambios++;
    });
    if (cambios) registrar_(u.id, 'Material por partida', o.dr + ' · ' + cambios);
    return { cambios: cambios };
  } finally { lock.releaseLock(); }
}

/** Ficha de presupuesto y partidas de una obra (solo Fernando: lleva importes). */
function accPresupuestoObra_(u, d) {
  var o = objetivoPartidas_(d.dr);
  var pend = {};
  leer_('produccion', 'Avances').filter(function (a) { return a.dr === o.dr && a.estado === 'Pendiente'; }).forEach(function (a) { pend[a.codigo] = true; });
  var mat = materialDe_(o.dr);
  var partidas = partidasDe_(o.dr).map(function (p) {
    return { codigo: p.codigo, fase: p.fase, descripcion: p.descripcion, oficio: p.oficio, cantidad: p.cantidad,
      importe: num_(p.importe), peso: num_(p.peso), avance: num_(p.avance), pendiente: !!pend[p.codigo], material: mat[p.codigo] || 0 };
  });
  var gasto = gastoPorPartida_(o.dr);
  partidas.forEach(function (p) { p.compras = Math.round((gasto.porCodigo[p.codigo] || 0) * 100) / 100; });
  return { dr: o.dr, esLead: !!o.lead, pdfs: pdfsObra_(o.dr), partidas: partidas, avance: avanceDePartidas_(partidas), comprasSinPartida: gasto.sinPartida,
    total: Math.round(partidas.reduce(function (t, p) { return t + p.importe; }, 0) * 100) / 100 };
}

/** Saca el texto de un PDF convirtiéndolo un momento en documento de Google (gratis, dentro de Drive). */
function textoDePdf_(fileId) {
  if (typeof Drive === 'undefined') throw errorUsuario_('DATOS', 'Falta activar el servicio "Drive API" en el editor. Mientras, usa "Pegar el texto".');
  var copia = Drive.Files.copy({ name: 'lectura-temporal-control-dalago', mimeType: MimeType.GOOGLE_DOCS }, fileId);
  try { return DocumentApp.openById(copia.id).getBody().getText(); }
  finally { try { DriveApp.getFileById(copia.id).setTrashed(true); } catch (e) { /* copia temporal */ } }
}

var RE_UNIDAD = '(?:m²|m2|m³|m3|ml|m|Ud|ud|UD|uds|Uds|u|kg|h|pa|Pa|PA|l)';   // 0.9.85: «Pa» (partida alzada) no se leía
var RE_NUM = '(\\d{1,3}(?:\\.\\d{3})*(?:,\\d+)?|\\d+(?:,\\d+)?)';

/** Lee las partidas del presupuesto firmado: código, título e importe (cantidad × precio). */
function partidasDePresupuesto_(texto) {
  var t = String(texto || '').replace(/\r/g, '').replace(/\\\./g, '.');
  var re = /^[ \t]*(\d{2}\.\d{2})[ \t]+([A-Za-zÁÉÍÓÚÑÜáéíóúñü¿(][^\n]*)$/gm, m, marcas = [];
  while ((m = re.exec(t))) marcas.push({ codigo: m[1], titulo: m[2], desde: m.index, fin: re.lastIndex });
  var RE_NUMS = '(-?' + RE_NUM.slice(1);   // 0.9.85: precio e importe pueden ser negativos (bonificaciones)
  var reMed = new RegExp('(?:^|\\s)' + RE_UNIDAD + '\\s+' + RE_NUM + '\\s+' + RE_NUMS + '\\s+' + RE_NUMS + '(?=\\s|$)');
  var vistas = {};
  var lista = marcas.map(function (k, i) {
    var trozo = t.slice(k.desde, i + 1 < marcas.length ? marcas[i + 1].desde : t.length);
    var x = reMed.exec(trozo);
    var importe = '', cantidad = '';
    if (x) {
      var c = num_(x[1]), pr = num_(x[2]), im = num_(x[3]);
      if (Math.abs(c * pr - im) <= Math.max(1, Math.abs(im) * 0.02)) { importe = im; cantidad = x[1] + ' ' + x[0].trim().split(/\s+/)[0]; }
    }
    var titulo = k.titulo.split(/\s{2,}/)[0].replace(/\s*·\s*a confirmar.*$/i, '').trim();
    if (x && titulo.indexOf(x[0].trim()) > 0) titulo = titulo.slice(0, titulo.indexOf(x[0].trim())).trim();
    return { codigo: k.codigo, descripcion: titulo.slice(0, 160), importe: importe, cantidad: cantidad, _desde: k.desde };
  }).filter(function (p) { if (vistas[p.codigo]) return false; vistas[p.codigo] = true; return true; });
  // 0.9.87: al convertir el PDF, Google a veces junta los importes de varias partidas al final del bloque
  // («Pa 1 424,28 424,28 Pa 1 599,14 599,14»). Si faltan muchos importes, se reparten en orden: cada importe
  // va a la primera partida pendiente; en cada «Subtotal capítulo» se vacía la cola.
  var conImp = lista.filter(function (p) { return p.importe !== ''; }).length;
  if (lista.length && conImp < lista.length * 0.8) {
    var reG = new RegExp(reMed.source, 'g'), eventos = [], y;
    lista.forEach(function (p) { eventos.push({ pos: p._desde, p: p }); });
    while ((y = reG.exec(t))) {
      var c2 = num_(y[1]), pr2 = num_(y[2]), im2 = num_(y[3]);
      if (Math.abs(c2 * pr2 - im2) <= Math.max(1, Math.abs(im2) * 0.02)) eventos.push({ pos: y.index + 1, imp: im2, cant: y[1] + ' ' + y[0].trim().split(/\s+/)[0] });
    }
    var reSub = /Subtotal cap[ií]tulo/gi; while ((y = reSub.exec(t))) eventos.push({ pos: y.index, sub: true });
    eventos.sort(function (a, b) { return a.pos - b.pos; });
    var cola = [], asignado = {};
    lista.forEach(function (p) { p._q = ''; p._qc = ''; });
    eventos.forEach(function (e) {
      if (e.p) cola.push(e.p);
      else if (e.sub) cola = [];
      else if (cola.length) { var q = cola.shift(); q._q = e.imp; q._qc = e.cant; }
    });
    var conCola = lista.filter(function (p) { return p._q !== ''; }).length;
    if (conCola > conImp) lista.forEach(function (p) { p.importe = p._q; p.cantidad = p._qc; });
  }
  lista.forEach(function (p) { delete p._desde; delete p._q; delete p._qc; });
  return lista;
}

var RE_OFICIOS = /\s+((?:Albañil|Fontanero|Electricista|Pladurista|Alicatador|Solador|Pintor|Carpintero|Mamparista|Cristalero|Escayolista|Cerrajero|Limpieza|Peón|Instalador)(?:\s*\/\s*[A-Za-zÁÉÍÓÚáéíóúñ]+)?)$/i;

/** Lee la lista de ejecución: fases y partidas (sin precios), en el orden de trabajo. */
function partidasDeEjecucion_(texto) {
  var t = String(texto || '').replace(/\r/g, '').replace(/\\\./g, '.').replace(/\\\[ ?\\\]/g, '[ ]');
  var lineas = t.split('\n'), fase = '', orden = 0, res = [], vistas = {};
  lineas.forEach(function (l) {
    var f = /^\s*(\d{1,2})\.\s+([A-ZÁÉÍÓÚÑ][^\[\]]{2,60})$/.exec(l)
      || /^\s*(\d{2})\s+([A-ZÁÉÍÓÚÑ]{3,}[,.]?\s+[A-ZÁÉÍÓÚÑÜ0-9][^\n]{0,80})$/.exec(l);   // 0.9.85: capítulo «01 MEDIOS AUXILIARES…»
    if (f && !/^\s*\d{2}\.\d{2}/.test(l)) { fase = Number(f[1]) + '. ' + f[2].trim(); return; }
    var m = /^\s*(?:\[\s*\]|☐|□|■|▪|◻|◼|✓|✔|•|-)?\s*(\d{2}\.\d{2})\s+(.+)$/.exec(l);   // 0.9.85: también «■ 01.01»
    if (!m || vistas[m[1]]) return;
    var resto = m[2].trim(), cantidad = '';
    var q = new RegExp('\\s+' + RE_NUM + '\\s*(' + RE_UNIDAD + ')\\s*$').exec(resto);
    if (q) { cantidad = q[1] + ' ' + q[2]; resto = resto.slice(0, q.index).trim(); }
    var of = RE_OFICIOS.exec(resto), oficio = '';
    if (of) { oficio = of[1]; resto = resto.slice(0, of.index).trim(); }
    vistas[m[1]] = true;
    res.push({ codigo: m[1], fase: fase, orden: ++orden, descripcion: resto.slice(0, 160), oficio: oficio, cantidad: cantidad });
  });
  return res;
}

/** Junta las dos listas: orden y fases de la ejecución, importes del presupuesto firmado. Devuelve una propuesta para revisar. */
function unirPartidas_(firmado, ejecucion) {
  var porCodigo = {}; firmado.forEach(function (p) { porCodigo[p.codigo] = p; });
  var avisos = [], lista;
  if (ejecucion.length) {
    lista = ejecucion.map(function (e) {
      var f = porCodigo[e.codigo];
      if (!f && firmado.length) avisos.push(e.codigo + ' está en la lista de ejecución pero no en el presupuesto: ponle el importe.');
      return { codigo: e.codigo, fase: e.fase, descripcion: e.descripcion || (f ? f.descripcion : ''), oficio: e.oficio,
        cantidad: e.cantidad || (f ? f.cantidad : ''), importe: f && f.importe !== '' ? f.importe : '' };
    });
    var enEjec = {}; ejecucion.forEach(function (e) { enEjec[e.codigo] = true; });
    var capEjec = {}; ejecucion.forEach(function (e) { capEjec[e.codigo.slice(0, 2)] = true; });
    firmado.filter(function (f) { return !enEjec[f.codigo]; }).forEach(function (f) {
      var cap = f.codigo.slice(0, 2);
      // 0.9.85: un capítulo entero que no está en la lista de ejecución = partidas opcionales (no van en el total): fuera
      if (!capEjec[cap]) { avisos.push(f.codigo + ' (' + f.descripcion + '): no está en la lista de ejecución; la dejo fuera (parece opcional).'); return; }
      // 0.9.85: una bonificación o descuento (importe negativo) se resta de la partida anterior de su capítulo
      if (typeof f.importe === 'number' && f.importe < 0) {
        var prev = lista.filter(function (x) { return x.codigo.slice(0, 2) === cap && typeof x.importe === 'number'; }).pop();
        if (prev) { prev.importe = Math.max(0, Math.round((prev.importe + f.importe) * 100) / 100); avisos.push(f.codigo + ' (' + f.descripcion + ', ' + f.importe + ' €) se ha restado de ' + prev.codigo + '.'); return; }
      }
      avisos.push(f.codigo + ' está en el presupuesto pero no en la lista de ejecución.');
      lista.push({ codigo: f.codigo, fase: 'Solo en el presupuesto', descripcion: f.descripcion, oficio: '', cantidad: f.cantidad, importe: f.importe });
    });
  } else {
    lista = firmado.map(function (f) { return { codigo: f.codigo, fase: 'Capítulo ' + f.codigo.slice(0, 2), descripcion: f.descripcion, oficio: '', cantidad: f.cantidad, importe: f.importe }; });
  }
  lista.forEach(function (p) { if (p.importe === '' && porCodigo[p.codigo]) avisos.push(p.codigo + ': no he podido leer el importe.'); });
  return { partidas: lista, avisos: avisos };
}

/** Lee los PDF de la obra (o el texto pegado) y propone las partidas con su peso. No guarda nada. */
function accLeerPartidas_(u, d) {
  var o = objetivoPartidas_(d.dr);
  // texto pegado: se conservan los saltos de línea (cada partida va en su línea); solo se lee, nunca se ejecuta
  var limpio = function (v) { return String(v || '').slice(0, 200000).replace(/\r/g, '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, ' ').trim(); };
  var txtF = limpio(d.textoFirmado), txtE = limpio(d.textoEjecucion);
  var r;
  if (!txtF && !txtE) {
    var pdfs = pdfsObra_(o.dr);
    // 0.9.49: basta con la lista de ejecución (sin importes: el avance se reparte a partes iguales)
    if (!pdfs.length) throw errorUsuario_('DATOS', 'Sube antes la lista de ejecución (y, si quieres importes, el presupuesto firmado).');
    // la parte se compara sin mayúsculas ni tildes: "obra carpintería" = "Obra Carpinteria"
    var normaG = function (g) { return String(g || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); };
    var grupos = [], vistosG = {};
    pdfs = pdfs.filter(function (x) { return x.tipo !== 'costes'; });   // 0.9.60: la hoja de costes nunca se lee como partidas
    if (!pdfs.length) throw errorUsuario_('DATOS', 'Sube antes la lista de ejecución (y, si quieres importes, el presupuesto firmado).');
    pdfs.forEach(function (x) { var k = normaG(x.grupo); x.grupoK = k; if (!vistosG[k]) { vistosG[k] = true; grupos.push(x.grupo); } });
    grupos.sort(function (a, b) { return (/^obra$/i.test(b)) - (/^obra$/i.test(a)); });
    r = { partidas: [], avisos: [] };
    grupos.forEach(function (g) {
      var f = pdfs.filter(function (x) { return x.grupoK === normaG(g) && x.tipo === 'firmado'; })[0];
      var e = pdfs.filter(function (x) { return x.grupoK === normaG(g) && x.tipo === 'ejecucion'; })[0];
      if (!f && !e) return;   // 0.9.60: una parte con solo la hoja de costes no tiene partidas
      if (!f) { r.avisos.push(g + ': sin presupuesto firmado. Puedes guardar las partidas así: todas pesan lo mismo en el avance y la barra «¿paga el día?» no se calcula. Si quieres, escribe tú los importes.'); }
      var uno = unirPartidas_(partidasDePresupuesto_(f ? textoDePdf_(f.fileId) : ''), partidasDeEjecucion_(e ? textoDePdf_(e.fileId) : ''));
      var varios = grupos.length > 1;
      uno.partidas.forEach(function (p) {
        if (varios) { p.codigo = prefijoGrupo_(g) + '-' + p.codigo; p.fase = g + ' · ' + p.fase; }
        r.partidas.push(p);
      });
      uno.avisos.forEach(function (a) { r.avisos.push(varios ? g + ': ' + a : a); });
    });
  } else {
    r = unirPartidas_(partidasDePresupuesto_(txtF), partidasDeEjecucion_(txtE));
  }
  if (!r.partidas.length) throw errorUsuario_('DATOS', 'No he encontrado partidas con código (01.01, 01.02…). Prueba con "Pegar el texto".');
  return r;
}

/** Guarda las partidas revisadas por Fernando. Si ya había, se archivan y se conserva el avance de las que siguen. */
function accGuardarPartidas_(u, d) {
  var o = objetivoPartidas_(d.dr);
  var lista = Array.isArray(d.partidas) ? d.partidas.slice(0, 400) : [];
  if (!lista.length) throw errorUsuario_('DATOS', 'No hay partidas que guardar.');
  var vistas = {};
  lista = lista.map(function (p, i) {
    var codigo = texto_(p.codigo, 12);
    if (!/^([A-Z]{1,4}-)?\d{1,3}(\.\d{1,3}){0,2}$/.test(codigo)) throw errorUsuario_('DATOS', 'La partida ' + (i + 1) + ' no tiene un código válido (ej.: 01.02 o CAR-01.02).');
    if (vistas[codigo]) throw errorUsuario_('DATOS', 'El código ' + codigo + ' está repetido.');
    vistas[codigo] = true;
    var imp = Math.round(num_(p.importe) * 100) / 100;
    if (!(imp >= 0 && imp < 10000000)) throw errorUsuario_('DATOS', 'Revisa el importe de ' + codigo + '.');
    var desc = texto_(p.descripcion, 160);
    if (desc.length < 2) throw errorUsuario_('DATOS', 'Falta la descripción de ' + codigo + '.');
    return { codigo: codigo, fase: texto_(p.fase, 80), descripcion: desc, oficio: texto_(p.oficio, 40), cantidad: texto_(p.cantidad, 30), importe: imp };
  });
  var total = lista.reduce(function (t, p) { return t + p.importe; }, 0);
  // 0.9.49: sin importes (solo lista de ejecución) todas las partidas pesan lo mismo
  var sinImportes = !(total > 0);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var antes = {};
    partidasDe_(o.dr).forEach(function (p) { antes[p.codigo] = num_(p.avance); actualizarFila_('produccion', 'Partidas', p._fila, { archivado: 'Sí' }); });
    var n = hoja_('produccion', 'Partidas').getLastRow();
    lista.forEach(function (p, i) {
      anadir_('produccion', 'Partidas', { id: 'PA-' + ('00000' + (n + i)).slice(-6), dr: o.dr, codigo: p.codigo, fase: p.fase, orden: i + 1,
        descripcion: p.descripcion, oficio: p.oficio, cantidad: p.cantidad, importe: p.importe,
        peso: sinImportes ? Math.round(10000 / lista.length) / 100 : Math.round(p.importe / total * 10000) / 100, avance: antes[p.codigo] || 0, actualizado: new Date(), archivado: 'No' });
    });
    recalcularAvanceObra_(o.dr);
    registrar_(u.id, 'Partidas guardadas', o.dr + ' · ' + lista.length);
    return { partidas: lista.length, total: Math.round(total * 100) / 100, sinImportes: sinImportes };
  } finally { lock.releaseLock(); }
}

/** 0.9.62: pesos según los importes; si no hay importes, todas pesan lo mismo. */
function repesarPartidas_(dr) {
  var l = partidasDe_(dr);
  if (!l.length) return;
  var total = l.reduce(function (t, p) { return t + num_(p.importe); }, 0);
  l.forEach(function (p) {
    var peso = total > 0 ? Math.round(num_(p.importe) / total * 10000) / 100 : Math.round(10000 / l.length) / 100;
    if (Math.abs(num_(p.peso) - peso) > 0.001) actualizarFila_('produccion', 'Partidas', p._fila, { peso: peso });
  });
}

/** 0.9.62: partidas de una obra para editarlas (el Edson no ve importes). */
function accPartidasEditar_(u, d) {
  var o = objetivoPartidas_(d.dr);
  return { dr: o.dr, partidas: partidasDe_(o.dr).map(function (p) {
    return { codigo: p.codigo, fase: p.fase, descripcion: p.descripcion, oficio: p.oficio, cantidad: p.cantidad, avance: num_(p.avance) };
  }) };
}

/** 0.9.62: cambiar (accion «cambiar»), añadir («nueva») o archivar («archivar») una partida. Los importes no se tocan aquí. */
function accEditarPartida_(u, d) {
  var o = objetivoPartidas_(d.dr);
  var accion = String(d.accion || '');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var lista = partidasDe_(o.dr), r;
    if (accion === 'nueva') {
      var desc = texto_(d.descripcion, 160);
      if (desc.length < 3) throw errorUsuario_('DATOS', 'Escribe qué hay que hacer en la partida nueva.');
      var n = 1; while (lista.some(function (p) { return p.codigo === 'EXT-' + ('0' + n).slice(-2); })) n++;
      var codigo = 'EXT-' + ('0' + n).slice(-2);
      var orden = lista.reduce(function (m, p) { return Math.max(m, num_(p.orden)); }, 0) + 1;
      var fila = hoja_('produccion', 'Partidas').getLastRow();
      anadir_('produccion', 'Partidas', { id: 'PA-' + ('00000' + fila).slice(-6), dr: o.dr, codigo: codigo, fase: texto_(d.fase, 80) || 'Trabajos añadidos', orden: orden,
        descripcion: desc, oficio: texto_(d.oficio, 40), cantidad: texto_(d.cantidad, 30), importe: 0, peso: 0, avance: 0, actualizado: new Date(), archivado: 'No' });
      r = { codigo: codigo };
      registrar_(u.id, 'Partida añadida', o.dr + ' · ' + codigo);
    } else {
      var p = lista.filter(function (x) { return x.codigo === String(d.codigo || ''); })[0];
      if (!p) throw errorUsuario_('NO_EXISTE', 'Esa partida ya no está.');
      if (accion === 'archivar') {
        if (lista.length <= 1) throw errorUsuario_('DATOS', 'Es la única partida de la obra: no se puede quitar.');
        actualizarFila_('produccion', 'Partidas', p._fila, { archivado: 'Sí', actualizado: new Date() });
        registrar_(u.id, 'Partida archivada', o.dr + ' · ' + p.codigo);
      } else if (accion === 'cambiar') {
        var desc2 = texto_(d.descripcion, 160);
        if (desc2.length < 3) throw errorUsuario_('DATOS', 'La descripción no puede quedar vacía.');
        actualizarFila_('produccion', 'Partidas', p._fila, { descripcion: desc2, fase: texto_(d.fase, 80), oficio: texto_(d.oficio, 40), cantidad: texto_(d.cantidad, 30), actualizado: new Date() });
        registrar_(u.id, 'Partida cambiada', o.dr + ' · ' + p.codigo);
      } else throw errorUsuario_('DATOS', 'Acción no válida.');
      r = { codigo: p.codigo };
    }
    repesarPartidas_(o.dr);
    recalcularAvanceObra_(o.dr);
    return r;
  } finally { lock.releaseLock(); }
}

/** El % de la ficha de obra pasa a ser el calculado con las partidas. */
function recalcularAvanceObra_(dr) {
  var av = avanceDePartidas_(partidasDe_(dr));
  if (av === null) return null;
  var o = leer_('ventas', 'Obras').filter(function (x) { return x.dr === dr && !siNo_(x.archivado); })[0];
  if (o) actualizarFila_('ventas', 'Obras', o._fila, { avance: Math.round(av) });
  return av;
}

/** Partidas para el parte diario: sin importes ni pesos. */
function accPartidasParte_(u, d) {
  var dr = String(d.dr || '');
  if (!obrasActivas_().some(function (o) { return o.dr === dr; })) throw errorUsuario_('DATOS', 'Elige la obra.');
  var pend = {};
  leer_('produccion', 'Avances').filter(function (a) { return a.dr === dr && a.estado === 'Pendiente'; })
    .forEach(function (a) { pend[a.codigo] = Math.max(pend[a.codigo] || 0, num_(a.porcentaje)); });
  var hoy = iso_(new Date()), plan = {}, libres = [];
  tareasActivas_().filter(function (t) { return t.usuario === u.id && t.dr === dr && t.diaIso === hoy; }).forEach(function (t) {
    if (t.codigo) plan[t.codigo] = t.objetivo || true; else libres.push({ id: t.id, descripcion: t.descripcion, resultado: t.resultado });
  });
  return { partidas: partidasDe_(dr).map(function (p) {
    return { codigo: p.codigo, fase: p.fase, descripcion: p.descripcion, oficio: p.oficio, avance: num_(p.avance), pendiente: pend[p.codigo] || 0,
      checklist: checklistPara_(p.oficio), previsto: plan[p.codigo] === true ? 'avanzar' : (plan[p.codigo] || '') };
  }), tareasLibres: libres, aviso: avisoOperarios_(), porcentajes: PORCENTAJES_PARTIDA, motivosParada: MOTIVOS_PARADA, resultados: RESULTADOS_TAREA };
}

function revisarAvances_(dr, avances) {
  if (avances === undefined || avances === null) return;
  if (!Array.isArray(avances) || avances.length > 60) throw errorUsuario_('DATOS', 'Revisa las partidas marcadas.');
  if (!avances.length) return;
  var partidas = {}; partidasDe_(dr).forEach(function (p) { partidas[p.codigo] = p; });
  avances.forEach(function (a) {
    var p = partidas[String(a && a.codigo || '')];
    if (!p) throw errorUsuario_('DATOS', 'Una de las partidas ya no está en la obra. Vuelve a abrir el parte.');
    var pct = Number(a.porcentaje);
    if (PORCENTAJES_PARTIDA.indexOf(pct) === -1) throw errorUsuario_('DATOS', 'El avance de ' + p.codigo + ' debe ser 25, 50, 75 o 100 %.');
    if (pct <= num_(p.avance)) throw errorUsuario_('DATOS', p.codigo + ' ya estaba al ' + num_(p.avance) + ' %.');
    if (pct === 100) {
      var puntos = checklistPara_(p.oficio), marcados = Array.isArray(a.checklist) ? a.checklist : [];
      if (marcados.length !== puntos.length || marcados.some(function (x) { return x !== true; }))
        throw errorUsuario_('DATOS', 'Para dar ' + p.codigo + ' por terminada, repasa y marca toda la lista de calidad.');
    }
  });
}

function apuntarAvances_(u, dr, parteId, fecha, avances) {
  if (!Array.isArray(avances) || !avances.length) return 0;
  var partidas = {}; partidasDe_(dr).forEach(function (p) { partidas[p.codigo] = p; });
  var n = hoja_('produccion', 'Avances').getLastRow();
  avances.forEach(function (a, i) {
    var p = partidas[a.codigo];
    anadir_('produccion', 'Avances', { id: 'AV-' + ('00000' + (n + i)).slice(-6), fecha: fecha, parte: parteId, dr: dr, codigo: p.codigo,
      usuario: u.id, nombre: u.nombre, porcentaje: Number(a.porcentaje), anterior: num_(p.avance), estado: 'Pendiente', revisadoPor: '', revisado: '' });
    if (Number(a.porcentaje) === 100) anadir_('produccion', 'Calidad', { id: 'CQ-' + ('00000' + (n + i)).slice(-6), fecha: new Date(),
      avance: 'AV-' + ('00000' + (n + i)).slice(-6), dr: dr, codigo: p.codigo, usuario: u.id, nombre: u.nombre, puntos: checklistPara_(p.oficio).join(' · ') });
  });
  return avances.length;
}

/** Lo que el Edson tiene que revisar: el % que dicen los operarios, con las fotos de su parte. */
function accAvancesPorValidar_() {
  var partes = {}; leer_('produccion', 'Partes').forEach(function (p) { partes[p.id] = p; });
  var obras = {}; leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  var desc = {}; leer_('produccion', 'Partidas').filter(function (p) { return !siNo_(p.archivado); }).forEach(function (p) { desc[p.dr + '|' + p.codigo] = p; });
  var grupos = {};
  leer_('produccion', 'Avances').filter(function (a) { return a.estado === 'Pendiente'; }).forEach(function (a) {
    var g = grupos[a.parte];
    if (!g) {
      var pt = partes[a.parte] || {}, o = obras[a.dr] || {};
      g = grupos[a.parte] = { parte: a.parte, dr: a.dr, obra: o.dr ? nombreCortoObra_(o) : a.dr, quien: a.nombre, fecha: fmtFecha_(a.fecha),
        trabajo: pt.trabajo || '', fotos: String(pt.fotos || '').split(' ').filter(String), avances: [] };
    }
    var p = desc[a.dr + '|' + a.codigo] || {};
    g.avances.push({ id: a.id, codigo: a.codigo, descripcion: p.descripcion || '', fase: p.fase || '', antes: num_(a.anterior), ahora: num_(a.porcentaje) });
  });
  return { grupos: Object.keys(grupos).map(function (k) { return grupos[k]; }) };
}

/** El Edson (o Fernando) acepta o rechaza el % de una partida. Si acepta, sube el avance de la obra. */
function accValidarAvance_(u, d) {
  var ids = Array.isArray(d.ids) ? d.ids.slice(0, 60).map(function (x) { return texto_(x, 20); }) : [];
  if (!ids.length) throw errorUsuario_('DATOS', 'No hay nada que validar.');
  var ok = d.validar === true;
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var obrasTocadas = {};
    ids.forEach(function (id) {
      var a = buscarPorId_('produccion', 'Avances', id);
      if (!a || a.estado !== 'Pendiente') return;
      actualizarFila_('produccion', 'Avances', a._fila, { estado: ok ? 'Aceptado' : 'Rechazado', revisadoPor: u.nombre, revisado: new Date() });
      if (ok) {
        var p = partidasDe_(a.dr).filter(function (x) { return x.codigo === a.codigo; })[0];
        if (p && num_(a.porcentaje) > num_(p.avance)) actualizarFila_('produccion', 'Partidas', p._fila, { avance: num_(a.porcentaje), actualizado: new Date() });
        obrasTocadas[a.dr] = true;
      }
    });
    var avance = {};
    Object.keys(obrasTocadas).forEach(function (dr) { avance[dr] = recalcularAvanceObra_(dr); });
    registrar_(u.id, ok ? 'Avance aceptado' : 'Avance rechazado', ids.join(', '));
    return { avance: avance };
  } finally { lock.releaseLock(); }
}

// ---------- Lista de calidad antes de dar una partida por terminada ----------
var CHECKLIST_BASE = [
  ['Albañil', 'Plomo y nivel comprobados'], ['Albañil', 'Remates de esquinas y encuentros hechos'], ['Albañil', 'Zona limpia y escombro fuera'],
  ['Alicatador', 'Juntas limpias y rejuntadas'], ['Alicatador', 'Piezas a nivel, sin cejas'], ['Alicatador', 'Silicona en encuentros y esquinas'],
  ['Fontanero', 'Prueba de presión sin fugas'], ['Fontanero', 'Desagües probados con agua'], ['Fontanero', 'Llaves de corte accesibles'],
  ['Electricista', 'Probado con corriente: luces y enchufes funcionan'], ['Electricista', 'Cajas y mecanismos bien fijados'], ['Electricista', 'Nada de cable a la vista'],
  ['Pintor', 'Sin manchas ni goteos'], ['Pintor', 'Cortes rectos en esquinas y techo'], ['Pintor', 'Suelo y carpinterías limpios'],
  ['Pladurista', 'Juntas encintadas y lijadas'], ['Pladurista', 'Tornillos rehundidos y emplastecidos'], ['Pladurista', 'Registros colocados'],
  ['Carpintero', 'Abre y cierra sin rozar'], ['Carpintero', 'Herrajes y tiradores ajustados'], ['Carpintero', 'Tapajuntas rematados'],
  ['Mamparista', 'Vidrio sellado con silicona'], ['Mamparista', 'Abre y cierra bien'], ['Mamparista', 'Sin marcas en el vidrio'],
  ['Limpieza', 'Sin polvo en suelos y superficies'], ['Limpieza', 'Restos de obra retirados'], ['Limpieza', 'Cristales y sanitarios limpios'],
  ['General', 'Hecho como dice la lista de ejecución'], ['General', 'Zona limpia y recogida'], ['General', 'Fotos del trabajo terminado']
];

/** Lista de calidad por oficio. Está en la pestaña "Checklist" de Producción: Fernando puede cambiar o añadir puntos allí. */
function listaChecklist_() {
  var filas = leer_('produccion', 'Checklist');
  if (!filas.length) {
    CHECKLIST_BASE.forEach(function (x) { anadir_('produccion', 'Checklist', { oficio: x[0], punto: x[1], activo: 'Sí' }); });
    filas = CHECKLIST_BASE.map(function (x) { return { oficio: x[0], punto: x[1], activo: 'Sí' }; });
  }
  return filas.filter(function (f) { return f.punto && !(f.activo === 'No' || f.activo === false); });
}

var _checklistCache = null;
function checklistPara_(oficio) {
  if (!_checklistCache) _checklistCache = listaChecklist_();
  var norma = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var of = norma(oficio);
  var puntos = _checklistCache.filter(function (f) {
    var k = norma(f.oficio);
    return k && k !== 'general' && of && (of.indexOf(k) !== -1 || of.indexOf(k.slice(0, 6)) !== -1);
  }).map(function (f) { return f.punto; });
  if (!puntos.length) puntos = _checklistCache.filter(function (f) { return norma(f.oficio) === 'general'; }).map(function (f) { return f.punto; });
  return puntos.slice(0, 8);
}

// ---------- "Estoy parado": el operario avisa y el Edson lo ve al momento en su pantalla ----------
var MOTIVOS_PARADA = ['Falta material', 'Espera a otro oficio', 'Falta una decisión o información', 'Problema en la obra', 'Otro'];

function accEstoyParado_(u, d) {
  var obra = obrasActivas_().filter(function (o) { return o.dr === String(d.dr || ''); })[0];
  if (!obra) throw errorUsuario_('DATOS', 'Elige la obra.');
  var motivo = MOTIVOS_PARADA.indexOf(d.motivo) >= 0 ? d.motivo : '';
  if (!motivo) throw errorUsuario_('DATOS', 'Elige el motivo.');
  var detalle = texto_(d.detalle, 300);
  if (detalle.length < 3) throw errorUsuario_('DATOS', 'Cuenta en una frase qué pasa (ej.: falta el cemento cola).');
  var codigo = texto_(d.codigo, 12);
  if (codigo && !partidasDe_(obra.dr).some(function (p) { return p.codigo === codigo; })) codigo = '';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'PD-' + ('0000' + hoja_('produccion', 'Paradas').getLastRow()).slice(-5);
    anadir_('produccion', 'Paradas', { id: id, fecha: new Date(), dr: obra.dr, codigo: codigo, usuario: u.id, nombre: u.nombre,
      motivo: motivo, detalle: detalle, estado: 'Abierta', resueltoPor: '', resuelto: '', nota: '' });
    registrar_(u.id, 'Estoy parado', id + ' · ' + obra.dr);
    return { id: id };
  } finally { lock.releaseLock(); }
}

function paradasAbiertas_() {
  var obras = {}; leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  return leer_('produccion', 'Paradas').filter(function (p) { return p.estado === 'Abierta'; }).map(function (p) {
    var o = obras[p.dr] || {};
    return { id: p.id, fecha: p.fecha ? Utilities.formatDate(p.fecha, ZONA, 'dd/MM/yyyy HH:mm') : '', dr: p.dr, obra: o.dr ? nombreCortoObra_(o) : p.dr,
      codigo: p.codigo || '', quien: p.nombre, motivo: p.motivo, detalle: p.detalle };
  });
}

function accParadas_() { return { paradas: paradasAbiertas_() }; }

function accResolverParada_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = buscarPorId_('produccion', 'Paradas', texto_(d.id, 20));
    if (p.estado !== 'Abierta') throw errorUsuario_('DATOS', 'Ya estaba resuelto.');
    actualizarFila_('produccion', 'Paradas', p._fila, { estado: 'Resuelta', resueltoPor: u.nombre, resuelto: new Date(), nota: texto_(d.nota, 300) });
    registrar_(u.id, 'Parada resuelta', p.id);
    return { id: p.id };
  } finally { lock.releaseLock(); }
}

// ---------- Compras por partida ----------
function asignacionesCompras_() {
  var r = {}; leer_('produccion', 'CompraPartida').forEach(function (a) { if (a.compra) r[a.compra] = a; });
  return r;
}

/** Gasto en compras (importe del ticket, con IVA) de cada partida, y lo que falta por asignar. */
function gastoPorPartida_(dr) {
  var asig = asignacionesCompras_(), porCodigo = {}, sin = 0, nSin = 0;
  leer_('produccion', 'Compras').filter(function (c) { return c.dr === dr && !siNo_(c.archivado) && !siNo_(c.ejemplo); }).forEach(function (c) {
    var a = asig[c.id];
    if (a && a.codigo) porCodigo[a.codigo] = (porCodigo[a.codigo] || 0) + num_(c.importe);
    else { sin += num_(c.importe); nSin++; }
  });
  return { porCodigo: porCodigo, sinPartida: { importe: Math.round(sin * 100) / 100, compras: nSin } };
}

/** Compras de obras que ya tienen partidas y todavía no tienen la suya. */
function accComprasSinPartida_(u) {
  var asig = asignacionesCompras_();
  var conPartidas = {};
  leer_('produccion', 'Partidas').filter(function (p) { return !siNo_(p.archivado); }).forEach(function (p) {
    (conPartidas[p.dr] = conPartidas[p.dr] || []).push({ codigo: p.codigo, descripcion: p.descripcion, orden: num_(p.orden) });
  });
  Object.keys(conPartidas).forEach(function (dr) { conPartidas[dr].sort(function (a, b) { return a.orden - b.orden; }); });
  var verImporte = u.rol === 'ADMIN' || u.rol === 'PRODUCCION';
  var compras = leer_('produccion', 'Compras').filter(function (c) { return conPartidas[c.dr] && !asig[c.id] && !siNo_(c.archivado) && !siNo_(c.ejemplo); })
    .sort(function (a, b) { return fechaNum_(b.registro) - fechaNum_(a.registro); }).slice(0, 60)
    .map(function (c) {
      return { id: c.id, dr: c.dr, fecha: fmtFecha_(c.fecha), proveedor: c.proveedor, descripcion: c.descripcion,
        importe: verImporte && c.importe !== '' ? num_(c.importe) : '' };
    });
  var usadas = {}; compras.forEach(function (c) { usadas[c.dr] = conPartidas[c.dr]; });
  return { compras: compras, partidas: usadas };
}

function accAsignarPartida_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var c = buscarPorId_('produccion', 'Compras', texto_(d.compra, 20));
    var codigo = texto_(d.codigo, 12);
    if (!partidasDe_(c.dr).some(function (p) { return p.codigo === codigo; })) throw errorUsuario_('DATOS', 'Elige una partida de esa obra.');
    var ya = leer_('produccion', 'CompraPartida').filter(function (a) { return a.compra === c.id; })[0];
    if (ya) actualizarFila_('produccion', 'CompraPartida', ya._fila, { codigo: codigo, asignadoPor: u.nombre, fecha: new Date() });
    else anadir_('produccion', 'CompraPartida', { compra: c.id, dr: c.dr, codigo: codigo, asignadoPor: u.nombre, fecha: new Date() });
    registrar_(u.id, 'Compra asignada a partida', c.id + ' · ' + codigo);
    return { compra: c.id, codigo: codigo };
  } finally { lock.releaseLock(); }
}

/* ================================================================== */
/* INFORME DE LA SEMANA (para Fernando, en el Panel; sin correos)       */
/* ================================================================== */
/** Últimos 7 días por obra: avance ganado, partes y horas, compras, gente parada y lo pendiente de revisar. */
function accInformeSemana_(u, d) {
  var hasta = new Date(), desde = new Date(hasta.getTime() - 7 * 86400000);
  var enSemana = function (f) { return esFecha_(f) && f >= desde && f <= hasta; };
  var obras = obrasActivas_();
  var porDr = {};
  obras.forEach(function (o) {
    porDr[o.dr] = { dr: o.dr, nombre: nombreCortoObra_(o), estado: o.estado || '', avance: num_(o.avance), finPrevisto: fmtFecha_(o.fin),
      ganado: 0, partidasAvanzadas: [], partidasPendientes: 0, partes: 0, horas: 0, personas: {},
      compras: 0, importeCompras: 0, sinPartida: 0, paradas: [], tienePartidas: false, cierre: false };
  });
  var pesos = {};
  leer_('produccion', 'Partidas').filter(function (p) { return !siNo_(p.archivado); }).forEach(function (p) {
    pesos[p.dr + '|' + p.codigo] = p; if (porDr[p.dr]) porDr[p.dr].tienePartidas = true;
  });
  leer_('produccion', 'Avances').forEach(function (a) {
    var o = porDr[a.dr]; if (!o) return;
    if (a.estado === 'Pendiente') { o.partidasPendientes++; return; }
    if (a.estado === 'Aceptado' && enSemana(a.revisado)) {
      var p = pesos[a.dr + '|' + a.codigo] || {};
      o.ganado += num_(p.peso) * (num_(a.porcentaje) - num_(a.anterior)) / 100;
      o.partidasAvanzadas.push((a.codigo || '') + ' ' + (p.descripcion || '') + ': ' + num_(a.anterior) + ' → ' + num_(a.porcentaje) + ' %');
    }
  });
  var partesInf = leer_('produccion', 'Partes'), horasInf = horasDePartesFn_(partesInf);
  partesInf.filter(function (p) { return !siNo_(p.archivado) && enSemana(p.registro); }).forEach(function (p) {
    var o = porDr[p.dr]; if (!o) return;
    o.partes++; o.horas += horasInf(p); o.personas[p.nombre] = true;
    if (siNo_(p.cierre)) o.cierre = true;
  });
  var asig = asignacionesCompras_();
  leer_('produccion', 'Compras').filter(function (c) { return !siNo_(c.archivado) && !siNo_(c.ejemplo); }).forEach(function (c) {
    var o = porDr[c.dr]; if (!o) return;
    if (enSemana(c.registro)) { o.compras++; o.importeCompras += num_(c.importe); }
    if (o.tienePartidas && !asig[c.id]) o.sinPartida++;
  });
  leer_('produccion', 'Paradas').forEach(function (p) {
    var o = porDr[p.dr]; if (!o) return;
    if (p.estado === 'Abierta' || enSemana(p.fecha)) o.paradas.push({ quien: p.nombre, motivo: p.motivo, detalle: p.detalle, abierta: p.estado === 'Abierta' });
  });
  var lista = obras.map(function (o) {
    var x = porDr[o.dr];
    x.ganado = Math.round(x.ganado * 10) / 10;
    x.horas = Math.round(x.horas * 10) / 10;
    x.importeCompras = Math.round(x.importeCompras * 100) / 100;
    x.personas = Object.keys(x.personas);
    // aviso de una línea para lo que pide atención
    x.alertas = [];
    if (x.paradas.some(function (p) { return p.abierta; })) x.alertas.push('Hay gente parada');
    if (x.partes === 0) x.alertas.push('Sin partes esta semana');
    if (x.partidasPendientes) x.alertas.push(x.partidasPendientes + ' avance(s) sin revisar por el Edson');
    if (x.sinPartida) x.alertas.push(x.sinPartida + ' compra(s) sin partida');
    return x;
  });
  return { desde: fmtFecha_(desde), hasta: fmtFecha_(hasta), obras: lista,
    cierresPorValidar: cierresPorValidar_().length, listosParaFacturar: listosParaFacturar_().length };
}

/* ================================================================== */
/* AGENDA DEL EQUIPO: quién está en qué obra cada semana                */
/* ================================================================== */

function personasAgenda_() {
  return usuarios_().filter(function (x) { return x.activo && x.rol === 'OPERARIO'; }).map(function (x) { return { id: x.id, nombre: x.nombre }; });
}

function solapa_(aIni, aFin, bIni, bFin) { return aIni <= bFin && bIni <= aFin; }

/** Para una persona y una semana (lunes ISO): obras asignadas y si está de vacaciones. */
function celdaAgenda_(asig, vac, persona, lunes) {
  var domingo = sumarDias_(lunes, 6), viernes = sumarDias_(lunes, 4);
  var obras = asig.filter(function (a) { return a.usuario === persona && solapa_(a.desdeIso, a.hastaIso, lunes, domingo); });
  var vacs = vac.filter(function (v) { return v.usuario === persona && solapa_(v.desdeIso, v.hastaIso, lunes, viernes); });
  return {
    obras: obras.map(function (a) { return { id: a.id, dr: a.dr, nombre: a.obra, desde: fmtFecha_(parseISO_(a.desdeIso)), hasta: fmtFecha_(parseISO_(a.hastaIso)), nota: a.nota }; }),
    vacaciones: vacs.map(function (v) { return v.tipo + ' ' + fmtFecha_(parseISO_(v.desdeIso)) + '–' + fmtFecha_(parseISO_(v.hastaIso)); }),
    libre: !obras.length && !vacs.length
  };
}

function datosAgenda_() {
  var obras = {}; leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  var asig = leer_('produccion', 'Agenda').filter(function (a) { return a.id && !siNo_(a.archivado); }).map(function (a) {
    var o = obras[a.dr];
    return { id: a.id, usuario: a.usuario, nombre: a.nombre, dr: a.dr, obra: o ? nombreCortoObra_(o) : a.dr, desdeIso: iso_(a.desde), hastaIso: iso_(a.hasta), nota: a.nota || '' };
  });
  var vac = leer_('admin', 'Vacaciones').filter(function (v) { return v.estado === 'Aprobada' && !siNo_(v.archivado); })
    .map(function (v) { return { usuario: v.usuario, tipo: v.tipo || 'Vacaciones', desdeIso: iso_(v.desde), hastaIso: iso_(v.hasta) }; });
  return { asig: asig, vac: vac };
}

/* ------------------------------------------------------------------ */
/* TAREAS DEL DÍA: qué tiene que hacer cada operario en su obra.        */
/* El Edson (o Fernando) marca las partidas pendientes (y hasta qué %)  */
/* o escribe una tarea; al llegar el parte se ve si lo hizo.            */
/* ------------------------------------------------------------------ */

var RESULTADOS_TAREA = ['Hecho', 'A medias', 'No lo he hecho'];

function tareasActivas_() {
  return leer_('produccion', 'Tareas').filter(function (t) { return t.id && !siNo_(t.archivado); }).map(function (t) {
    return { id: t.id, _fila: t._fila, diaIso: iso_(t.dia), usuario: t.usuario, nombre: t.nombre, dr: t.dr, codigo: t.codigo || '',
      descripcion: t.descripcion || '', objetivo: num_(t.objetivo) || 0, resultado: t.resultado || '' };
  });
}

/** Cómo ha ido cada tarea: mirando el avance que el operario marcó en su parte de ese día. */
function evaluarTareas_(tareas) {
  if (!tareas.length) return [];
  var hoy = iso_(new Date()), av = {}, partes = {}, desc = {};
  leer_('produccion', 'Avances').filter(function (a) { return a.estado !== 'Rechazado'; }).forEach(function (a) {
    var k = a.usuario + '|' + a.dr + '|' + a.codigo + '|' + iso_(a.fecha), x = av[k] || { pct: 0, pendiente: false };
    av[k] = { pct: Math.max(x.pct, num_(a.porcentaje)), pendiente: x.pendiente || a.estado === 'Pendiente' };
  });
  leer_('produccion', 'Partes').filter(function (p) { return !siNo_(p.archivado); }).forEach(function (p) { partes[p.usuario + '|' + p.dr + '|' + iso_(p.fecha)] = true; });
  leer_('produccion', 'Partidas').filter(function (p) { return !siNo_(p.archivado); }).forEach(function (p) { desc[p.dr + '|' + p.codigo] = p.descripcion; });
  return tareas.map(function (t) {
    var texto = t.codigo ? t.codigo + ' ' + (desc[t.dr + '|' + t.codigo] || '') + (t.objetivo ? ' · hasta ' + t.objetivo + ' %' : '') : t.descripcion;
    var hayParte = partes[t.usuario + '|' + t.dr + '|' + t.diaIso], estado = '', detalle = '';
    if (t.codigo) {
      var a = av[t.usuario + '|' + t.dr + '|' + t.codigo + '|' + t.diaIso];
      if (a) {
        estado = t.objetivo && a.pct < t.objetivo ? 'corto' : 'hecho';
        detalle = 'Marcó ' + a.pct + ' %' + (a.pendiente ? ' (falta que lo valide el Edson)' : '');
      } else if (hayParte) { estado = 'no'; detalle = 'No lo marcó en su parte'; }
    } else if (t.resultado) {
      estado = t.resultado === 'Hecho' ? 'hecho' : t.resultado === 'A medias' ? 'corto' : 'no';
      detalle = 'Dice: ' + t.resultado;
    } else if (hayParte) { estado = 'no'; detalle = 'No dijo nada en su parte'; }
    if (!estado) { estado = t.diaIso > hoy ? 'previsto' : t.diaIso === hoy ? 'hoy' : 'sinparte'; detalle = { previsto: 'Previsto', hoy: 'Para hoy', sinparte: 'Sin parte de ese día' }[estado]; }
    return { id: t.id, texto: texto.trim(), codigo: t.codigo, objetivo: t.objetivo, descripcion: t.descripcion, estado: estado, detalle: detalle };
  });
}

/** 0.9.71: revisión del día anterior para Fernando: por operario, si cumplió las tareas y si «se pagó» el día
 *  (mano de obra de lo que avanzó ÷ producción mínima por operario y día de Config). Solo lectura. */
function revisionDia_(hoyIso) {
  var partes = leer_('produccion', 'Partes').filter(function (p) { return p.id && !siNo_(p.archivado); });
  var tareas = tareasActivas_();
  // el último día anterior a hoy con partes o tareas (en los últimos 7 días)
  var dia = '';
  for (var k = 1; k <= 7 && !dia; k++) {
    var d = sumarDias_(hoyIso, -k);
    if (partes.some(function (p) { return iso_(p.fecha) === d; }) || tareas.some(function (t) { return t.diaIso === d; })) dia = d;
  }
  if (!dia) return null;
  var minimo = produccionDia_(), jornada = horasJornada_();
  var operarios = usuarios_().filter(function (x) { return x.activo && x.rol === 'OPERARIO'; });
  var horas = {};
  jornadaDias_(function () { return true; }, dia).filter(function (x) { return x.iso === dia; }).forEach(function (x) { horas[x.usuario] = x.horas; });
  // avance de ese día por partida: lo que subió (máximo marcado − lo que tenía antes), repartido entre quienes la marcaron
  var porPartida = {};
  leer_('produccion', 'Avances').filter(function (a) { return a.id && a.estado !== 'Rechazado' && iso_(a.fecha) === dia; }).forEach(function (a) {
    var key = a.dr + '|' + a.codigo, x = porPartida[key] || { dr: a.dr, codigo: a.codigo, max: 0, antes: 100, quien: {}, pendiente: false };
    x.max = Math.max(x.max, num_(a.porcentaje)); x.antes = Math.min(x.antes, num_(a.anterior)); x.quien[a.usuario] = true;
    x.pendiente = x.pendiente || a.estado === 'Pendiente';
    porPartida[key] = x;
  });
  var partidas = {}, mats = {};
  leer_('produccion', 'Partidas').filter(function (p) { return !siNo_(p.archivado); }).forEach(function (p) { partidas[p.dr + '|' + p.codigo] = p; });
  var valorDe = {};   // usuario → { valor, sinImporte, pendiente, lineas }
  Object.keys(porPartida).forEach(function (key) {
    var x = porPartida[key], p = partidas[key], sube = Math.max(0, x.max - x.antes), quien = Object.keys(x.quien);
    if (!mats[x.dr]) mats[x.dr] = materialDe_(x.dr);
    var mano = p ? Math.max(0, num_(p.importe) - (mats[x.dr][x.codigo] || 0)) : 0;
    quien.forEach(function (uid) {
      var v = valorDe[uid] || (valorDe[uid] = { valor: 0, sinImporte: 0, pendiente: false, lineas: [] });
      if (!mano) v.sinImporte++;
      v.valor += mano * sube / 100 / quien.length;
      v.pendiente = v.pendiente || x.pendiente;
      v.lineas.push(x.codigo + ' +' + sube + ' %' + (quien.length > 1 ? ' (compartida)' : ''));
    });
  });
  var filas = operarios.map(function (op) {
    var misPartes = partes.filter(function (p) { return p.usuario === op.id && iso_(p.fecha) === dia; });
    var ev = evaluarTareas_(tareas.filter(function (t) { return t.usuario === op.id && t.diaIso === dia; }));
    var cuenta = { hecho: 0, corto: 0, no: 0 };
    ev.forEach(function (t) { if (cuenta[t.estado] !== undefined) cuenta[t.estado]++; else if (t.estado === 'sinparte') cuenta.no++; });
    var v = valorDe[op.id] || null, h = horas[op.id];
    if (!misPartes.length && !ev.length && !v && !h) return null;   // no trabajó ese día
    var hh = h === null || h === undefined ? null : Math.min(h, jornada);
    var objetivo = hh ? minimo * hh / jornada : minimo;   // si trabajó menos horas, se le pide la parte proporcional
    var pct = v && v.valor > 0 ? Math.round(v.valor / objetivo * 100) : (v ? 0 : null);
    var paga = pct === null ? 'sin datos' : pct >= 100 ? 'sí' : 'no';
    var obs = [];
    if (!misPartes.length) obs.push('no mandó parte');
    if (ev.length) obs.push(ev.length + ' tarea(s): ' + cuenta.hecho + ' hecha(s)' + (cuenta.corto ? ', ' + cuenta.corto + ' a medias' : '') + (cuenta.no ? ', ' + cuenta.no + ' sin hacer' : ''));
    else obs.push('sin tareas puestas en la agenda');
    if (!v) obs.push(misPartes.length ? 'no marcó % de ninguna partida: no se puede saber si se pagó el día' : '');
    else if (v.sinImporte && !v.valor) obs.push('las partidas que avanzó no tienen importe: no se puede calcular');
    else obs.push('produjo ' + fmtEuro_(Math.round(v.valor)) + ' de mano de obra = ' + pct + ' % de lo que tiene que sacar (' + fmtEuro_(Math.round(objetivo)) + ')' + (v.pendiente ? ' · falta que el Edson valide el avance' : ''));
    var nivel = paga === 'sí' && !cuenta.no ? 'verde' : paga === 'no' || cuenta.no || !misPartes.length ? 'rojo' : 'ambar';
    return { nombre: op.nombre, obras: misPartes.map(function (p) { return p.dr; }).filter(function (x, i, a) { return a.indexOf(x) === i; }),
      horas: hh, tareas: cuenta, totalTareas: ev.length, valor: v ? Math.round(v.valor) : null, objetivo: Math.round(objetivo), pct: pct, paga: paga,
      partidas: v ? v.lineas : [], observacion: obs.filter(Boolean).join(' · '), nivel: nivel,
      revisado: misPartes.length ? (misPartes.every(function (p) { return p.revisado; }) ? (misPartes.some(function (p) { return p.notaRevision; }) ? 'nocuadra' : 'si') : 'no') : '',
      notaRevision: misPartes.map(function (p) { return String(p.notaRevision || '').replace(/^Algo no cuadra:\s*/, ''); }).filter(String).join(' · ') };   // 0.9.76
  }).filter(Boolean);
  var visD = visitasPorDia_(); filas.forEach(function (f) { var o = operarios.filter(function (x) { return x.nombre === f.nombre; })[0]; f.visitas = o ? (visD[o.id + '|' + dia] || []) : []; });   // 0.9.78
  var conDato = filas.filter(function (f) { return f.pct !== null; });
  return { dia: dia, diaTexto: fmtFecha_(parseISO_(dia)), minimo: minimo, filas: filas,
    resumen: { personas: filas.length, sePagaron: conDato.filter(function (f) { return f.paga === 'sí'; }).length, noSePagaron: conDato.filter(function (f) { return f.paga === 'no'; }).length,
      sinDatos: filas.length - conDato.length, valor: filas.reduce(function (t, f) { return t + (f.valor || 0); }, 0) } };
}

/** El Edson abre la lista de un día: lo pendiente de la obra para marcar, y lo que ya tiene puesto. */
function accTareasDia_(u, d) {
  var dia = /^\d{4}-\d{2}-\d{2}$/.test(String(d.dia || '')) ? String(d.dia) : '';
  var dr = String(d.dr || ''), persona = String(d.usuario || '');
  if (!dia || !dr || !persona) throw errorUsuario_('DATOS', 'Falta la persona, la obra o el día.');
  var pend = {};
  leer_('produccion', 'Avances').filter(function (a) { return a.dr === dr && a.estado === 'Pendiente'; }).forEach(function (a) { pend[a.codigo] = Math.max(pend[a.codigo] || 0, num_(a.porcentaje)); });
  var tareas = evaluarTareas_(tareasActivas_().filter(function (t) { return t.usuario === persona && t.dr === dr && t.diaIso === dia; }));
  var mat = materialDe_(dr);
  // 0.9.35: la misma partida puede ir a dos o más operarios el mismo día; se avisa con quién la comparte y la barra la reparte
  var nombres = {}; usuarios_().forEach(function (x) { nombres[x.id] = x.nombre; });
  var otros = {};
  tareasActivas_().filter(function (t) { return t.usuario !== persona && t.dr === dr && t.diaIso === dia && t.codigo; }).forEach(function (t) {
    (otros[t.codigo] = otros[t.codigo] || []).push(nombres[t.usuario] || '');
  });
  return {
    // "jornadas": cuántos días de un operario vale la partida entera (importe ÷ producción mínima del día); sin euros
    // solo la mano de obra (importe − material que puso Fernando): el material no lo produce el operario
    partidas: partidasDe_(dr).filter(function (p) { return num_(p.avance) < 100; }).map(function (p) {
      return { codigo: p.codigo, fase: p.fase, descripcion: p.descripcion, oficio: p.oficio, avance: num_(p.avance), pendiente: pend[p.codigo] || 0,
        jornadas: Math.round(Math.max(0, num_(p.importe) - (mat[p.codigo] || 0)) / produccionDia_() * 100) / 100, conOtros: otros[p.codigo] || [] };
    }),
    tareas: tareas, porcentajes: PORCENTAJES_PARTIDA, hojaCostes: !!hojaCostesDe_(dr)
  };
}

/** Guarda la lista del día: lo que se quita se archiva (no se borra); lo que ya estaba igual se deja. */
function accGuardarTareas_(u, d) {
  var dia = /^\d{4}-\d{2}-\d{2}$/.test(String(d.dia || '')) ? String(d.dia) : '';
  if (!dia) throw errorUsuario_('DATOS', 'El día no es correcto.');
  var persona = personasAgenda_().filter(function (p) { return p.id === String(d.usuario || ''); })[0];
  if (!persona) throw errorUsuario_('DATOS', 'Elige a un operario activo.');
  var dr = String(d.dr || '');
  if (!obrasActivas_().some(function (o) { return o.dr === dr; })) throw errorUsuario_('DATOS', 'Elige la obra.');
  var lista = Array.isArray(d.tareas) ? d.tareas.slice(0, 40) : [];
  var partidas = {}; partidasDe_(dr).forEach(function (p) { partidas[p.codigo] = p; });
  var nuevas = lista.map(function (x) {
    var codigo = String(x && x.codigo || ''), descripcion = codigo ? '' : texto_(x && x.descripcion || '', 200);
    var objetivo = Number(x && x.objetivo) || 0;
    if (codigo) {
      var p = partidas[codigo];
      if (!p) throw errorUsuario_('DATOS', 'Una de las partidas ya no está en la obra.');
      if (objetivo && (PORCENTAJES_PARTIDA.indexOf(objetivo) === -1 || objetivo <= num_(p.avance))) throw errorUsuario_('DATOS', codigo + ' ya va al ' + num_(p.avance) + ' %: elige un % mayor.');
    } else if (descripcion.length < 3) throw errorUsuario_('DATOS', 'Escribe la tarea (mínimo 3 letras).');
    return { codigo: codigo, descripcion: descripcion, objetivo: codigo ? objetivo : 0 };
  });
  var clave = function (t) { return t.codigo + '|' + t.descripcion + '|' + (t.objetivo || 0); };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var actuales = tareasActivas_().filter(function (t) { return t.usuario === persona.id && t.dr === dr && t.diaIso === dia; });
    var quedan = {}, yaEstan = {}, archivadas = 0, anadidas = 0;
    nuevas.forEach(function (t) { quedan[clave(t)] = true; });
    actuales.forEach(function (t) {
      if (quedan[clave(t)] && !yaEstan[clave(t)]) { yaEstan[clave(t)] = true; return; }
      actualizarFila_('produccion', 'Tareas', t._fila, { archivado: 'Sí' }); archivadas++;
    });
    var n = hoja_('produccion', 'Tareas').getLastRow();
    nuevas.forEach(function (t) {
      if (yaEstan[clave(t)]) return;
      yaEstan[clave(t)] = true;
      anadir_('produccion', 'Tareas', { id: 'TA-' + ('00000' + (n + anadidas)).slice(-6), dia: parseISO_(dia), usuario: persona.id, nombre: persona.nombre, dr: dr,
        codigo: t.codigo, descripcion: t.descripcion, objetivo: t.objetivo || '', resultado: '', creadoPor: u.nombre, creado: new Date(), archivado: 'No' });
      anadidas++;
    });
    registrar_(u.id, 'Tareas del día', persona.id + ' · ' + dr + ' · ' + dia);
    return { anadidas: anadidas, quitadas: archivadas };
  } finally { lock.releaseLock(); }
}

/** 0.9.56: el operario marca o desmarca la casilla de una tarea escrita a mano (se guarda al momento; solo las suyas de hoy). */
function accMarcarTarea_(u, d) {
  var hoy = iso_(new Date());
  var t = tareasActivas_().filter(function (x) { return x.id === String(d.id || '') && x.usuario === u.id && !x.codigo; })[0];
  if (!t) throw errorUsuario_('NO_EXISTE', 'Esa tarea no es tuya.');
  if (t.diaIso !== hoy) throw errorUsuario_('DATOS', 'Solo puedes marcar las tareas de hoy.');
  var r = d.hecho === true ? 'Hecho' : '';
  actualizarFila_('produccion', 'Tareas', t._fila, { resultado: r });
  return { id: t.id, resultado: r };
}

/** En el parte: el operario dice si hizo las tareas escritas a mano (las de partidas se ven por su %). */
function apuntarResultadoTareas_(u, lista) {
  if (!Array.isArray(lista) || !lista.length) return;
  var mias = {}; tareasActivas_().filter(function (t) { return t.usuario === u.id && !t.codigo; }).forEach(function (t) { mias[t.id] = t; });
  lista.slice(0, 40).forEach(function (x) {
    var t = mias[String(x && x.id || '')], r = String(x && x.resultado || '');
    if (t && RESULTADOS_TAREA.indexOf(r) >= 0) actualizarFila_('produccion', 'Tareas', t._fila, { resultado: r });
  });
}

var DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

/** Día de la semana (0 = domingo) de una fecha ISO. */
function diaSemana_(isoTxt) { return parseISO_(isoTxt).getDay(); }

/** Lo que tiene una persona un día concreto. El sábado y el domingo solo cuentan si la asignación empieza o acaba ese día
 *  (así una obra "de lunes 14 a viernes 25" no ocupa el fin de semana de en medio). */
function diaAgenda_(asig, vac, persona, dia, tareas) {
  var finde = [0, 6].indexOf(diaSemana_(dia)) >= 0;
  var obras = asig.filter(function (a) {
    return a.usuario === persona && solapa_(a.desdeIso, a.hastaIso, dia, dia) && (!finde || a.desdeIso === dia || a.hastaIso === dia);
  });
  var vacs = finde ? [] : vac.filter(function (v) { return v.usuario === persona && solapa_(v.desdeIso, v.hastaIso, dia, dia); });
  return {
    obras: obras.map(function (a) {
      return { id: a.id, dr: a.dr, nombre: a.obra, desde: fmtFecha_(parseISO_(a.desdeIso)), hasta: fmtFecha_(parseISO_(a.hastaIso)), nota: a.nota,
        tareas: (tareas && tareas[persona + '|' + a.dr + '|' + dia]) || [] };
    }),
    vacaciones: vacs.map(function (v) { return v.tipo; }),
    libre: !obras.length && !vacs.length
  };
}

/** Tareas evaluadas de unos días, por "persona|obra|día". */
function tareasPorClave_(desdeIso, hastaIso, soloPersona) {
  var lista = tareasActivas_().filter(function (t) { return t.diaIso >= desdeIso && t.diaIso <= hastaIso && (!soloPersona || t.usuario === soloPersona); });
  var ev = evaluarTareas_(lista), r = {};
  lista.forEach(function (t, i) { var k = t.usuario + '|' + t.dr + '|' + t.diaIso; (r[k] = r[k] || []).push(ev[i]); });
  return r;
}

/** Los días de una semana: de lunes a viernes, y el sábado si alguien tiene algo ese sábado. */
function diasSemanaAgenda_(lunes, asig, soloPersona) {
  var hoy = iso_(new Date()), fest = festivos_(), sab = sumarDias_(lunes, 5);
  var conSabado = asig.some(function (a) { return (!soloPersona || a.usuario === soloPersona) && (a.desdeIso === sab || a.hastaIso === sab); });
  var dias = [];
  for (var k = 0; k < (conSabado ? 6 : 5); k++) {
    var dIso = sumarDias_(lunes, k);
    dias.push({ iso: dIso, texto: DIAS_CORTOS[k + 1] + ' ' + fmtFecha_(parseISO_(dIso)).slice(0, 5), hoy: dIso === hoy, festivo: !!fest[dIso], sabado: k === 5 });
  }
  return { dias: dias, sabado: sab };
}

/** El Edson y Fernando: una semana (de lunes a viernes, y el sábado si se usa), todo el equipo, día por día. */
function accAgenda_(u, d) {
  var hoyLunes = lunesDe_(iso_(new Date()));
  var desde = /^\d{4}-\d{2}-\d{2}$/.test(String(d.desde || '')) ? lunesDe_(d.desde) : hoyLunes;
  var datos = datosAgenda_(), personas = personasAgenda_();
  var sem = diasSemanaAgenda_(desde, datos.asig, null);
  var tareas = tareasPorClave_(sem.dias[0].iso, sem.dias[sem.dias.length - 1].iso, null);
  var filas = personas.map(function (p) {
    return { id: p.id, nombre: p.nombre, celdas: sem.dias.map(function (x) { return x.festivo ? { festivo: true, obras: [], vacaciones: [], libre: false } : diaAgenda_(datos.asig, datos.vac, p.id, x.iso, tareas); }) };
  });
  // primer hueco libre (una semana entera sin obra ni vacaciones, desde esta semana y hasta 26 semanas): para 1 y para 2 personas
  var hueco = function (n) {
    for (var k = 0; k < 26; k++) {
      var l = sumarDias_(hoyLunes, 7 * k);
      var libres = personas.filter(function (p) { return celdaAgenda_(datos.asig, datos.vac, p.id, l).libre; });
      if (libres.length >= n) return { semana: fmtFecha_(parseISO_(l)), personas: libres.map(function (p) { return p.nombre; }) };
    }
    return null;
  };
  var ocupadas = 0, total = 0;
  filas.forEach(function (f) { f.celdas.forEach(function (c, k) { if (sem.dias[k].sabado || c.festivo) return; total++; if (!c.libre) ocupadas++; }); });
  return {
    desde: desde, anterior: sumarDias_(desde, -7), siguiente: sumarDias_(desde, 7), estaSemana: hoyLunes,
    titulo: fmtFecha_(parseISO_(desde)) + ' al ' + fmtFecha_(parseISO_(sumarDias_(desde, 4))), sabado: sem.sabado,
    dias: sem.dias, filas: filas, hueco1: hueco(1), hueco2: hueco(2), ocupacion: total ? Math.round(ocupadas / total * 100) : 0,
    personas: personas, obras: obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; })
  };
}

function accAsignarAgenda_(u, d) {
  var persona = personasAgenda_().filter(function (p) { return p.id === String(d.usuario || ''); })[0];
  if (!persona) throw errorUsuario_('DATOS', 'Elige la persona.');
  var obra = obrasActivas_().filter(function (o) { return o.dr === String(d.dr || ''); })[0];
  if (!obra) throw errorUsuario_('DATOS', 'Elige la obra.');
  var desde = parseISO_(d.desde), hasta = parseISO_(d.hasta);
  if (!desde || !hasta) throw errorUsuario_('DATOS', 'Pon desde qué día y hasta qué día.');
  if (hasta < desde) throw errorUsuario_('DATOS', 'La fecha "hasta" es anterior a "desde".');
  if ((hasta - desde) / 86400000 > 366) throw errorUsuario_('DATOS', 'Como mucho, un año de una vez.');
  var dIso = iso_(desde), hIso = iso_(hasta);
  // aviso (no bloqueo) si ya tiene otra obra o vacaciones en esas fechas
  var datos = datosAgenda_();
  var choques = datos.asig.filter(function (a) { return a.usuario === persona.id && solapa_(a.desdeIso, a.hastaIso, dIso, hIso); }).map(function (a) { return a.obra; });
  var vac = datos.vac.filter(function (v) { return v.usuario === persona.id && solapa_(v.desdeIso, v.hastaIso, dIso, hIso); });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'AG-' + ('0000' + hoja_('produccion', 'Agenda').getLastRow()).slice(-5);
    anadir_('produccion', 'Agenda', { id: id, usuario: persona.id, nombre: persona.nombre, dr: obra.dr, desde: desde, hasta: hasta,
      nota: texto_(d.nota, 200), creadoPor: u.nombre, creado: new Date(), archivado: 'No' });
    registrar_(u.id, 'Agenda', id + ' · ' + obra.dr);
    return { id: id, aviso: (choques.length ? persona.nombre + ' ya tenía en esas fechas: ' + choques.join(', ') + '. ' : '') +
      (vac.length ? persona.nombre + ' tiene días libres o vacaciones en esas fechas.' : '') };
  } finally { lock.releaseLock(); }
}

/** Cambiar la obra de un día ya asignado (el Edson o Fernando): se quita ese día de la asignación antigua
 *  (se archiva, no se borra) y se apunta la nueva; las tareas de la obra antigua de ese día se archivan. */
function accCambiarAgenda_(u, d) {
  var dia = /^\d{4}-\d{2}-\d{2}$/.test(String(d.dia || '')) ? String(d.dia) : '';
  if (!dia) throw errorUsuario_('DATOS', 'Falta el día.');
  var a = buscarPorId_('produccion', 'Agenda', texto_(d.id, 20));
  if (siNo_(a.archivado)) throw errorUsuario_('DATOS', 'Esa asignación ya no está. Pulsa Actualizar.');
  var dr = String(d.dr || '');
  if (!obrasActivas_().some(function (o) { return o.dr === dr; })) throw errorUsuario_('DATOS', 'Elige la obra.');
  if (dr === a.dr && d.nota === undefined) return { id: a.id };
  accQuitarAgenda_(u, { id: a.id, dia: dia });
  if (dr !== a.dr) {
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      tareasActivas_().filter(function (t) { return t.usuario === a.usuario && t.dr === a.dr && t.diaIso === dia; })
        .forEach(function (t) { actualizarFila_('produccion', 'Tareas', t._fila, { archivado: 'Sí' }); });
    } finally { lock.releaseLock(); }
  }
  var r = accAsignarAgenda_(u, { usuario: a.usuario, dr: dr, desde: dia, hasta: dia, nota: d.nota !== undefined ? d.nota : (a.nota || '') });
  return { id: r.id, aviso: '' };
}

/** Quitar una asignación: no se borra, se archiva. Con "dia", solo se quita ese día: la asignación se archiva
 *  y se apunta de nuevo sin ese día (los trozos de antes y de después). */
function accQuitarAgenda_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var a = buscarPorId_('produccion', 'Agenda', texto_(d.id, 20));
    if (siNo_(a.archivado)) throw errorUsuario_('DATOS', 'Esa asignación ya estaba quitada.');
    var dia = /^\d{4}-\d{2}-\d{2}$/.test(String(d.dia || '')) ? String(d.dia) : '';
    var dIso = iso_(a.desde), hIso = iso_(a.hasta), nuevos = [];
    if (dia && (dia < dIso || dia > hIso)) throw errorUsuario_('DATOS', 'Ese día no está en la asignación.');
    actualizarFila_('produccion', 'Agenda', a._fila, { archivado: 'Sí' });
    if (dia) {
      var tramos = [];
      if (dia > dIso) tramos.push([dIso, sumarDias_(dia, -1)]);
      if (dia < hIso) tramos.push([sumarDias_(dia, 1), hIso]);
      tramos.forEach(function (t) {
        var id = 'AG-' + ('0000' + hoja_('produccion', 'Agenda').getLastRow()).slice(-5);
        anadir_('produccion', 'Agenda', { id: id, usuario: a.usuario, nombre: a.nombre, dr: a.dr, desde: parseISO_(t[0]), hasta: parseISO_(t[1]),
          nota: a.nota || '', creadoPor: u.nombre, creado: new Date(), archivado: 'No' });
        nuevos.push(id);
      });
    }
    registrar_(u.id, 'Agenda quitada', a.id + (dia ? ' · día ' + dia : ''));
    return { id: a.id, nuevos: nuevos };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* 0.9.93 · EJECUCIÓN DE OBRAS: cronograma por fases (de las partidas), */
/* avance frente a lo previsto y «Poner gente» que llena la Agenda y   */
/* las tareas del día. Solo el Edson y Fernando. Sin euros.            */
/* ------------------------------------------------------------------ */

/** Días laborables (sin sábados, domingos ni festivos) entre dos fechas ISO, como lista. */
function laborablesLista_(desdeIso, hastaIso) {
  var l = [], f = desdeIso, fest = festivos_();
  for (var i = 0; i < 400 && f <= hastaIso; i++) {
    var dia = parseISO_(f).getDay();
    if (dia !== 0 && dia !== 6 && !fest[f]) l.push(f);
    f = sumarDias_(f, 1);
  }
  return l;
}

/** Fases de la obra a partir de sus partidas, en el orden del presupuesto. */
function fasesDeObra_(dr) {
  var fases = [], por = {};
  partidasDe_(dr).forEach(function (p) {
    var k = String(p.fase || '').trim() || 'Sin fase';
    if (!por[k]) { por[k] = { fase: k, orden: num_(p.orden), partidas: [] }; fases.push(por[k]); }
    por[k].partidas.push(p);
  });
  return fases;
}

/** Propuesta de fechas: las fases una detrás de otra, entre el inicio y el fin de la obra, con días según su peso. */
function proponerFechasFases_(fases, iniIso, finIso) {
  var dias = laborablesLista_(iniIso, finIso);
  if (!dias.length) return {};
  var total = fases.reduce(function (t, f) { return t + f.peso; }, 0) || fases.length, r = {}, i = 0;
  fases.forEach(function (f, k) {
    var n = Math.max(1, Math.round(dias.length * (total ? (f.peso || (total / fases.length)) / total : 1 / fases.length)));
    var a = Math.min(i, dias.length - 1), b = k === fases.length - 1 ? dias.length - 1 : Math.min(dias.length - 1, i + n - 1);
    r[f.fase] = { desde: dias[a], hasta: dias[b] };
    i = b + 1;
  });
  return r;
}

function accCronograma_(u, d) {
  var dr = String(d.dr || '');
  var lista = obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o), ini: isoFecha_(o.inicio), fin: isoFecha_(o.fin), horasPrev: num_(o.horasPrev) }; });
  var obra = lista.filter(function (o) { return o.dr === dr; })[0];
  if (!obra) return { obras: lista, obra: null };
  var hoy = iso_(new Date());
  var fases = fasesDeObra_(dr);
  var pesoTotal = 0;
  fases.forEach(function (f) { f.peso = f.partidas.reduce(function (t, p) { return t + num_(p.peso); }, 0); pesoTotal += f.peso; });
  var guardado = {};
  leer_('produccion', 'Cronograma').filter(function (c) { return c.dr === dr && !siNo_(c.archivado); })
    .forEach(function (c) { guardado[c.fase] = { desde: isoFecha_(c.desde), hasta: isoFecha_(c.hasta), nota: c.nota || '' }; });
  var hayGuardado = Object.keys(guardado).length > 0;
  var propuesta = obra.ini && obra.fin ? proponerFechasFases_(fases, obra.ini, obra.fin) : {};
  // quién tiene tareas de cada partida (para ver la gente puesta en cada fase)
  var nombres = {}; usuarios_().forEach(function (x) { nombres[x.id] = x.nombre; });
  var tareasObra = tareasActivas_().filter(function (t) { return t.dr === dr && t.codigo; });
  var faseDe = {}; fases.forEach(function (f) { f.partidas.forEach(function (p) { faseDe[p.codigo] = f.fase; }); });
  var gente = {};
  tareasObra.forEach(function (t) {
    var fz = faseDe[t.codigo]; if (!fz) return;
    var g = (gente[fz] = gente[fz] || {}), x = (g[t.usuario] = g[t.usuario] || { dias: {} });
    x.dias[t.diaIso] = true;
  });
  // 0.9.106: jornadas de 1 operario de cada partida = mano de obra (importe − material) ÷ producción mínima por día (Config, incluye el beneficio). Sin euros.
  var matP = materialDe_(dr), minDia = num_(config_()['Producción mínima por operario y día (€)']) || 350;
  var jornadasDe = function (p) { var mo = num_(p.importe) - (matP[p.codigo] || 0); return num_(p.importe) > 0 ? Math.max(0, Math.round(mo / minDia * 2) / 2) : null; };
  var salida = fases.map(function (f, kF) {
    var plan = guardado[f.fase] || propuesta[f.fase] || { desde: '', hasta: '' };
    var avance = 0, pz = 0;
    f.partidas.forEach(function (p) { pz += num_(p.peso); avance += num_(p.peso) * num_(p.avance) / 100; });
    avance = pz > 0 ? Math.round(avance / pz * 100) : Math.round(f.partidas.reduce(function (t, p) { return t + num_(p.avance); }, 0) / (f.partidas.length || 1));
    var esperado = null;
    if (plan.desde && plan.hasta) {
      if (hoy < plan.desde) esperado = 0;
      else if (hoy > plan.hasta) esperado = 100;
      else { var tot = laborablesLista_(plan.desde, plan.hasta).length || 1, hechos = laborablesLista_(plan.desde, hoy).length; esperado = Math.round(Math.min(100, hechos / tot * 100)); }
    }
    var retraso = esperado === null ? 0 : esperado - avance;
    var color = avance >= 100 ? 'verde' : esperado === null || esperado === 0 ? 'gris' : retraso > 15 ? 'rojo' : retraso > 5 ? 'ambar' : 'verde';
    var g = gente[f.fase] || {};
    return {
      fase: f.fase, partidas: f.partidas.map(function (p) { return { codigo: p.codigo, descripcion: p.descripcion, oficio: p.oficio, avance: num_(p.avance), jornadas: jornadasDe(p) }; }),
      jornadas: (function () { var j = f.partidas.map(jornadasDe); return j.some(function (x) { return x !== null; }) ? Math.round(j.reduce(function (t, x) { return t + (x || 0); }, 0) * 2) / 2 : null; })(),
      // 0.9.106: si la fase está terminada antes de su fecha, se pueden adelantar las siguientes (días laborables ganados)
      ganados: avance >= 100 && plan.hasta && hoy < plan.hasta && kF < fases.length - 1 ? laborablesLista_(sumarDias_(hoy, 1), plan.hasta).length : 0,
      pesoPct: pesoTotal > 0 ? Math.round(f.peso / pesoTotal * 1000) / 10 : 0,
      horas: pesoTotal > 0 && obra.horasPrev ? Math.round(obra.horasPrev * f.peso / pesoTotal) : 0,
      desde: plan.desde, hasta: plan.hasta, nota: plan.nota || '', avance: avance, esperado: esperado, color: color,
      gente: Object.keys(g).map(function (id) {
        var ds = Object.keys(g[id].dias).sort();
        return { nombre: nombres[id] || id, dias: ds.length, desde: fmtFecha_(parseISO_(ds[0])), hasta: fmtFecha_(parseISO_(ds[ds.length - 1])) };
      })
    };
  });
  // quién está en la obra la semana elegida (para cambiar a una persona un día)
  var lunes = /^\d{4}-\d{2}-\d{2}$/.test(String(d.semana || '')) ? lunesDe_(d.semana) : lunesDe_(obra.ini && hoy < obra.ini ? obra.ini : hoy);
  var asig = datosAgenda_().asig.filter(function (a) { return a.dr === dr; });
  var semana = [0, 1, 2, 3, 4, 5].map(function (k) {
    var dia = sumarDias_(lunes, k), ds = parseISO_(dia).getDay();
    var aqui = asig.filter(function (a) {
      if (dia < a.desdeIso || dia > a.hastaIso) return false;
      return ds !== 0 && ds !== 6 ? true : (dia === a.desdeIso || dia === a.hastaIso);
    });
    return { iso: dia, titulo: DIAS_CORTOS[ds] + ' ' + fmtFecha_(parseISO_(dia)).slice(0, 5), festivo: !!festivos_()[dia],
      personas: aqui.map(function (a) { return { id: a.usuario, nombre: a.nombre }; }) };
  }).filter(function (x) { return parseISO_(x.iso).getDay() !== 6 || x.personas.length; });
  return {
    obras: lista, obra: obra, avance: avanceDePartidas_(partidasDe_(dr)), hoy: hoy, guardado: hayGuardado, fases: salida,
    personas: personasAgenda_(), semana: { lunes: lunes, anterior: sumarDias_(lunes, -7), siguiente: sumarDias_(lunes, 7),
      titulo: fmtFecha_(parseISO_(lunes)) + ' al ' + fmtFecha_(parseISO_(sumarDias_(lunes, 4))), dias: semana }
  };
}

/** Guarda las fechas de las fases: lo de antes se archiva (no se borra). */
/** 0.9.106: una fase se terminó antes: las fases siguientes se adelantan los días laborables ganados (lo de antes se archiva). */
function accAdelantarFases_(u, d) {
  var c = accCronograma_(u, { dr: d.dr });
  if (!c.obra) throw errorUsuario_('DATOS', 'Elige la obra.');
  var k = -1; c.fases.forEach(function (f, i) { if (f.fase === String(d.fase || '')) k = i; });
  if (k < 0) throw errorUsuario_('DATOS', 'Esa fase ya no está. Pulsa Actualizar.');
  var n = c.fases[k].ganados;
  if (!(n > 0)) throw errorUsuario_('DATOS', 'Esa fase no está terminada antes de tiempo.');
  var mover = function (isoF) {   // n días laborables antes, sin pasar de mañana
    var l = laborablesLista_(sumarDias_(isoF, -3 * n - 14), sumarDias_(isoF, -1)), x = l.length >= n ? l[l.length - n] : isoF, man = sumarDias_(iso_(new Date()), 1);
    return x < man ? man : x;
  };
  var fases = c.fases.map(function (f, i) {
    if (!f.desde || !f.hasta) throw errorUsuario_('DATOS', 'Falta alguna fecha en las fases. Ponlas y guarda primero.');
    var hoyA = iso_(new Date());
    if (i === k) return { fase: f.fase, desde: f.desde < hoyA ? f.desde : hoyA, hasta: hoyA, nota: f.nota };   // la fase terminada acaba hoy
    return { fase: f.fase, desde: i > k ? mover(f.desde) : f.desde, hasta: i > k ? mover(f.hasta) : f.hasta, nota: f.nota };
  });
  var r = accGuardarCronograma_(u, { dr: d.dr, fases: fases });
  return { n: r.n, dias: n };
}
function accGuardarCronograma_(u, d) {
  var dr = String(d.dr || '');
  if (!obrasActivas_().some(function (o) { return o.dr === dr; })) throw errorUsuario_('DATOS', 'Elige la obra.');
  var validas = {}; fasesDeObra_(dr).forEach(function (f, i) { validas[f.fase] = i + 1; });
  var lista = Array.isArray(d.fases) ? d.fases.slice(0, 60) : [];
  var filas = lista.map(function (x) {
    var fase = String(x && x.fase || '');
    if (!validas[fase]) throw errorUsuario_('DATOS', 'Una de las fases ya no está en la obra. Pulsa Actualizar.');
    var a = parseISO_(x.desde), b = parseISO_(x.hasta);
    if (!a || !b) throw errorUsuario_('DATOS', 'Pon las dos fechas de «' + fase + '».');
    if (b < a) throw errorUsuario_('DATOS', 'En «' + fase + '» la fecha de terminar es anterior a la de empezar.');
    return { fase: fase, orden: validas[fase], desde: a, hasta: b, nota: texto_(x.nota, 200) };
  });
  if (!filas.length) throw errorUsuario_('DATOS', 'No hay fases que guardar.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    leer_('produccion', 'Cronograma').filter(function (c) { return c.dr === dr && !siNo_(c.archivado); })
      .forEach(function (c) { actualizarFila_('produccion', 'Cronograma', c._fila, { archivado: 'Sí' }); });
    var n = hoja_('produccion', 'Cronograma').getLastRow();
    filas.forEach(function (f, k) {
      anadir_('produccion', 'Cronograma', { id: 'CR-' + ('00000' + (n + k)).slice(-6), dr: dr, fase: f.fase, orden: f.orden, desde: f.desde, hasta: f.hasta,
        nota: f.nota, guardadoPor: u.nombre, guardado: new Date(), archivado: 'No' });
    });
    registrar_(u.id, 'Cronograma', dr + ' · ' + filas.length + ' fases');
    return { n: filas.length };
  } finally { lock.releaseLock(); }
}

/** Añade tareas de partidas a una persona un día, sin repetir las que ya tiene. */
function anadirTareasDia_(u, persona, dr, dia, codigos, actuales) {
  var ya = {}; actuales.filter(function (t) { return t.usuario === persona.id && t.dr === dr && t.diaIso === dia; }).forEach(function (t) { ya[t.codigo] = true; });
  var n = 0, base = hoja_('produccion', 'Tareas').getLastRow();
  codigos.forEach(function (c) {
    if (ya[c]) return;
    ya[c] = true;
    anadir_('produccion', 'Tareas', { id: 'TA-' + ('00000' + (base + n)).slice(-6), dia: parseISO_(dia), usuario: persona.id, nombre: persona.nombre, dr: dr,
      codigo: c, descripcion: '', objetivo: '', resultado: '', creadoPor: u.nombre, creado: new Date(), archivado: 'No' });
    n++;
  });
  return n;
}

/** «Poner gente» en una fase: cada persona elegida queda en la Agenda esos días (laborables) y con las partidas marcadas como tareas. */
function accPonerGenteFase_(u, d) {
  var dr = String(d.dr || '');
  if (!obrasActivas_().some(function (o) { return o.dr === dr; })) throw errorUsuario_('DATOS', 'Elige la obra.');
  var fase = fasesDeObra_(dr).filter(function (f) { return f.fase === String(d.fase || ''); })[0];
  if (!fase) throw errorUsuario_('DATOS', 'Esa fase ya no está en la obra. Pulsa Actualizar.');
  var abiertas = {}; fase.partidas.forEach(function (p) { if (num_(p.avance) < 100) abiertas[p.codigo] = true; });
  var codigos = (Array.isArray(d.codigos) ? d.codigos : []).map(String).filter(function (c) { return abiertas[c]; });
  var activos = personasAgenda_(), elegidas = (Array.isArray(d.usuarios) ? d.usuarios : []).map(String);
  var personas = activos.filter(function (p) { return elegidas.indexOf(p.id) >= 0; });
  if (!personas.length) throw errorUsuario_('DATOS', 'Elige al menos un operario.');
  var desde = parseISO_(d.desde), hasta = parseISO_(d.hasta);
  if (!desde || !hasta) throw errorUsuario_('DATOS', 'Pon desde qué día y hasta qué día.');
  if (hasta < desde) throw errorUsuario_('DATOS', 'La fecha "hasta" es anterior a "desde".');
  var dias = laborablesLista_(iso_(desde), iso_(hasta));
  if (!dias.length) throw errorUsuario_('DATOS', 'En esas fechas no hay días laborables.');
  if (dias.length > 130) throw errorUsuario_('DATOS', 'Como mucho, unos 6 meses de una vez.');
  var avisos = [], tareas = 0, diasNuevos = 0;
  personas.forEach(function (p) {
    // días que aún no tiene en esta obra → tramos seguidos (el fin de semana de en medio no cuenta)
    var asig = datosAgenda_().asig.filter(function (a) { return a.usuario === p.id && a.dr === dr; });
    var faltan = dias.filter(function (x) { return !asig.some(function (a) { return x >= a.desdeIso && x <= a.hastaIso; }); });
    var tramos = [], t = null;
    faltan.forEach(function (x) {
      if (t && dias.indexOf(x) === dias.indexOf(t[1]) + 1) t[1] = x;
      else { t = [x, x]; tramos.push(t); }
    });
    tramos.forEach(function (tr) {
      var r = accAsignarAgenda_(u, { usuario: p.id, dr: dr, desde: tr[0], hasta: tr[1], nota: fase.fase.slice(0, 120) });
      if (r.aviso && avisos.indexOf(r.aviso) === -1) avisos.push(r.aviso);
    });
    diasNuevos += faltan.length;
  });
  if (codigos.length) {
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var actuales = tareasActivas_();
      personas.forEach(function (p) { dias.forEach(function (x) { tareas += anadirTareasDia_(u, p, dr, x, codigos, actuales); }); });
    } finally { lock.releaseLock(); }
  }
  registrar_(u.id, 'Poner gente', dr + ' · ' + personas.length + ' persona(s) · ' + dias.length + ' días');
  return { personas: personas.length, dias: dias.length, diasNuevos: diasNuevos, tareas: tareas, aviso: avisos.join(' ') };
}

/** «Hoy no puede X, va otro»: cambia a la persona de un día en esa obra, con sus tareas de ese día. */
function accCambiarPersonaDia_(u, d) {
  var dr = String(d.dr || ''), dia = /^\d{4}-\d{2}-\d{2}$/.test(String(d.dia || '')) ? String(d.dia) : '';
  if (!dr || !dia) throw errorUsuario_('DATOS', 'Falta la obra o el día.');
  var activos = personasAgenda_();
  var nuevo = activos.filter(function (p) { return p.id === String(d.a || ''); })[0];
  if (!nuevo) throw errorUsuario_('DATOS', 'Elige quién va.');
  if (String(d.de || '') === nuevo.id) throw errorUsuario_('DATOS', 'Elige a otra persona.');
  var a = datosAgenda_().asig.filter(function (x) { return x.usuario === String(d.de || '') && x.dr === dr && dia >= x.desdeIso && dia <= x.hastaIso; })[0];
  if (!a) throw errorUsuario_('DATOS', 'Esa persona no estaba ese día en la obra. Pulsa Actualizar.');
  accQuitarAgenda_(u, { id: a.id, dia: dia });
  var yaEsta = datosAgenda_().asig.some(function (x) { return x.usuario === nuevo.id && x.dr === dr && dia >= x.desdeIso && dia <= x.hastaIso; });
  var r = yaEsta ? { aviso: '' } : accAsignarAgenda_(u, { usuario: nuevo.id, dr: dr, desde: dia, hasta: dia, nota: a.nota || '' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var movidas = 0;
  try {
    var actuales = tareasActivas_(), suyas = actuales.filter(function (t) { return t.usuario === a.usuario && t.dr === dr && t.diaIso === dia; });
    suyas.forEach(function (t) { actualizarFila_('produccion', 'Tareas', t._fila, { archivado: 'Sí' }); });
    movidas = anadirTareasDia_(u, nuevo, dr, dia, suyas.filter(function (t) { return t.codigo; }).map(function (t) { return t.codigo; }), actuales);
    var base = hoja_('produccion', 'Tareas').getLastRow(), k = 0;
    suyas.filter(function (t) { return !t.codigo; }).forEach(function (t) {
      anadir_('produccion', 'Tareas', { id: 'TA-' + ('00000' + (base + k)).slice(-6), dia: parseISO_(dia), usuario: nuevo.id, nombre: nuevo.nombre, dr: dr,
        codigo: '', descripcion: t.descripcion, objetivo: '', resultado: '', creadoPor: u.nombre, creado: new Date(), archivado: 'No' });
      k++; movidas++;
    });
  } finally { lock.releaseLock(); }
  registrar_(u.id, 'Cambio de persona', dr + ' · ' + dia);
  return { de: a.nombre, a: nuevo.nombre, tareas: movidas, aviso: r.aviso || '' };
}

/** Cada persona ve su semana, día por día (de lunes a viernes, y el sábado si tiene algo), con flechas para moverse. */
function accMiAgenda_(u, d) {
  var hoyLunes = lunesDe_(iso_(new Date()));
  var desde = /^\d{4}-\d{2}-\d{2}$/.test(String(d.desde || '')) ? lunesDe_(d.desde) : hoyLunes;
  var datos = datosAgenda_();
  var sem = diasSemanaAgenda_(desde, datos.asig, u.id);
  var tareas = tareasPorClave_(sem.dias[0].iso, sem.dias[sem.dias.length - 1].iso, u.id);
  var dias = sem.dias.map(function (x) {
    var c = x.festivo ? { obras: [], vacaciones: [] } : diaAgenda_(datos.asig, datos.vac, u.id, x.iso, tareas);
    return { texto: x.texto, hoy: x.hoy, festivo: x.festivo,
      obras: c.obras.map(function (o) { return { nombre: o.nombre, nota: o.nota, tareas: o.tareas.map(function (t) { return { texto: t.texto, estado: t.estado }; }) }; }), vacaciones: c.vacaciones };
  });
  return { titulo: 'Semana del ' + fmtFecha_(parseISO_(desde)), estaSemana: desde === hoyLunes, aviso: avisoOperarios_(),
    anterior: sumarDias_(desde, -7), siguiente: sumarDias_(desde, 7), dias: dias };
}

/** Obras de urgencia y reprocesos: el Edson (o Fernando) las crea al momento. La urgencia se factura al cerrar;
 *  el reproceso NO se factura: es un trabajo repetido, y su coste se queda apuntado en su propia ficha. */
function esReproceso_(o) { return /^REPROCESO/i.test(String(o && o.tipo || '')); }
/** 0.9.101: obras internas del taller (baño, despacho nuevo…): como una obra para ver lo que cuestan, pero nunca se facturan. */
function esMejoraTaller_(o) { return /^MEJORA DEL TALLER/i.test(String(o && o.tipo || '')); }

var CATEGORIAS_TECNICA = ['Proyecto', 'Compra y gestión'];
/** 0.9.102: la técnica (o Fernando) dice si en una obra hace el proyecto o solo la compra técnica y la gestión (el proyecto viene de otro arquitecto). */
function accCategoriaTecnica_(u, d) {
  var o = obraExiste_(d.dr), cat = String(d.categoria || '');
  if (CATEGORIAS_TECNICA.indexOf(cat) === -1) throw errorUsuario_('DATOS', 'Elige la categoría.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = leer_('ventas', 'TrabajoTecnico').filter(function (t) { return t.dr === o.dr; })[0];
    if (x) actualizarFila_('ventas', 'TrabajoTecnico', x._fila, { categoria: cat, actualizado: new Date(), usuario: u.id });
    else anadir_('ventas', 'TrabajoTecnico', { dr: o.dr, categoria: cat, actualizado: new Date(), usuario: u.id });
    registrar_(u.id, 'Categoría técnica: ' + cat, o.dr);
    return { dr: o.dr, categoria: cat };
  } finally { lock.releaseLock(); }
}

function accNuevaMejoraTaller_(u, d) {
  var que = texto_(d.que, 160);
  if (que.length < 5) throw errorUsuario_('DATOS', 'Explica en una frase qué mejora es (ej.: reforma del aseo del taller).');
  var estados = listas_().estadoObra;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var dr = siguienteDR_(), hoy = parseISO_(iso_(new Date()));
    anadir_('ventas', 'Obras', { dr: dr, cliente: 'Dalago Reformas (taller)', idCliente: '', direccion: 'Local de Mutxamel', barrio: 'Mutxamel',
      tipo: 'MEJORA DEL TALLER · ' + que, oficios: texto_(d.oficios, 200), estado: estados.indexOf('En curso') >= 0 ? 'En curso' : (estados[0] || 'En curso'), inicio: hoy,
      notas: 'Mejora del taller creada por ' + u.nombre + '. No se factura: es para saber cuánto cuesta (compras + horas).', ejemplo: 'No', archivado: 'No' });
    try { var o = leer_('ventas', 'Obras').filter(function (x) { return x.dr === dr; })[0]; if (o) carpetaObra_(o); } catch (e) { console.error('No se pudo crear la carpeta'); }
    registrar_(u.id, 'Mejora del taller', dr);
    return { dr: dr };
  } finally { lock.releaseLock(); }
}

/* ---- 0.9.78: VISITA DE OBRA. El Edson pasa por la obra y dicta lo que ve de cada operario. Sale al validar su parte
 * (para comparar con lo que el operario cuenta) y en la revisión del día anterior de Fernando. ---- */
function accGuardarVisita_(u, d) {
  var obra = obrasActivas_().filter(function (o) { return o.dr === String(d.dr || ''); })[0];
  if (!obra) throw errorUsuario_('DATOS', 'Elige la obra.');
  var hora = String(d.hora || '').trim();
  if (!/^\d{1,2}:\d{2}$/.test(hora)) hora = Utilities.formatDate(new Date(), ZONA, 'HH:mm');
  var ops = {}; usuarios_().forEach(function (x) { if (x.rol === 'OPERARIO') ops[x.id] = x; });
  var notas = (Array.isArray(d.notas) ? d.notas : []).map(function (n) { return { id: String(n && n.usuario || ''), txt: texto_(n && n.texto || '', 1500) }; })
    .filter(function (n) { return ops[n.id] && n.txt.length >= 3; });
  var general = texto_(d.general || '', 6000);   // 0.9.106: texto largo (la transcripción del audio, para repartir)
  var archivos = (Array.isArray(d.archivos) ? d.archivos : []).map(String).filter(function (x) { return /^https:\/\/drive\.google\.com\//.test(x); }).slice(0, 20);
  if (archivos.length) general = texto_((general ? general + '\n' : '') + '📎 Archivos: ' + archivos.join(' '), 8000);
  if (!notas.length && general.length < 3) throw errorUsuario_('DATOS', 'Dicta lo que has visto de al menos un operario.');
  var hoy = parseISO_(iso_(new Date()));
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var n0 = hoja_('produccion', 'Visitas').getLastRow();
    notas.forEach(function (n, k) {
      anadir_('produccion', 'Visitas', { id: 'VI-' + ('0000' + (n0 + k)).slice(-5), fecha: hoy, hora: hora, dr: obra.dr, usuario: n.id, nombre: ops[n.id].nombre,
        observacion: n.txt, registradoPor: u.nombre, registrado: new Date(), archivado: 'No' });
    });
    if (general.length >= 3) anadir_('produccion', 'Visitas', { id: 'VI-' + ('0000' + (n0 + notas.length)).slice(-5), fecha: hoy, hora: hora, dr: obra.dr, usuario: '', nombre: 'General',
      observacion: general, registradoPor: u.nombre, registrado: new Date(), archivado: 'No' });
    registrar_(u.id, 'Visita de obra', obra.dr);
    return { dr: obra.dr, n: notas.length + (general.length >= 3 ? 1 : 0) };
  } finally { lock.releaseLock(); }
}
/** 0.9.106: las visitas de los últimos 30 días (solo el Edson y Fernando), agrupadas por obra, día y hora. */
function accVisitas_() {
  var desde = sumarDias_(iso_(new Date()), -30), g = {};
  leer_('produccion', 'Visitas').forEach(function (v) {
    if (!v.id || siNo_(v.archivado) || iso_(v.fecha) < desde) return;
    var k = iso_(v.fecha) + '|' + v.dr + '|' + v.hora, x = g[k] || (g[k] = { iso: iso_(v.fecha), fecha: fmtFecha_(v.fecha), hora: v.hora, dr: v.dr, por: v.registradoPor, notas: [], general: '', archivos: [] });
    var t = String(v.observacion || '');
    if (v.usuario) x.notas.push({ nombre: v.nombre, texto: t });
    else {
      var m = t.split('📎 Archivos:');
      x.general = m[0].trim();
      if (m[1]) x.archivos = m[1].trim().split(/\s+/).filter(function (u) { return /^https:\/\/drive\.google\.com\//.test(u); });
    }
  });
  return { visitas: Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return (b.iso + b.hora) > (a.iso + a.hora) ? 1 : -1; }) };
}
/** 0.9.106: fotos, vídeos o audio de la visita: se guardan al momento en la carpeta de la obra › Visitas. Solo para el Edson y Fernando. */
function accSubirArchivoVisita_(u, d) {
  var obra = obrasActivas_().filter(function (o) { return o.dr === String(d.dr || ''); })[0];
  if (!obra) throw errorUsuario_('DATOS', 'Elige primero la obra.');
  var tipo = String(d.tipo || '').toLowerCase();
  var ext = { 'image/jpeg': 'jpg', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/3gpp': '3gp', 'video/x-m4v': 'm4v',
    'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/m4a': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/opus': 'opus',
    'audio/webm': 'webm', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/amr': 'amr', 'audio/3gpp': '3gp' }[tipo];
  if (!ext) throw errorUsuario_('DATOS', 'Ese archivo no se puede guardar: solo fotos, vídeos (mp4, mov) o audios (m4a, mp3, ogg…).');
  if (typeof d.datos !== 'string' || d.datos.length > 40000000) throw errorUsuario_('DATOS', 'El archivo es demasiado grande (máximo unos 25 MB). Graba un vídeo más corto o mándalo como audio.');
  var bytes;
  try { bytes = Utilities.base64Decode(d.datos); } catch (e) { throw errorUsuario_('DATOS', 'El archivo no se ha podido leer.'); }
  if (bytes.length < 100) throw errorUsuario_('DATOS', 'El archivo está vacío.');
  var hoy = iso_(new Date());
  var nombre = obra.dr + '_' + hoy + '_visita_' + Utilities.formatDate(new Date(), ZONA, 'HHmmss') + '_' + (Math.max(1, Math.round(num_(d.n)) || 1)) + '.' + ext;
  var f = subcarpeta_(carpetaObra_(obra), 'Visitas').createFile(Utilities.newBlob(bytes, tipo, nombre));
  if (u.email) { try { Drive.Permissions.create({ role: 'reader', type: 'user', emailAddress: u.email }, f.getId(), { sendNotificationEmail: false }); } catch (e) { /* lo ve Fernando */ } }
  registrar_(u.id, 'Archivo de la visita', obra.dr);
  return { url: f.getUrl() };
}
/** Notas de visita por 'usuario|aaaa-mm-dd'. */
function visitasPorDia_() {
  var m = {};
  leer_('produccion', 'Visitas').forEach(function (v) {
    if (!v.id || siNo_(v.archivado)) return;
    var k = v.usuario + '|' + iso_(v.fecha);
    (m[k] = m[k] || []).push(v.hora + ' · ' + v.dr + ': ' + v.observacion);
  });
  return m;
}

/* ---- 0.9.77: CORRECCIONES. El Edson marca «Algo no cuadra» (con foto si quiere); el operario lo ve en Inicio,
 * pulsa «Entendido» o «Ya está corregido» (con foto obligatoria) y el Edson lo cierra o dice que sigue mal. ---- */
function guardarFotoCorreccion_(dr, b64, nombre, sub) {
  if (typeof b64 !== 'string' || b64.length > 8000000) throw errorUsuario_('DATOS', 'La foto es demasiado grande.');
  var bytes;
  try { bytes = Utilities.base64Decode(b64); } catch (e) { throw errorUsuario_('DATOS', 'La foto no se ha podido leer.'); }
  if (bytes.length < 100 || (bytes[0] & 255) !== 0xFF || (bytes[1] & 255) !== 0xD8) throw errorUsuario_('DATOS', 'La foto no es una imagen válida.');
  var obra = leer_('ventas', 'Obras').filter(function (o) { return o.dr === dr; })[0];
  if (!obra) throw errorUsuario_('DATOS', 'No se encuentra la obra.');
  var carpeta = subcarpeta_(carpetaObra_(obra), sub || 'Correcciones');   // 0.9.105: también «Extras»
  return carpeta.createFile(Utilities.newBlob(bytes, 'image/jpeg', dr + '_' + iso_(new Date()) + '_' + nombre + '.jpg')).getUrl();
}
function textoOperario_(c) { return String(c.notaOperario || c.nota || ''); }   // 0.9.106
function correccionVista_(c, paraOperario) {
  return { id: c.id, parte: c.parte, dr: c.dr, nombre: c.nombre, fechaParte: fmtFecha_(c.fechaParte), nota: paraOperario === true ? textoOperario_(c) : c.nota,
    notaOperario: textoOperario_(c), fotoEdson: c.fotoEdson || '', motivo: c.motivo || '', horasPerdidas: num_(c.horasPerdidas), gastoFurgoneta: num_(c.gastoFurgoneta),
    pedidoPor: c.pedidoPor, pedido: c.pedido ? Utilities.formatDate(new Date(c.pedido), ZONA, 'dd/MM/yyyy') : '', estado: c.estado || 'Pendiente',
    respuesta: c.respuesta || '', fotoOperario: c.fotoOperario || '' };
}
function accMisCorrecciones_(u) {
  var abiertas = leer_('produccion', 'Correcciones').filter(function (c) { return c.id && !siNo_(c.archivado) && (c.estado === 'Pendiente' || c.estado === 'Entendido'); });
  var obras = {}; obrasActivas_().forEach(function (o) { obras[o.dr] = nombreCortoObra_(o); });
  return { correcciones: abiertas.filter(function (c) { return c.usuario === u.id; }).map(function (c) { var v = correccionVista_(c, true); delete v.gastoFurgoneta; delete v.horasPerdidas; delete v.motivo; return v; }),
    // 0.9.79: lo pendiente de arreglar de los demás, SIN el nombre de quién lo hizo; quien lo arregle suma una ayuda
    otras: abiertas.filter(function (c) { return c.usuario !== u.id; }).map(function (c) {
      return { id: c.id, dr: c.dr, obra: obras[c.dr] || c.dr, nota: textoOperario_(c).replace(/\s*\|\s*Sigue mal \([^)]*\):\s*/g, ' · '), fotoEdson: c.fotoEdson || '' };
    }) };
}
function accResponderCorreccion_(u, d) {
  var accion = d.accion === 'Corregido' ? 'Corregido' : d.accion === 'Entendido' ? 'Entendido' : '';
  if (!accion) throw errorUsuario_('DATOS', 'Elige «Entendido» o «Ya está corregido».');
  if (accion === 'Corregido' && !d.foto) throw errorUsuario_('DATOS', 'Para decir que ya está corregido, haz una foto de cómo ha quedado.');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = buscarPorId_('produccion', 'Correcciones', texto_(d.id, 20));
    var ayuda = c.usuario !== u.id;   // 0.9.79: otro operario lo arregla
    if (siNo_(c.archivado) || c.estado === 'Cerrado' || c.estado === 'Corregido') throw errorUsuario_('NO_EXISTE', 'Esa corrección ya no está pendiente.');
    if (ayuda && accion !== 'Corregido') throw errorUsuario_('DATOS', 'Solo puedes decir que lo has arreglado tú, con una foto.');
    var cambios = { estado: accion, respondido: new Date(), respuesta: ayuda ? 'Arreglado por ' + u.nombre : (texto_(d.texto || '', 300) || c.respuesta || '') };
    if (accion === 'Corregido') cambios.fotoOperario = guardarFotoCorreccion_(c.dr, d.foto, c.parte + '_' + nombreArchivo_(u.nombre));
    actualizarFila_('produccion', 'Correcciones', c._fila, cambios);
    if (ayuda) anadir_('produccion', 'Valoracion', { id: 'VA-' + ('0000' + hoja_('produccion', 'Valoracion').getLastRow()).slice(-5), fecha: parseISO_(iso_(new Date())), tipo: 'Ayuda',
      usuario: u.id, nombre: u.nombre, parte: c.parte, dr: c.dr, nota: 'Arregló una corrección de otro (' + c.id + ')', registradoPor: u.nombre, registrado: new Date(), archivado: 'No' });
    registrar_(u.id, ayuda ? 'Corrección arreglada (ayuda)' : 'Corrección: ' + accion, c.id);
    return { id: c.id, estado: accion };
  } finally { lock.releaseLock(); }
}
function accCorrecciones_() {
  var desde = sumarDias_(iso_(new Date()), -30);
  return { correcciones: leer_('produccion', 'Correcciones').filter(function (c) {
    return c.id && !siNo_(c.archivado) && (c.estado !== 'Cerrado' || (c.cerrado && iso_(new Date(c.cerrado)) >= desde));
  }).map(function (c) { return correccionVista_(c); }).reverse() };
}
/** 0.9.106: el Edson cambia el texto que le llega al operario (la nota interna no cambia). */
function accTextoCorreccion_(u, d) {
  var t = texto_(d.texto, 1000);
  if (t.length < 5) throw errorUsuario_('DATOS', 'Escribe lo que tiene que arreglar el operario.');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = buscarPorId_('produccion', 'Correcciones', texto_(d.id, 20));
    if (siNo_(c.archivado) || c.estado === 'Cerrado') throw errorUsuario_('NO_EXISTE', 'Esa corrección ya está cerrada.');
    actualizarFila_('produccion', 'Correcciones', c._fila, { notaOperario: t });
    registrar_(u.id, 'Texto de la corrección para el operario', c.id);
    return { id: c.id };
  } finally { lock.releaseLock(); }
}
/** 0.9.108: el Edson (o Fernando) pone o cambia el motivo y lo que costó (horas perdidas y viaje de furgoneta). */
function accMotivoRetrabajo_(u, d) {
  var m = String(d.motivo || '');
  if (MOTIVOS_RETRABAJO.indexOf(m) === -1) throw errorUsuario_('DATOS', 'Elige el motivo.');
  var h = num_(d.horasPerdidas), g = num_(d.gastoFurgoneta);
  if (h < 0 || h > 200 || g < 0 || g > 5000) throw errorUsuario_('DATOS', 'Revisa las horas o el gasto.');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = buscarPorId_('produccion', 'Correcciones', texto_(d.id, 20));
    if (siNo_(c.archivado)) throw errorUsuario_('NO_EXISTE', 'Ese reproceso ya no está.');
    actualizarFila_('produccion', 'Correcciones', c._fila, { motivo: m, horasPerdidas: h || '', gastoFurgoneta: g || '' });
    registrar_(u.id, 'Motivo del reproceso: ' + m, c.id);
    return { id: c.id };
  } finally { lock.releaseLock(); }
}
/** 0.9.108: resumen de los retrabajos del mes para Fernando: por motivo, con horas perdidas y coste. */
function retrabajosMes_(mes) {
  var ch = parametrosCoste_().costeHora, obras = {};
  leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  var lista = leer_('produccion', 'Correcciones').filter(function (c) { return c.id && !siNo_(c.archivado) && c.pedido && iso_(new Date(c.pedido)).slice(0, 7) === mes; })
    .map(function (c) { return { id: c.id, dr: c.dr, obra: obras[c.dr] ? nombreCortoObra_(obras[c.dr]) : c.dr, nombre: c.nombre, motivo: c.motivo || 'Sin motivo', horas: num_(c.horasPerdidas),
      gasto: num_(c.gastoFurgoneta), coste: costeRetrabajo_(c, ch), operario: motivoDelOperario_(c.motivo), nota: c.nota, estado: c.estado, fecha: fmtFecha_(c.fechaParte) }; });
  var por = {};
  lista.forEach(function (x) { var p = por[x.motivo] || (por[x.motivo] = { motivo: x.motivo, n: 0, horas: 0, coste: 0 }); p.n++; p.horas += x.horas; p.coste = Math.round((p.coste + x.coste) * 100) / 100; });
  return { mes: mes, motivos: Object.keys(por).map(function (k) { return por[k]; }), lista: lista, total: Math.round(lista.reduce(function (t, x) { return t + x.coste; }, 0) * 100) / 100 };
}
function accCerrarCorreccion_(u, d) {
  var ok = d.ok === true, nota = texto_(d.nota || '', 300);
  if (!ok && nota.length < 5) throw errorUsuario_('DATOS', 'Escribe qué sigue mal.');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = buscarPorId_('produccion', 'Correcciones', texto_(d.id, 20));
    if (siNo_(c.archivado) || c.estado === 'Cerrado') throw errorUsuario_('NO_EXISTE', 'Esa corrección ya está cerrada.');
    if (ok) actualizarFila_('produccion', 'Correcciones', c._fila, { estado: 'Cerrado', cerradoPor: u.nombre, cerrado: new Date() });
    else actualizarFila_('produccion', 'Correcciones', c._fila, { estado: 'Pendiente', nota: texto_(c.nota + ' | Sigue mal (' + u.nombre + ', ' + fmtFecha_(new Date()) + '): ' + nota, 1000),
      notaOperario: texto_(textoOperario_(c) + ' | Sigue mal (' + fmtFecha_(new Date()) + '): ' + texto_(d.notaOperario || nota, 300), 1000),   // 0.9.106
      fotoEdson: d.foto ? guardarFotoCorreccion_(c.dr, d.foto, c.parte + '_edson2') : c.fotoEdson });
    registrar_(u.id, ok ? 'Corrección cerrada' : 'Corrección: sigue mal', c.id);
    return { id: c.id, ok: ok };
  } finally { lock.releaseLock(); }
}

/** 0.9.79: lo que no se ha arreglado durante la semana pasa a reproceso (obra REPROCESO con el que lo hizo como responsable)
 *  y el Edson lo agenda. La corrección se cierra con la referencia al reproceso. */
function accCorreccionAReproceso_(u, d) {
  var c = leer_('produccion', 'Correcciones').filter(function (x) { return x.id === String(d.id || ''); })[0];
  if (!c || siNo_(c.archivado) || c.estado === 'Cerrado') throw errorUsuario_('NO_EXISTE', 'Esa corrección ya no está abierta.');
  var r = accObraRapida_(u, { clase: 'Reproceso', original: c.dr, que: texto_('Corrección ' + c.id + ': ' + c.nota, 160),
    responsables: d.confirmado === true ? [c.usuario] : [] });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c2 = buscarPorId_('produccion', 'Correcciones', c.id);
    actualizarFila_('produccion', 'Correcciones', c2._fila, { estado: 'Cerrado', cerradoPor: u.nombre, cerrado: new Date(),
      respuesta: texto_((c2.respuesta ? c2.respuesta + ' | ' : '') + 'Pasado a reproceso ' + r.dr, 300) });
  } finally { lock.releaseLock(); }
  return { dr: r.dr };
}

/* ---- 0.9.75: VALORACIÓN de los operarios (ficha VALORIZAÇÃO, decisión de Fernando del 17/12/2026) ----
 * 200 € al mes por operario: 100 € por la ficha (proporcional a lo cumplido; la puntualidad sale del fichaje;
 * una falta injustificada la deja en 0) y 100 € para reprocesos (se descuenta el coste de los reprocesos que provoca,
 * confirmados por el Edson, como mucho hasta 0). Es un plus variable: revisarlo con la gestoría. */
var VAL_ITEMS = [
  ['uniforme', 'Obligaciones', 'Uniforme'], ['estado', 'Obligaciones', 'Estado adecuado'], ['epis', 'Obligaciones', 'EPIs'],
  ['plazos', 'Productividad', 'Cumple plazos'], ['instrucciones', 'Productividad', 'Cumple instrucciones'], ['material', 'Productividad', 'Uso correcto del material'],
  ['retrabajos', 'Productividad', 'Sin reprocesos'],
  ['cliente', 'Profesionalismo', 'Respeto al cliente'], ['companeros', 'Profesionalismo', 'Respeto a los compañeros'],
  ['basura', 'Profesionalismo', 'Basura personal y del local'], ['herramientas', 'Profesionalismo', 'Herramientas guardadas']
];
var VAL_FICHA = 100, VAL_REPROCESOS = 100;
/** 0.9.108 (decisión de Fernando): motivos de un retrabajo. Los dos primeros son del operario y su coste se le descuenta de los 100 € de reprocesos;
 *  los otros dos quedan apuntados (Fernando los ve) pero no le restan. Un cambio del cliente no es retrabajo: va a «Extras de obra». */
var MOTIVOS_RETRABAJO = ['Fallo del operario', 'Olvidó herramienta o material', 'Faltó material de la empresa', 'Error de proyecto'];
function motivoDelOperario_(m) { return m === MOTIVOS_RETRABAJO[0] || m === MOTIVOS_RETRABAJO[1]; }
function costeRetrabajo_(c, costeHora) { return Math.round((num_(c.horasPerdidas) * costeHora + num_(c.gastoFurgoneta)) * 100) / 100; }

function apuntarResponsables_(u, dr, ids) {
  var ops = {}; usuarios_().forEach(function (x) { if (x.rol === 'OPERARIO') ops[x.id] = x; });
  var elegidos = ids.map(String).filter(function (id, i, a) { return ops[id] && a.indexOf(id) === i; });
  leer_('produccion', 'Valoracion').filter(function (v) { return v.tipo === 'Reproceso' && v.dr === dr && !siNo_(v.archivado); })
    .forEach(function (v) { actualizarFila_('produccion', 'Valoracion', v._fila, { archivado: 'Sí' }); });
  elegidos.forEach(function (id, k) {
    anadir_('produccion', 'Valoracion', { id: 'VA-' + ('0000' + (hoja_('produccion', 'Valoracion').getLastRow() + k)).slice(-5), fecha: parseISO_(iso_(new Date())), tipo: 'Reproceso',
      usuario: id, nombre: ops[id].nombre, dr: dr, nota: 'Fallo confirmado por ' + u.nombre, registradoPor: u.nombre, registrado: new Date(), archivado: 'No' });
  });
  return elegidos.length;
}
function accResponsablesReproceso_(u, d) {
  var o = leer_('ventas', 'Obras').filter(function (x) { return x.dr === String(d.dr || '') && esReproceso_(x); })[0];
  if (!o) throw errorUsuario_('DATOS', 'Ese código no es un reproceso.');
  if (!Array.isArray(d.responsables)) throw errorUsuario_('DATOS', 'Elige quién lo provocó.');
  if (d.responsables.length && d.confirmado !== true) throw errorUsuario_('DATOS', 'Confirma que el fallo fue suyo.');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { return { dr: o.dr, n: apuntarResponsables_(u, o.dr, d.responsables) }; } finally { lock.releaseLock(); }
}
function accFaltaInjustificada_(u, d) {
  var op = usuarios_().filter(function (x) { return x.id === String(d.usuario || '') && x.rol === 'OPERARIO'; })[0];
  if (!op) throw errorUsuario_('DATOS', 'Elige el operario.');
  var f = parseISO_(d.fecha); if (!f || iso_(f) > iso_(new Date())) throw errorUsuario_('DATOS', 'La fecha no es correcta.');
  var nota = texto_(d.nota || '', 200); if (nota.length < 5) throw errorUsuario_('DATOS', 'Escribe el motivo.');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var id = 'VA-' + ('0000' + hoja_('produccion', 'Valoracion').getLastRow()).slice(-5);
    anadir_('produccion', 'Valoracion', { id: id, fecha: f, tipo: 'Falta', usuario: op.id, nombre: op.nombre, nota: nota, registradoPor: u.nombre, registrado: new Date(), archivado: 'No' });
    registrar_(u.id, 'Falta injustificada', id);
    return { id: id };
  } finally { lock.releaseLock(); }
}
function accQuitarValoracion_(u, d) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var v = buscarPorId_('produccion', 'Valoracion', texto_(d.id, 20));
    if (v.tipo !== 'Falta') throw errorUsuario_('DATOS', 'Solo se pueden quitar faltas apuntadas por error.');
    actualizarFila_('produccion', 'Valoracion', v._fila, { archivado: 'Sí', nota: (v.nota || '') + ' | Quitada por ' + u.nombre });
    return { id: v.id };
  } finally { lock.releaseLock(); }
}
/** Cálculo de un mes ('aaaa-mm') para todos los operarios (o solo uno). */
function valoracionMes_(mes, soloId) {
  var ops = usuarios_().filter(function (x) { return x.activo && x.rol === 'OPERARIO' && (!soloId || x.id === soloId); });
  var desdeV = (function () { var t = String(config_()['Valoración: contar desde (dd/mm/aaaa)'] || '17/12/2026').split('/'); return t.length === 3 ? t[2] + '-' + ('0' + t[1]).slice(-2) + '-' + ('0' + t[0]).slice(-2) : '2026-12-17'; })();   // 0.9.78
  var enMes = function (f) { var x = String(iso_(f)); return x.slice(0, 7) === mes && x >= desdeV; };
  var partes = leer_('produccion', 'Partes').filter(function (p) { return p.id && !siNo_(p.archivado) && enMes(p.fecha); });
  var vals = leer_('produccion', 'Valoracion').filter(function (v) { return v.id && !siNo_(v.archivado); });
  var hEnt = String(config_()['Hora de entrada de los operarios'] || '08:00').trim();
  var mEnt = (function () { var t = hEnt.split(':'); return Number(t[0]) * 60 + Number(t[1] || 0); })() || 480;
  var jornada = jornadaDias_(function (r) { return ops.some(function (o) { return o.id === r.usuario; }); }, mes + '-01').filter(function (x) { return x.iso.slice(0, 7) === mes && x.iso >= desdeV; });
  var obras = {}; leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  var reps = vals.filter(function (v) { return v.tipo === 'Reproceso' && obras[v.dr] && enMes(obras[v.dr].inicio); });
  var costes = reps.length ? costesObras_() : {};
  var nDe = {}; reps.forEach(function (v) { nDe[v.dr] = (nDe[v.dr] || 0) + 1; });
  var nombreItem = {}; VAL_ITEMS.forEach(function (x) { nombreItem[x[0]] = x[2]; });
  // 0.9.106 (decisión de Fernando): la valoración es proporcional a los días que se pudo trabajar en el mes
  // (laborables del mes desde «contar desde», menos vacaciones y días libres aprobados)
  var finMes = iso_(new Date(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0));
  var iniMes = mes + '-01' > desdeV ? mes + '-01' : desdeV;
  var labMes = iniMes <= finMes ? laborablesLista_(iniMes, finMes) : [];
  var ausencias = datosAgenda_().vac.filter(function (v) { return !/m[eé]dic/i.test(v.tipo); });
  var chV = parametrosCoste_().costeHora;   // 0.9.108
  var corrMes = leer_('produccion', 'Correcciones').filter(function (c) { return c.id && !siNo_(c.archivado) && c.pedido && enMes(new Date(c.pedido)); });
  return ops.map(function (op) {
    var fuera = labMes.filter(function (dia) { return ausencias.some(function (v) { return v.usuario === op.id && v.desdeIso <= dia && dia <= v.hastaIso; }); }).length;
    var factorD = labMes.length ? Math.round((labMes.length - fuera) / labMes.length * 1000) / 1000 : 1;
    var validados = partes.filter(function (p) { return p.usuario === op.id && p.revisado; });
    var dias = validados.map(function (p) { return iso_(p.fecha); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).length;
    var idsVal = {}; validados.forEach(function (p) { idsVal[p.id] = true; });
    var cuenta = {}, totalFallos = 0;
    vals.filter(function (v) { return v.tipo === 'Día' && idsVal[v.parte]; }).forEach(function (v) {
      String(v.fallos || '').split(',').filter(String).forEach(function (c) { cuenta[c] = (cuenta[c] || 0) + 1; totalFallos++; });
    });
    var maxPuntos = validados.length * VAL_ITEMS.length;
    var pct = maxPuntos ? Math.max(0, 1 - totalFallos / maxPuntos) : null;
    var retrasos = jornada.filter(function (j) { if (j.usuario !== op.id || !j.entrada) return false; var t = j.entrada.split(':'); return Number(t[0]) * 60 + Number(t[1]) > mEnt + 5; })
      .map(function (j) { return j.fecha.slice(0, 5) + ' ' + j.entrada; });
    var faltas = vals.filter(function (v) { return v.tipo === 'Falta' && v.usuario === op.id && enMes(v.fecha); })
      .map(function (v) { return { id: v.id, fecha: fmtFecha_(v.fecha), nota: v.nota || '' }; });
    var factorP = retrasos.length === 0 ? 1 : retrasos.length === 1 ? 0.9 : 0.75;
    var ficha = faltas.length ? 0 : pct === null ? null : Math.round(VAL_FICHA * factorD * pct * factorP * 100) / 100;
    var maxRep = Math.round(VAL_REPROCESOS * factorD * 100) / 100;   // 0.9.106
    var misReps = reps.filter(function (v) { return v.usuario === op.id; }).map(function (v) {
      var c = (costes[v.dr] || { total: 0 }).total / (nDe[v.dr] || 1);
      return { dr: v.dr, que: String(obras[v.dr].tipo || '').replace(/^REPROCESO de /, ''), coste: Math.round(c * 100) / 100, compartido: nDe[v.dr] > 1 };
    });
    // 0.9.108: los retrabajos del mes por fallo suyo (o porque olvidó herramienta o material) también descuentan lo que costaron
    var misRet = corrMes.filter(function (c) { return c.usuario === op.id && motivoDelOperario_(c.motivo); }).map(function (c) {
      return { dr: c.dr, que: 'Reproceso · ' + c.motivo, coste: costeRetrabajo_(c, chV), compartido: false };
    }).filter(function (x) { return x.coste > 0; });
    misReps = misReps.concat(misRet);
    var descuento = Math.min(maxRep, Math.round(misReps.reduce(function (t, r) { return t + r.coste; }, 0) * 100) / 100);
    var ayudas = vals.filter(function (v) { return v.tipo === 'Ayuda' && v.usuario === op.id && enMes(v.fecha); }).length;   // 0.9.79
    return { id: op.id, nombre: op.nombre, dias: dias, partesValidados: validados.length, fallos: totalFallos, ayudas: ayudas,
      detalle: Object.keys(cuenta).map(function (c) { return nombreItem[c] + ' (' + cuenta[c] + ')'; }),
      pct: pct === null ? null : Math.round(pct * 1000) / 10, retrasos: retrasos, faltas: faltas, factorPuntualidad: factorP,
      ficha: ficha, reprocesos: misReps, descuento: descuento, quedaReprocesos: Math.round((maxRep - descuento) * 100) / 100,
      diasLab: labMes.length, diasFuera: fuera, factorDias: factorD,
      total: Math.round(((ficha || 0) + maxRep - descuento) * 100) / 100 };
  });
}
function accValoracionMes_(u, d) {
  var mes = /^\d{4}-\d{2}$/.test(String(d.mes || '')) ? d.mes : iso_(new Date()).slice(0, 7);
  var filas = valoracionMes_(mes);
  if (u.rol === 'PRODUCCION') filas = filas.map(function (f) {   // el Edson no ve euros
    return { id: f.id, nombre: f.nombre, dias: f.dias, fallos: f.fallos, ayudas: f.ayudas, detalle: f.detalle, pct: f.pct, retrasos: f.retrasos, faltas: f.faltas, diasLab: f.diasLab, diasFuera: f.diasFuera,
      reprocesos: f.reprocesos.map(function (r) { return { dr: r.dr, que: r.que, compartido: r.compartido }; }) };
  });
  var obrasRep = leer_('ventas', 'Obras').filter(function (o) { return esReproceso_(o) && String(iso_(o.inicio)).slice(0, 7) === mes && !siNo_(o.archivado); });
  var resp = {}; leer_('produccion', 'Valoracion').forEach(function (v) { if (v.tipo === 'Reproceso' && !siNo_(v.archivado)) (resp[v.dr] = resp[v.dr] || []).push(v.usuario); });
  return { mes: mes, verEuros: u.rol !== 'PRODUCCION', maxFicha: VAL_FICHA, maxReprocesos: VAL_REPROCESOS, filas: filas,
    reprocesosMes: obrasRep.map(function (o) { return { dr: o.dr, que: String(o.tipo || '').replace(/^REPROCESO de /, ''), responsables: resp[o.dr] || [] }; }),
    operarios: usuarios_().filter(function (x) { return x.activo && x.rol === 'OPERARIO'; }).map(function (x) { return { id: x.id, nombre: x.nombre }; }) };
}
function accMiValoracion_(u) {
  var mes = iso_(new Date()).slice(0, 7);
  return { mes: mes, maxFicha: VAL_FICHA, maxReprocesos: VAL_REPROCESOS, fila: valoracionMes_(mes, u.id)[0] || null };
}

/** Para elegir la obra original de un reproceso (también las terminadas). */
function accObrasTodas_() {
  return { obras: leer_('ventas', 'Obras').filter(function (o) { return /^DR-\d{4}-\d{3}$/.test(String(o.dr)) && !siNo_(o.archivado); })
    .map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; }).reverse(),
    operarios: usuarios_().filter(function (x) { return x.activo && x.rol === 'OPERARIO'; }).map(function (x) { return { id: x.id, nombre: x.nombre }; }) };
}

function accObraRapida_(u, d) {
  var clase = d.clase === 'Reproceso' ? 'Reproceso' : d.clase === 'Urgencia' ? 'Urgencia' : '';
  if (!clase) throw errorUsuario_('DATOS', 'Elige si es una urgencia o un reproceso.');
  var que = texto_(d.que, 160);
  if (que.length < 5) throw errorUsuario_('DATOS', 'Cuenta en una frase qué hay que hacer.');
  var original = null;
  if (clase === 'Reproceso') {
    original = leer_('ventas', 'Obras').filter(function (o) { return o.dr === String(d.original || '') && !siNo_(o.archivado); })[0];
    if (!original) throw errorUsuario_('DATOS', 'Elige la obra que hay que repasar.');
  }
  var cliente = original ? original.cliente : texto_(d.cliente, 120);
  if (String(cliente).length < 3) throw errorUsuario_('DATOS', 'Escribe el nombre del cliente.');
  var telefono = texto_(d.telefono, 30);
  if (clase === 'Urgencia' && telefono.replace(/\D/g, '').length < 9) throw errorUsuario_('DATOS', 'Escribe el teléfono del cliente.');
  var direccion = original ? original.direccion : texto_(d.direccion, 160);
  if (String(direccion).length < 3) throw errorUsuario_('DATOS', 'Escribe la dirección.');
  var estados = listas_().estadoObra;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var dr = siguienteDR_();
    var hoy = parseISO_(iso_(new Date()));
    var idCliente = original ? (original.idCliente || '') :
      nuevoCliente_({ nombre: cliente, telefono: telefono, email: '', zona: texto_(d.barrio, 60) || direccion, origen: 'Urgencia', alta: hoy });
    anadir_('ventas', 'Obras', { dr: dr, cliente: cliente, idCliente: idCliente, direccion: direccion, barrio: original ? original.barrio : texto_(d.barrio, 60),
      tipo: (clase === 'Urgencia' ? 'URGENCIA · ' : 'REPROCESO de ' + original.dr + ' · ') + que,
      estado: estados.indexOf('En curso') >= 0 ? 'En curso' : (estados[0] || 'En curso'), inicio: hoy,
      notas: (clase === 'Urgencia' ? 'Urgencia creada por ' + u.nombre + '. Fernando pone el precio; se factura al validar el parte de cierre.'
        : 'Reproceso de ' + original.dr + ' creado por ' + u.nombre + '. NO se factura: es un trabajo repetido.'),
      ejemplo: 'No', archivado: 'No' });
    try { var o = leer_('ventas', 'Obras').filter(function (x) { return x.dr === dr; })[0]; if (o) carpetaObra_(o); } catch (e) { console.error('No se pudo crear la carpeta'); }
    registrar_(u.id, clase === 'Urgencia' ? 'Obra urgente' : 'Reproceso', dr);
    if (clase === 'Reproceso' && Array.isArray(d.responsables) && d.responsables.length) apuntarResponsables_(u, dr, d.responsables);   // 0.9.75
    if (d.fabiola) nuevaPeticion_(u, dr, 'TECNICA', (clase === 'Urgencia' ? 'Urgencia' : 'Reproceso de ' + original.dr) + ': ' + que + (texto_(d.queFabiola, 300) ? ' — ' + texto_(d.queFabiola, 300) : ''));   // 0.9.98
    return { dr: dr };
  } finally { lock.releaseLock(); }
}

/** Obras con parte de cierre validado por el Edson y factura aún sin preparar: "listo para facturar". */
function listosParaFacturar_() {
  var obras = {}; leer_('ventas', 'Obras').forEach(function (o) { obras[o.dr] = o; });
  return leer_('produccion', 'Partes').filter(function (p) { return siNo_(p.cierre) && p.facturado === 'Validado' && !siNo_(p.archivado) && num_(p.numFotos) >= 2 && !esReproceso_(obras[p.dr]); })
    .map(function (p) { var o = obras[p.dr] || {}; return { id: p.id, dr: p.dr, nombre: o.dr ? nombreCortoObra_(o) : p.dr, fecha: fmtFecha_(p.fecha), trabajo: p.trabajo, fotos: String(p.fotos || '').split(' ').filter(String) }; });
}

/** La Isa marca que ya ha preparado el borrador de factura en Billdu (la app no envía nada). */
function accFacturaPreparada_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = buscarPorId_('produccion', 'Partes', d.id);
    if (!siNo_(p.cierre)) throw errorUsuario_('DATOS', 'Solo se factura tras el parte de cierre.');
    if (p.facturado !== 'Validado') throw errorUsuario_('DATOS', 'El Edson todavía no ha validado este cierre.');
    actualizarFila_('produccion', 'Partes', p._fila, { facturado: 'Sí' });
    registrar_(u.id, 'Factura preparada en Billdu', p.dr);
    return { id: p.id };
  } finally { lock.releaseLock(); }
}

/** El Edson pone el % de avance y el estado de la obra (no toca cliente, precio ni costes). */
function accAvanceObra_(u, d) {
  var avance = num_(d.avance);
  if (!(avance >= 0 && avance <= 100)) throw errorUsuario_('DATOS', 'El avance va de 0 a 100 %.');
  var estado = String(d.estado || '');
  if (listas_().estadoObra.indexOf(estado) === -1) throw errorUsuario_('DATOS', 'Elige el estado de la obra.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = obraExiste_(d.dr);
    actualizarFila_('ventas', 'Obras', o._fila, { avance: Math.round(avance), estado: estado });
    registrar_(u.id, 'Avance de obra', o.dr + ' · ' + Math.round(avance) + ' %');
    return { dr: o.dr };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* REGISTRO DE JORNADA (entrada y salida de cada día)                  */
/* La hora la pone el servidor; nada se borra ni se cambia: un error   */
/* se arregla con una corrección nueva (con motivo y quién la hace).   */
/* Se guarda en la hoja Administración, pestaña Jornada (4 años).      */
/* ------------------------------------------------------------------ */

function horaTexto_(d) { return d ? Utilities.formatDate(d, ZONA, 'HH:mm') : ''; }

/** Días de jornada de una persona (o de todos): entrada, salida y horas; las correcciones sustituyen al registro que corrigen. */
function jornadaDias_(filtro, desdeIso) {
  var regs = leer_('admin', 'Jornada').filter(function (r) { return r.id && iso_(r.fecha) >= desdeIso && filtro(r); });
  var corregidos = {};
  regs.forEach(function (r) { if (r.corrige) corregidos[r.corrige] = true; });
  var dias = {};
  regs.forEach(function (r) {
    if (corregidos[r.id]) return;
    var k = r.usuario + '|' + iso_(r.fecha);
    var d = dias[k] = dias[k] || { usuario: r.usuario, nombre: r.nombre, iso: iso_(r.fecha), entrada: null, salida: null, corregido: false, ids: {}, marcas: [] };
    if (r.corrige) d.corregido = true;
    if (r.motivo && r.registradoPor === r.usuario) d.porElMismo = true;
    if (r.tipo === 'Entrada' && (!d.entrada || r.hora < d.entrada)) { d.entrada = r.hora; d.ids.entrada = r.id; }
    if (r.tipo === 'Salida' && (!d.salida || r.hora > d.salida)) { d.salida = r.hora; d.ids.salida = r.id; }
    if (r.tipo === 'Pausa' || r.tipo === 'Vuelta') d.marcas.push({ tipo: r.tipo, hora: r.hora });
  });
  var fija = comidaFija_();
  return Object.keys(dias).map(function (k) {
    var d = dias[k];
    // pausas (comida, etc.): cada "Pausa" se cierra con la "Vuelta" siguiente; ese tiempo no cuenta como trabajado
    d.marcas.sort(function (a, b) { return a.hora - b.hora; });
    var descanso = 0, abierta = null, tramos = [];
    d.marcas.forEach(function (m) {
      if (m.tipo === 'Pausa' && !abierta) abierta = m.hora;
      else if (m.tipo === 'Vuelta' && abierta) { descanso += m.hora - abierta; tramos.push(horaTexto_(abierta) + '–' + horaTexto_(m.hora)); abierta = null; }
    });
    // sin pausa fichada: se descuenta la comida fija de Config (solo la parte que cae dentro de su jornada)
    if (!tramos.length && fija && d.entrada && d.salida && fija.sin.indexOf(String(d.nombre).toLowerCase()) === -1) {
      var minDe = function (h) { var t = horaTexto_(h).split(':'); return Number(t[0]) * 60 + Number(t[1]); };
      fija.tramos.forEach(function (f) {
        var solape = Math.min(minDe(d.salida), f.fin) - Math.max(minDe(d.entrada), f.ini);
        if (solape > 0) { descanso += solape * 60000; tramos.push(f.texto + ' (fija)'); }
      });
    }
    var horas = d.entrada && d.salida && d.salida > d.entrada ? Math.round((d.salida - d.entrada - descanso) / 36000) / 100 : null;
    return { usuario: d.usuario, nombre: d.nombre, iso: d.iso, fecha: fmtFecha_(parseISO_(d.iso)), entrada: horaTexto_(d.entrada), salida: horaTexto_(d.salida),
      horas: horas, pausas: tramos.join(', '), enPausa: !!abierta && !d.salida, pausaDesde: abierta ? horaTexto_(abierta) : '',
      corregido: d.corregido, porElMismo: !!d.porElMismo, idEntrada: d.ids.entrada || '', idSalida: d.ids.salida || '' };
  }).sort(function (a, b) { return a.iso === b.iso ? (a.nombre < b.nombre ? -1 : 1) : (a.iso < b.iso ? 1 : -1); });
}

/* ---- 0.9.39: horas que cuentan = las del fichaje, máximo la jornada (8 h); lo de más solo si el Edson lo aprueba ---- */
function horasJornada_() {
  var v = num_(config_()[CONFIG_RRHH[6][0]]);
  return v > 0 ? v : 8;
}

/** Decisiones del Edson sobre horas de más: { 'U05|2026-12-10': 'Aprobada' | 'Rechazada' }. */
function decisionesExtra_() {
  var m = {};
  leer_('admin', 'HorasExtra').forEach(function (x) { if (x.id) m[x.usuario + '|' + iso_(x.fecha)] = x.decision; });
  return m;
}

/** Horas que cuentan de un día de fichaje (null si falta la entrada o la salida). */
/** 0.9.99 (decisión de Fernando): las horas extra van por horas enteras: cada 60 minutos de más = 1 h; lo que no llega a una hora no cuenta. */
function extraEntera_(horas, maxJ) {
  if (horas === null || horas === undefined) return 0;
  return Math.max(0, Math.floor(horas - maxJ + 1e-6));
}

function horasContadas_(dia, decisiones, maxJ) {
  if (!dia || dia.horas === null) return null;
  var extra = extraEntera_(dia.horas, maxJ);
  return extra > 0 && decisiones[dia.usuario + '|' + dia.iso] === 'Aprobada' ? maxJ + extra : Math.min(dia.horas, maxJ);
}

/** Función que da las horas de cada parte: las del fichaje de ese día (repartidas si mandó varios partes ese día).
 *  Si ese día no tiene fichaje completo, cuenta lo que se escribió en el parte (partes antiguos) o 0. */
function horasDePartesFn_(partes) {
  var desde = partes.reduce(function (m, p) { var i = iso_(p.fecha); return i && i < m ? i : m; }, iso_(new Date()));
  var dias = {}, n = {}, dec = decisionesExtra_(), maxJ = horasJornada_();
  jornadaDias_(function () { return true; }, desde).forEach(function (x) { dias[x.usuario + '|' + x.iso] = x; });
  partes.forEach(function (p) { if (!siNo_(p.archivado)) { var k = p.usuario + '|' + iso_(p.fecha); n[k] = (n[k] || 0) + 1; } });
  return function (p) {
    var k = p.usuario + '|' + iso_(p.fecha), h = horasContadas_(dias[k], dec, maxJ);
    if (h === null) return dias[k] ? 0 : num_(p.horas);
    return Math.round(h / (n[k] || 1) * 100) / 100;
  };
}

/** El propio trabajador apunta un fichaje que se le olvidó (hoy o hasta 7 días atrás), con motivo.
 *  Cuenta ya, pero le sale a la Isa en «Fichajes por revisar». */
function accOlvideFichar_(u, d) {
  var fecha = parseISO_(d.fecha), hoy = iso_(new Date());
  if (!fecha || iso_(fecha) > hoy || iso_(fecha) < sumarDias_(hoy, -7)) throw errorUsuario_('DATOS', 'Solo puedes apuntar olvidos de esta semana (hasta 7 días atrás).');
  var m = /^(\d{1,2}):(\d{2})$/.exec(String(d.hora || ''));
  if (m && iso_(fecha) === hoy) {
    var ahora = Utilities.formatDate(new Date(), ZONA, 'HH:mm');
    if (('0' + m[1]).slice(-2) + ':' + m[2] > ahora) throw errorUsuario_('DATOS', 'No puedes apuntar una hora que todavía no ha llegado.');
  }
  var motivo = texto_(d.motivo, 200);
  if (motivo.length < 5) throw errorUsuario_('DATOS', 'Escribe por qué se te olvidó (obligatorio).');
  return accCorregirJornada_(u, { usuario: u.id, fecha: d.fecha, tipo: d.tipo, hora: d.hora, motivo: 'Olvido (lo apunta él): ' + motivo });
}

/** La Isa (y Fernando; antes el Edson, hasta la 0.9.64): días con horas de más (últimos 30 días) para aprobar o no.
 *  0.9.54: las horas extra del área técnica (proyectos) solo las ve y las aprueba Fernando. */
function soloFernandoExtra_(uid, u) {
  // 0.9.65: la Isa aprueba las del equipo, pero no las suyas ni las de la técnica (esas, Fernando)
  if (u && String(uid) === String(u.id)) return true;
  var p = buscarUsuario_(uid);
  return !!(p && p.rol === 'TECNICA');
}

function accHorasExtra_(u) {
  var hoy = iso_(new Date()), maxJ = horasJornada_(), dec = decisionesExtra_();
  var esAdmin = !!(u && u.rol === 'ADMIN');
  var lista = jornadaDias_(function () { return true; }, sumarDias_(hoy, -30))
    .filter(function (x) { return extraEntera_(x.horas, maxJ) >= 1; })
    .filter(function (x) { return esAdmin || !soloFernandoExtra_(x.usuario, u); })
    .map(function (x) {
      return { usuario: x.usuario, nombre: x.nombre, iso: x.iso, fecha: x.fecha, entrada: x.entrada, salida: x.salida, pausas: x.pausas,
        horas: x.horas, extra: extraEntera_(x.horas, maxJ), decision: dec[x.usuario + '|' + x.iso] || '' };
    });
  return { jornada: maxJ, dias: lista };
}

function accDecidirExtra_(u, d) {
  var decision = d.decision === 'Aprobada' ? 'Aprobada' : d.decision === 'Rechazada' ? 'Rechazada' : '';
  if (!decision) throw errorUsuario_('DATOS', 'Elige aprobar o no.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (u.rol !== 'ADMIN' && soloFernandoExtra_(String(d.usuario || ''), u))
      throw errorUsuario_('SIN_PERMISO', 'Estas horas extra solo las aprueba Fernando.');
    var dia = accHorasExtra_(u).dias.filter(function (x) { return x.usuario === String(d.usuario || '') && x.iso === String(d.iso || ''); })[0];
    if (!dia) throw errorUsuario_('DATOS', 'Ese día no tiene horas de más.');
    var id = 'HX-' + ('0000' + (leer_('admin', 'HorasExtra').length + 1)).slice(-5);
    anadir_('admin', 'HorasExtra', { id: id, usuario: dia.usuario, nombre: dia.nombre, fecha: parseISO_(dia.iso), extra: dia.extra,
      decision: decision, decididoPor: u.nombre, momento: new Date() });
    registrar_(u.id, 'Horas extra ' + decision.toLowerCase(), id);
    return { id: id, decision: decision };
  } finally { lock.releaseLock(); }
}

/** Fichar entrada o salida (la hora es la del servidor, no la del móvil). */
function accFichar_(u, d) {
  var tipo = ['Entrada', 'Salida', 'Pausa', 'Vuelta'].indexOf(d.tipo) >= 0 ? d.tipo : '';
  if (!tipo) throw errorUsuario_('DATOS', 'Elige entrada, pausa, vuelta o salida.');
  var ahora = new Date(), hoy = iso_(ahora);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var dia = jornadaDias_(function (r) { return r.usuario === u.id; }, hoy).filter(function (x) { return x.iso === hoy; })[0];
    if (tipo === 'Entrada' && dia && dia.entrada && !dia.salida) throw errorUsuario_('DATOS', 'Ya has fichado la entrada a las ' + dia.entrada + '.');
    if (tipo === 'Salida' && !(dia && dia.entrada)) throw errorUsuario_('DATOS', 'Primero ficha la entrada.');
    if (tipo === 'Salida' && dia.salida) throw errorUsuario_('DATOS', 'Ya has fichado la salida a las ' + dia.salida + '. Si te has equivocado, díselo a la Isa.');
    if (tipo === 'Salida' && dia.enPausa) throw errorUsuario_('DATOS', 'Estás en pausa desde las ' + dia.pausaDesde + ': ficha antes "Vuelvo".');
    // 0.9.63: la salida se ficha siempre; el cierre del día va aparte (queda pendiente hasta que lo hagan)
    if (tipo === 'Pausa' && !(dia && dia.entrada && !dia.salida)) throw errorUsuario_('DATOS', 'Primero ficha la entrada.');
    if (tipo === 'Pausa' && dia.enPausa) throw errorUsuario_('DATOS', 'Ya estás en pausa desde las ' + dia.pausaDesde + '.');
    if (tipo === 'Vuelta' && !(dia && dia.enPausa)) throw errorUsuario_('DATOS', 'No tienes ninguna pausa abierta.');
    var id = 'JR-' + ('00000' + (leer_('admin', 'Jornada').length + 1)).slice(-6);
    anadir_('admin', 'Jornada', { id: id, usuario: u.id, nombre: u.nombre, fecha: parseISO_(hoy), tipo: tipo, hora: ahora, corrige: '', motivo: '', registradoPor: u.id, momento: ahora });
    registrar_(u.id, 'Fichaje ' + tipo.toLowerCase(), id);
    return { tipo: tipo, hora: horaTexto_(ahora) };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* CIERRE DEL DÍA (0.9.51): el Edson, la Fabíola y la Isa, antes de     */
/* fichar la salida. Solo lo ve Fernando (Panel).                       */
/* ------------------------------------------------------------------ */
var ROLES_CIERRE = ['PRODUCCION', 'TECNICA', 'FINANCIERO'];
// Reparto del día del Edson: [campo, texto que ve]
var REPARTO_EDSON = [['hMaterial', 'Furgoneta: comprar, recoger y llevar material'], ['hObra', 'En obra: organizar, revisar y resolver'],
  ['hMano', 'Trabajando con las manos en obra'], ['hClientes', 'Clientes, visitas y presupuestos'], ['hOficina', 'Oficina, papeles y app']];
function cierresDia_() { return leer_('admin', 'CierreDia').filter(function (c) { return c.id && !siNo_(c.archivado); }); }
/** 0.9.63: días trabajados (con entrada) de los últimos 3 días, sin contar hoy, que siguen sin cierre. */
function cierresPendientes_(u) {
  if (ROLES_CIERRE.indexOf(u.rol) === -1) return [];
  var hoy = iso_(new Date());
  return jornadaDias_(function (r) { return r.usuario === u.id; }, sumarDias_(hoy, -3))
    .filter(function (x) { return x.entrada && (x.iso < hoy || x.salida) && !cierreDe_(u.id, x.iso); })
    .map(function (x) { return x.iso; }).sort();
}
function diaCierre_(u, d) {
  var hoy = iso_(new Date()), dia = String((d && d.dia) || '');
  if (!dia || dia === hoy) return hoy;
  if (cierresPendientes_(u).indexOf(dia) === -1) throw errorUsuario_('DATOS', 'Ese día no tiene cierre pendiente.');
  return dia;
}

/* 0.9.112 · Notas entre la oficina (decisión de Fernando, 21/12/2026): Fernando, la Fabíola, el Edson y la Isa.
   Cada uno ve lo que le mandan y lo que manda; Fernando lo ve todo. Sin correos. Nada se borra: lo hecho queda guardado. */
var ROLES_OFICINA = ['ADMIN', 'PRODUCCION', 'TECNICA', 'FINANCIERO'];
function personasOficina_() {
  return usuarios_().filter(function (x) { return x.activo && ROLES_OFICINA.indexOf(x.rol) !== -1; });
}
function notasVivas_() {
  return leer_('admin', 'Notas').filter(function (x) { return x.id && !siNo_(x.archivado) && x.estado !== 'Hecho'; });
}
function fmtFechaHora_(d) { return esFecha_(d) ? Utilities.formatDate(d, ZONA, 'dd/MM/yyyy HH:mm') : ''; }
function accNotas_(u) {
  var desde = sumarDias_(iso_(new Date()), -14);
  var nombres = {}; leer_('ventas', 'Obras').forEach(function (o) { nombres[o.dr] = nombreCortoObra_(o); });
  var todas = leer_('admin', 'Notas').filter(function (x) { return x.id && !siNo_(x.archivado) && (x.estado !== 'Hecho' || iso_(x.hecho) >= desde); });
  var fmt = function (x) {
    return { id: x.id, fecha: fmtFechaHora_(x.fecha), de: x.de, deNombre: x.deNombre || '', para: x.para, paraNombre: x.paraNombre || '', dr: x.dr || '', obra: x.dr ? (nombres[x.dr] || x.dr) : '',
      texto: x.texto || '', respuestas: String(x.respuestas || '').split(' ¶ ').filter(String), estado: x.estado || 'Pendiente', hecho: fmtFechaHora_(x.hecho) };
  };
  var orden = function (a, b) { return (a.estado === 'Hecho') - (b.estado === 'Hecho') || fechaNum_(b.fecha) - fechaNum_(a.fecha); };
  todas.sort(orden);
  var r = {
    paraMi: todas.filter(function (x) { return x.para === u.id; }).map(fmt),
    enviadas: todas.filter(function (x) { return x.de === u.id && x.para !== u.id; }).map(fmt),
    personas: personasOficina_().filter(function (x) { return x.id !== u.id; }).map(function (x) { return { id: x.id, nombre: x.nombre }; }),
    obras: obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; })
  };
  if (u.rol === 'ADMIN') r.otras = todas.filter(function (x) { return x.de !== u.id && x.para !== u.id; }).map(fmt);   // Fernando ve también las de los demás
  return r;
}
function accNuevaNota_(u, d) {
  var p = personasOficina_().filter(function (x) { return x.id === String(d.para || '') && x.id !== u.id; })[0];
  if (!p) throw errorUsuario_('DATOS', 'Elige para quién es la nota.');
  var texto = texto_(d.texto, 1000);
  if (texto.length < 3) throw errorUsuario_('DATOS', 'Escribe la nota.');
  var dr = String(d.dr || '').trim();
  if (dr) dr = obraExiste_(dr).dr;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var id = 'NO-' + ('00000' + hoja_('admin', 'Notas').getLastRow()).slice(-6);
    anadir_('admin', 'Notas', { id: id, fecha: new Date(), de: u.id, deNombre: u.nombre, para: p.id, paraNombre: p.nombre, dr: dr, texto: texto, respuestas: '', estado: 'Pendiente', hecho: '', archivado: 'No' });
    registrar_(u.id, 'Nota a ' + p.id, dr);
    return { id: id, para: p.nombre };
  } finally { lock.releaseLock(); }
}
function notaDe_(u, id) {
  var x = leer_('admin', 'Notas').filter(function (n) { return n.id === String(id || '') && !siNo_(n.archivado); })[0];
  if (!x) throw errorUsuario_('NO_EXISTE', 'Esa nota ya no está. Pulsa Actualizar.');
  if (u.rol !== 'ADMIN' && x.de !== u.id && x.para !== u.id) throw errorUsuario_('SIN_PERMISO', 'Esa nota no es tuya.');
  return x;
}
function accResponderNota_(u, d) {
  var texto = texto_(d.texto, 600).replace(/¶/g, '');
  if (texto.length < 2) throw errorUsuario_('DATOS', 'Escribe la respuesta.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = notaDe_(u, d.id);
    var linea = Utilities.formatDate(new Date(), ZONA, 'dd/MM HH:mm') + ' · ' + u.nombre + ': ' + texto;
    var cambios = { respuestas: (x.respuestas ? x.respuestas + ' ¶ ' : '') + linea };
    if (x.estado === 'Hecho' && x.para !== u.id) { cambios.estado = 'Pendiente'; cambios.hecho = ''; }   // quien la mandó contesta a algo hecho: vuelve a estar abierta
    actualizarFila_('admin', 'Notas', x._fila, cambios);
    registrar_(u.id, 'Respuesta a nota', x.dr);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}
function accNotaHecha_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = notaDe_(u, d.id);
    if (u.rol !== 'ADMIN' && x.para !== u.id) throw errorUsuario_('SIN_PERMISO', 'Solo la marca como hecha quien la recibe.');
    actualizarFila_('admin', 'Notas', x._fila, { estado: 'Hecho', hecho: new Date() });
    registrar_(u.id, 'Nota hecha', x.dr);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

/* 0.9.98 · Peticiones entre el Edson y la técnica: lo que crea uno y tiene que hacer el otro (sin correos). */
var AREA_NOMBRE = { TECNICA: 'la Fabíola', PRODUCCION: 'el Edson' };
function peticionesAbiertas_(para) {
  return leer_('produccion', 'Peticiones').filter(function (x) { return x.id && !siNo_(x.archivado) && x.estado !== 'Hecho' && (!para || x.para === para); });
}
function nuevaPeticion_(u, dr, para, texto) {
  var id = 'PE-' + ('00000' + hoja_('produccion', 'Peticiones').getLastRow()).slice(-6);
  anadir_('produccion', 'Peticiones', { id: id, fecha: new Date(), dr: dr, de: u.id, deNombre: u.nombre, para: para, texto: texto, estado: 'Pendiente', respuesta: '', cerrado: '', archivado: 'No' });
  return id;
}
function accPedirArea_(u, d) {
  var para = u.rol === 'PRODUCCION' ? 'TECNICA' : u.rol === 'TECNICA' ? 'PRODUCCION' : (['TECNICA', 'PRODUCCION'].indexOf(String(d.para)) >= 0 ? String(d.para) : '');
  if (!para) throw errorUsuario_('DATOS', 'Elige a quién se lo pides.');
  var o = obraExiste_(d.dr);
  var texto = texto_(d.texto, 600);
  if (texto.length < 8) throw errorUsuario_('DATOS', 'Explica en una frase qué hace falta.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { var id = nuevaPeticion_(u, o.dr, para, texto); registrar_(u.id, 'Petición a ' + para, o.dr); return { id: id, para: AREA_NOMBRE[para] }; }
  finally { lock.releaseLock(); }
}
function accPeticiones_(u) {
  var yo = u.rol === 'ADMIN' ? '' : u.rol, desde = sumarDias_(iso_(new Date()), -14);
  var nombres = {}; leer_('ventas', 'Obras').forEach(function (o) { nombres[o.dr] = nombreCortoObra_(o); });
  var fmt = function (x) { return { id: x.id, fecha: fmtFecha_(x.fecha), dr: x.dr, obra: nombres[x.dr] || x.dr, de: x.deNombre || '', para: AREA_NOMBRE[x.para] || x.para,
    texto: x.texto || '', estado: x.estado || 'Pendiente', respuesta: x.respuesta || '', cerrado: fmtFecha_(x.cerrado) }; };
  var todas = leer_('produccion', 'Peticiones').filter(function (x) { return x.id && !siNo_(x.archivado); });
  var vivas = function (x) { return x.estado !== 'Hecho' || iso_(x.cerrado) >= desde; };
  return {
    recibidas: todas.filter(function (x) { return (!yo || x.para === yo) && vivas(x); }).map(fmt).sort(function (a, b) { return (a.estado === 'Hecho') - (b.estado === 'Hecho'); }),
    enviadas: todas.filter(function (x) { return x.de === u.id && vivas(x); }).map(fmt),
    otra: u.rol === 'PRODUCCION' ? 'la Fabíola' : u.rol === 'TECNICA' ? 'el Edson' : '',
    obras: obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; })
  };
}
function accResponderPeticion_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = leer_('produccion', 'Peticiones').filter(function (p) { return p.id === String(d.id || '') && !siNo_(p.archivado); })[0];
    if (!x) throw errorUsuario_('NO_EXISTE', 'Esa petición ya no está. Pulsa Actualizar.');
    if (u.rol !== 'ADMIN' && x.para !== u.rol) throw errorUsuario_('SIN_PERMISO', 'Esa petición no es para ti.');
    actualizarFila_('produccion', 'Peticiones', x._fila, { estado: 'Hecho', respuesta: texto_(d.respuesta, 600), cerrado: new Date() });
    registrar_(u.id, 'Petición hecha', x.dr);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

/** 0.9.100: un vídeo corto del parte (máx. 30 s, lo comprueba el móvil) a la carpeta de la obra › Partes diarios.
 *  Lo pueden ver con su cuenta Fernando, el Edson y la Isa (permiso de lectura sin aviso por correo). */
var MAX_VIDEOS_PARTE = 2;
function accSubirVideoParte_(u, d) {
  var obra = obrasActivas_().filter(function (o) { return o.dr === String(d.dr || ''); })[0];
  if (!obra) throw errorUsuario_('DATOS', 'Elige primero la obra.');
  var fecha = parseISO_(d.fecha) || parseISO_(iso_(new Date()));
  var tipo = String(d.tipo || '');
  if (!/^video\/(mp4|quicktime|webm|3gpp|x-m4v)$/.test(tipo)) throw errorUsuario_('DATOS', 'Ese archivo no es un vídeo que se pueda guardar (mp4 o mov).');
  if (typeof d.datos !== 'string' || d.datos.length > 40000000) throw errorUsuario_('DATOS', 'El vídeo es demasiado grande. Graba como máximo 30 segundos.');
  var bytes;
  try { bytes = Utilities.base64Decode(d.datos); } catch (e) { throw errorUsuario_('DATOS', 'El vídeo no se ha podido leer.'); }
  if (bytes.length < 1000) throw errorUsuario_('DATOS', 'El vídeo está vacío.');
  var ext = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/3gpp': '3gp', 'video/x-m4v': 'm4v' }[tipo];
  var n = Math.max(1, Math.min(MAX_VIDEOS_PARTE, Math.round(num_(d.n)) || 1));
  var carpeta = subcarpeta_(carpetaObra_(obra), 'Partes diarios');
  var nombre = obra.dr + '_' + iso_(fecha) + '_' + nombreArchivo_(u.nombre) + '_video' + n + '_' + Utilities.formatDate(new Date(), ZONA, 'HHmmss') + '.' + ext;
  var f = carpeta.createFile(Utilities.newBlob(bytes, tipo, nombre));
  usuarios_().filter(function (x) { return x.activo && x.email && (x.rol === 'PRODUCCION' || x.rol === 'FINANCIERO'); }).forEach(function (x) {
    try { Drive.Permissions.create({ role: 'reader', type: 'user', emailAddress: x.email }, f.getId(), { sendNotificationEmail: false }); } catch (e) { /* sin permiso extra: lo ve Fernando */ }
  });
  registrar_(u.id, 'Vídeo del parte', obra.dr);
  return { url: f.getUrl() };
}

/** 0.9.97: lo que la técnica tiene que hacer hoy (sale arriba al abrir la app). Sin correos. */
function accHoyTecnica_(u) {
  var hoy = iso_(new Date()), en7 = sumarDias_(hoy, 7), en21 = sumarDias_(hoy, 21), l = [];
  encargosLista_().filter(function (e) { return e.estado !== 'Hecho'; }).forEach(function (e) {
    l.push({ color: e.atrasado ? 'rojo' : 'ambar', texto: 'Encargo de Fernando' + (e.dr ? ' · ' + e.dr : '') + ': ' + String(e.pedido || e.servicio).slice(0, 140) +
      (e.para ? (e.atrasado ? ' — era para el ' + e.para : ' — para el ' + e.para) : '') + ' (' + e.estado + ')' });
  });
  peticionesAbiertas_('TECNICA').forEach(function (x) { l.push({ color: 'rojo', texto: 'Pedido de ' + (x.deNombre || 'el Edson') + ' · ' + x.dr + ': ' + String(x.texto).slice(0, 160) }); });
  var proy = {}; leer_('ventas', 'Proyectos').forEach(function (p) { if (p.dr) proy[p.dr] = p; });
  var entFilas = leer_('ventas', 'Entregables');
  leer_('ventas', 'Obras').filter(function (o) { return o.dr && !siNo_(o.archivado) && !/^(URGENCIA|REPROCESO)\b/i.test(String(o.tipo || '')); }).forEach(function (o) {
    var p = proy[o.dr] || {}, est = p.estado || '';
    if (/terminad/i.test(String(o.estado))) return;   // 0.9.99: si Fernando la terminó, sale sola (sin «OK»)
    if (est === 'Terminado') return;
    var pct = entregablesDe_(o.dr, entFilas), ent = iso_(p.entrega), ini = iso_(o.inicio), nombre = nombreCortoObra_(o);
    var falta = pct.total < 100 ? ' — proyecto al ' + pct.total + ' %' : '';
    if (ent && est !== 'Entregado al Edson' && ent <= en7)
      l.push({ color: ent < hoy ? 'rojo' : 'ambar', texto: (ent < hoy ? 'Entrega al Edson atrasada' : 'Entrega al Edson el ' + fmtFecha_(p.entrega)) + ': ' + nombre + falta });
    else if (ini && ini >= hoy && ini <= en21 && pct.total < 100)
      l.push({ color: ini <= en7 ? 'rojo' : 'ambar', texto: 'La obra empieza el ' + fmtFecha_(o.inicio) + ': ' + nombre + falta });
  });
  var orden = { rojo: 0, ambar: 1, verde: 2 };
  l.sort(function (a, b) { return orden[a.color] - orden[b.color]; });
  return { lineas: l };
}

/** 0.9.68: lo que la persona dejó pendiente en su último cierre antes de un día (para verlo al día siguiente). */
function notaAnterior_(uid, antesIso) {
  var l = cierresDia_().filter(function (c) { return c.usuario === uid && iso_(c.fecha) < antesIso && (String(c.pendiente || '').trim() || String(c.bloqueo || '').trim()); })
    .sort(function (a, b) { return iso_(a.fecha) < iso_(b.fecha) ? -1 : 1; });
  var c = l.pop();
  if (!c) return null;
  var pend = String(c.pendiente || '').trim();
  if (/^(nada|ninguno|ninguna|-|no)\.?$/i.test(pend)) pend = '';
  if (!pend && !String(c.bloqueo || '').trim()) return null;
  // 0.9.68: cada línea es una casilla; lo marcado se guarda en las propiedades del script (sin tocar la hoja)
  var items = pend.split(/\n|;|•/).map(function (t) { return t.replace(/^\s*[-*\d.)]+\s*/, '').trim(); }).filter(function (t) { return t.length; });
  var marcadas = {};
  try { marcadas = JSON.parse(PropertiesService.getScriptProperties().getProperty('chk_' + uid + '_' + iso_(c.fecha)) || '{}'); } catch (e) { marcadas = {}; }
  return { fecha: fmtFecha_(c.fecha), iso: iso_(c.fecha), pendiente: pend, bloqueo: String(c.bloqueo || '').trim(),
    items: items.map(function (t, i) { return { i: i, texto: t, hecho: !!marcadas[i] }; }) };
}

/** 0.9.68: la Isa marca como resuelta una línea de lo que dejó pendiente. */
function accMarcarPendiente_(u, d) {
  var nota = notaAnterior_(u.id, iso_(new Date()));
  if (!nota || nota.iso !== String(d.iso || '')) throw errorUsuario_('DATOS', 'Esa lista ya no está. Pulsa «Actualizar».');
  var i = Math.floor(num_(d.i));
  if (!(i >= 0 && i < nota.items.length)) throw errorUsuario_('DATOS', 'Esa línea no existe.');
  var props = PropertiesService.getScriptProperties(), clave = 'chk_' + u.id + '_' + nota.iso, m = {};
  try { m = JSON.parse(props.getProperty(clave) || '{}'); } catch (e) { m = {}; }
  if (d.hecho) m[i] = 1; else delete m[i];
  props.setProperty(clave, JSON.stringify(m));
  return { i: i, hecho: !!d.hecho };
}

function cierreDe_(uid, isoDia) { return cierresDia_().filter(function (c) { return c.usuario === uid && iso_(c.fecha) === isoDia; })[0] || null; }
function avancesProyecto_() { return leer_('admin', 'AvanceProyecto').filter(function (a) { return a.id && !siNo_(a.archivado); }); }
/** Último avance apuntado de cada proyecto (DR), hasta un día dado. */
function ultimoAvance_(lista, dr, hastaIso) {
  var l = lista.filter(function (a) { return a.dr === dr && iso_(a.fecha) <= hastaIso; }).sort(function (a, b) { return iso_(a.fecha) < iso_(b.fecha) ? -1 : 1; });
  return l.length ? num_(l[l.length - 1].avance) : null;
}

function accMiCierre_(u, d) {
  var hoy = diaCierre_(u, d), c = cierreDe_(u.id, hoy);
  var r = { hoy: c ? { hecho: c.hecho, pendiente: c.pendiente, bloqueo: c.bloqueo, dr: c.dr, enlace: c.enlace,
    horas: REPARTO_EDSON.reduce(function (o, k) { o[k[0]] = c[k[0]] === '' ? '' : num_(c[k[0]]); return o; }, {}) } : null,
    proyectos: null, reparto: u.rol === 'PRODUCCION' ? REPARTO_EDSON : null };
  if (u.rol === 'TECNICA') {
    var av = avancesProyecto_();
    var lista = [];
    leer_('ventas', 'Obras').filter(function (o) { return o.dr && !siNo_(o.archivado) && !/terminad/i.test(String(o.estado)) && !/^DR-EJ/.test(o.dr); })
      .forEach(function (o) { lista.push({ dr: o.dr, nombre: nombreCortoObra_(o) }); });
    leer_('ventas', 'Encargos').filter(function (e) { return e.id && !siNo_(e.archivado) && e.estado !== 'Hecho'; }).forEach(function (e) {
      if (!lista.some(function (x) { return x.dr === e.dr; })) lista.push({ dr: e.dr, nombre: e.dr + ' · encargo' });
    });
    r.proyectos = lista.map(function (x) {
      var hoyAv = av.filter(function (a) { return a.dr === x.dr && iso_(a.fecha) === hoy && a.usuario === u.id; }).pop();
      return { dr: x.dr, nombre: x.nombre, ultimo: ultimoAvance_(av, x.dr, hoy), hoy: hoyAv ? { avance: num_(hoyAv.avance), nota: hoyAv.nota, archivo: !!hoyAv.archivo } : null };
    });
  }
  r.dia = hoy; r.diaTexto = fmtFecha_(parseISO_(hoy)); r.esHoy = hoy === iso_(new Date());
  r.anterior = u.rol === 'FINANCIERO' || u.rol === 'TECNICA' ? notaAnterior_(u.id, hoy) : null;   // 0.9.68 Isa; 0.9.97 también la técnica
  return r;
}

function accGuardarCierre_(u, d) {
  var hecho = texto_(d.hecho, 1500), pendiente = texto_(d.pendiente, 1000), bloqueo = texto_(d.bloqueo || '', 600);
  if (hecho.length < 10) throw errorUsuario_('DATOS', 'Escribe qué has hecho hoy (una o dos frases).');
  if (pendiente.length < 3) throw errorUsuario_('DATOS', 'Escribe qué queda pendiente o qué harás mañana (o «nada»).');
  var dr = texto_(d.dr || '', 30), enlace = texto_(d.enlace || '', 400);
  if (dr && !/^DR-\d{4}-\d{3,}$/.test(dr)) throw errorUsuario_('DATOS', 'El código de obra no es correcto (ej.: DR-2026-005).');
  if (enlace && !/^https:\/\/[^\s]+$/.test(enlace)) throw errorUsuario_('DATOS', 'El enlace tiene que empezar por https://');
  var proys = [];
  if (u.rol === 'TECNICA' && d.proyectos && d.proyectos.length) {
    d.proyectos.slice(0, 20).forEach(function (p) {
      var pdr = texto_(p.dr || '', 30), av = Math.round(num_(p.avance));
      if (!/^DR-\d{4}-\d{3,}$/.test(pdr) || String(p.avance) === '' || p.avance === null || p.avance === undefined) return;
      if (!(av >= 0 && av <= 100)) throw errorUsuario_('DATOS', 'El avance de ' + pdr + ' tiene que ser de 0 a 100 %.');
      var arch = null;
      if (p.archivo) {
        if (typeof p.archivo !== 'string' || p.archivo.length > 14000000) throw errorUsuario_('DATOS', 'El archivo de ' + pdr + ' es demasiado grande (máx. 10 MB).');
        var by; try { by = Utilities.base64Decode(p.archivo); } catch (e) { throw errorUsuario_('DATOS', 'El archivo de ' + pdr + ' no se ha podido leer.'); }
        // Solo PDF (%PDF) o JPEG (FF D8): se guarda como archivo y nunca se ejecuta
        if (by.length > 100 && (by[0] & 255) === 0x25 && (by[1] & 255) === 0x50 && (by[2] & 255) === 0x44 && (by[3] & 255) === 0x46) arch = { bytes: by, tipo: 'application/pdf', ext: 'pdf' };
        else if (by.length > 100 && (by[0] & 255) === 0xFF && (by[1] & 255) === 0xD8) arch = { bytes: by, tipo: 'image/jpeg', ext: 'jpg' };
        else throw errorUsuario_('DATOS', 'El archivo de ' + pdr + ' debe ser una captura, una foto o un PDF.');
      }
      proys.push({ dr: pdr, avance: av, nota: texto_(p.nota || '', 300), arch: arch });
    });
  }
  var reparto = {};
  if (u.rol === 'PRODUCCION') {
    var tot = 0;
    REPARTO_EDSON.forEach(function (k) {
      var v = d.horas && d.horas[k[0]] !== undefined && String(d.horas[k[0]]).trim() !== '' ? Math.round(num_(d.horas[k[0]]) * 4) / 4 : 0;
      if (!(v >= 0 && v <= 16)) throw errorUsuario_('DATOS', 'Revisa las horas de «' + k[1] + '».');
      reparto[k[0]] = v; tot += v;
    });
    if (!(tot > 0)) throw errorUsuario_('DATOS', 'Reparte tus horas de hoy (aunque sea aproximado): cuánto en furgoneta y material, en obra, etc.');
    if (tot > 16) throw errorUsuario_('DATOS', 'Las horas suman más de 16: revísalas.');
  }
  var ahora = new Date(), hoy = diaCierre_(u, d);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    // Antes de guardar nada: cada proyecto con avance hoy necesita su captura o PDF (si no la subió ya hoy)
    var avPrev = avancesProyecto_();
    proys.forEach(function (p) {
      var hoyAv = avPrev.filter(function (a) { return a.dr === p.dr && iso_(a.fecha) === hoy && a.usuario === u.id; }).pop();
      p.previo = hoyAv || null;
      if (!p.arch && !(hoyAv && hoyAv.archivo)) throw errorUsuario_('DATOS', 'Adjunta una captura de pantalla o un PDF del avance de ' + p.dr + '.');
    });
    var ya = cierreDe_(u.id, hoy), id;
    var datos = Object.assign({ hecho: hecho, pendiente: pendiente, bloqueo: bloqueo, dr: dr, enlace: enlace, momento: ahora }, reparto);
    if (ya) { id = ya.id; actualizarFila_('admin', 'CierreDia', ya._fila, datos); }
    else {
      id = 'CD-' + ('0000' + hoja_('admin', 'CierreDia').getLastRow()).slice(-5);
      anadir_('admin', 'CierreDia', Object.assign({ id: id, fecha: parseISO_(hoy), usuario: u.id, nombre: u.nombre, archivado: 'No' }, datos));
    }
    if (proys.length) {
      proys.forEach(function (p) {
        var url = p.previo ? p.previo.archivo : '';
        if (p.arch) {
          var obra = leer_('ventas', 'Obras').filter(function (o) { return o.dr === p.dr; })[0];
          var carpeta = obra ? subcarpeta_(carpetaObra_(obra), 'Avance del proyecto')
            : subcarpeta_(subcarpeta_(DriveApp.getFolderById(prop_('CARPETA_OBRAS')), 'PROYECTOS EN CURSO'), p.dr);
          url = carpeta.createFile(Utilities.newBlob(p.arch.bytes, p.arch.tipo, p.dr + '_avance-proyecto_' + hoy + '_' + p.avance + 'pc.' + p.arch.ext)).getUrl();
        }
        if (p.previo) actualizarFila_('admin', 'AvanceProyecto', p.previo._fila, { avance: p.avance, nota: p.nota, archivo: url, momento: ahora });
        else anadir_('admin', 'AvanceProyecto', { id: 'AP-' + ('0000' + hoja_('admin', 'AvanceProyecto').getLastRow()).slice(-5), fecha: parseISO_(hoy), dr: p.dr,
          avance: p.avance, nota: p.nota, archivo: url, usuario: u.id, nombre: u.nombre, momento: ahora, archivado: 'No' });
      });
    }
    registrar_(u.id, 'Cierre del día', id);
    return { id: id, proyectos: proys.length };
  } finally { lock.releaseLock(); }
}

/** Para el Panel de Fernando: cierres de hoy, quién no lo hizo los últimos días y cómo avanzan los proyectos en 7 días. */
function cierresPanel_(hoy) {
  var cierres = cierresDia_();
  var gente = usuarios_().filter(function (x) { return x.activo && ROLES_CIERRE.indexOf(x.rol) !== -1; });
  var deHoy = cierres.filter(function (c) { return iso_(c.fecha) === hoy; }).map(function (c) {
    return { nombre: c.nombre, hora: c.momento ? Utilities.formatDate(new Date(c.momento), ZONA, 'HH:mm') : '', hecho: c.hecho, pendiente: c.pendiente, bloqueo: c.bloqueo, dr: c.dr, enlace: c.enlace };
  });
  // Días (de los 3 anteriores) en que alguien trabajó (fichó la entrada) y no dejó cierre
  var faltan = [], desde = sumarDias_(hoy, -3);
  var dias = jornadaDias_(function (r) { return gente.some(function (g) { return g.id === r.usuario; }); }, desde).filter(function (x) { return x.iso < hoy && x.entrada; });
  dias.forEach(function (x) {
    if (!cierres.some(function (c) { return c.usuario === x.usuario && iso_(c.fecha) === x.iso; })) faltan.push({ nombre: x.nombre, dia: fmtFecha_(parseISO_(x.iso)) });
  });
  // Bloqueos de ayer y hoy
  var ayer = sumarDias_(hoy, -1);
  var bloqueos = cierres.filter(function (c) { var f = iso_(c.fecha); return (f === hoy || f === ayer) && String(c.bloqueo || '').trim(); })
    .map(function (c) { return { nombre: c.nombre, dia: fmtFecha_(c.fecha), texto: c.bloqueo }; });
  // Proyectos: avance hace 7 días frente a hoy
  var av = avancesProyecto_(), hace7 = sumarDias_(hoy, -7);
  var drs = av.filter(function (a) { return iso_(a.fecha) > hace7; }).map(function (a) { return a.dr; }).filter(function (x, i, l) { return l.indexOf(x) === i; });
  var nombres = {}; leer_('ventas', 'Obras').forEach(function (o) { nombres[o.dr] = nombreCortoObra_(o); });
  var proyectos = drs.map(function (dr) {
    var antes = ultimoAvance_(av, dr, hace7), ahora = ultimoAvance_(av, dr, hoy);
    var l = av.filter(function (a) { return a.dr === dr && iso_(a.fecha) > hace7; });
    var ult = l.sort(function (a, b) { return iso_(a.fecha) < iso_(b.fecha) ? -1 : 1; })[l.length - 1];
    var conArchivo = l.filter(function (a) { return a.archivo; });
    return { dr: dr, nombre: nombres[dr] || dr, antes: antes === null ? 0 : antes, ahora: ahora, dias: l.map(function (a) { return iso_(a.fecha); }).filter(function (x, i, k) { return k.indexOf(x) === i; }).length, nota: ult ? ult.nota : '',
      archivos: conArchivo.map(function (a) { return { dia: fmtFecha_(a.fecha), avance: num_(a.avance), url: a.archivo }; }) };
  }).sort(function (a, b) { return (a.ahora - a.antes) - (b.ahora - b.antes); });
  // Reparto del tiempo del Edson: últimos 7 y 30 días
  var reparto = [7, 30].map(function (nd) {
    var desdeR = sumarDias_(hoy, -nd);
    var l = cierres.filter(function (c) { var f = iso_(c.fecha); return f > desdeR && f <= hoy && REPARTO_EDSON.some(function (k) { return num_(c[k[0]]) > 0; }); });
    var tot = 0, por = REPARTO_EDSON.map(function (k) { var h = l.reduce(function (t, c) { return t + num_(c[k[0]]); }, 0); tot += h; return { campo: k[0], texto: k[1], horas: Math.round(h * 100) / 100 }; });
    por.forEach(function (x) { x.pct = tot ? Math.round(x.horas / tot * 100) : 0; });
    return { dias: nd, conDatos: l.length, total: Math.round(tot * 100) / 100, por: por,
      materialDia: l.length ? Math.round(por[0].horas / l.length * 100) / 100 : 0 };
  });
  return { hoy: deHoy, faltan: faltan, bloqueos: bloqueos, proyectos: proyectos, reparto: reparto,
    sinCierreHoy: gente.filter(function (g) { return !deHoy.some(function (c) { return c.nombre === g.nombre; }); }).map(function (g) { return g.nombre; }) };
}

function accMiJornada_(u) {
  var hoy = iso_(new Date());
  var dias = jornadaDias_(function (r) { return r.usuario === u.id; }, sumarDias_(hoy, -31));
  var deHoy = dias.filter(function (x) { return x.iso === hoy; })[0] || null;
  return { hoy: deHoy, dias: dias, cierrePendiente: cierresPendientes_(u),
    cierreHoy: leer_('admin', 'CierreDia').some(function (c) { return c.usuario === u.id && iso_(c.fecha) === hoy && !siNo_(c.archivado); }),   // 0.9.111
    pendienteAnterior: u.rol === 'FINANCIERO' || u.rol === 'TECNICA' ? notaAnterior_(u.id, hoy) : null };   // 0.9.68 Isa; 0.9.97 también la técnica
}

/** La Isa: registro de jornada de todos (mes elegido) para revisar y para la inspección. */
function accJornadaEquipo_(u, d) {
  var mes = /^\d{4}-\d{2}$/.test(String(d.mes || '')) ? d.mes : iso_(new Date()).slice(0, 7);
  var dias = jornadaDias_(function () { return true; }, mes + '-01').filter(function (x) { return x.iso.slice(0, 7) === mes; });
  var personas = usuarios_().filter(function (x) { return x.activo && x.rol !== 'ADMIN'; }).map(function (x) { return { id: x.id, nombre: x.nombre }; });
  var totales = {}, dec = decisionesExtra_(), maxJ = horasJornada_();
  dias.forEach(function (x) {
    x.contadas = horasContadas_(x, dec, maxJ);
    x.extra = extraEntera_(x.horas, maxJ);   // 0.9.99: horas enteras
    x.extraDecision = x.extra ? (dec[x.usuario + '|' + x.iso] || 'Pendiente') : '';
    totales[x.nombre] = (totales[x.nombre] || 0) + (x.contadas || 0);
  });
  return { mes: mes, dias: dias, personas: personas,
    totales: Object.keys(totales).map(function (k) { return { nombre: k, horas: Math.round(totales[k] * 100) / 100 }; }),
    sinSalida: dias.filter(function (x) { return x.entrada && !x.salida && x.iso < iso_(new Date()); }).length,
    revisar: fichajesPorRevisar_(dias) };
}

/** Días que la Isa debe mirar: sin salida, jornadas muy largas sin pausa fichada o con la comida fija puesta por la app. */
function fichajesPorRevisar_(dias) {
  var hoy = iso_(new Date()), r = [];
  dias.forEach(function (x) {
    var motivo = '';
    if (x.entrada && !x.salida && x.iso < hoy) motivo = 'Sin salida fichada';
    else if (x.porElMismo) motivo = 'Olvido de fichaje apuntado por él mismo: comprueba la hora';
    else if (x.horas !== null && x.horas > 9 && !x.pausas) motivo = 'Más de 9 h sin pausa fichada';
    else if (/\(fija\)/.test(x.pausas || '') && !x.corregido) motivo = 'No fichó las pausas: se han descontado las fijas (' + x.pausas.replace(/ \(fija\)/g, '') + ')';
    if (motivo) r.push({ fecha: x.fecha, iso: x.iso, nombre: x.nombre, entrada: x.entrada, salida: x.salida, horas: x.horas, motivo: motivo });
  });
  return r;
}

/** Corrección (olvido o error): se añade un registro nuevo con motivo; el original se queda en la hoja. */
function accCorregirJornada_(u, d) {
  var persona = usuarios_().filter(function (x) { return x.id === String(d.usuario || '') && x.activo; })[0];
  if (!persona) throw errorUsuario_('DATOS', 'Elige la persona.');
  var fecha = parseISO_(d.fecha);
  if (!fecha || iso_(fecha) > iso_(new Date())) throw errorUsuario_('DATOS', 'La fecha no es correcta.');
  // 0.9.70: «Pausa completa» (inicio y vuelta) y «Jornada completa» (entrada y salida) en una sola corrección
  var pares = { PausaCompleta: ['Pausa', 'Vuelta'], JornadaCompleta: ['Entrada', 'Salida'] };
  var tipos = pares[d.tipo] || (['Entrada', 'Salida', 'Pausa', 'Vuelta'].indexOf(d.tipo) >= 0 ? [d.tipo] : null);
  if (!tipos) throw errorUsuario_('DATOS', 'Elige entrada, salida, pausa o vuelta.');
  var hhmm = function (t) {
    var m = /^(\d{1,2})[:.,h](\d{2})$/.exec(String(t || '').trim());
    if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) throw errorUsuario_('DATOS', 'Escribe la hora como 08:00.');
    return ('0' + m[1]).slice(-2) + ':' + m[2];
  };
  var horas = [hhmm(d.hora)];
  if (tipos.length === 2) {
    horas.push(hhmm(d.horaFin));
    if (horas[1] <= horas[0]) throw errorUsuario_('DATOS', tipos[0] === 'Pausa' ? 'La vuelta tiene que ser después del inicio de la pausa.' : 'La salida tiene que ser después de la entrada.');
  }
  var motivo = texto_(d.motivo, 200);
  if (motivo.length < 5) throw errorUsuario_('DATOS', 'Escribe el motivo de la corrección (obligatorio).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var dia = jornadaDias_(function (r) { return r.usuario === persona.id; }, iso_(fecha)).filter(function (x) { return x.iso === iso_(fecha); })[0];
    var ids = [], n = leer_('admin', 'Jornada').length;
    tipos.forEach(function (tipo, k) {
      var hora = Utilities.parseDate(iso_(fecha) + ' ' + horas[k], ZONA, 'yyyy-MM-dd HH:mm'); // hora de Madrid
      // entrada y salida se sustituyen; una pausa olvidada se añade (no corrige nada)
      var corrige = dia && (tipo === 'Entrada' || tipo === 'Salida') ? (tipo === 'Entrada' ? dia.idEntrada : dia.idSalida) : '';
      var id = 'JR-' + ('00000' + (n + 1 + k)).slice(-6);
      anadir_('admin', 'Jornada', { id: id, usuario: persona.id, nombre: persona.nombre, fecha: fecha, tipo: tipo, hora: hora, corrige: corrige,
        motivo: motivo, registradoPor: u.id, momento: new Date() });
      registrar_(u.id, 'Corrección de jornada', id);
      ids.push(id);
    });
    return { id: ids[0], ids: ids };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* COSTE COMPLETO Y MARGEN DE CADA OBRA · PUNTO DE EQUILIBRIO          */
/* Coste real = compras (tickets) + facturas de proveedores con su DR  */
/*   + horas de los partes × coste por hora + otros gastos.            */
/* Los importes de tickets y facturas llevan IVA: se quita para        */
/* compararlos con el presupuesto, que va sin IVA (Config).            */
/* ------------------------------------------------------------------ */

function parametrosCoste_() {
  var c = config_();
  var iva = num_(c['IVA de compras y facturas (%)']);
  return {
    costeHora: num_(c['Coste por hora del equipo (€)']) || 20,
    divisorIva: 1 + (c['IVA de compras y facturas (%)'] === undefined || c['IVA de compras y facturas (%)'] === '' ? 21 : iva) / 100,
    fijosExtra: num_(c['Otros gastos fijos al mes (€)']),
    margenObjetivo: num_(c['Margen bruto objetivo (%)']) || 30
  };
}

/** Coste completo de todas las obras (por DR), sin IVA. */
function costesObras_() {
  var par = parametrosCoste_();
  var r = {};
  var de = function (dr) { return r[dr] = r[dr] || { compras: 0, facturas: 0, horas: 0, horasEur: 0, otros: 0, total: 0 }; };
  leer_('produccion', 'Compras').forEach(function (c) {
    if (!siNo_(c.archivado) && c.dr && c.importe !== '' && c.importe !== null) de(c.dr).compras += num_(c.importe) / par.divisorIva;
  });
  leer_('financiero', 'Pagos').forEach(function (p) {
    if (!siNo_(p.archivado) && p.dr) de(p.dr).facturas += num_(p.importe) / par.divisorIva;
  });
  var partesCo = leer_('produccion', 'Partes'), horasCo = horasDePartesFn_(partesCo);
  partesCo.forEach(function (p) {
    if (!siNo_(p.archivado) && p.dr) de(p.dr).horas += horasCo(p);
  });
  leer_('ventas', 'Obras').forEach(function (o) { if (o.dr) de(o.dr).otros += num_(o.otrosGastos); });
  Object.keys(r).forEach(function (k) {
    var x = r[k];
    x.horasEur = x.horas * par.costeHora;
    ['compras', 'facturas', 'horasEur', 'otros'].forEach(function (f) { x[f] = Math.round(x[f] * 100) / 100; });
    x.total = Math.round((x.compras + x.facturas + x.horasEur + x.otros) * 100) / 100;
  });
  return r;
}

/** Margen de una obra: real hasta hoy y previsto al final (si el gasto sigue al ritmo del avance). */
function margenObra_(o, coste) {
  coste = coste || { total: 0 };
  var presupuesto = num_(o.presupuesto), costePrev = num_(o.costePrev), avance = num_(o.avance);
  var estimadoFinal = avance >= 10 ? coste.total / avance * 100 : costePrev;
  var costeFinal = Math.max(costePrev, estimadoFinal, coste.total);
  var sinDatos = !costePrev && avance < 10;   // sin coste previsto ni avance: no se puede estimar
  var margenPrevisto = presupuesto && !sinDatos ? presupuesto - costeFinal : null;
  return {
    costeReal: coste.total, costeEstimadoFinal: Math.round(costeFinal * 100) / 100,
    margenPrevisto: margenPrevisto === null ? null : Math.round(margenPrevisto * 100) / 100,
    pctMargen: margenPrevisto !== null ? Math.round(margenPrevisto / presupuesto * 1000) / 10 : null
  };
}

/** Gastos fijos de un mes: deudas y pagos fijos mensualizados + otros gastos fijos (Config). */
function gastosFijosMes_(hoy) {
  var par = parametrosCoste_();
  var fijos = fijosCalculados_(hoy).filter(function (x) { return !x.terminada; });
  var detalle = fijos.map(function (x) { return { concepto: x.entidad + ' · ' + x.concepto, mes: Math.round(x.cuota / x.cadaMeses * 100) / 100 }; });
  if (par.fijosExtra) detalle.push({ concepto: 'Otros gastos fijos (Config)', mes: par.fijosExtra });
  return { total: Math.round(detalle.reduce(function (t, x) { return t + x.mes; }, 0) * 100) / 100, detalle: detalle };
}

/* ------------------------------------------------------------------ */
/* CALENDARIO DE IMPUESTOS (pymes, presentación trimestral)            */
/* Fechas habituales; si caen en fin de semana pasan al lunes.         */
/* Confirmar cada año con la gestoría (AMS).                           */
/* ------------------------------------------------------------------ */

function vencimientosFiscales_(desdeIso, hastaIso) {
  var lista = [];
  var a0 = Number(desdeIso.slice(0, 4));
  for (var a = a0; a <= a0 + 1; a++) {
    var trimestres = [['4T ' + (a - 1), a + '-01-30'], ['1T ' + a, a + '-04-20'], ['2T ' + a, a + '-07-20'], ['3T ' + a, a + '-10-20']];
    trimestres.forEach(function (t) {
      lista.push({ modelo: '303', concepto: 'IVA trimestral', periodo: t[0], vence: t[1] });
      lista.push({ modelo: '111', concepto: 'Retenciones de nóminas y profesionales', periodo: t[0], vence: t[1] });
      lista.push({ modelo: '115', concepto: 'Retenciones del alquiler', periodo: t[0], vence: t[1] });
    });
    [['1P ' + a, a + '-04-20'], ['2P ' + a, a + '-10-20'], ['3P ' + a, a + '-12-20']].forEach(function (p) {
      lista.push({ modelo: '202', concepto: 'Pago a cuenta del Impuesto de Sociedades', periodo: p[0], vence: p[1] });
    });
    lista.push({ modelo: '200', concepto: 'Impuesto de Sociedades (anual)', periodo: 'Ejercicio ' + (a - 1), vence: a + '-07-25' });
  }
  return lista.map(function (x) {
    var d = parseISO_(x.vence);
    while (d.getDay() === 0 || d.getDay() === 6) d = parseISO_(sumarDias_(iso_(d), 1));
    x.vence = iso_(d);
    return x;
  }).filter(function (x) { return x.vence >= desdeIso && x.vence <= hastaIso; })
    .sort(function (a, b) { return a.vence < b.vence ? -1 : 1; });
}

/** Crea los vencimientos de los próximos 12 meses que aún no estén (sin importe: lo pone la Isa con la gestoría). */
function accCrearCalendarioFiscal_(u) {
  var hoy = iso_(new Date());
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ya = {};
    var actuales = leer_('financiero', 'Impuestos');
    actuales.forEach(function (x) { ya[x.modelo + '|' + x.periodo] = true; });
    var n = actuales.length, nuevos = 0;
    vencimientosFiscales_(hoy, sumarDias_(hoy, 366)).forEach(function (v) {
      if (ya[v.modelo + '|' + v.periodo]) return;
      n++; nuevos++;
      anadir_('financiero', 'Impuestos', { id: 'IM-' + ('0000' + n).slice(-4), tipo: 'Calendario', modelo: v.modelo, concepto: v.concepto, periodo: v.periodo,
        vence: parseISO_(v.vence), importe: '', pagado: 'No', notas: '', archivado: 'No' });
    });
    registrar_(u.id, 'Calendario de impuestos', String(nuevos));
    return { nuevos: nuevos };
  } finally { lock.releaseLock(); }
}

function impuestosPendientes_() {
  return leer_('financiero', 'Impuestos').filter(function (x) { return x.id && !siNo_(x.archivado) && !siNo_(x.pagado); })
    .map(function (x) { return { id: x.id, tipo: x.tipo || 'Calendario', prioridad: x.tipo === 'Atrasado' || x.tipo === 'Negociado', modelo: x.modelo, concepto: x.concepto, periodo: x.periodo, iso: iso_(x.vence), vence: fmtFecha_(x.vence),
      importe: x.importe === '' || x.importe === null ? null : num_(x.importe), notas: x.notas || '' }; })
    .sort(function (a, b) { return a.prioridad !== b.prioridad ? (a.prioridad ? -1 : 1) : (a.iso < b.iso ? -1 : 1); });
}

function accImpuestos_() {
  var hoy = iso_(new Date());
  var pend = impuestosPendientes_().map(function (x) { x.vencido = x.iso < hoy; x.pronto = !x.vencido && x.iso <= sumarDias_(hoy, 15); return x; });
  return { pendientes: pend, hayCalendario: leer_('financiero', 'Impuestos').length > 0 };
}

/** La Isa pone el importe (que le da la gestoría) o lo marca como pagado; o apunta un impuesto atrasado o negociado (prioridad). */
function accGuardarImpuesto_(u, d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (!d.id) {
      var tipo = d.tipo === 'Negociado' ? 'Negociado' : 'Atrasado';
      var concepto = texto_(d.concepto, 120);
      if (concepto.length < 3) throw errorUsuario_('DATOS', 'Escribe qué impuesto es (ej.: IVA 3T 2026, retenciones de octubre).');
      var vence = parseISO_(d.vence);
      if (!vence) throw errorUsuario_('DATOS', 'Pon la fecha en que hay que pagarlo (si ya pasó, pon la de hoy).');
      var imp0 = Math.round(num_(d.importe) * 100) / 100;
      if (!(imp0 > 0 && imp0 < 10000000)) throw errorUsuario_('DATOS', 'Escribe el importe (con recargos si los hay).');
      var nId = 'IM-' + ('0000' + (leer_('financiero', 'Impuestos').length + 1)).slice(-4);
      anadir_('financiero', 'Impuestos', { id: nId, tipo: tipo, modelo: texto_(d.modelo, 20), concepto: concepto, periodo: texto_(d.periodo, 40),
        vence: vence, importe: imp0, pagado: 'No', notas: texto_(d.notas || '', 200), archivado: 'No' });
      registrar_(u.id, 'Impuesto ' + tipo.toLowerCase(), nId);
      return { id: nId };
    }
    var x = buscarPorId_('financiero', 'Impuestos', d.id);
    var cambios = {};
    if (d.importe !== undefined && d.importe !== '') {
      var imp = Math.round(num_(d.importe) * 100) / 100;
      if (!(imp >= 0 && imp < 10000000)) throw errorUsuario_('DATOS', 'Revisa el importe.');
      cambios.importe = imp;
    }
    if (d.notas !== undefined) cambios.notas = texto_(d.notas, 200);
    if (d.pagado === true) { cambios.pagado = 'Sí'; cambios.fechaPago = parseISO_(iso_(new Date())); }
    if (u.rol !== 'ADMIN' && cambios.importe !== undefined && cambios.importe !== num_(x.importe))
      registrarCambio_(u, 'Impuestos', x.id, [x.concepto, fmtEuro_(x.importe)], [x.concepto, fmtEuro_(cambios.importe)]);
    actualizarFila_('financiero', 'Impuestos', x._fila, cambios);
    registrar_(u.id, d.pagado ? 'Impuesto pagado' : 'Importe de impuesto', x.id);
    return { id: x.id };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* LEADS DESDE EL CORREO (formularios de la web: landing y presupuestador) */
/* Los correos llegan a dalagoreformas@gmail.com; con un filtro se reenvían */
/* a fernando@dalagoreformas.net, que es la cuenta que ejecuta la app.  */
/* El texto del correo es DATO: se copia en el lead, nunca se ejecuta.  */
/* ------------------------------------------------------------------ */

var CORREO_LEADS = 'from:email@dalagoreformas.com (subject:"Lead LP Reformas Dalago" OR subject:"Nuevo presupuesto web") newer_than:30d';

/** Saca los campos "Clave: valor" del cuerpo del correo (hasta la línea ---). */
function camposCorreoLead_(cuerpo) {
  var campos = {};
  String(cuerpo || '').split('\n---')[0].split('\n').forEach(function (linea) {
    var m = /^\s*([^:\n]{2,40}):\s*(.*)$/.exec(linea);
    if (m) campos[sinAcentos_(m[1]).toLowerCase().trim()] = m[2].trim();
    else if (/^\s*([\d.]+\s*-\s*[\d.]+|(menos|m[aá]s) de [\d.]+)\s*€/i.test(linea)) campos.rango = linea.trim();
  });
  var url = /URL de la p[aá]gina:\s*(\S+)/.exec(String(cuerpo || ''));
  campos._url = url ? url[1] : '';
  return campos;
}

function origenLead_(url) {
  if (/utm_source=(ig|instagram)/i.test(url)) return 'Instagram';
  if (/utm_source=(fb|facebook|an)\b/i.test(url) || /fbclid=/i.test(url)) return 'Facebook';
  if (/gclid=|utm_source=google/i.test(url)) return 'Google';
  return 'Web / landing page';
}

/** Valor estimado a partir del rango del formulario ("10.000-29.999€", "Menos de 10.000€", "Más de 50.000€"). */
function valorDeRango_(t) {
  var n = String(t || '').match(/[\d.]+/g) || [];
  if (/menos/i.test(t) && n[0]) return Math.round(num_(n[0]) * 0.8);
  if (/m[aá]s de/i.test(t) && n[0]) return Math.round(num_(n[0]) * 1.2);
  return n.length >= 2 ? Math.round((num_(n[0]) + num_(n[1])) / 2) : '';
}

/** Lee los correos de leads de los últimos 30 días y crea los que falten. La ejecuta un activador cada hora y el botón de Ventas. */
function leerLeadsDelCorreo() {
  var hilos = GmailApp.search(CORREO_LEADS, 0, 50);
  var ya = {};
  leer_('ventas', 'Leads').forEach(function (l) { if (l.importado) ya[l.importado] = true; });
  var creados = [], omitidos = 0;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    hilos.forEach(function (h) {
      h.getMessages().forEach(function (msg) {
        var clave = 'Correo ' + msg.getId();
        if (ya[clave]) return;
        var c = camposCorreoLead_(msg.getPlainBody());
        var nombre = texto_(c.nombre, 120);
        var comentarios = texto_(c.comentarios || '', 600);
        if (!nombre || /prueba|test/i.test(nombre + ' ' + comentarios)) { omitidos++; ya[clave] = true; return; }
        var tel = texto_(c['telefono'] || '', 30);
        var mismo = tel ? leer_('ventas', 'Leads').filter(function (l) { return String(l.telefono).replace(/\D/g, '').slice(-9) === tel.replace(/\D/g, '').slice(-9) && l.estado !== 'Perdido' && !siNo_(l.archivado); })[0] : null;
        if (mismo) {   // el mismo cliente vuelve a escribir: se añade al lead que ya existe
          actualizarFila_('ventas', 'Leads', mismo._fila, { observaciones: texto_((mismo.observaciones ? mismo.observaciones + ' | ' : '') + 'Volvió a escribir el ' + fmtFecha_(msg.getDate()) + (comentarios ? ': ' + comentarios : ''), 1000) });
          ya[clave] = true; omitidos++; return;
        }
        var presupuestador = /presupuesto web/i.test(msg.getSubject());
        var valor = '';
        if (presupuestador && c.est_min && c.est_max) valor = Math.round((num_(c.est_min) + num_(c.est_max)) / 2);
        else if (c.rango) valor = valorDeRango_(c.rango);
        var notas = [
          presupuestador ? 'Presupuestador web: ' + (c.estimacion || '') : 'Landing page',
          c['tipo de reforma'] ? 'Tipo: ' + c['tipo de reforma'] : '', c.estancias ? 'Estancias: ' + c.estancias : '',
          c.detalle ? 'Detalle: ' + c.detalle : '', c.vivienda ? 'Vivienda: ' + c.vivienda : '', c.cuando ? 'Cuándo: ' + c.cuando : '',
          c.rango ? 'Presupuesto del cliente: ' + c.rango : '', comentarios ? 'Comentarios: ' + comentarios : ''
        ].filter(String).join(' · ');
        var hoy = parseISO_(iso_(new Date()));
        var datos = {
          dr: siguienteDR_(), alta: parseISO_(iso_(msg.getDate())) || hoy, nombre: nombre,
          telefono: tel, email: texto_(c['correo electronico'] || c.email || '', 120),
          origen: origenLead_(c._url), servicio: texto_(c.estancias || c['tipo de reforma'] || '', 120),
          zona: texto_(c.ciudad || c['municipio de la obra'] || '', 160), valor: valor, estado: 'Lead',
          proxima: 'Llamar (lead nuevo de la web)', proximaFecha: hoy, llamadas: 0,
          observaciones: texto_(notas, 1000), importado: clave, ejemplo: 'No', archivado: 'No'
        };
        datos.idCliente = nuevoCliente_(datos);
        anadir_('ventas', 'Leads', datos);
        ya[clave] = true;
        creados.push(datos.dr);
      });
    });
  } finally { lock.releaseLock(); }
  if (creados.length) registrar_('SISTEMA', 'Leads del correo', String(creados.length));
  return { creados: creados.length, omitidos: omitidos };
}

/** Fernando la ejecuta UNA vez desde el editor: crea el activador que lee el correo cada hora. */
function activarLeadsDelCorreo() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'leerLeadsDelCorreo') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('leerLeadsDelCorreo').timeBased().everyHours(1).create();
  return leerLeadsDelCorreo();
}

/* ------------------------------------------------------------------ */
/* 0.9.50: VELOCIDAD                                                    */
/* ------------------------------------------------------------------ */
/** Quita el «ruido» de las sumas con decimales (58.559999999999995 → 58.56) antes de mandar los datos a la pantalla. */
function redondear_(x) {
  if (typeof x === 'number') return isFinite(x) && x % 1 !== 0 ? Math.round(x * 10000) / 10000 : x;
  if (Array.isArray(x)) return x.map(redondear_);
  if (x && typeof x === 'object' && !(x instanceof Date)) { var o = {}; Object.keys(x).forEach(function (k) { o[k] = redondear_(x[k]); }); return o; }
  return x;
}

/** El Panel ya calculado se guarda en la caché (en trozos: la caché admite 100 KB por clave) unos minutos. */
var PANEL_TROZO = 25000, PANEL_SEGUNDOS = 900;
function guardarPanelCache_(r) {
  try {
    var c = CacheService.getScriptCache(), txt = JSON.stringify(r), n = Math.ceil(txt.length / PANEL_TROZO);
    for (var i = 0; i < n; i++) c.put('PANEL_' + i, txt.substr(i * PANEL_TROZO, PANEL_TROZO), PANEL_SEGUNDOS);
    c.put('PANEL_N', String(n), PANEL_SEGUNDOS);
  } catch (e) { /* sin caché: el Panel se calcula cada vez, como antes */ }
}
function panelDeCache_() {
  try {
    var c = CacheService.getScriptCache(), n = Number(c.get('PANEL_N') || 0);
    if (!n) return null;
    var txt = '';
    for (var i = 0; i < n; i++) { var t = c.get('PANEL_' + i); if (t === null) return null; txt += t; }
    return JSON.parse(txt);
  } catch (e) { return null; }
}
function invalidarPanel_() { try { CacheService.getScriptCache().remove('PANEL_N'); } catch (e) {} }

/** Activador: cada 10 minutos deja el Panel calculado en la caché. Lo crea la app sola la primera vez que se abre el Panel. */
function refrescarPanelCache() {
  reiniciarMemoria_();
  guardarPanelCache_(redondear_(calcularPanel_()));
}
function asegurarActivadorPanel_() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('ACTIVADOR_PANEL') === '1') return;
  try {
    var ya = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'refrescarPanelCache'; });
    if (!ya) ScriptApp.newTrigger('refrescarPanelCache').timeBased().everyMinutes(10).create();
    props.setProperty('ACTIVADOR_PANEL', '1');
  } catch (e) { /* si no se puede crear, el Panel funciona igual, solo que sin precalcular */ }
}

/** Panel de Fernando: sale de la caché si está; «Actualizar» (fresco) lo recalcula. */
function accPanel_(u, d) {
  asegurarActivadorPanel_();
  if (!(d && d.fresco)) { var c = panelDeCache_(); if (c) return c; }
  var r = redondear_(calcularPanel_());
  guardarPanelCache_(r);
  return r;
}

/** 0.9.69: la Isa ve las líneas de «Hoy necesita acción» que son suyas (las mismas que ve Fernando). */
function accMisAcciones_(u) {
  var p = panelDeCache_() || (function () { var r = redondear_(calcularPanel_()); guardarPanelCache_(r); return r; })();
  return { acciones: (p.accion || []).filter(function (a) { return a.persona === 'Isa'; })
    .map(function (a) { return { texto: a.texto, importe: a.importe || 0, nivel: a.nivel }; }) };
}

function calcularPanel_() {
  var hoy = iso_(new Date());
  var config = config_();
  var obras = leer_('ventas', 'Obras').filter(function (o) { return o.dr && !siNo_(o.archivado); });
  var compras = leer_('produccion', 'Compras').filter(function (c) { return !siNo_(c.archivado); });
  var cobros = leer_('financiero', 'Cobros').filter(function (c) { return !siNo_(c.archivado); });
  var pagos = leer_('financiero', 'Pagos').filter(function (p) { return !siNo_(p.archivado); });
  var bancos = leer_('financiero', 'Bancos').filter(function (b) { return b.banco; });

  // Bancos hoy
  var bancosHoy = bancos.map(function (b) { return { banco: b.banco, saldo: num_(b.saldo), fecha: fmtFecha_(b.fecha), ejemplo: siNo_(b.ejemplo) }; });
  var totalBancos = bancosHoy.reduce(function (s, b) { return s + b.saldo; }, 0);

  // Cobros
  var pendientes = cobros.map(function (c) {
    var falta = num_(c.previsto) - num_(c.recibido);
    return { dr: c.dr, concepto: c.concepto, falta: falta, fecha: iso_(c.fechaPrevista) };
  }).filter(function (c) { return c.falta > 0.005; });
  var porCobrar = pendientes.reduce(function (s, c) { return s + c.falta; }, 0);
  var vencidos = pendientes.filter(function (c) { return c.fecha && c.fecha < hoy; });
  var totalVencido = vencidos.reduce(function (s, c) { return s + c.falta; }, 0);

  // Pagos
  var pagosPend = pagos.filter(function (p) { return !siNo_(p.pagado); })
    .map(function (p) { return { importe: num_(p.importe), fecha: iso_(p.vence), proveedor: p.proveedor }; });
  var en7 = sumarDias_(hoy, 7);
  var fijos = fijosCalculados_(hoy);
  var finCaja = sumarDias_(lunesDe_(hoy), 41);
  fijos.forEach(function (x) {
    x.cargos.forEach(function (c) { if (c <= finCaja) pagosPend.push({ importe: x.cuota, fecha: c, proveedor: x.entidad }); });
  });
  var deudaPendiente = fijos.filter(function (x) { return x.tipo === 'Deuda'; }).reduce(function (t, x) { return t + x.pendiente; }, 0);
  var impuestos = impuestosPendientes_();
  impuestos.forEach(function (x) { if (x.importe) pagosPend.push({ importe: x.importe, fecha: x.iso, proveedor: 'Hacienda (' + x.modelo + ')' }); });
  sueldosPendientes_().forEach(function (x) { pagosPend.push({ importe: x.falta, fecha: x.iso, proveedor: 'Nóminas' }); });
  var pagos7 = pagosPend.filter(function (p) { return p.fecha && p.fecha <= en7; });

  // Vendido en el mes
  var mes = hoy.slice(0, 7);
  var meta = num_(config['Meta de ventas del mes (€)']) || 70000;
  var vendido = obras.filter(function (o) { return iso_(o.firma).slice(0, 7) === mes; })
    .reduce(function (s, o) { return s + num_(o.presupuesto); }, 0);

  // Gasto por obra (compras con importe + otros gastos)
  var gastoCompras = {};
  compras.forEach(function (c) {
    if (c.importe !== '' && c.importe !== null) gastoCompras[c.dr] = (gastoCompras[c.dr] || 0) + num_(c.importe);
  });
  // Margen (coste completo sin IVA) y punto de equilibrio
  var costes = costesObras_();
  var margenes = obras.filter(function (o) { return num_(o.presupuesto) > 0; }).map(function (o) {
    var m = margenObra_(o, costes[o.dr]);
    return { dr: o.dr, nombre: nombreCortoObra_(o), presupuesto: num_(o.presupuesto), costeReal: m.costeReal, costeFinal: m.costeEstimadoFinal,
      margen: m.margenPrevisto, pct: m.pctMargen, terminada: /terminad/i.test(String(o.estado)), ejemplo: siNo_(o.ejemplo) };
  });
  var enMarcha = margenes.filter(function (m) { return !m.terminada && m.margen !== null; });
  var margenEnMarcha = enMarcha.reduce(function (t, m) { return t + m.margen; }, 0);
  var ventaEnMarcha = enMarcha.reduce(function (t, m) { return t + m.presupuesto; }, 0);
  var parC = parametrosCoste_();
  var pctMargenMedio = ventaEnMarcha > 0 ? margenEnMarcha / ventaEnMarcha * 100 : parC.margenObjetivo;
  var fijosMes = gastosFijosMes_(hoy);
  var pctParaEquilibrio = pctMargenMedio > 1 ? pctMargenMedio : parC.margenObjetivo;
  var equilibrio = Math.round(fijosMes.total / (pctParaEquilibrio / 100));

  var semaforo = obras.filter(function (o) { return !/terminad/i.test(String(o.estado)); }).map(function (o) {
    var gasto = num_(o.otrosGastos) + (gastoCompras[o.dr] || 0);
    var coste = num_(o.costePrev);
    var avance = num_(o.avance);
    var pctGasto = coste > 0 ? Math.round(gasto / coste * 100) : null;
    var r = calcularSemaforo_(o, pctGasto, avance);
    return {
      dr: o.dr, nombre: nombreCortoObra_(o), estado: o.estado || '', avance: avance,
      pctGasto: pctGasto, diferencia: pctGasto === null ? null : pctGasto - avance,
      color: r.color, motivo: r.motivo, ejemplo: siNo_(o.ejemplo)
    };
  });

  // Caja 6 semanas (desde el lunes de esta semana)
  var lunes = lunesDe_(hoy);
  var saldo = totalBancos;
  var caja = [];
  for (var w = 0; w < 6; w++) {
    var ini = sumarDias_(lunes, 7 * w), fin = sumarDias_(lunes, 7 * w + 6);
    var entra = pendientes.filter(function (c) { return w === 0 ? (c.fecha && c.fecha <= fin) : (c.fecha >= ini && c.fecha <= fin); })
      .reduce(function (s, c) { return s + c.falta; }, 0);
    var sale = pagosPend.filter(function (p) { return w === 0 ? (p.fecha && p.fecha <= fin) : (p.fecha >= ini && p.fecha <= fin); })
      .reduce(function (s, p) { return s + p.importe; }, 0);
    saldo = saldo + entra - sale;
    caja.push({ semana: fmtFecha_(parseISO_(ini)) + ' – ' + fmtFecha_(parseISO_(fin)), entradas: entra, salidas: sale, saldo: saldo });
  }

  // Hoy necesita acción
  var accion = [];
  var sinImporte = compras.filter(function (c) { return !siNo_(c.archivado) && c.estado !== 'Revisada'; }).length;
  if (vencidos.length) accion.push({ persona: 'Isa', texto: vencidos.length + ' cobro(s) vencido(s)', importe: totalVencido, nivel: 'rojo' });
  if (pagos7.length) accion.push({ persona: 'Isa', texto: pagos7.length + ' pago(s) en los próximos 7 días', importe: pagos7.reduce(function (s, p) { return s + p.importe; }, 0), nivel: 'ambar' });
  if (sinImporte) accion.push({ persona: 'Isa', texto: sinImporte + ' compra(s) por revisar (comparar importe con el ticket)', nivel: 'ambar' });
  impuestos.forEach(function (x) {
    if (x.iso > sumarDias_(hoy, 15) && !x.prioridad) return;
    var vencido = x.iso < hoy || x.tipo === 'Atrasado';
    accion.push({ persona: 'Isa', texto: (x.prioridad ? 'PRIORIDAD · ' + x.concepto + ' ' : 'Modelo ' + x.modelo + ' (' + x.periodo + ') ') + (vencido ? 'vencido · pagar el ' : 'vence el ') + x.vence + (x.importe === null ? ': pedir el importe a la gestoría' : ''), nivel: vencido ? 'rojo' : 'ambar', importe: x.importe || 0 });
  });
  margenes.filter(function (m) { return !m.terminada && m.pct !== null && m.pct < 10; }).forEach(function (m) {
    accion.push({ persona: 'Fernando', texto: m.dr + ': margen previsto del ' + String(m.pct).replace('.', ',') + ' % (coste estimado ' + Math.round(m.costeFinal) + ' €)', nivel: m.pct < 0 ? 'rojo' : 'ambar' });
  });
  paradasAbiertas_().forEach(function (p) {
    accion.push({ persona: 'Edson', texto: p.obra + ': ' + p.quien + ' está parado · ' + p.motivo + ' (' + p.detalle + ')', nivel: 'rojo' });
  });
  // 0.9.112: notas para Fernando y notas entre los demás atascadas más de 2 días
  try {
    var hace2 = sumarDias_(hoy, -2);
    notasVivas_().forEach(function (x) {
      var de = x.deNombre || '', txt = String(x.texto || '').slice(0, 140) + (x.dr ? ' (' + x.dr + ')' : '');
      if ((buscarUsuario_(x.para) || {}).rol === 'ADMIN') accion.push({ persona: 'Fernando', texto: '✉ Nota de ' + de + ': ' + txt + ' · ábrela en «✉ Notas»', nivel: 'ambar' });
      else if (iso_(x.fecha) <= hace2) accion.push({ persona: 'Fernando', texto: '✉ Nota de ' + de + ' para ' + (x.paraNombre || '') + ' sin hacer desde el ' + fmtFecha_(x.fecha) + ': ' + txt, nivel: 'ambar' });
    });
  } catch (e) {}
  var nCambios = cambiosPendientes_().length;
  if (nCambios) accion.push({ persona: 'Fernando', texto: 'La Isa ha cambiado ' + nCambios + ' dato(s) del financiero: revísalos en Cobros y pagos (en ámbar) y apruébalos', nivel: 'ambar' });
  // 0.9.33: el encargo terminado sale cada día hasta que Fernando pulsa «Visto» en Ventas y leads
  encargosLista_().filter(function (e) { return e.estado === 'Hecho'; }).forEach(function (e) {
    accion.push({ persona: 'Fabíola', texto: e.dr + ' · ' + e.cliente + ': encargo terminado el ' + e.hecho + ' · revísalo y pulsa «Visto» en Ventas y leads', nivel: 'verde' });
  });
  encargosLista_().filter(function (e) { return e.atrasado; }).forEach(function (e) {
    accion.push({ persona: 'Fabíola', texto: e.dr + ' · ' + e.cliente + ': encargo pasado de fecha (' + e.para + ')', nivel: 'rojo' });
  });
  leer_('ventas', 'Obras').filter(function (o) { return /^URGENCIA/i.test(String(o.tipo)) && !siNo_(o.archivado) && !num_(o.presupuesto) && !/terminad/i.test(String(o.estado)); })
    .forEach(function (o) { accion.push({ persona: 'Fernando', texto: o.dr + ': urgencia creada por el Edson · pon el precio en la ficha de obra (' + o.cliente + ')', nivel: 'ambar' }); });
  cierresPorValidar_().forEach(function (l) { accion.push({ persona: 'Edson', texto: l.dr + ': parte de cierre de ' + l.quien + ' por validar (¿trabajo terminado?)', nivel: 'ambar' }); });
  // 0.9.55: cierres rechazados en los últimos 7 días, con lo que falta
  leer_('produccion', 'Partes').filter(function (p) { return siNo_(p.cierre) && p.facturado === 'Rechazado' && !siNo_(p.archivado) && iso_(p.fecha) >= sumarDias_(hoy, -7); })
    .forEach(function (p) { accion.push({ persona: 'Edson', texto: p.dr + ': cierre de ' + p.nombre + ' rechazado · falta: ' + (p.falta || 'sin observación'), nivel: 'ambar' }); });
  listosParaFacturar_().forEach(function (l) { accion.push({ persona: 'Isa', texto: l.dr + ' lista para facturar (cierre validado por el Edson): preparar borrador en Billdu', nivel: 'ambar' }); });
  var vacPend = leer_('admin', 'Vacaciones').filter(function (v) { return v.estado === 'Pendiente' && !siNo_(v.archivado); }).length;
  if (vacPend) accion.push({ persona: 'Edson', texto: vacPend + ' petición(es) de días por aprobar', nivel: 'ambar' });
  avisosRrhh_(hoy).forEach(function (a) { accion.push(a); });
  // 0.9.79: los viernes (y después) lo que siga abierto desde antes de esta semana tiene que pasar a reproceso y agendarse
  (function () {
    var dow = Number(Utilities.formatDate(new Date(), ZONA, 'u'));   // 1 = lunes … 5 = viernes
    var lunes = sumarDias_(hoy, 1 - dow);
    var viejas = leer_('produccion', 'Correcciones').filter(function (c) { return c.id && !siNo_(c.archivado) && (c.estado === 'Pendiente' || c.estado === 'Entendido') && (dow >= 5 || iso_(new Date(c.pedido)) < lunes); });
    if (viejas.length) accion.push({ persona: 'Edson', texto: viejas.length + ' corrección(es) sin arreglar' + (dow >= 5 ? ' este viernes' : ' de la semana pasada') + ': el Edson tiene que pasarlas a reproceso y agendarlas', nivel: 'rojo' });
  })();
  // 0.9.77: correcciones abiertas (lo que el Edson ha pedido arreglar y cómo va)
  leer_('produccion', 'Correcciones').filter(function (c) { return c.id && !siNo_(c.archivado) && c.estado !== 'Cerrado'; }).forEach(function (c) {
    var est = c.estado === 'Pendiente' ? 'el operario aún no lo ha visto' : c.estado === 'Entendido' ? 'visto, sin corregir todavía' : 'corregido, falta que el Edson lo cierre';
    accion.push({ persona: 'Edson', texto: c.dr + ' · ' + c.nombre + ': corrección del ' + fmtFecha_(c.fechaParte) + ' (' + est + ') · ' + String(c.nota || '').slice(0, 160), nivel: c.estado === 'Corregido' ? 'verde' : 'ambar' });
  });
  // 0.9.74: trabajos extra que el Edson dice que hay que cobrar al cliente (hasta que Fernando marca «Ya está con el cliente»)
  extrasActivos_().filter(function (x) { return x.estado === 'Cobrar al cliente'; }).forEach(function (x) {
    accion.push({ persona: 'Fernando', texto: x.dr + ': extra sin confirmar por el cliente · ' + x.descripcion + ' (' + x.nombre + ', ' + x.fecha + ')' +
      (x.importe > 0 ? ' · ' + x.importe.toFixed(2).replace('.', ',') + ' € sin IVA' + (x.correo ? ' · correo preparado el ' + x.correo : ' · falta mandar el correo') : ' · falta el precio'), nivel: 'rojo' });   // 0.9.105
  });
  // 0.9.73: partes sin revisar por el Edson (de días anteriores, a partir de las 11:00) y los que «no cuadran»
  (function () {
    var hora = Number(Utilities.formatDate(new Date(), ZONA, 'H'));
    var ps = leer_('produccion', 'Partes').filter(function (p) { return p.id && !siNo_(p.archivado) && iso_(p.fecha) >= sumarDias_(hoy, -7); });
    var sinRev = ps.filter(function (p) { return !p.revisado && iso_(p.fecha) < hoy && iso_(p.fecha) >= VALIDAR_PARTES_DESDE; });   // 0.9.103
    if (hora >= 11 && sinRev.length) {
      var diasT = sinRev.map(function (p) { return fmtFecha_(p.fecha).slice(0, 5); }).filter(function (x, i, a) { return a.indexOf(x) === i; });
      accion.push({ persona: 'Edson', texto: 'El Edson no ha revisado ' + sinRev.length + ' parte(s) (' + diasT.join(', ') + ')', nivel: 'ambar' });
    }
    var conCorr = {}; leer_('produccion', 'Correcciones').forEach(function (c) { conCorr[c.parte] = true; });   // 0.9.77: esas salen como corrección
    ps.filter(function (p) { return /^Algo no cuadra/.test(String(p.notaRevision || '')) && !conCorr[p.id]; }).forEach(function (p) {
      accion.push({ persona: 'Edson', texto: p.dr + ' · ' + p.nombre + ' (' + fmtFecha_(p.fecha) + '): ' + p.notaRevision, nivel: 'ambar' });
    });
  })();
  // 0.9.66: cada día con horas extra sin aprobar (todas, últimos 30 días)
  accHorasExtra_({ rol: 'ADMIN', id: '' }).dias.filter(function (x) { return !x.decision; }).forEach(function (x) {
    var p = buscarUsuario_(x.usuario), tuyas = !!(p && (p.rol === 'TECNICA' || p.rol === 'FINANCIERO'));
    accion.push({ persona: tuyas ? 'Fernando' : 'Isa', texto: x.nombre + ': ' + String(x.extra).replace('.', ',') + ' h extra el ' + x.fecha + ' (' + x.entrada + ' → ' + x.salida + ') sin aprobar · ' +
      (tuyas ? 'las aprueba Fernando en RRHH' : 'aprobar o no en RRHH (Isa o Fernando)'), nivel: 'ambar' });
  });
  var cierres = cierresPanel_(hoy);
  cierres.faltan.forEach(function (f) { accion.push({ persona: f.nombre, texto: f.nombre + ' no hizo el cierre del día del ' + f.dia, nivel: 'ambar' }); });
  cierres.bloqueos.forEach(function (b) { accion.push({ persona: b.nombre, texto: b.nombre + ' necesita de ti (cierre del ' + b.dia + '): ' + b.texto, nivel: 'ambar' }); });
  semaforo.forEach(function (o) {
    if (o.color === 'rojo') accion.push({ persona: 'Edson', texto: o.dr + ' en rojo: ' + o.motivo, nivel: 'rojo' });
  });
  obras.forEach(function (o) {
    if (/terminad/i.test(String(o.estado))) return;
    var falta = [];
    if (!num_(o.costePrev)) falta.push('coste previsto');
    if (!num_(o.horasPrev)) falta.push('horas previstas');
    if (!o.fin) falta.push('fin previsto');
    if (falta.length) accion.push({ persona: 'Fabíola', texto: 'Ficha ' + o.dr + ' incompleta: falta ' + falta.join(', '), nivel: 'ambar' });
  });

  return {
    hoy: fmtFecha_(new Date()), calculado: Utilities.formatDate(new Date(), ZONA, 'HH:mm'),
    bancos: bancosHoy, totalBancos: totalBancos, deudaPendiente: Math.round(deudaPendiente * 100) / 100,
    porCobrar: porCobrar, vencido: totalVencido, numVencidos: vencidos.length,
    vendido: vendido, meta: meta,
    semaforo: semaforo, caja: caja, accion: accion, cierres: cierres, revisionDia: revisionDia_(hoy), retrabajos: retrabajosMes_(hoy.slice(0, 7)),   // 0.9.71 · 0.9.108
    margen: { enMarcha: Math.round(margenEnMarcha), pct: Math.round(pctMargenMedio * 10) / 10, obras: margenes, costeHora: parC.costeHora },
    equilibrio: { fijosMes: fijosMes.total, detalle: fijosMes.detalle, pctMargen: Math.round(pctParaEquilibrio * 10) / 10, ventasNecesarias: equilibrio },
    hayEjemplos: obras.some(function (o) { return siNo_(o.ejemplo); })
  };
}

/**
 * Semáforo semanal (regla de negocio):
 * verde ≤ +5 puntos entre % gasto y % avance;
 * ámbar +5 a +15 o cambio sin anexo firmado; rojo > +15 o plazo en riesgo.
 */
function calcularSemaforo_(o, pctGasto, avance) {
  if (!/curso/i.test(String(o.estado))) return { color: 'gris', motivo: o.estado || 'Sin estado' };
  if (siNo_(o.plazoRiesgo)) return { color: 'rojo', motivo: 'plazo en riesgo' };
  if (pctGasto === null) return { color: 'gris', motivo: 'falta el coste previsto' };
  var dif = pctGasto - avance;
  if (dif > 15) return { color: 'rojo', motivo: 'gasto ' + dif + ' puntos por encima del avance' };
  if (dif > 5) return { color: 'ambar', motivo: 'gasto ' + dif + ' puntos por encima del avance' };
  if (siNo_(o.cambioSinAnexo)) return { color: 'ambar', motivo: 'cambio sin anexo firmado' };
  return { color: 'verde', motivo: 'en línea' };
}

function accUsuarios_() {
  var props = PropertiesService.getScriptProperties();
  CacheService.getScriptCache().remove('USUARIOS'); // Fernando siempre ve la hoja al día
  return usuarios_().map(function (u) {
    return {
      id: u.id, nombre: u.nombre, rol: u.rol, acceso: u.acceso, activo: u.activo,
      tieneEnlace: !!props.getProperty('ENL_' + u.id)
    };
  });
}

/**
 * Activa o desactiva a una persona (columna Activo de Usuarios) desde la app.
 * No borra nada: desactivar solo quita el acceso y se puede volver a activar.
 */
function accActivarUsuario_(admin, d) {
  var id = String(d.id || '');
  var activar = d.activo !== false;
  if (id === admin.id && !activar) throw errorUsuario_('DATOS', 'No puedes quitarte el acceso a ti mismo.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var filas = leer_('admin', 'Usuarios');
    var f = null;
    for (var i = 0; i < filas.length; i++) if (String(filas[i].id).trim() === id) f = filas[i];
    if (!f) throw errorUsuario_('DATOS', 'No encuentro a esa persona en Usuarios. Pulsa Actualizar.');
    actualizarFila_('admin', 'Usuarios', f._fila, { activo: activar ? 'Sí' : 'No' });
    CacheService.getScriptCache().remove('USUARIOS');
    registrar_(admin.id, activar ? 'Persona activada' : 'Persona desactivada', id);
    return { id: id, activo: activar };
  } finally {
    lock.releaseLock();
  }
}

/** Crea (o renueva) el enlace personal + PIN. El anterior deja de funcionar. */
function accCrearEnlace_(admin, d) {
  var u = buscarUsuario_(String(d.id || ''));
  if (!u) throw errorUsuario_('DATOS', 'No encuentro a esa persona en Usuarios.');
  if (u.acceso !== 'enlace') throw errorUsuario_('DATOS', 'Esta persona entra con su cuenta de empresa, no necesita enlace.');
  if (!u.activo) throw errorUsuario_('DATOS', 'Esta persona no está activa. Pon "Sí" en la columna Activo.');
  var url = urlApp_();
  if (!url) throw errorUsuario_('URL', 'Primero publica la app (paso de Implementar) y vuelve a probar.');
  var props = PropertiesService.getScriptProperties();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var antes = JSON.parse(props.getProperty('ENL_' + u.id) || 'null');
    if (antes && antes.tok) props.deleteProperty('TOK_' + antes.tok);
    var enlace = tokenAleatorio_();
    var pin = pinAleatorio_();
    var salt = Utilities.getUuid();
    props.setProperty('TOK_' + huella_(enlace), u.id);
    props.setProperty('ENL_' + u.id, JSON.stringify({
      tok: huella_(enlace), salt: salt, pin: huella_(salt + pin),
      gen: (antes && antes.gen ? antes.gen : 0) + 1
    }));
    registrar_(admin.id, 'Enlace y PIN creados', u.id);
    return { nombre: u.nombre, url: url + '?u=' + enlace, pin: pin };
  } finally {
    lock.releaseLock();
  }
}

/* ================================================================== */
/* OBRAS Y DRIVE                                                       */
/* ================================================================== */

function obrasActivas_() {
  return leer_('ventas', 'Obras').filter(function (o) {
    return o.dr && !siNo_(o.archivado) && !/terminad/i.test(String(o.estado));
  });
}

function nombreCortoObra_(o) {
  var ap = String(o.cliente || '').split(',')[0].trim();
  return o.dr + ' · ' + ap + (o.barrio ? ' · ' + o.barrio : '');
}

function nombreCarpetaObra_(o) {
  var partes = String(o.cliente || '').split(',');
  var ap = nombreArchivo_(partes[0] || '');
  var no = nombreArchivo_(partes[1] || '');
  return o.dr + '_' + [ap, no].filter(String).join('-') + (o.barrio ? '_' + nombreArchivo_(o.barrio) : '');
}

/** Carpeta de la obra en Drive: OBRAS/DR-…_Apellido-Nombre_Barrio. Se crea si no existe. */
function carpetaObra_(o) {
  var id = String(o.carpeta || '').trim();
  var m = id.match(/[-\w]{25,}/);
  if (m) {
    try { return DriveApp.getFolderById(m[0]); } catch (e) { /* se crea abajo */ }
  }
  var raiz = DriveApp.getFolderById(prop_('CARPETA_OBRAS'));
  var nombre = nombreCarpetaObra_(o);
  var existentes = raiz.getFoldersByName(nombre);
  var carpeta = existentes.hasNext() ? existentes.next() : raiz.createFolder(nombre);
  if (o._fila) actualizarFila_('ventas', 'Obras', o._fila, { carpeta: carpeta.getUrl() });
  return carpeta;
}

function subcarpeta_(padre, nombre) {
  var it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : padre.createFolder(nombre);
}

/* ================================================================== */
/* HOJAS: LEER Y ESCRIBIR                                              */
/* ================================================================== */

var _libros = {};
// 0.9.50: cada pestaña se lee UNA vez por llamada y se reutiliza (antes el Panel leía la misma pestaña varias veces).
// Se vacía al empezar cada llamada y cuando se escribe en esa pestaña.
var _lecturas = {}, _hojas = {}, _escrito = false;
function reiniciarMemoria_() { _lecturas = {}; _hojas = {}; _escrito = false; }
/** Tras escribir: esa pestaña se vuelve a leer y el Panel guardado deja de valer (se recalcula la próxima vez). */
function apuntarEscritura_(area, nombre) {
  delete _lecturas[area + '/' + nombre];
  if (!_escrito) invalidarPanel_();
  _escrito = true;
}

function libro_(area) {
  if (_libros[area]) return _libros[area];
  var id = prop_('SS_' + area);
  _libros[area] = SpreadsheetApp.openById(id);
  return _libros[area];
}

function hoja_(area, nombre) {
  if (_hojas[area + '/' + nombre]) return _hojas[area + '/' + nombre];
  var sh = libro_(area).getSheetByName(nombre);
  if (!sh && CREAR_SI_FALTA.indexOf(area + '/' + nombre) !== -1) {
    sh = libro_(area).insertSheet(nombre);   // pestaña nueva y vacía: no toca nada de lo que ya hay
    prepararHoja_(sh, ESQUEMA[area].hojas[nombre]);
  }
  if (!sh) throw errorUsuario_('ESTRUCTURA', 'Falta la pestaña "' + nombre + '". Fernando: ejecuta Control Dalago → Instalar o reparar.');
  _hojas[area + '/' + nombre] = sh;
  return sh;
}

function columnas_(area, nombre, sh) {
  var defs = ESQUEMA[area].hojas[nombre];
  var ultima = Math.max(sh.getLastColumn(), 1);
  var cab = sh.getRange(1, 1, 1, ultima).getValues()[0].map(function (x) { return String(x).trim(); });
  var mapa = {};
  defs.forEach(function (d) {
    var i = cab.indexOf(d[1]);
    if (i === -1) throw errorUsuario_('ESTRUCTURA', 'Falta la columna "' + d[1] + '" en la pestaña ' + nombre + '.');
    mapa[d[0]] = i;
  });
  return { mapa: mapa, ancho: ultima, cab: cab };
}

/** Lee una pestaña y devuelve objetos {clave: valor, _fila: n}. */
function leer_(area, nombre) {
  var clave = area + '/' + nombre, mem = _lecturas[clave];
  if (!mem) {
    var sh = hoja_(area, nombre);
    var col0 = columnas_(area, nombre, sh);
    var n = sh.getLastRow();
    mem = _lecturas[clave] = { col: col0, valores: n < 2 ? [] : sh.getRange(2, 1, n - 1, col0.ancho).getValues() };
  }
  var col = mem.col;
  // Cada llamada recibe objetos nuevos (y fechas copiadas): quien los cambie no estropea la lectura guardada
  var valores = mem.valores.map(function (f) { return f.map(function (v) { return v instanceof Date ? new Date(v.getTime()) : v; }); });
  if (!valores.length) return [];
  var res = [];
  var tipos = (ESQUEMA[area] && ESQUEMA[area].hojas[nombre]) ? tiposDe_(area, nombre) : {};
  valores.forEach(function (fila, i) {
    if (fila.every(function (v) { return v === '' || v === null; })) return;
    var o = { _fila: i + 2 };
    Object.keys(col.mapa).forEach(function (k) {
      var v = fila[col.mapa[k]];
      // 0.9.36: si en una columna de texto alguien escribió algo que la hoja tomó por fecha (p. ej. «08/2026»),
      // se devuelve como texto: una fecha suelta en un texto rompía la pantalla (los impuestos no salían)
      if (v instanceof Date && tipos[k] === 't') v = v.getDate() === 1 ? Utilities.formatDate(v, ZONA, 'MM/yyyy') : fmtFecha_(v);
      o[k] = (typeof v === 'string') ? v.trim() : v;
    });
    res.push(o);
  });
  if (OCULTAR_EJEMPLOS && area !== 'admin' && col.mapa.ejemplo !== undefined) {
    res = res.filter(function (o) { return !siNo_(o.ejemplo) && !/^DR-EJ-/.test(String(o.dr || '')); });
  }
  return res;
}

function anadir_(area, nombre, obj) {
  var sh = hoja_(area, nombre);
  var col = columnas_(area, nombre, sh);
  var fila = [];
  for (var i = 0; i < col.ancho; i++) fila.push('');
  var tipos = tiposDe_(area, nombre);
  Object.keys(col.mapa).forEach(function (k) {
    if (obj[k] !== undefined) fila[col.mapa[k]] = valorParaHoja_(obj[k], tipos[k]);
  });
  sh.getRange(sh.getLastRow() + 1, 1, 1, col.ancho).setValues([fila]);
  apuntarEscritura_(area, nombre);
}

function actualizarFila_(area, nombre, numFila, cambios) {
  var sh = hoja_(area, nombre);
  var col = columnas_(area, nombre, sh);
  var tipos = tiposDe_(area, nombre);
  Object.keys(cambios).forEach(function (k) {
    if (col.mapa[k] === undefined) return;
    sh.getRange(numFila, col.mapa[k] + 1).setValue(valorParaHoja_(cambios[k], tipos[k]));
  });
  apuntarEscritura_(area, nombre);
}

function tiposDe_(area, nombre) {
  var t = {};
  ESQUEMA[area].hojas[nombre].forEach(function (d) { t[d[0]] = d[2]; });
  return t;
}

/** El texto del usuario se guarda SIEMPRE como texto: un apóstrofo delante impide que la hoja lo ejecute como fórmula. */
function valorParaHoja_(v, tipo) {
  if (typeof v === 'string' && tipo === 't' && v !== '') return "'" + v;
  return v;
}

function registrar_(uid, accion, ref) {
  try {
    anadir_('admin', 'Registro', { fecha: new Date(), usuario: uid, accion: accion, ref: ref || '' });
  } catch (e) { console.error('No se pudo escribir el registro'); }
}

function config_() {
  var c = {};
  leer_('admin', 'Config').forEach(function (f) { c[String(f.clave)] = f.valor; });
  return c;
}

function listas_() {
  var r = { proveedor: [], pago: [], oficio: [], banco: [], estadoObra: [] };
  leer_('admin', 'Listas').forEach(function (f) {
    Object.keys(r).forEach(function (k) { if (f[k] !== '' && f[k] !== null) r[k].push(String(f[k])); });
  });
  return r;
}

function urlApp_() {
  var c = String(config_()['URL de la app'] || '').trim();
  if (/^https:\/\/script\.google\.com\/.+\/exec$/.test(c)) return c;
  try {
    var url = ScriptApp.getService().getUrl();
    if (url && /\/exec$/.test(url)) return url;
  } catch (e) { /* sin publicar */ }
  return '';
}

/* ================================================================== */
/* UTILIDADES                                                          */
/* ================================================================== */

function prop_(clave) {
  var v = PropertiesService.getScriptProperties().getProperty(clave);
  if (!v) throw errorUsuario_('INSTALAR', 'La app no está instalada. Fernando: abre la hoja de Administración y pulsa Control Dalago → Instalar o reparar.');
  return v;
}

function errorUsuario_(codigo, mensaje) {
  var e = new Error(mensaje);
  e.codigo = codigo;
  e.paraUsuario = true;
  return e;
}

/** Nunca se devuelven detalles internos ni datos personales en los errores. */
function respuestaError_(err) {
  if (err && err.paraUsuario) return { ok: false, codigo: err.codigo, mensaje: err.message };
  console.error('Error interno: ' + (err && err.name ? err.name : 'desconocido'));
  return { ok: false, codigo: 'INTERNO', mensaje: 'Algo ha fallado. Pulsa Actualizar y vuelve a probar. Si se repite, avisa a Fernando.' };
}

function texto_(v, max) {
  return String(v === undefined || v === null ? '' : v)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function num_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  var s = String(v === undefined || v === null ? '' : v).replace(/[€\s]/g, '');
  if (!s) return 0;
  if (s.indexOf(',') !== -1) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); // "7.500" = siete mil quinientos (formato español)
  var n = parseFloat(s);
  return isFinite(n) ? n : 0;
}

function siNo_(v) {
  if (v === true) return true;
  var s = sinAcentos_(String(v || '')).toLowerCase().trim();
  return s === 'si' || s === 'x' || s === 'true' || s === 'yes';
}

function sinAcentos_(s) {
  return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
}

function nombreArchivo_(s) {
  return sinAcentos_(String(s || '')).trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function esFecha_(d) { return Object.prototype.toString.call(d) === '[object Date]' && !isNaN(d.getTime()); }

function iso_(d) { return esFecha_(d) ? Utilities.formatDate(d, ZONA, 'yyyy-MM-dd') : ''; }

function fmtFecha_(d) { return esFecha_(d) ? Utilities.formatDate(d, ZONA, 'dd/MM/yyyy') : ''; }

function fechaNum_(d) { return esFecha_(d) ? d.getTime() : 0; }

/** 'aaaa-mm-dd' → fecha a mediodía en Madrid (evita saltos de día por la zona horaria). */
function parseISO_(s) {
  s = String(s || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  var d = Utilities.parseDate(s + ' 12:00', ZONA, 'yyyy-MM-dd HH:mm');
  return iso_(d) === s ? d : null;
}

function sumarDias_(isoTxt, n) {
  var d = parseISO_(isoTxt);
  return iso_(new Date(d.getTime() + n * 86400000));
}

function lunesDe_(isoTxt) {
  var d = parseISO_(isoTxt);
  var dia = Number(Utilities.formatDate(d, ZONA, 'u')); // 1 = lunes … 7 = domingo
  return sumarDias_(isoTxt, 1 - dia);
}

function huella_(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function tokenAleatorio_() {
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').toLowerCase();
}

function pinAleatorio_() {
  var pin;
  do {
    pin = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1000000);
    while (pin.length < 6) pin = '0' + pin;
  } while (/^(\d)\1+$/.test(pin) || pin === '123456' || pin === '654321');
  return pin;
}

