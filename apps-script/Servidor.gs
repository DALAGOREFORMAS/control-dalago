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
var VERSION = '0.1 · Primera tanda · Parte 1 (compras + panel)';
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
      Pagos: [
        ['id', 'ID', 't'], ['dr', 'Obra (DR)', 't'], ['proveedor', 'Proveedor', 't'],
        ['concepto', 'Concepto', 't'], ['importe', 'Importe (€)', 'e'], ['vence', 'Vencimiento', 'f'],
        ['pagado', 'Pagado', 's'], ['fechaPago', 'Fecha de pago', 'f'], ['notas', 'Notas', 't'],
        ['ejemplo', 'Ejemplo', 's'], ['archivado', 'Archivado', 's']
      ],
      Bancos: [
        ['banco', 'Banco', 't'], ['saldo', 'Saldo (€)', 'e'], ['fecha', 'Actualizado el', 'f'],
        ['notas', 'Notas', 't'], ['ejemplo', 'Ejemplo', 's']
      ]
    }
  }
};

/* Qué pantallas ve cada rol en esta versión */
var PANTALLAS = {
  ADMIN: ['panel', 'revisar', 'compra', 'accesos'],
  PRODUCCION: ['compra'],
  FINANCIERO: ['pronto'],
  TECNICA: ['pronto'],
  OPERARIO: ['pronto']
};

/* Qué acciones puede pedir cada rol (ADMIN puede todas) */
var ACCIONES = {
  inicio:        { roles: '*' },
  salir:         { roles: '*' },
  misCompras:    { roles: ['PRODUCCION'] },
  guardarCompra: { roles: ['PRODUCCION'] },
  comprasTodas:  { roles: ['FINANCIERO'] },
  ponerImporte:  { roles: ['FINANCIERO'] },
  panel:         { roles: [] },
  usuarios:      { roles: [] },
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
    accion = String(accion || '');
    var def = ACCIONES[accion];
    if (!def) throw errorUsuario_('NO_EXISTE', 'Acción no disponible.');
    var u = identificar_(ctx || {});
    if (def.roles !== '*' && u.rol !== 'ADMIN' && def.roles.indexOf(u.rol) === -1) {
      throw errorUsuario_('SIN_PERMISO', 'No tienes permiso para esto.');
    }
    var fn = {
      inicio: accInicio_, salir: accSalir_, misCompras: accMisCompras_,
      guardarCompra: accGuardarCompra_, comprasTodas: accComprasTodas_,
      ponerImporte: accPonerImporte_, panel: accPanel_, usuarios: accUsuarios_,
      crearEnlace: accCrearEnlace_
    }[accion];
    return { ok: true, datos: fn(u, datos || {}, ctx || {}) };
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

function accInicio_(u) {
  var r = {
    usuario: { nombre: u.nombre, rol: u.rol, porEnlace: !!u.sesion },
    pantallas: PANTALLAS[u.rol] || ['pronto'],
    version: VERSION,
    hoy: iso_(new Date())
  };
  if (r.pantallas.indexOf('compra') !== -1) {
    r.obras = obrasActivas_().map(function (o) { return { dr: o.dr, nombre: nombreCortoObra_(o) }; });
    var listas = listas_();
    r.proveedores = listas.proveedor;
    r.pagos = listas.pago;
  }
  return r;
}

function accSalir_(u) {
  if (u.sesion) PropertiesService.getScriptProperties().deleteProperty('SES_' + huella_(u.sesion));
  return { hecho: true };
}

/** Compras del propio usuario, con el importe que él mismo puso (decidido por Fernando el 06/12/2026). */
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

function accGuardarCompra_(u, d) {
  var obras = obrasActivas_();
  var dr = String(d.dr || '');
  var obra = null;
  for (var i = 0; i < obras.length; i++) if (obras[i].dr === dr) obra = obras[i];
  if (!obra) throw errorUsuario_('DATOS', 'Elige una obra de la lista.');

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
    var carpeta = subcarpeta_(carpetaObra_(obra), 'Tickets de compras');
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
    return { id: id };
  } finally {
    lock.releaseLock();
  }
}

/** Todas las compras (Fernando / Isa), con importe. */
function accComprasTodas_(u, d) {
  var soloPendientes = d.filtro !== 'todas';
  return leer_('produccion', 'Compras')
    .filter(function (c) { return !siNo_(c.archivado) && (!soloPendientes || c.estado !== 'Revisada'); })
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

/** Panel de Fernando. */
function accPanel_() {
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
    hoy: fmtFecha_(new Date()),
    bancos: bancosHoy, totalBancos: totalBancos,
    porCobrar: porCobrar, vencido: totalVencido, numVencidos: vencidos.length,
    vendido: vendido, meta: meta,
    semaforo: semaforo, caja: caja, accion: accion,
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
  return usuarios_().map(function (u) {
    return {
      id: u.id, nombre: u.nombre, rol: u.rol, acceso: u.acceso, activo: u.activo,
      tieneEnlace: !!props.getProperty('ENL_' + u.id)
    };
  });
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

function libro_(area) {
  if (_libros[area]) return _libros[area];
  var id = prop_('SS_' + area);
  _libros[area] = SpreadsheetApp.openById(id);
  return _libros[area];
}

function hoja_(area, nombre) {
  var sh = libro_(area).getSheetByName(nombre);
  if (!sh) throw errorUsuario_('ESTRUCTURA', 'Falta la pestaña "' + nombre + '". Fernando: ejecuta Control Dalago → Instalar o reparar.');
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
  var sh = hoja_(area, nombre);
  var col = columnas_(area, nombre, sh);
  var n = sh.getLastRow();
  if (n < 2) return [];
  var valores = sh.getRange(2, 1, n - 1, col.ancho).getValues();
  var res = [];
  valores.forEach(function (fila, i) {
    if (fila.every(function (v) { return v === '' || v === null; })) return;
    var o = { _fila: i + 2 };
    Object.keys(col.mapa).forEach(function (k) {
      var v = fila[col.mapa[k]];
      o[k] = (typeof v === 'string') ? v.trim() : v;
    });
    res.push(o);
  });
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
}

function actualizarFila_(area, nombre, numFila, cambios) {
  var sh = hoja_(area, nombre);
  var col = columnas_(area, nombre, sh);
  var tipos = tiposDe_(area, nombre);
  Object.keys(cambios).forEach(function (k) {
    if (col.mapa[k] === undefined) return;
    sh.getRange(numFila, col.mapa[k] + 1).setValue(valorParaHoja_(cambios[k], tipos[k]));
  });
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

