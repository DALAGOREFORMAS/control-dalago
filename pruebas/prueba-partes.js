/* Pruebas del parte diario, parte de cierre ("listo para facturar") y vacaciones. */
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');

const FERNANDO = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = FERNANDO;
estado.email = FERNANDO;
gas.instalar();
let n = 0;
const ok = (t) => { n++; console.log('  ✓ ' + t); };
const hoy = gas.iso_(new Date());
const jpg = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(300, 7)]).toString('base64');

// Activar al Daverson (como haría Fernando en la hoja Usuarios)
const dav = gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U06');
gas.actualizarFila_('admin', 'Usuarios', dav._fila, { activo: 'Sí' });
gas.CacheService.getScriptCache().remove('USUARIOS');
const entrar = (id) => {
  estado.email = FERNANDO;
  const r = gas.llamar({}, 'crearEnlace', { id });
  assert.ok(r.ok, JSON.stringify(r));
  estado.email = '';
  const e = gas.entrar(r.datos.url.split('?u=')[1], r.datos.pin);
  assert.ok(e.ok, JSON.stringify(e));
  return { s: e.datos.s };
};

console.log('Operario (Daverson)');
const sd = entrar('U06');
let r = gas.llamar(sd, 'inicio', {});
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['parte', 'personal']);
const dr = r.datos.obras[0].dr;
for (const acc of ['panel', 'finanzas', 'comprasTodas', 'equipo', 'ventas', 'obras', 'misCompras', 'decidirVacaciones', 'rrhh']) {
  assert.strictEqual(gas.llamar(sd, acc, {}).codigo, 'SIN_PERMISO', acc);
}
ok('el operario entra con enlace + PIN y solo ve su parte diario (nada más)');

r = gas.llamar(sd, 'guardarParte', { dr, fecha: hoy, horas: '8', trabajo: 'Alicatado de la ducha', fotos: [jpg, jpg] });
assert.ok(r.ok, JSON.stringify(r));
const fotos = Object.values(estado.archivos).filter((a) => a.nombre && a.nombre.startsWith(dr + '_' + hoy + '_Daverson_'));
assert.strictEqual(fotos.length, 2);
assert.ok(fotos.some((f) => f.nombre === dr + '_' + hoy + '_Daverson_1.jpg'));
assert.strictEqual(gas.leer_('produccion', 'Partes').slice(-1)[0].horas, '');
assert.strictEqual(gas.llamar(sd, 'guardarParte', { dr, fecha: hoy, horas: '2', trabajo: 'Cierre sin fotos', cierre: true, fotos: [jpg] }).codigo, 'DATOS');
assert.strictEqual(gas.llamar(sd, 'guardarParte', { dr, fecha: hoy, horas: '2', trabajo: 'Foto falsa', fotos: [Buffer.from('<html>' + ' '.repeat(200)).toString('base64')] }).codigo, 'DATOS');
ok('parte diario con fotos en la carpeta de la obra (DR_fecha_nombre_n.jpg); las horas ya no se escriben (salen del fichaje); fotos validadas');

r = gas.llamar(sd, 'pedirVacaciones', { tipo: 'Vacaciones', desde: '2027-01-11', hasta: '2027-01-15', motivo: 'Viaje' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.dias, 5);
const idVac = r.datos.id;
const mis = gas.llamar(sd, 'misPartes', {}).datos;
assert.strictEqual(mis.partes.length, 1); assert.strictEqual(mis.vacaciones[0].estado, 'Pendiente');
ok('pide 5 días de vacaciones (laborables) y los ve como Pendiente');

console.log('Edson: equipo');
const se = entrar('U03');
r = gas.llamar(se, 'inicio', {});
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['compra', 'revisarPartes', 'agenda', 'ejecucion', 'personal']);
const cfg = gas.leer_('admin', 'Config');
gas.actualizarFila_('admin', 'Config', gas.leer_('admin', 'Config').find((x) => x.clave === 'Etapa del Edson')._fila, { valor: '2' });
r = gas.llamar(se, 'inicio', {});
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['compra', 'revisarPartes', 'agenda', 'ejecucion', 'equipo', 'parte', 'personal']);
ok('el Edson va paso a paso: etapa 1 solo compras; con "Etapa del Edson" = 2 ve también equipo y su parte');
// Parte de AYER de Daverson con fichaje 07:30–18:00 (10,5 h; sin pausas fijas en Config): cuentan 8 h hasta que el Edson apruebe las extra
const ayerX = gas.sumarDias_(hoy, -1);
r = gas.llamar(sd, 'guardarParte', { dr, fecha: ayerX, trabajo: 'Rejuntado del baño', fotos: [] });
assert.ok(r.ok, JSON.stringify(r));
const fichaje = (tipo, hh) => gas.anadir_('admin', 'Jornada', { id: 'JR-T' + tipo, usuario: 'U06', nombre: 'Daverson', fecha: gas.parseISO_(ayerX), tipo,
  hora: gas.Utilities.parseDate(ayerX + ' ' + hh, 'Europe/Madrid', 'yyyy-MM-dd HH:mm'), registradoPor: 'U06', momento: new Date() });
fichaje('Entrada', '07:30'); fichaje('Salida', '18:00');
r = gas.llamar(se, 'equipo', {});
assert.ok(r.ok, JSON.stringify(r));
assert.ok(r.datos.operarios.find((o) => o.nombre === 'Daverson').hoy);
assert.strictEqual(r.datos.obras.find((o) => o.dr === dr).horasReal, 8);
ok('las horas del parte salen del fichaje: 10,5 h fichadas cuentan 8 (jornada) sin aprobar las extra');
r = gas.llamar(se, 'partesRecientes', {});
assert.ok(r.ok && r.datos.partes.some((p) => p.nombre === 'Daverson'), JSON.stringify(r).slice(0, 300));
assert.strictEqual(gas.llamar(sd, 'partesRecientes', {}).codigo, 'SIN_PERMISO');
ok('el Edson ve en «Revisar partes» los partes de los últimos días; el operario no');
// 0.9.65: las horas extra las aprueban la Isa y Fernando; el Edson ya no
const siX = entrar('U04');
assert.strictEqual(gas.llamar(se, 'horasExtra', {}).codigo, 'SIN_PERMISO');
assert.strictEqual(gas.llamar(se, 'decidirExtra', { usuario: 'U06', iso: ayerX, decision: 'Aprobada' }).codigo, 'SIN_PERMISO');
r = gas.llamar(siX, 'horasExtra', {});
assert.ok(r.ok, JSON.stringify(r));
const hx = r.datos.dias.find((x) => x.nombre === 'Daverson');
assert.ok(hx && hx.extra === 2 && hx.decision === '');   // 0.9.99: 2,5 h de más → 2 h enteras
assert.strictEqual(gas.llamar(sd, 'horasExtra', {}).codigo, 'SIN_PERMISO');
r = gas.llamar(siX, 'decidirExtra', { usuario: 'U06', iso: ayerX, decision: 'Aprobada' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar(se, 'equipo', {}).datos.obras.find((o) => o.dr === dr).horasReal, 10);
ok('la Isa ve las horas de más y, si las aprueba, cuentan (ni el Edson ni el operario pueden aprobarlas)');
// la Isa no aprueba las suyas
['Entrada', 'Salida'].forEach((tipo, i) => gas.anadir_('admin', 'Jornada', { id: 'JR-TI' + tipo, usuario: 'U04', nombre: 'Isa', fecha: gas.parseISO_(ayerX), tipo,
  hora: gas.Utilities.parseDate(ayerX + ' ' + (i ? '19:00' : '08:00'), 'Europe/Madrid', 'yyyy-MM-dd HH:mm'), registradoPor: 'U04', momento: new Date() }));
assert.ok(!gas.llamar(siX, 'horasExtra', {}).datos.dias.some((x) => x.usuario === 'U04'), 'la Isa no debe ver las suyas');
assert.strictEqual(gas.llamar(siX, 'decidirExtra', { usuario: 'U04', iso: ayerX, decision: 'Aprobada' }).codigo, 'SIN_PERMISO');
ok('las horas extra de la Isa solo las aprueba Fernando');
estado.email = FERNANDO;
r = gas.llamar({}, 'panel', { forzar: true });
estado.email = '';
assert.ok(r.ok, JSON.stringify(r));
assert.ok(JSON.stringify(r.datos).includes('Isa: 3 h extra'), 'Fernando debe ver las horas extra sin aprobar en Hoy necesita acción');
assert.ok(!JSON.stringify(r.datos).includes('Daverson: 2,5 h extra'), 'las ya aprobadas no salen');
ok('las horas extra sin aprobar salen a Fernando en «Hoy necesita acción»');
// 0.9.54: las horas extra de la responsable técnica (U02) solo las ve y aprueba Fernando
['Entrada', 'Salida'].forEach((tipo, i) => gas.anadir_('admin', 'Jornada', { id: 'JR-TT' + tipo, usuario: 'U02', nombre: 'Fabíola', fecha: gas.parseISO_(ayerX), tipo,
  hora: gas.Utilities.parseDate(ayerX + ' ' + (i ? '19:00' : '08:00'), 'Europe/Madrid', 'yyyy-MM-dd HH:mm'), registradoPor: 'U02', momento: new Date() }));
assert.ok(!gas.llamar(siX, 'horasExtra', {}).datos.dias.some((x) => x.usuario === 'U02'), 'la Isa no debe ver las de la técnica');
assert.strictEqual(gas.llamar(siX, 'decidirExtra', { usuario: 'U02', iso: ayerX, decision: 'Aprobada' }).codigo, 'SIN_PERMISO');
estado.email = FERNANDO;
assert.ok(gas.llamar({}, 'horasExtra', {}).datos.dias.some((x) => x.usuario === 'U02'), 'Fernando sí las ve');
r = gas.llamar({}, 'decidirExtra', { usuario: 'U02', iso: ayerX, decision: 'Aprobada' });
assert.ok(r.ok, JSON.stringify(r));
estado.email = '';
ok('las horas extra de la responsable técnica solo las ve y las aprueba Fernando');
r = gas.llamar(se, 'decidirVacaciones', { id: idVac, aprobar: true });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar(se, 'decidirVacaciones', { id: idVac, aprobar: false }).codigo, 'DATOS');
r = gas.llamar(se, 'pedirVacaciones', { tipo: 'Médico', desde: '2027-01-20' });
assert.strictEqual(gas.llamar(se, 'decidirVacaciones', { id: r.datos.id, aprobar: true }).codigo, 'SIN_PERMISO');
ok('el Edson ve quién ha enviado parte y las horas por obra; aprueba días, pero no los suyos');

const filaEtapa = gas.leer_('admin', 'Config').find((x) => x.clave === 'Etapa del Edson');
gas.actualizarFila_('admin', 'Config', filaEtapa._fila, { valor: '3' });
r = gas.llamar(se, 'inicio', {});
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['compra', 'revisarPartes', 'agenda', 'ejecucion', 'equipo', 'parte', 'obras', 'personal']);
r = gas.llamar(se, 'obras', {});
assert.ok(r.ok, JSON.stringify(r));
const ob = r.datos.obras.find((x) => x.dr === dr);
assert.strictEqual(ob.presupuesto, undefined); assert.strictEqual(ob.costePrev, undefined);
assert.ok(typeof ob.gasto === 'number');
r = gas.llamar(se, 'avanceObra', { dr, avance: '45', estado: gas.listas_().estadoObra[1] });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.num_(gas.leer_('ventas', 'Obras').find((x) => x.dr === dr).avance), 45);
assert.strictEqual(gas.llamar(se, 'guardarObra', { dr, cliente: 'X', estado: gas.listas_().estadoObra[1] }).codigo, 'SIN_PERMISO');
assert.strictEqual(gas.llamar(se, 'avanceObra', { dr, avance: '150', estado: gas.listas_().estadoObra[1] }).codigo, 'DATOS');
ok('etapa 3: el Edson pone avance y estado y ve el gasto hasta hoy, sin precio de venta ni datos del cliente editables');

console.log('Isa: RRHH y listo para facturar');
const si = entrar('U04');
r = gas.llamar(si, 'rrhh', {});
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.personas.find((p) => p.nombre === 'Daverson').saldo.disfrutadas, 0); // aprobadas para 2027
assert.ok(r.datos.vacaciones.some((v) => v.id === idVac && v.estado === 'Aprobada'));
assert.strictEqual(r.datos.listos.length, 0);
r = gas.llamar(sd, 'guardarParte', { dr, fecha: hoy, horas: '4', trabajo: 'Baño terminado y limpio', cierre: true, fotos: [jpg, jpg, jpg] });
assert.ok(r.ok, JSON.stringify(r));
const idCierre = r.datos.id;
assert.strictEqual(gas.llamar(si, 'finanzas', {}).datos.listos.length, 0, 'sin validar del Edson no se factura');
assert.strictEqual(gas.llamar(si, 'facturaPreparada', { id: idCierre }).codigo, 'DATOS');
assert.strictEqual(gas.llamar(si, 'validarCierre', { id: idCierre, validar: true }).codigo, 'SIN_PERMISO');
assert.strictEqual(gas.llamar(sd, 'validarCierre', { id: idCierre, validar: true }).codigo, 'SIN_PERMISO');
estado.email = FERNANDO;
assert.ok(gas.llamar({}, 'panel', {}).datos.accion.some((a) => a.persona === 'Edson' && /por validar/.test(a.texto)));
assert.strictEqual(gas.llamar(se, 'cierres', {}).datos.cierres.length, 1);
r = gas.llamar(se, 'validarCierre', { id: idCierre, validar: true });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar(se, 'cierres', {}).datos.cierres.length, 0);
r = gas.llamar(si, 'finanzas', {});
assert.strictEqual(r.datos.listos.length, 1);
estado.email = FERNANDO;
assert.ok(gas.llamar({}, 'panel', {}).datos.accion.some((a) => /lista para facturar/.test(a.texto)));
r = gas.llamar(si, 'facturaPreparada', { id: idCierre });
assert.ok(r.ok);
assert.strictEqual(gas.llamar(si, 'finanzas', {}).datos.listos.length, 0);
ok('parte de cierre con fotos → lo valida el Edson (solo él o Fernando) → "listo para facturar" en Cobros y pagos de la Isa → borrador preparado');
// 0.9.55: «Falta algo» obliga a escribir qué falta; el operario lo ve en sus partes y Fernando en el panel
r = gas.llamar(sd, 'guardarParte', { dr, fecha: hoy, trabajo: 'Creo que ya está todo', cierre: true, fotos: [jpg, jpg] });
assert.ok(r.ok, JSON.stringify(r));
const idCierre2 = r.datos.id;
assert.strictEqual(gas.llamar(se, 'validarCierre', { id: idCierre2, validar: false }).codigo, 'DATOS');
r = gas.llamar(se, 'validarCierre', { id: idCierre2, validar: false, falta: 'Falta sellar la mampara del baño 2' });
assert.ok(r.ok, JSON.stringify(r));
assert.ok(/sellar la mampara/.test(gas.llamar(sd, 'misPartes', {}).datos.partes.find((p) => p.id === idCierre2).falta));
estado.email = FERNANDO;
assert.ok(gas.llamar({}, 'panel', { fresco: true }).datos.accion.some((a) => /rechazado · falta: Falta sellar/.test(a.texto)));
estado.email = '';
ok('«Falta algo» pide qué falta: lo ve el operario en sus partes y Fernando en Hoy necesita acción');

console.log('Registro de jornada');
r = gas.llamar(sd, 'fichar', { tipo: 'Salida' });
assert.strictEqual(r.codigo, 'DATOS');
r = gas.llamar(sd, 'fichar', { tipo: 'Entrada' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar(sd, 'fichar', { tipo: 'Entrada' }).codigo, 'DATOS');
assert.strictEqual(gas.llamar(sd, 'fichar', { tipo: 'Vuelta' }).codigo, 'DATOS');
assert.ok(gas.llamar(sd, 'fichar', { tipo: 'Pausa' }).ok);
assert.ok(gas.llamar(sd, 'miJornada', {}).datos.hoy.enPausa);
assert.strictEqual(gas.llamar(sd, 'fichar', { tipo: 'Salida' }).codigo, 'DATOS', 'en pausa no puede fichar la salida');
assert.ok(gas.llamar(sd, 'fichar', { tipo: 'Vuelta' }).ok);
r = gas.llamar(sd, 'fichar', { tipo: 'Salida' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar(sd, 'fichar', { tipo: 'Salida' }).codigo, 'DATOS');
let mj = gas.llamar(sd, 'miJornada', {}).datos;
assert.ok(mj.hoy.entrada && mj.hoy.salida);
assert.strictEqual(gas.llamar(sd, 'jornadaEquipo', {}).codigo, 'SIN_PERMISO');
assert.strictEqual(gas.llamar(sd, 'corregirJornada', {}).codigo, 'SIN_PERMISO');
ok('el operario ficha entrada y salida (hora del servidor); no puede fichar dos veces ni ver ni corregir a otros');

const ayer = gas.sumarDias_(hoy, -1);
assert.strictEqual(gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: ayer, tipo: 'Entrada', hora: '08:00', motivo: '' }).codigo, 'DATOS');
r = gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: ayer, tipo: 'Entrada', hora: '08:00', motivo: 'Se olvidó de fichar; confirmado con el Edson' });
assert.ok(r.ok, JSON.stringify(r));
r = gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: ayer, tipo: 'Salida', hora: '16:30', motivo: 'Se olvidó de fichar; confirmado con el Edson' });
assert.ok(r.ok);
const antes = gas.leer_('admin', 'Jornada').length;
r = gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: ayer, tipo: 'Salida', hora: '17:00', motivo: 'Error al corregir: salió a las 17:00' });
assert.ok(r.ok);
assert.strictEqual(gas.leer_('admin', 'Jornada').length, antes + 1, 'la corrección se añade, no se borra nada');
// 0.9.70: pausa no fichada en una sola corrección (salida y vuelta)
assert.strictEqual(gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: gas.sumarDias_(hoy, -3), tipo: 'PausaCompleta', hora: '15:00', horaFin: '14:00', motivo: 'Pausa no fichada' }).codigo, 'DATOS');
const antesP = gas.leer_('admin', 'Jornada').length;
r = gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: gas.sumarDias_(hoy, -3), tipo: 'PausaCompleta', hora: '14:00', horaFin: '15:00', motivo: 'Pausa no fichada; confirmado con el Edson' });
assert.ok(r.ok, JSON.stringify(r)); assert.strictEqual(r.datos.ids.length, 2);
assert.strictEqual(gas.leer_('admin', 'Jornada').length, antesP + 2);
ok('la Isa corrige una pausa no fichada en una sola vez (salida y vuelta, un motivo)');
const je = gas.llamar(si, 'jornadaEquipo', { mes: ayer.slice(0, 7) }).datos;
const diaAyer = je.dias.find((x) => x.iso === ayer && x.nombre === 'Daverson');
assert.strictEqual(diaAyer.entrada, '08:00'); assert.strictEqual(diaAyer.salida, '17:00'); assert.strictEqual(diaAyer.horas, 9); assert.ok(diaAyer.corregido);
assert.ok(gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: ayer, tipo: 'Pausa', hora: '13:30', motivo: 'Se olvidó de fichar la comida' }).ok);
assert.ok(gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: ayer, tipo: 'Vuelta', hora: '14:30', motivo: 'Se olvidó de fichar la comida' }).ok);
const dia2 = gas.llamar(si, 'jornadaEquipo', { mes: ayer.slice(0, 7) }).datos.dias.find((x) => x.iso === ayer && x.nombre === 'Daverson');
assert.strictEqual(dia2.horas, 8); assert.strictEqual(dia2.pausas, '13:30–14:30');
ok('pausa para comer: no cuenta como trabajada; la Isa puede añadir una pausa olvidada (9 h - 1 h = 8 h)');
// Comida fija de Config: si no se ficha la pausa, se descuenta sola (menos a quien esté en la lista de excepciones)
gas.asegurarConfigRrhh_();
const filaCf = gas.leer_('admin', 'Config').find((x) => x.clave === 'Comida fija (hh:mm-hh:mm)');
gas.actualizarFila_('admin', 'Config', filaCf._fila, { valor: '10:00-10:30, 14:00-15:30' });
const dosDias = gas.sumarDias_(hoy, -2);
['Entrada|08:00', 'Salida|18:00'].forEach((t) => assert.ok(gas.llamar(si, 'corregirJornada', { usuario: 'U06', fecha: dosDias, tipo: t.split('|')[0], hora: t.split('|')[1], motivo: 'Prueba de comida fija' }).ok));
const d3 = gas.llamar(si, 'jornadaEquipo', { mes: dosDias.slice(0, 7) }).datos.dias.find((x) => x.iso === dosDias && x.usuario === 'U06');
assert.strictEqual(d3.horas, 8); assert.ok(/fija/.test(d3.pausas));
assert.ok(gas.llamar(si, 'jornadaEquipo', { mes: dosDias.slice(0, 7) }).datos.revisar.some((x) => x.iso === dosDias && /fijas/.test(x.motivo)));
ok('pausas fijas 10:00-10:30 y 14:00-15:30: de 8:00 a 18:00 sin fichar la pausa salen 8 h; si se ficha la pausa, cuenta la fichada');
ok('la Isa ve el registro del mes y añade correcciones con motivo; el original se queda en la hoja');

// 0.9.35: el Edson ve las fotos del parte dentro de la app (sin permisos de Drive); el operario no puede pedirlas
{
  const idFoto = fotos[0].id;
  const rf = gas.llamar(se, 'verFoto', { id: idFoto });
  assert.ok(rf.ok, JSON.stringify(rf)); assert.ok(rf.datos.b64.length > 10 && /^image\//.test(rf.datos.tipo));
  assert.strictEqual(gas.llamar(se, 'verFoto', { id: 'zzzzzzzzzzzzzzzzzzzzzzzz' }).codigo, 'NO_EXISTE');
  assert.strictEqual(gas.llamar(sd, 'verFoto', { id: idFoto }).codigo, 'SIN_PERMISO');
  ok('el Edson abre las fotos del parte dentro de la app; el operario no; solo fotos apuntadas en partes o compras');
}
// 0.9.39: el operario apunta él mismo un fichaje olvidado (con motivo); a la Isa le sale para revisar
{
  const tres = gas.sumarDias_(hoy, -3);
  assert.strictEqual(gas.llamar(sd, 'olvideFichar', { fecha: tres, tipo: 'Entrada', hora: '08:00', motivo: '' }).codigo, 'DATOS');
  assert.strictEqual(gas.llamar(sd, 'olvideFichar', { fecha: gas.sumarDias_(hoy, -10), tipo: 'Entrada', hora: '08:00', motivo: 'Me quedé sin batería' }).codigo, 'DATOS');
  let r2 = gas.llamar(sd, 'olvideFichar', { fecha: tres, tipo: 'Entrada', hora: '08:00', motivo: 'Me quedé sin batería' });
  assert.ok(r2.ok, JSON.stringify(r2));
  r2 = gas.llamar(sd, 'olvideFichar', { fecha: tres, tipo: 'Salida', hora: '16:00', motivo: 'Me quedé sin batería' });
  assert.ok(r2.ok, JSON.stringify(r2));
  const fila = gas.leer_('admin', 'Jornada').slice(-1)[0];
  assert.ok(fila.usuario === 'U06' && fila.registradoPor === 'U06' && /^Olvido \(lo apunta él\)/.test(fila.motivo));
  const je2 = gas.llamar(si, 'jornadaEquipo', { mes: tres.slice(0, 7) }).datos;
  assert.ok(je2.revisar.some((x) => x.iso === tres && x.nombre === 'Daverson' && /él mismo/.test(x.motivo)));
  ok('«Me olvidé de fichar»: el operario apunta la hora con motivo (máx. 7 días atrás) y a la Isa le sale para revisar');
}
console.log('\nTODO CORRECTO: ' + n + ' comprobaciones.');
