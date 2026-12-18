/* Pruebas 0.9.93: panel de ejecución de la obra (cronograma por fases, poner gente, cambiar persona de un día). */
const assert = require('assert');
const fs = require('fs');
const { crearEntorno } = require('./simulador-gas');
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar(); gas.OCULTAR_EJEMPLOS = true;
let n = 0; const ok = (t) => { n++; console.log('  ✓ ' + t); };
const FIRM = fs.readFileSync(__dirname + '/datos/presupuesto-firmado.txt', 'utf8');
const EJEC = fs.readFileSync(__dirname + '/datos/lista-ejecucion.txt', 'utf8');
const hoy = gas.iso_(new Date());
const lunesSig = gas.sumarDias_(gas.lunesDe_(hoy), 7);
const dr = gas.llamar({}, 'guardarObra', { cliente: 'Prueba', direccion: 'x', barrio: 'Santa Pola', tipo: 'Reforma', estado: 'En curso',
  inicio: lunesSig, fin: gas.sumarDias_(lunesSig, 60), horasPrev: 600 }).datos.dr;
const prop = gas.llamar({}, 'leerPartidas', { dr, textoFirmado: FIRM, textoEjecucion: EJEC }).datos.partidas;
assert.ok(gas.llamar({}, 'guardarPartidas', { dr, partidas: prop }).ok);
['U05', 'U06', 'U07'].forEach((id) => { const f = gas.leer_('admin', 'Usuarios').find((x) => x.id === id); if (f) gas.actualizarFila_('admin', 'Usuarios', f._fila, { activo: 'Sí' }); });
gas.CacheService.getScriptCache().remove('USUARIOS');

let r = gas.llamar({}, 'cronograma', { dr });
assert.ok(r.ok, JSON.stringify(r));
const c = r.datos;
assert.ok(c.fases.length >= 2, 'fases');
assert.ok(c.fases.every((f) => f.desde && f.hasta && f.desde >= lunesSig), 'fechas propuestas dentro de la obra');
assert.ok(c.fases[0].desde === lunesSig && c.fases[c.fases.length - 1].hasta <= gas.sumarDias_(lunesSig, 60));
assert.ok(!c.guardado);
assert.ok(!JSON.stringify(c).match(/importe|"material"/i), 'sin euros');
const sumaH = c.fases.reduce((t, f) => t + f.horas, 0);
assert.ok(Math.abs(sumaH - 600) <= c.fases.length, 'horas repartidas: ' + sumaH);
ok('cronograma propuesto: fases en orden entre inicio y fin, con horas y sin euros');

const f0 = c.fases[0];
r = gas.llamar({}, 'guardarCronograma', { dr, fases: c.fases.map((f) => ({ fase: f.fase, desde: f.desde, hasta: f.hasta })) });
assert.ok(r.ok, JSON.stringify(r));
r = gas.llamar({}, 'guardarCronograma', { dr, fases: [{ fase: f0.fase, desde: f0.hasta, hasta: f0.desde }] });
assert.ok(!r.ok, 'fechas al revés');
assert.ok(gas.llamar({}, 'cronograma', { dr }).datos.guardado);
ok('guardar fechas (y no deja fechas al revés)');

r = gas.llamar({}, 'ponerGenteFase', { dr, fase: f0.fase, usuarios: ['U05', 'U06'], desde: lunesSig, hasta: gas.sumarDias_(lunesSig, 8), codigos: f0.partidas.slice(0, 2).map((p) => p.codigo) });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.dias, 7); assert.strictEqual(r.datos.tareas, 2 * 7 * 2);
const ag = gas.leer_('produccion', 'Agenda').filter((a) => a.dr === dr && !gas.siNo_(a.archivado));
assert.strictEqual(ag.length, 2, 'una asignación por persona (el fin de semana de en medio no corta)');
// repetir no duplica
r = gas.llamar({}, 'ponerGenteFase', { dr, fase: f0.fase, usuarios: ['U05'], desde: lunesSig, hasta: gas.sumarDias_(lunesSig, 8), codigos: f0.partidas.slice(0, 2).map((p) => p.codigo) });
assert.strictEqual(r.datos.tareas, 0); assert.strictEqual(r.datos.diasNuevos, 0);
const cr = gas.llamar({}, 'cronograma', { dr, semana: lunesSig }).datos;
assert.strictEqual(cr.fases[0].gente.length, 2);
assert.ok(cr.semana.dias[0].personas.length === 2);
ok('poner gente: agenda y tareas de la fase día a día, sin repetir');

const otro = gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U07') ? 'U07' : null;
if (otro) {
  r = gas.llamar({}, 'cambiarPersonaDia', { dr, dia: lunesSig, de: 'U06', a: otro });
  assert.ok(r.ok, JSON.stringify(r)); assert.strictEqual(r.datos.tareas, 2);
  const dia0 = gas.llamar({}, 'cronograma', { dr, semana: lunesSig }).datos.semana.dias[0].personas.map((p) => p.id).sort();
  assert.strictEqual(JSON.stringify(dia0), JSON.stringify(['U05', otro].sort()));
  const dia1 = gas.llamar({}, 'cronograma', { dr, semana: lunesSig }).datos.semana.dias[1].personas.map((p) => p.id);
  assert.ok(dia1.indexOf('U06') >= 0, 'el resto de días sigue igual');
  assert.ok(gas.leer_('produccion', 'Tareas').filter((t) => t.usuario === 'U06' && gas.iso_(t.dia) === lunesSig && !gas.siNo_(t.archivado)).length === 0);
  ok('cambiar a una persona un día: va otro, con sus tareas; el resto de días no cambia');
}
// un operario no puede
const enl = gas.llamar({}, 'crearEnlace', { id: 'U05' }).datos;
estado.email = '';
const op = { s: gas.entrar(enl.url.split('?u=')[1], enl.pin).datos.s };
assert.ok(!gas.llamar(op, 'cronograma', { dr }).ok);
ok('un operario no ve el panel de ejecución');
// 0.9.94: la técnica solo ve sus obras; «Proyecto terminado»
estado.email = F;
const drT = gas.llamar({}, 'guardarObra', { cliente: 'Terminada SL', direccion: 'x', barrio: 'y', tipo: 'Banco', estado: 'Terminada' }).datos.dr;
gas.actualizarFila_('admin', 'Usuarios', gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U02')._fila, { email: 'proyectos@dalagoreformas.net' });
gas.CacheService.getScriptCache().remove('USUARIOS');
{
  estado.email = 'proyectos@dalagoreformas.net';
  let o = gas.llamar({}, 'obras', {}).datos.obras;
  const t = o.find((x) => x.dr === drT);
  assert.ok(t && t.proyEstado === '' && !t.urgencia, 'la terminada llega con su estado para el aviso');
  assert.ok(o.find((x) => x.dr === dr).proyEstado === '');
  assert.ok(gas.llamar({}, 'terminarProyecto', { dr }).ok);
  o = gas.llamar({}, 'obras', {}).datos.obras;
  assert.strictEqual(o.find((x) => x.dr === dr).proyEstado, 'Terminado');
  assert.ok(gas.llamar({}, 'terminarProyecto', { dr, reabrir: true }).ok);
  assert.strictEqual(gas.llamar({}, 'obras', {}).datos.obras.find((x) => x.dr === dr).proyEstado, 'Entregado al Edson');
  estado.email = F;
  ok('técnica: «Proyecto terminado» y «Reabrir»');
}
// 0.9.95: entregables del proyecto
estado.email = 'proyectos@dalagoreformas.net';
let pr = gas.llamar({}, 'proyecto', { dr }).datos.entregables;
assert.strictEqual(pr.lista.length, 15); assert.strictEqual(pr.total, 0);
let rr = gas.llamar({}, 'guardarEntregables', { dr, lista: [{ n: 1, pct: 100 }, { n: 2, pct: 50, enlace: 'https://drive.google.com/x' }, { n: 15, pct: 0, noAplica: true }] });
assert.ok(rr.ok, JSON.stringify(rr));
assert.strictEqual(rr.datos.total, Math.round(150 / 14));
assert.ok(!gas.llamar({}, 'guardarEntregables', { dr, lista: [{ n: 3, pct: 50, enlace: 'http://malo.com' }] }).ok);
rr = gas.llamar({}, 'guardarEntregables', { dr, lista: [{ n: 1, pct: 100 }] });
assert.strictEqual(gas.leer_('ventas', 'Entregables').filter((e) => e.dr === dr).length, 3, 'no duplica filas');
assert.strictEqual(gas.llamar({}, 'obras', {}).datos.obras.find((x) => x.dr === dr).pctProyecto, Math.round(150 / 14));
estado.email = F;
ok('entregables: 15 puntos con %, «No aplica» no cuenta, sin filas repetidas');
// 0.9.97: «Hoy tienes que hacer» de la técnica
estado.email = F;
gas.llamar({}, 'guardarObra', { dr, cliente: 'Prueba', direccion: 'x', barrio: 'Santa Pola', tipo: 'Reforma', estado: 'Pendiente de inicio', inicio: gas.sumarDias_(hoy, 5), fin: gas.sumarDias_(hoy, 60), horasPrev: 600 });
estado.email = 'proyectos@dalagoreformas.net';
let ht = gas.llamar({}, 'hoyTecnica', {});
assert.ok(ht.ok, JSON.stringify(ht));
assert.ok(ht.datos.lineas.some((x) => x.color === 'rojo' && x.texto.indexOf(dr) >= 0 && /empieza/.test(x.texto)), JSON.stringify(ht.datos));
assert.ok(!ht.datos.lineas.some((x) => x.texto.indexOf(drT) >= 0), 'la terminada no sale');
estado.email = F;
ok('«Hoy tienes que hacer»: obra que empieza pronto con el proyecto a medias y obra terminada por Fernando');
// 0.9.98: peticiones entre el Edson y la técnica
estado.email = F;
const enlEd = gas.llamar({}, 'crearEnlace', { id: 'U03' }).datos;
estado.email = '';
const ED = { s: gas.entrar(enlEd.url.split('?u=')[1], enlEd.pin).datos.s };
let pe = gas.llamar(ED, 'pedirArea', { dr, texto: 'Falta el detalle del falso techo del pasillo' });
assert.ok(pe.ok, JSON.stringify(pe));
const urg = gas.llamar(ED, 'obraRapida', { clase: 'Urgencia', cliente: 'Cliente urgente', telefono: '600111222', direccion: 'C/ Uno 1', que: 'Armario empotrado nuevo', fabiola: true, queFabiola: 'medidas del hueco' });
assert.ok(urg.ok, JSON.stringify(urg));
const sinFab = gas.llamar(ED, 'obraRapida', { clase: 'Urgencia', cliente: 'Otro cliente', telefono: '600111333', direccion: 'C/ Dos 2', que: 'Grifo que gotea' }).datos.dr;
estado.email = 'proyectos@dalagoreformas.net';
let pt = gas.llamar({}, 'peticiones', {}).datos;
assert.strictEqual(pt.recibidas.length, 2); assert.strictEqual(pt.otra, 'el Edson');
const obrasF = gas.llamar({}, 'obras', {}).datos.obras;
assert.ok(obrasF.find((x) => x.dr === urg.datos.dr).pideTecnica, 'la urgencia con «Necesita a la Fabíola» le sale');
assert.ok(!obrasF.find((x) => x.dr === sinFab).pideTecnica, 'la urgencia sin marcar no');
assert.ok(gas.llamar({}, 'hoyTecnica', {}).datos.lineas.some((x) => /falso techo/.test(x.texto)));
assert.ok(gas.llamar({}, 'responderPeticion', { id: pt.recibidas[0].id, respuesta: 'Subido a Drive' }).ok);
assert.ok(gas.llamar({}, 'pedirArea', { dr, texto: 'Extra: el cliente quiere un hueco más en el armario, ejecutar según plano v2' }).ok);
estado.email = '';
pt = gas.llamar(ED, 'peticiones', {}).datos;
assert.strictEqual(pt.recibidas.filter((x) => x.estado !== 'Hecho').length, 1, 'al Edson le sale lo que pide la Fabíola');
assert.ok(pt.enviadas.some((x) => x.estado === 'Hecho'));
assert.ok(!gas.llamar(ED, 'responderPeticion', { id: pt.enviadas[0].id }).ok, 'no puede cerrar lo que es para la otra');
assert.ok(gas.llamar(ED, 'pendRevisar', {}).datos.extras >= 1);
estado.email = F;
ok('peticiones: el Edson pide a la Fabíola (también desde una urgencia) y ella al Edson; cada uno cierra lo suyo');
// 0.9.99: horas extra por horas enteras
assert.strictEqual(gas.extraEntera_(8.5, 8), 0); assert.strictEqual(gas.extraEntera_(9, 8), 1); assert.strictEqual(gas.extraEntera_(11.33, 8), 3); assert.strictEqual(gas.extraEntera_(7, 8), 0);
assert.strictEqual(gas.horasContadas_({ horas: 11.33, usuario: 'U05', iso: '2026-12-10' }, { 'U05|2026-12-10': 'Aprobada' }, 8), 11);
assert.strictEqual(gas.horasContadas_({ horas: 8.9, usuario: 'U05', iso: '2026-12-10' }, { 'U05|2026-12-10': 'Aprobada' }, 8), 8);
ok('horas extra: cada 60 minutos de más = 1 h; lo que no llega a una hora no cuenta');
// 0.9.101: mejoras del taller
estado.email = 'proyectos@dalagoreformas.net';
const mj = gas.llamar({}, 'nuevaMejoraTaller', { que: 'Reforma del aseo del taller', oficios: 'Albañilería, Fontanería' });
assert.ok(mj.ok, JSON.stringify(mj));
const om = gas.llamar({}, 'obras', {}).datos.obras.find((x) => x.dr === mj.datos.dr);
assert.ok(om.mejora && !om.urgencia, 'la mejora le sale a la técnica');
assert.ok(gas.esMejoraTaller_(gas.leer_('ventas', 'Obras').find((x) => x.dr === mj.datos.dr)));
assert.ok(gas.obrasActivas_().some((x) => x.dr === mj.datos.dr), 'sale en la agenda y el parte');
estado.email = F;
ok('mejoras del taller: obra interna que crea la técnica (o Fernando), sale en la agenda y nunca se factura');
// 0.9.105: extra de obra con precio, correo al cliente y confirmación → cobro para la Isa
estado.email = '';
const drX = gas.obrasActivas_()[0].dr;
assert.ok(!gas.llamar(ED, 'nuevoExtra', { dr: drX, descripcion: 'ab' }).ok, 'sin descripción no');
const nx = gas.llamar(ED, 'nuevoExtra', { dr: drX, descripcion: 'Dos enchufes más en la cocina (lo pidió el cliente)' });
assert.ok(nx.ok, JSON.stringify(nx));
assert.ok(!gas.llamar(ED, 'correoExtra', { id: nx.datos.id }).ok, 'sin precio no se prepara el correo');
assert.ok(!gas.llamar(ED, 'confirmarExtra', { id: nx.datos.id, confirmacion: 'Por WhatsApp' }).ok, 'sin precio no se confirma');
assert.ok(gas.llamar(ED, 'importeExtra', { id: nx.datos.id, importe: 180 }).ok);
const co = gas.llamar(ED, 'correoExtra', { id: nx.datos.id });
assert.ok(co.ok && /180,00 €/.test(co.datos.cuerpo) && /217,80 €/.test(co.datos.cuerpo), co.datos && co.datos.cuerpo);
assert.ok(gas.llamar(ED, 'extras', {}).datos.extras.some((x) => x.id === nx.datos.id && x.correo));
estado.email = F;
const cf = gas.llamar({}, 'confirmarExtra', { id: nx.datos.id, confirmacion: 'Correo del cliente del 18/12: OK' });
assert.ok(cf.ok, JSON.stringify(cf));
const cbx = gas.leer_('financiero', 'Cobros').find((x) => x.id === cf.datos.cobro);
assert.ok(cbx && Math.abs(gas.num_(cbx.previsto) - 217.8) < 0.01 && cbx.dr === drX, 'a la Isa le sale el cobro con IVA');
assert.ok(!gas.llamar({}, 'confirmarExtra', { id: nx.datos.id, confirmacion: 'otra vez' }).ok, 'no se confirma dos veces');
ok('extra de obra: precio, correo preparado (sin enviar) y, al confirmarlo el cliente, cobro con IVA para la Isa');
// 0.9.106: jornadas por partida, adelantar fases, texto para el operario, visitas y compras por obra
let cr6 = gas.llamar({}, 'cronograma', { dr }).datos;
assert.ok(cr6.fases.some((f) => f.jornadas > 0) && cr6.fases[0].partidas.some((p) => p.jornadas !== null), 'jornadas por partida');
assert.ok(!JSON.stringify(cr6).match(/importe|"material"/i), 'sigue sin euros');
gas.partidasDe_(dr).filter((p) => p.fase === cr6.fases[0].fase).forEach((p) => gas.actualizarFila_('produccion', 'Partidas', p._fila, { avance: 100 }));
cr6 = gas.llamar({}, 'cronograma', { dr }).datos;
assert.ok(cr6.fases[0].ganados > 0, 'fase terminada antes: días ganados');
const antes = cr6.fases[1].desde;
const ad = gas.llamar({}, 'adelantarFases', { dr, fase: cr6.fases[0].fase });
assert.ok(ad.ok, JSON.stringify(ad));
assert.ok(gas.llamar({}, 'cronograma', { dr }).datos.fases[1].desde < antes, 'la fase siguiente empieza antes');
ok('ejecución: jornadas de cada partida (sin euros) y adelantar las fases siguientes');
gas.anadir_('produccion', 'Correcciones', { id: 'CO-09999', parte: 'PT-1', dr, usuario: 'U05', nombre: 'Antonio', fechaParte: new Date(), nota: 'Nota interna: muy mal, ojo con este', pedidoPor: 'Edson', pedido: new Date(), estado: 'Pendiente', archivado: 'No' });
assert.ok(gas.llamar({}, 'textoCorreccion', { id: 'CO-09999', texto: 'Revisa la junta del baño, por favor' }).ok);
const mc = gas.accMisCorrecciones_({ id: 'U05' }).correcciones.find((x) => x.id === 'CO-09999');
assert.strictEqual(mc.nota, 'Revisa la junta del baño, por favor', 'al operario solo le llega su texto');
assert.ok(gas.accCorrecciones_().correcciones.find((x) => x.id === 'CO-09999').nota.indexOf('interna') >= 0, 'el Edson ve la nota interna');
ok('retrabajos: nota interna y texto para el operario');
const vs = gas.llamar({}, 'guardarVisita', { dr, hora: '10:00', notas: [{ usuario: 'U05', texto: 'Trabajando bien' }], general: 'Texto largo de la visita', archivos: ['https://drive.google.com/file/d/abc/view', 'http://malo.com/x'] });
assert.ok(vs.ok, JSON.stringify(vs));
const vl = gas.llamar({}, 'visitas', {}).datos.visitas[0];
assert.ok(vl.notas.length === 1 && vl.general === 'Texto largo de la visita' && vl.archivos.length === 1, JSON.stringify(vl));
ok('visita de obra: texto por operario, texto largo y archivos (solo enlaces de Drive)');
assert.ok(gas.llamar({}, 'comprasSemana', {}).ok);
const vm = gas.valoracionMes_(gas.iso_(new Date()).slice(0, 7));
assert.ok(vm.every((f) => f.factorDias > 0 && f.factorDias <= 1), 'factor de días');
ok('compras por obra de la semana y valoración proporcional a los días');
// 0.9.108: motivo y coste del retrabajo; los del operario descuentan en su valoración
assert.ok(!gas.llamar({}, 'motivoRetrabajo', { id: 'CO-09999', motivo: 'Otro' }).ok, 'motivo no válido');
assert.ok(gas.llamar({}, 'motivoRetrabajo', { id: 'CO-09999', motivo: 'Olvidó herramienta o material', horasPerdidas: 2, gastoFurgoneta: 15 }).ok);
const ant8 = gas.accMisCorrecciones_({ id: 'U05' }).correcciones.find((x) => x.id === 'CO-09999');
assert.ok(ant8.gastoFurgoneta === undefined && ant8.motivo === undefined, 'al operario no le llega el coste');
const rm = gas.retrabajosMes_(gas.iso_(new Date()).slice(0, 7));
assert.ok(rm.lista.some((x) => x.id === 'CO-09999' && x.coste > 15 && x.operario), JSON.stringify(rm));
const va8 = gas.valoracionMes_(gas.iso_(new Date()).slice(0, 7)).find((f) => f.id === 'U05');
assert.ok(va8 && va8.reprocesos.some((r) => /Reproceso · /.test(r.que)) && va8.descuento > 0, JSON.stringify(va8 && va8.reprocesos));
assert.ok(gas.llamar({}, 'motivoRetrabajo', { id: 'CO-09999', motivo: 'Faltó material de la empresa', horasPerdidas: 2, gastoFurgoneta: 15 }).ok);
assert.ok(!gas.valoracionMes_(gas.iso_(new Date()).slice(0, 7)).find((f) => f.id === 'U05').reprocesos.some((r) => /Reproceso · /.test(r.que)), 'falta de material de la empresa no le resta');
ok('retrabajos: motivo, horas perdidas y furgoneta; solo los del operario le descuentan');
console.log('TODO CORRECTO: ' + n + ' comprobaciones.');
