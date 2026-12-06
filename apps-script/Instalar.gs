/**
 * CONTROL DALAGO · Instalación
 *
 * Se ejecuta UNA vez desde la hoja "Control Dalago · Administración":
 *   menú Control Dalago → Instalar o reparar.
 * Crea (si no existen) la carpeta "Control Dalago" en Drive, la carpeta OBRAS,
 * las hojas de cada área y los datos de EJEMPLO (obras ficticias A–D).
 * Se puede repetir sin miedo: nunca borra ni cambia hojas que ya tienen datos.
 * Si falta una columna en una hoja con datos, solo AVISA (regla de oro 6).
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Control Dalago')
    .addItem('Instalar o reparar', 'instalar')
    .addToUi();
}

/** Solo puede ejecutarlo el dueño del script (Fernando). */
function instalar() {
  var activo = '', dueno = '';
  try { activo = String(Session.getActiveUser().getEmail() || '').toLowerCase(); } catch (e) { activo = ''; }
  try { dueno = String(Session.getEffectiveUser().getEmail() || '').toLowerCase(); } catch (e) { dueno = ''; }
  if (!activo || activo !== dueno) throw new Error('Solo el propietario puede instalar la app.');

  var props = PropertiesService.getScriptProperties();
  var avisos = [];
  var creadas = [];

  // 1) Carpetas en Drive
  var raiz = carpetaPorId_(props.getProperty('CARPETA_RAIZ'));
  if (!raiz) {
    raiz = DriveApp.createFolder('Control Dalago');
    props.setProperty('CARPETA_RAIZ', raiz.getId());
  }
  var obras = carpetaPorId_(props.getProperty('CARPETA_OBRAS'));
  if (!obras) {
    obras = raiz.createFolder('OBRAS');
    props.setProperty('CARPETA_OBRAS', obras.getId());
  }

  // 2) Libros de hojas (uno por área)
  var admin = SpreadsheetApp.getActiveSpreadsheet();
  if (!admin) throw new Error('Ejecuta la instalación desde la hoja de Administración.');
  props.setProperty('SS_admin', admin.getId());
  moverA_(admin.getId(), raiz);

  Object.keys(ESQUEMA).forEach(function (area) {
    var ss = (area === 'admin') ? admin : libroPorId_(props.getProperty('SS_' + area));
    if (!ss) {
      ss = SpreadsheetApp.create(ESQUEMA[area].archivo);
      props.setProperty('SS_' + area, ss.getId());
      moverA_(ss.getId(), raiz);
    }
    ss.setSpreadsheetTimeZone(ZONA);
    try { ss.setSpreadsheetLocale('es_ES'); } catch (e) { /* no crítico */ }
    _libros[area] = ss;

    Object.keys(ESQUEMA[area].hojas).forEach(function (nombre) {
      var defs = ESQUEMA[area].hojas[nombre];
      var sh = ss.getSheetByName(nombre);
      if (!sh) {
        sh = ss.insertSheet(nombre);
        prepararHoja_(sh, defs);
        creadas.push(area + '/' + nombre);
      } else {
        var cab = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0].map(function (x) { return String(x).trim(); });
        var faltan = defs.filter(function (d) { return cab.indexOf(d[1]) === -1; }).map(function (d) { return d[1]; });
        if (faltan.length && sh.getLastRow() <= 1) {
          prepararHoja_(sh, defs);
        } else if (faltan.length) {
          avisos.push('En "' + nombre + '" faltan las columnas: ' + faltan.join(', ') + '. No he cambiado nada porque la hoja tiene datos.');
        }
      }
    });
    // Quita la pestaña vacía que Google crea por defecto ("Hoja 1"), solo si está totalmente vacía.
    ['Hoja 1', 'Hoja1', 'Sheet1'].forEach(function (n) {
      var h = ss.getSheetByName(n);
      if (h && ss.getSheets().length > 1 && h.getLastRow() === 0 && h.getLastColumn() === 0) ss.deleteSheet(h);
    });
  });

  // 3) Datos iniciales y de ejemplo, solo en las pestañas recién creadas
  rellenarDatosIniciales_(creadas, dueno);

  // 4) Carpetas Drive de las obras de ejemplo
  if (creadas.indexOf('ventas/Obras') !== -1) {
    leer_('ventas', 'Obras').forEach(function (o) { carpetaObra_(o); });
  }

  asegurarConfigRrhh_();
  CacheService.getScriptCache().remove('USUARIOS');
  var msg = 'Instalación terminada.\n\n' +
    (creadas.length ? 'He creado ' + creadas.length + ' pestañas con datos de ejemplo.\n' : 'No había nada nuevo que crear.\n') +
    'Carpeta en Drive: "Control Dalago".\n' +
    (avisos.length ? '\nAVISOS:\n- ' + avisos.join('\n- ') : '');
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { /* sin interfaz */ }
  return msg;
}

function carpetaPorId_(id) {
  if (!id) return null;
  try { var f = DriveApp.getFolderById(id); return f.isTrashed() ? null : f; } catch (e) { return null; }
}

function libroPorId_(id) {
  if (!id) return null;
  try { return SpreadsheetApp.openById(id); } catch (e) { return null; }
}

function moverA_(fileId, carpeta) {
  try {
    var f = DriveApp.getFileById(fileId);
    var padres = f.getParents();
    while (padres.hasNext()) if (padres.next().getId() === carpeta.getId()) return;
    f.moveTo(carpeta);
  } catch (e) { /* no crítico */ }
}

function prepararHoja_(sh, defs) {
  var titulos = defs.map(function (d) { return d[1]; });
  sh.getRange(1, 1, 1, titulos.length).setValues([titulos])
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#111111').setWrap(true);
  sh.setFrozenRows(1);
  defs.forEach(function (d, i) {
    var col = sh.getRange(2, i + 1, 999, 1);
    if (d[2] === 'e') col.setNumberFormat('#,##0.00 "€"');
    else if (d[2] === 'f') col.setNumberFormat('dd/mm/yyyy');
    else if (d[2] === 'fh') col.setNumberFormat('dd/mm/yyyy hh:mm');
    else if (d[2] === 's') col.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Sí', 'No'], true).setAllowInvalid(true).build());
    sh.setColumnWidth(i + 1, d[2] === 't' ? 170 : 120);
  });
}

function rellenarDatosIniciales_(creadas, emailDueno) {
  var hoy = iso_(new Date());
  function f(dias) { return parseISO_(sumarDias_(hoy, dias)); }
  function poner(clave, filas) {
    if (creadas.indexOf(clave) === -1) return;
    var partes = clave.split('/');
    filas.forEach(function (o) { anadir_(partes[0], partes[1], o); });
  }

  // --- Usuarios (sin PIN ni claves: esas se crean desde la app y se guardan cifradas) ---
  poner('admin/Usuarios', [
    { id: 'U01', nombre: 'Fernando', email: emailDueno, rol: 'Admin', acceso: 'Cuenta Google', activo: 'Sí', notas: 'CEO. Lo ve todo.' },
    { id: 'U02', nombre: 'Fabíola', email: '', rol: 'Técnica', acceso: 'Cuenta Google', activo: 'Sí', notas: 'Escribe su correo de empresa en la columna C.' },
    { id: 'U03', nombre: 'Edson', email: '', rol: 'Producción', acceso: 'Enlace + PIN', activo: 'Sí', notas: 'Sin euros ni márgenes.' },
    { id: 'U04', nombre: 'Isa', email: '', rol: 'Financiero', acceso: 'Enlace + PIN', activo: 'Sí', notas: 'Financiero, RRHH y Marketing.' },
    { id: 'U05', nombre: 'Antonio', email: '', rol: 'Operario', acceso: 'Enlace + PIN', activo: 'No', notas: 'Parte diario (más adelante).' },
    { id: 'U06', nombre: 'Daverson', email: '', rol: 'Operario', acceso: 'Enlace + PIN', activo: 'No', notas: 'Parte diario (más adelante).' },
    { id: 'U07', nombre: 'Samuel', email: '', rol: 'Operario', acceso: 'Enlace + PIN', activo: 'No', notas: 'Parte diario (más adelante).' },
    { id: 'U08', nombre: 'Inácio', email: '', rol: 'Operario', acceso: 'Enlace + PIN', activo: 'No', notas: 'Parte diario (más adelante).' }
  ]);
  var hU = hojaSiCreada_(creadas, 'admin', 'Usuarios');
  if (hU) {
    var cU = columnas_('admin', 'Usuarios', hU).mapa;
    hU.getRange(2, cU.rol + 1, 200, 1).setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Admin', 'Producción', 'Técnica', 'Financiero', 'Operario'], true).build());
    hU.getRange(2, cU.acceso + 1, 200, 1).setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Cuenta Google', 'Enlace + PIN'], true).build());
  }

  poner('admin/Config', [
    { clave: 'Meta de ventas del mes (€)', valor: '70000', nota: 'Objetivo mensual que aparece en el panel de Fernando.' },
    { clave: 'Etapa del Edson', valor: '1', nota: '1 = compras · 2 = + horas del equipo · 3 = + revisiones y semáforo.' },
    { clave: 'URL de la app', valor: '', nota: 'Pega aquí la dirección que termina en /exec (paso Implementar).' }
  ]);

  var prov = ['Almacén Cerámicas Levante (ejemplo)', 'Suministros Eléctricos Alicante (ejemplo)', 'Fontanería Mediterráneo (ejemplo)', 'Pinturas del Sureste (ejemplo)', 'Ferretería de barrio (ejemplo)'];
  var pagos = ['Tarjeta de empresa', 'Efectivo (lo adelanté yo)', 'A cuenta (factura del proveedor)', 'Transferencia'];
  var oficios = ['Albañilería', 'Fontanería', 'Electricidad', 'Pintura', 'Carpintería', 'Climatización', 'Pladur', 'Alicatado'];
  var bancos = ['BBVA', 'CaixaBank', 'Santander'];
  var estados = ['Pendiente de inicio', 'En curso', 'Parada', 'Terminada'];
  var listas = [];
  for (var i = 0; i < 8; i++) {
    listas.push({ proveedor: prov[i] || '', pago: pagos[i] || '', oficio: oficios[i] || '', banco: bancos[i] || '', estadoObra: estados[i] || '' });
  }
  poner('admin/Listas', listas);

  // --- Ventas: clientes y obras FICTICIOS (A–D) ---
  poner('ventas/Clientes', [
    { id: 'CL-EJ-A', apellidos: 'García López', nombre: 'Marta', telefono: '600 000 001', email: '', barrio: 'Benalúa', origen: 'Web', alta: f(-60), ejemplo: 'Sí' },
    { id: 'CL-EJ-B', apellidos: 'Martínez Ruiz', nombre: 'Javier', telefono: '600 000 002', email: '', barrio: 'Playa de San Juan', origen: 'Recomendación', alta: f(-75), ejemplo: 'Sí' },
    { id: 'CL-EJ-C', apellidos: 'Sánchez Pérez', nombre: 'Lucía', telefono: '600 000 003', email: '', barrio: 'Centro', origen: 'Kubik', alta: f(-40), ejemplo: 'Sí' },
    { id: 'CL-EJ-D', apellidos: 'Navarro Gil', nombre: 'Pablo', telefono: '600 000 004', email: '', barrio: 'San Blas', origen: 'Instagram', alta: f(-20), ejemplo: 'Sí' }
  ]);
  poner('ventas/Obras', [
    { dr: 'DR-EJ-A', cliente: 'García López, Marta', idCliente: 'CL-EJ-A', direccion: 'C/ Ficticia A, 1 (ejemplo)', barrio: 'Benalúa', tipo: 'Reforma integral de piso',
      oficios: 'Albañilería, Fontanería, Electricidad, Pintura', estado: 'En curso', firma: f(-40), inicio: f(-25), fin: f(55),
      avance: 35, horasPrev: 820, horasReal: 300, presupuesto: 48500, costePrev: 36000, otrosGastos: 13500,
      cambioSinAnexo: 'No', plazoRiesgo: 'No', ejemplo: 'Sí' },
    { dr: 'DR-EJ-B', cliente: 'Martínez Ruiz, Javier', idCliente: 'CL-EJ-B', direccion: 'C/ Ficticia B, 2 (ejemplo)', barrio: 'Playa de San Juan', tipo: 'Baño y cocina',
      oficios: 'Albañilería, Fontanería, Alicatado', estado: 'En curso', firma: f(-55), inicio: f(-35), fin: f(12),
      avance: 70, horasPrev: 360, horasReal: 240, presupuesto: 18900, costePrev: 13200, otrosGastos: 8100,
      cambioSinAnexo: 'No', plazoRiesgo: 'No', ejemplo: 'Sí' },
    { dr: 'DR-EJ-C', cliente: 'Sánchez Pérez, Lucía', idCliente: 'CL-EJ-C', direccion: 'C/ Ficticia C, 3 (ejemplo)', barrio: 'Centro', tipo: 'Local comercial',
      oficios: 'Pladur, Electricidad, Climatización, Pintura', estado: 'En curso', firma: f(-30), inicio: f(-14), fin: f(40),
      avance: 20, horasPrev: 600, horasReal: 190, presupuesto: 32000, costePrev: 24000, otrosGastos: 9000,
      cambioSinAnexo: 'Sí', plazoRiesgo: 'No', ejemplo: 'Sí' },
    { dr: 'DR-EJ-D', cliente: 'Navarro Gil, Pablo', idCliente: 'CL-EJ-D', direccion: 'C/ Ficticia D, 4 (ejemplo)', barrio: 'San Blas', tipo: 'Reforma de cocina',
      oficios: 'Albañilería, Fontanería, Electricidad, Carpintería', estado: 'Pendiente de inicio', firma: f(0), inicio: f(38), fin: '',
      avance: 0, horasPrev: '', horasReal: 0, presupuesto: 22400, costePrev: '', otrosGastos: 0,
      cambioSinAnexo: 'No', plazoRiesgo: 'No', ejemplo: 'Sí' }
  ]);
  var hO = hojaSiCreada_(creadas, 'ventas', 'Obras');
  if (hO) {
    var cO = columnas_('ventas', 'Obras', hO).mapa;
    hO.getRange(2, cO.estado + 1, 500, 1).setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(estados, true).setAllowInvalid(true).build());
  }

  // --- Producción: compras de ejemplo (ya revisadas, sin fotos) ---
  var ej = [
    ['DR-EJ-A', -20, prov[0], 'Azulejo baño 30x60 y cola', 760], ['DR-EJ-A', -9, prov[2], 'Tubería multicapa y racores', 500],
    ['DR-EJ-B', -15, prov[0], 'Plato de ducha y mampara', 412], ['DR-EJ-B', -6, prov[4], 'Tornillería y silicona', 200],
    ['DR-EJ-C', -10, prov[1], 'Cable, cajas y mecanismos', 540], ['DR-EJ-C', -4, prov[3], 'Pintura plástica blanca 15 L', 300]
  ];
  poner('produccion/Compras', ej.map(function (x, i) {
    return {
      id: 'C-EJ-' + (i + 1), registro: f(x[1]), fecha: f(x[1]), dr: x[0], proveedor: x[2], descripcion: x[3],
      pago: pagos[0], usuario: 'U03', nombreUsuario: 'Edson', numFotos: 0, fotos: '', notas: 'Dato de ejemplo',
      importe: x[4], estado: 'Revisada', revisadoPor: 'U01', revision: f(x[1] + 1), ejemplo: 'Sí'
    };
  }));

  // --- Financiero: cobros, pagos y bancos de ejemplo ---
  poner('financiero/Cobros', [
    { id: 'CB-EJ-1', dr: 'DR-EJ-A', concepto: 'Señal 30 %', previsto: 14550, fechaPrevista: f(-40), recibido: 14550, fechaRecibido: f(-39), banco: 'BBVA', ejemplo: 'Sí' },
    { id: 'CB-EJ-2', dr: 'DR-EJ-A', concepto: 'Certificación 1', previsto: 9700, fechaPrevista: f(-5), recibido: '', fechaRecibido: '', banco: '', ejemplo: 'Sí' },
    { id: 'CB-EJ-3', dr: 'DR-EJ-A', concepto: 'Certificación 2', previsto: 14550, fechaPrevista: f(25), recibido: '', ejemplo: 'Sí' },
    { id: 'CB-EJ-4', dr: 'DR-EJ-B', concepto: 'Señal 30 %', previsto: 5670, fechaPrevista: f(-55), recibido: 5670, fechaRecibido: f(-54), banco: 'CaixaBank', ejemplo: 'Sí' },
    { id: 'CB-EJ-5', dr: 'DR-EJ-B', concepto: 'Certificación 1', previsto: 7560, fechaPrevista: f(4), recibido: '', ejemplo: 'Sí' },
    { id: 'CB-EJ-6', dr: 'DR-EJ-B', concepto: 'Final (entrega)', previsto: 5670, fechaPrevista: f(16), recibido: '', ejemplo: 'Sí' },
    { id: 'CB-EJ-7', dr: 'DR-EJ-C', concepto: 'Señal 30 %', previsto: 9600, fechaPrevista: f(-30), recibido: 9600, fechaRecibido: f(-28), banco: 'Santander', ejemplo: 'Sí' },
    { id: 'CB-EJ-8', dr: 'DR-EJ-C', concepto: 'Certificación 1', previsto: 11200, fechaPrevista: f(10), recibido: '', ejemplo: 'Sí' },
    { id: 'CB-EJ-9', dr: 'DR-EJ-D', concepto: 'Señal 30 %', previsto: 6720, fechaPrevista: f(-1), recibido: '', ejemplo: 'Sí' }
  ]);
  poner('financiero/Pagos', [
    { id: 'PG-EJ-1', dr: 'DR-EJ-A', proveedor: prov[0], concepto: 'Factura material cerámico', importe: 2340, vence: f(3), pagado: 'No', ejemplo: 'Sí' },
    { id: 'PG-EJ-2', dr: 'DR-EJ-C', proveedor: prov[1], concepto: 'Factura material eléctrico', importe: 1875.5, vence: f(6), pagado: 'No', ejemplo: 'Sí' },
    { id: 'PG-EJ-3', dr: '', proveedor: 'Nóminas (ejemplo)', concepto: 'Nóminas del mes', importe: 11800, vence: f(20), pagado: 'No', ejemplo: 'Sí' },
    { id: 'PG-EJ-4', dr: 'DR-EJ-B', proveedor: prov[2], concepto: 'Factura fontanería', importe: 980, vence: f(12), pagado: 'No', ejemplo: 'Sí' },
    { id: 'PG-EJ-5', dr: '', proveedor: 'Seguridad Social (ejemplo)', concepto: 'Seguros sociales', importe: 4200, vence: f(27), pagado: 'No', ejemplo: 'Sí' }
  ]);
  poner('financiero/Bancos', [
    { banco: 'BBVA', saldo: 18450.3, fecha: f(0), notas: 'Saldo de EJEMPLO', ejemplo: 'Sí' },
    { banco: 'CaixaBank', saldo: 9820.15, fecha: f(0), notas: 'Saldo de EJEMPLO', ejemplo: 'Sí' },
    { banco: 'Santander', saldo: 4310, fecha: f(0), notas: 'Saldo de EJEMPLO', ejemplo: 'Sí' }
  ]);
}

function hojaSiCreada_(creadas, area, nombre) {
  return creadas.indexOf(area + '/' + nombre) !== -1 ? hoja_(area, nombre) : null;
}
