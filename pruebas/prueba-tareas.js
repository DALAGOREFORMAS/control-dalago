/* Pruebas: tareas del día (el Edson marca qué partidas le tocan a cada operario y se comprueba con su parte). */
const assert = require('assert');
const fs = require('fs');
const { crearEntorno } = require('./simulador-gas');
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar(); gas.OCULTAR_EJEMPLOS = true;
let n = 0; const ok = (t) => { n++; console.log('  ✓ ' + t); };
const FIRM = fs.readFileSync(__dirname + '/datos/presupuesto-firmado.txt', 'utf8');
const EJEC = fs.readFileSync(__dirname + '/datos/lista-ejecucion.txt', 'utf8');
const dr = gas.llamar({}, 'guardarObra', { cliente: 'Prueba', direccion: 'x', barrio: 'Santa Pola', tipo: 'Baños', estado: 'En curso' }).datos.dr;
const prop = gas.llamar({}, 'leerPartidas', { dr, textoFirmado: FIRM, textoEjecucion: EJEC }).datos.partidas;
assert.ok(gas.llamar({}, 'guardarPartidas', { dr, partidas: prop }).ok);
['U05', 'U06'].forEach((id) => gas.actualizarFila_('admin', 'Usuarios', gas.leer_('admin', 'Usuarios').find((x) => x.id === id)._fila, { activo: 'Sí' }));
gas.CacheService.getScriptCache().remove('USUARIOS');
const hoy = gas.iso_(new Date()), ayer = gas.sumarDias_(hoy, -1), manana = gas.sumarDias_(hoy, 1);
assert.ok(gas.llamar({}, 'asignarAgenda', { usuario: 'U05', dr, desde: ayer, hasta: manana }).ok);

let r = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: hoy });
assert.ok(r.ok, JSON.stringify(r)); assert.ok(r.datos.partidas.length >= 10 && r.datos.tareas.length === 0);
assert.ok(r.datos.partidas.every((p) => p.importe === undefined && p.peso === undefined), 'sin precios');
ok('el Edson abre lo pendiente de la obra para un día (sin precios)');
const a = r.datos.partidas[0].codigo, b = r.datos.partidas[1].codigo;
r = gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: hoy, tareas: [{ codigo: a, objetivo: 50 }, { codigo: b }, { descripcion: 'Recoger escombro' }] });
assert.ok(r.ok, JSON.stringify(r)); assert.strictEqual(r.datos.anadidas, 3);
assert.ok(!gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: hoy, tareas: [{ codigo: a, objetivo: 33 }] }).ok, '% raro');
assert.ok(!gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: hoy, tareas: [{ codigo: 'ZZ.99' }] }).ok, 'partida que no existe');
// guardar otra vez lo mismo no duplica; quitar una la archiva
r = gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: hoy, tareas: [{ codigo: a, objetivo: 50 }, { descripcion: 'Recoger escombro' }] });
assert.strictEqual(r.datos.anadidas, 0); assert.strictEqual(r.datos.quitadas, 1);
const filas = gas.leer_('produccion', 'Tareas');
assert.strictEqual(filas.length, 3); assert.strictEqual(filas.filter((x) => x.archivado === 'Sí').length, 1);
assert.ok(gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: manana, tareas: [{ descripcion: 'Rematar juntas' }] }).ok);
ok('guarda la lista del día: partidas con "hasta qué %", tareas a mano; quitar = archivar, sin duplicar');

// la agenda lo enseña en la casilla, todo "para hoy" / "previsto"
let ag = gas.llamar({}, 'agenda', {}).datos;
const fila5 = ag.filas.find((f) => f.id === 'U05');
const k = ag.dias.findIndex((d) => d.iso === hoy);
if (k >= 0 && !ag.dias[k].festivo) {
  const t = fila5.celdas[k].obras[0].tareas;
  assert.strictEqual(t.length, 2); assert.ok(t.every((x) => x.estado === 'hoy'));
  ok('la agenda del equipo enseña las tareas en la casilla del día');
}
// el operario las ve en su móvil y en el parte
const enl = gas.llamar({}, 'crearEnlace', { id: 'U05' }).datos; estado.email = '';
const op = { s: gas.entrar(enl.url.split('?u=')[1], enl.pin).datos.s };
const mi = gas.llamar(op, 'miAgenda', {}).datos;
const dHoy = mi.dias.find((d) => d.hoy);
if (dHoy && !dHoy.festivo) assert.strictEqual(dHoy.obras[0].tareas.length, 2);
const pp = gas.llamar(op, 'partidasParte', { dr }).datos;
assert.strictEqual(pp.partidas.find((p) => p.codigo === a).previsto, 50);
assert.strictEqual(pp.tareasLibres.length, 1); assert.strictEqual(pp.tareasLibres[0].descripcion, 'Recoger escombro');
ok('el operario ve en "Mi semana" y en el parte lo que le toca hoy (★ y "hasta 50 %")');
// 0.9.56: la casilla «Hecho» se guarda al momento (solo sus tareas de hoy)
let mt = gas.llamar(op, 'marcarTarea', { id: pp.tareasLibres[0].id, hecho: true });
assert.ok(mt.ok, JSON.stringify(mt));
assert.strictEqual(gas.leer_('produccion', 'Tareas').find((x) => x.id === pp.tareasLibres[0].id).resultado, 'Hecho');
assert.strictEqual(gas.llamar(op, 'partidasParte', { dr }).datos.tareasLibres[0].resultado, 'Hecho');
mt = gas.llamar(op, 'marcarTarea', { id: pp.tareasLibres[0].id, hecho: false });
assert.strictEqual(gas.leer_('produccion', 'Tareas').find((x) => x.id === pp.tareasLibres[0].id).resultado, '');
assert.strictEqual(gas.llamar(op, 'marcarTarea', { id: 'TA-999999', hecho: true }).codigo, 'NO_EXISTE');
ok('el operario marca la casilla de una tarea y se guarda al momento; no puede marcar las de otros');
assert.ok(!gas.llamar(op, 'tareasDia', { usuario: 'U05', dr, dia: hoy }).ok && !gas.llamar(op, 'guardarTareas', { usuario: 'U05', dr, dia: hoy, tareas: [] }).ok);
ok('el operario no puede ver ni cambiar las tareas de otros');

// manda el parte: la partida solo al 25 % (se queda corto) y la tarea a mano "Hecho"
r = gas.llamar(op, 'guardarParte', { dr, fecha: hoy, horas: '8', trabajo: 'Picado y escombro', avances: [{ codigo: a, porcentaje: 25 }],
  tareas: [{ id: pp.tareasLibres[0].id, resultado: 'Hecho' }] });
assert.ok(r.ok, JSON.stringify(r));
estado.email = F;
let ev = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: hoy }).datos.tareas;
assert.strictEqual(ev.find((t) => t.codigo === a).estado, 'corto');
assert.strictEqual(ev.find((t) => !t.codigo).estado, 'hecho');
ok('con el parte: se quedó corto en la partida (25 % de 50 %) y la tarea a mano, hecha');
ev = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: manana }).datos.tareas;
assert.strictEqual(ev[0].estado, 'previsto');
// el Edson rechaza el avance: ya no cuenta → "no lo marcó"
const av = gas.leer_('produccion', 'Avances').find((x) => x.codigo === a);
assert.ok(gas.llamar({}, 'validarAvance', { ids: [av.id], validar: false }).ok);
ev = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: hoy }).datos.tareas;
assert.strictEqual(ev.find((t) => t.codigo === a).estado, 'no');
ok('si el Edson rechaza el avance, la tarea sale en rojo');
console.log('TODO CORRECTO: tareas del día (' + n + ' comprobaciones).');

// 0.9.21: cambiar la obra de un día ya asignado
{
  estado.email = F;
  const dr2 = gas.llamar({}, 'guardarObra', { cliente: 'Otra', direccion: 'y', barrio: 'Elche', tipo: 'Cocina', estado: 'En curso' }).datos.dr;
  const ag = gas.leer_('produccion', 'Agenda').find((x) => x.usuario === 'U05' && x.archivado !== 'Sí' && gas.iso_(x.desde) <= hoy && gas.iso_(x.hasta) >= hoy);
  let r = gas.llamar({}, 'cambiarAgenda', { id: ag.id, dia: hoy, dr: dr2, nota: 'Lleva la furgoneta' });
  assert.ok(r.ok, JSON.stringify(r));
  const act = gas.leer_('produccion', 'Agenda').filter((x) => x.usuario === 'U05' && x.archivado !== 'Sí');
  assert.ok(act.some((x) => x.dr === dr2 && gas.iso_(x.desde) === hoy && gas.iso_(x.hasta) === hoy && x.nota === 'Lleva la furgoneta'));
  assert.ok(act.some((x) => x.dr === dr && gas.iso_(x.hasta) === ayer) && act.some((x) => x.dr === dr && gas.iso_(x.desde) === manana), 'el resto de días sigue igual');
  assert.ok(gas.leer_('produccion', 'Tareas').filter((t) => t.dr === dr && gas.iso_(t.dia) === hoy).every((t) => t.archivado === 'Sí'), 'tareas del día archivadas');
  console.log('  ✓ cambiar la obra (y la nota) de un día: el resto se queda, las tareas viejas se archivan');
}

// 0.9.23: aviso fijo de herramientas para los operarios
{
  const enl2 = gas.llamar({}, 'crearEnlace', { id: 'U06' }).datos; estado.email = '';
  const op2 = { s: gas.entrar(enl2.url.split('?u=')[1], enl2.pin).datos.s };
  assert.ok(/herramientas/.test(gas.llamar(op2, 'miAgenda', {}).datos.aviso));
  assert.ok(/herramientas/.test(gas.llamar(op2, 'partidasParte', { dr }).datos.aviso));
  console.log('  ✓ el aviso de las herramientas sale en "Mi semana" y en el parte');
}

// 0.9.25: el Edson ve cuánto vale cada partida en jornadas (sin euros) para saber si el día se paga
{
  estado.email = F;
  const td = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: manana }).datos;
  assert.ok(td.partidas.every((p) => typeof p.jornadas === 'number' && p.importe === undefined));
  const p0 = td.partidas[0], imp = gas.partidasDe_(dr).find((x) => x.codigo === p0.codigo).importe;
  assert.strictEqual(p0.jornadas, Math.round(imp / 350 * 100) / 100);
  console.log('  ✓ cada partida dice cuántas jornadas vale (importe ÷ 350 € de Config), sin enseñar euros');
}

// 0.9.26: material por partida: la agenda solo cuenta la mano de obra
{
  estado.email = F;
  const p0 = gas.partidasDe_(dr)[0];
  assert.ok(!gas.llamar({}, 'guardarMaterialPartida', { dr, materiales: [{ codigo: p0.codigo, material: p0.importe + 1 }] }).ok, 'no más que el importe');
  const r = gas.llamar({}, 'guardarMaterialPartida', { dr, materiales: [{ codigo: p0.codigo, material: p0.importe / 2 }] });
  assert.ok(r.ok && r.datos.cambios === 1, JSON.stringify(r));
  assert.strictEqual(gas.llamar({}, 'presupuestoObra', { dr }).datos.partidas.find((p) => p.codigo === p0.codigo).material, Math.round(p0.importe / 2 * 100) / 100);
  const td = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: manana }).datos.partidas.find((p) => p.codigo === p0.codigo);
  if (td) assert.strictEqual(td.jornadas, Math.round((p0.importe - Math.round(p0.importe / 2 * 100) / 100) / 350 * 100) / 100);
  estado.email = '';
  const enlE = gas.llamar({}, 'crearEnlace', { id: 'U03' }); estado.email = F;
  console.log('  ✓ material por partida (solo Fernando): la barra "¿paga el día?" cuenta solo la mano de obra');
}

// 0.9.35: la misma partida para dos operarios el mismo día; cada uno ve con quién la comparte
{
  estado.email = F;
  gas.llamar({}, 'asignarAgenda', { usuario: 'U05', dr, desde: hoy, hasta: hoy });
  gas.llamar({}, 'asignarAgenda', { usuario: 'U06', dr, desde: hoy, hasta: hoy });
  const r50 = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: hoy }).datos;
  assert.ok(gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: hoy, tareas: [{ codigo: r50.partidas[0].codigo }] }).ok);
  const r6 = gas.llamar({}, 'tareasDia', { usuario: 'U06', dr, dia: hoy }).datos;
  const comp = r6.partidas.find((p) => p.conOtros.length);
  assert.ok(comp, 'U06 ve que una partida ya la tiene otro');
  const g6 = gas.llamar({}, 'guardarTareas', { usuario: 'U06', dr, dia: hoy, tareas: [{ codigo: comp.codigo }] });
  assert.ok(g6.ok, JSON.stringify(g6));
  const r5 = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: hoy }).datos;
  assert.ok(r5.partidas.find((p) => p.codigo === comp.codigo).conOtros.length === 1, 'U05 ve que la comparte');
  ok('la misma partida se asigna a dos operarios el mismo día y cada uno ve con quién la comparte');
}


// 0.9.71: revisión del día anterior (para Fernando)
{
  const pb = gas.leer_('produccion', 'Partidas').find((x) => x.dr === dr && x.codigo === b);
  gas.anadir_('produccion', 'Avances', { id: 'AV-T71', fecha: gas.parseISO_(hoy), parte: 'PT-X', dr, codigo: b, usuario: 'U06', nombre: 'Daverson',
    porcentaje: 50, anterior: 0, estado: 'Pendiente' });
  gas.anadir_('produccion', 'Partes', { id: 'PT-T71', registro: new Date(), fecha: gas.parseISO_(hoy), dr, usuario: 'U06', nombre: 'Daverson', trabajo: 'x', numFotos: 0, cierre: 'No', archivado: 'No' });
  const rv = gas.revisionDia_(manana);
  assert.ok(rv && rv.dia === hoy, JSON.stringify(rv && rv.dia));
  const dv = rv.filas.find((f) => f.nombre === 'Daverson');
  const esperado = Math.round(gas.num_(pb.importe) * 0.5);
  assert.ok(dv && dv.valor === esperado, JSON.stringify(dv));
  assert.strictEqual(dv.paga, esperado >= 350 ? 'sí' : 'no');
  assert.ok(/falta que el Edson valide/.test(dv.observacion));
  const an = rv.filas.find((f) => f.nombre === 'Antonio');
  assert.ok(an && an.totalTareas >= 1, JSON.stringify(an));
  const pn = gas.llamar({}, 'panel', { fresco: true });
  assert.ok(pn.ok && 'revisionDia' in pn.datos, JSON.stringify(pn).slice(0, 200));
  ok('revisión del día anterior: tareas cumplidas y mano de obra producida frente al mínimo (¿se pagó el día?)');
}
console.log('TODO CORRECTO (revisión): ' + n);

// 0.9.73: % obligatorio en el parte y el Edson valida cada parte
{
  estado.email = '';
  let r2 = gas.llamar(op, 'guardarParte', { dr, fecha: hoy, trabajo: 'Limpieza general', fotos: [] });
  assert.strictEqual(r2.codigo, 'DATOS', 'sin % ni motivo no deja enviar');
  r2 = gas.llamar(op, 'guardarParte', { dr, fecha: hoy, trabajo: 'Limpieza general', fotos: [], sinPartida: 'Llevar material a otra obra' });
  assert.ok(r2.ok, JSON.stringify(r2));
  const pt = gas.leer_('produccion', 'Partes').find((x) => x.id === r2.datos.id);
  assert.ok(/Sin partidas: Llevar material/.test(pt.trabajo));
  ok('el parte pide el % de al menos una partida o decir por qué no se ha tocado ninguna');
  estado.email = F;
  assert.strictEqual(gas.llamar({}, 'revisarParte', { id: pt.id, ok: false, nota: '' }).codigo, 'DATOS');
  assert.ok(gas.llamar({}, 'revisarParte', { id: pt.id, ok: false, nota: 'Trabajó en otra obra' }).ok);
  assert.ok(/^Algo no cuadra: Trabajó/.test(gas.leer_('produccion', 'Partes').find((x) => x.id === pt.id).notaRevision));
  assert.ok(gas.llamar({}, 'revisarParte', { id: pt.id, ok: true }).ok);
  const pt2 = gas.leer_('produccion', 'Partes').find((x) => x.id === pt.id);
  assert.ok(pt2.revisado && !pt2.notaRevision);
  assert.ok(typeof gas.llamar({}, 'pendRevisar', {}).datos.n === 'number');
  assert.strictEqual(gas.llamar(op, 'revisarParte', { id: pt.id, ok: true }).codigo, 'SIN_PERMISO');
  ok('el Edson valida el parte o dice qué no cuadra (nota obligatoria); contador en Inicio; el operario no puede');
}

// 0.9.74: trabajos extra
{
  estado.email = '';
  let r3 = gas.llamar(op, 'guardarParte', { dr, fecha: hoy, trabajo: 'Remates varios', fotos: [], extra: 'El cliente pidió mover un enchufe' });
  assert.ok(r3.ok && r3.datos.extra, JSON.stringify(r3));
  estado.email = F;
  const ex = gas.llamar({}, 'extras', {}).datos.extras.find((x) => /mover un enchufe/.test(x.descripcion));
  assert.ok(ex && ex.estado === 'Pendiente');
  assert.strictEqual(gas.llamar(op, 'decidirExtraObra', { id: ex.id, estado: 'No se cobra' }).codigo, 'SIN_PERMISO');
  assert.ok(gas.llamar({}, 'decidirExtraObra', { id: ex.id, estado: 'Cobrar al cliente', nota: '1 h' }).ok);
  let pn2 = gas.llamar({}, 'panel', { fresco: true }).datos;
  assert.ok(pn2.accion.some((a) => /extra sin confirmar por el cliente/.test(a.texto)));
  assert.ok(gas.llamar({}, 'decidirExtraObra', { id: ex.id, estado: 'Ya está con el cliente' }).ok);
  pn2 = gas.llamar({}, 'panel', { fresco: true }).datos;
  assert.ok(!pn2.accion.some((a) => /trabajo extra para cobrar/.test(a.texto)));
  ok('trabajo extra: lo apunta el operario, el Edson decide si se cobra y a Fernando le sale hasta que lo pasa al cliente');
}

// 0.9.75: valoración mensual de los operarios
{
  estado.email = F;
  const pv = gas.leer_('produccion', 'Partes').filter((x) => x.usuario === 'U05' && !gas.siNo_(x.archivado)).slice(-1)[0];
  assert.ok(pv, 'hay un parte de Antonio');
  let rv = gas.llamar({}, 'revisarParte', { id: pv.id, ok: true, fallos: ['epis', 'basura', 'xx'] });
  assert.ok(rv.ok, JSON.stringify(rv));
  const mes = gas.iso_(pv.fecha).slice(0, 7);
  let vm = gas.llamar({}, 'valoracionMes', { mes }).datos;
  let an = vm.filas.find((f) => f.id === 'U05');
  assert.ok(an && an.fallos === 2 && an.pct !== null && an.ficha > 0 && an.ficha < 100, JSON.stringify(an));
  // falta injustificada: ficha a 0
  assert.ok(gas.llamar({}, 'faltaInjustificada', { usuario: 'U05', fecha: gas.iso_(pv.fecha), nota: 'No vino sin avisar' }).ok);
  an = gas.llamar({}, 'valoracionMes', { mes }).datos.filas.find((f) => f.id === 'U05');
  assert.strictEqual(an.ficha, 0);
  gas.llamar({}, 'quitarValoracion', { id: an.faltas[0].id });
  // reproceso con responsable
  { const ob = gas.leer_('ventas', 'Obras').find((x) => x.dr === dr); gas.actualizarFila_('ventas', 'Obras', ob._fila, { direccion: 'Calle Mayor 1', cliente: ob.cliente || 'Cliente prueba' }); }
  const rp = gas.llamar({}, 'obraRapida', { clase: 'Reproceso', original: dr, que: 'Repasar el rejunte', responsables: ['U05'] });
  assert.ok(rp.ok, JSON.stringify(rp));
  an = gas.llamar({}, 'valoracionMes', { mes: gas.iso_(new Date()).slice(0, 7) }).datos.filas.find((f) => f.id === 'U05');
  assert.ok(an.reprocesos.some((x) => x.dr === rp.datos.dr), JSON.stringify(an.reprocesos));
  assert.ok(an.total <= 200);
  // el Edson no ve euros; el operario ve lo suyo
  const se2 = { s: null };
  estado.email = '';
  assert.strictEqual(gas.llamar(op, 'valoracionMes', {}).codigo, 'SIN_PERMISO');
  const mv = gas.llamar(op, 'miValoracion', {});
  assert.ok(mv.ok && mv.datos.fila, JSON.stringify(mv).slice(0, 200));
  ok('valoración: fallos del día, falta injustificada a 0, reprocesos con responsable, operario ve lo suyo');
}

// 0.9.77: correcciones
{
  estado.email = F;
  const pc = gas.leer_('produccion', 'Partes').filter((x) => x.usuario === 'U05' && !gas.siNo_(x.archivado)).slice(-1)[0];
  assert.ok(gas.llamar({}, 'revisarParte', { id: pc.id, ok: false, nota: 'Rejunte mal hecho en el baño' }).ok);
  estado.email = '';
  let mc = gas.llamar(op, 'misCorrecciones', {}).datos.correcciones;
  assert.ok(mc.length === 1 && /Rejunte/.test(mc[0].nota), JSON.stringify(mc));
  assert.ok(gas.llamar(op, 'responderCorreccion', { id: mc[0].id, accion: 'Entendido' }).ok);
  assert.strictEqual(gas.llamar(op, 'responderCorreccion', { id: mc[0].id, accion: 'Corregido' }).codigo, 'DATOS', 'sin foto no');
  estado.email = F;
  let cs = gas.llamar({}, 'correcciones', {}).datos.correcciones;
  assert.ok(cs.some((c) => c.id === mc[0].id && c.estado === 'Entendido'));
  assert.ok(gas.llamar({}, 'panel', { fresco: true }).datos.accion.some((a) => /corrección del/.test(a.texto)));
  assert.strictEqual(gas.llamar({}, 'cerrarCorreccion', { id: mc[0].id, ok: false, nota: '' }).codigo, 'DATOS');
  assert.ok(gas.llamar({}, 'revisarParte', { id: pc.id, ok: true }).ok, 'validar cierra la corrección');
  cs = gas.llamar({}, 'correcciones', {}).datos.correcciones;
  assert.ok(cs.find((c) => c.id === mc[0].id).estado === 'Cerrado');
  estado.email = '';
  assert.strictEqual(gas.llamar(op, 'misCorrecciones', {}).datos.correcciones.length, 0);
  ok('correcciones: «algo no cuadra» le llega al operario, responde y se cierra al validar');
}

// 0.9.78: visita de obra
{
  estado.email = F;
  assert.strictEqual(gas.llamar({}, 'guardarVisita', { dr, notas: [] }).codigo, 'DATOS');
  const gv = gas.llamar({}, 'guardarVisita', { dr, hora: '15:40', notas: [{ usuario: 'U05', texto: 'Aún en el descanso sin avisar; luego con EPIs poniendo lámparas' }], general: 'Obra limpia' });
  assert.ok(gv.ok && gv.datos.n === 2, JSON.stringify(gv));
  const pr = gas.llamar({}, 'partesRecientes', {}).datos;
  const pa = pr.partes.find((p) => p.nombre === 'Antonio' && p.iso === gas.iso_(new Date()));
  assert.ok(!pa || pa.visitas.length >= 1, 'la visita sale junto al parte de hoy');
  estado.email = '';
  assert.strictEqual(gas.llamar(op, 'guardarVisita', { dr, notas: [{ usuario: 'U05', texto: 'xxx' }] }).codigo, 'SIN_PERMISO');
  ok('visita de obra: el Edson dicta lo que ve y sale junto al parte del operario');
}

// 0.9.79: correcciones visibles para el resto (sin nombre)
{
  estado.email = F;
  const pc2 = gas.leer_('produccion', 'Partes').filter((x) => x.usuario === 'U05' && !gas.siNo_(x.archivado)).slice(-1)[0];
  assert.ok(gas.llamar({}, 'revisarParte', { id: pc2.id, ok: false, nota: 'Falta masillar el techo' }).ok);
  // otro operario (Daverson, U06)
  const enl2 = gas.llamar({}, 'crearEnlace', { id: 'U06' });
  const op2 = { s: gas.entrar(enl2.datos.url.split('?u=')[1], enl2.datos.pin).datos.s };
  estado.email = '';
  const r2 = gas.llamar(op2, 'misCorrecciones', {}).datos;
  assert.ok(r2.correcciones.length === 0 && r2.otras.length === 1, JSON.stringify(r2));
  assert.ok(!JSON.stringify(r2.otras).includes('Antonio'), 'sin nombre');
  assert.strictEqual(gas.llamar(op2, 'responderCorreccion', { id: r2.otras[0].id, accion: 'Entendido' }).codigo, 'DATOS');
  ok('los demás ven lo pendiente de arreglar sin el nombre de quién lo hizo');
}

// 0.9.79: pasar a reproceso
{
  estado.email = F;
  const ab = gas.llamar({}, 'correcciones', {}).datos.correcciones.find((c) => c.estado !== 'Cerrado');
  const rr = gas.llamar({}, 'correccionAReproceso', { id: ab.id, confirmado: true });
  assert.ok(rr.ok && /^DR-/.test(rr.datos.dr), JSON.stringify(rr));
  assert.ok(gas.llamar({}, 'correcciones', {}).datos.correcciones.find((c) => c.id === ab.id).estado === 'Cerrado');
  ok('una corrección sin arreglar pasa a reproceso (con responsable) y se cierra');
}

// 0.9.83: quitar una parte del presupuesto (archiva sus PDF)
{
  estado.email = F;
  const dr = gas.leer_('ventas', 'Obras').find((o) => o.dr && !gas.siNo_(o.archivado)).dr;
  gas.anadir_('ventas', 'Presupuestos', { id: 'PR-T1', dr, tipo: 'firmado|Carpintería', nombre: 'x.pdf', url: 'u', fileId: 'f', subido: new Date(), usuario: 'F', archivado: 'No' });
  const r = gas.llamar({}, 'quitarPartePresupuesto', { dr, grupo: 'carpinteria' });
  assert.ok(r.ok && r.datos.n === 1, JSON.stringify(r));
  assert.ok(gas.siNo_(gas.leer_('ventas', 'Presupuestos').find((x) => x.id === 'PR-T1').archivado));
  estado.email = '';
  assert.strictEqual(gas.llamar(op, 'quitarPartePresupuesto', { dr, grupo: 'Obra' }).ok, false);
  ok('quitar una parte del presupuesto archiva sus PDF (solo Fernando)');
}

// 0.9.85: «Pa», bonificaciones negativas, opcionales fuera y lista con «■»
{
  const F2 = '01 MEDIOS\n\n01.01 Protección\n\nPa 1 424,28 424,28\n\n13.01 Gestión de gremios\n\nUd 1 3.485,60 3.485,60\n\n13.02 Bonificación\n\nUd 1 -3.485,60 -3.485,60\n\n19.01 Opcional tarima\n\nm² 21,65 61,69 1.335,54\n';
  const E2 = '01 MEDIOS AUXILIARES, PROTECCIONES Y SEGURIDAD\n\n■ 01.01 Protección\n\nPa 1\n\n13 GESTIÓN Y COORDINACIÓN\n\n■ 13.01 Gestión de gremios\n';
  const r = gas.unirPartidas_(gas.partidasDePresupuesto_(F2), gas.partidasDeEjecucion_(E2));
  assert.strictEqual(r.partidas.length, 2, JSON.stringify(r));
  assert.strictEqual(r.partidas[0].importe, 424.28);
  assert.strictEqual(r.partidas[1].importe, 0);
  assert.ok(/MEDIOS/.test(r.partidas[0].fase));
  ok('partidas: «Pa», bonificación restada, opcionales fuera y lista con «■»');
}

// 0.9.87: importes juntos al final del bloque (como los deja la conversión de Google)
{
  const T = '01.01 Protección\nTexto\n01.02 Seguridad\nTexto\nPa 1 424,28 424,28 Pa 1 599,14 599,14\nSubtotal capítulo 01 — X 1.023,42\n02.01 Retirada\n02.02 Otra\nm² 54,60 7,43 405,68 m² 10,60 17,53 185,82\n';
  const P = gas.partidasDePresupuesto_(T);
  assert.strictEqual(JSON.stringify(P.map((p) => p.importe)), '[424.28,599.14,405.68,185.82]');
  ok('importes juntos al final del bloque se reparten en orden');
}

// 0.9.88: material propuesto desde la hoja de costes (máximo a pagar)
{
  const C = '01.01 Protección de zonas 424,28 403,07 261,99\n02.01 Retirada de parquet 405,68 385,40 250,51\n';
  const r = gas.materialDeCostes_(C);
  assert.strictEqual(r['01.01'], 261.99); assert.strictEqual(r['02.01'], 250.51);
  const J = '01.01 Protección de zonas\n02.01 Retirada de parquet\n424,28 403,07 261,99 405,68 385,40 250,51\n';
  const r2 = gas.materialDeCostes_(J);
  assert.strictEqual(r2['02.01'], 250.51);
  ok('material propuesto desde la hoja de costes (también con los números juntos)');
}

