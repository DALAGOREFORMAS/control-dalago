/* Pruebas 0.9.51: cierre del día del Edson, la Fabíola y la Isa. */
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar(); gas.OCULTAR_EJEMPLOS = true;
let n = 0; const ok = (t) => { n++; console.log('  ✓ ' + t); };
const hoy = gas.iso_(new Date());
gas.actualizarFila_('admin', 'Usuarios', gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U02')._fila, { email: 'proyectos@dalagoreformas.net' });
const enlace = (id) => {
  estado.email = F;
  const r = gas.llamar({}, 'crearEnlace', { id }); assert.ok(r.ok, JSON.stringify(r));
  estado.email = '';
  const e = gas.entrar(r.datos.url.split('?u=')[1], r.datos.pin); assert.ok(e.ok, JSON.stringify(e));
  return { s: e.datos.s };
};
const ed = enlace('U03'), isa = enlace('U04'), fa = { correo: 'proyectos@dalagoreformas.net' };
const llamar = (ctx, a, d) => { estado.email = ctx.correo || ''; return gas.llamar(ctx.correo ? {} : ctx, a, d); };
estado.email = F;
const dr = (gas.llamar({}, 'guardarObra', { cliente: 'Prueba', direccion: 'x', barrio: 'y', tipo: 'Baño', estado: 'En curso' }).datos.dr);

// 0.9.63: la salida se ficha aunque falte el cierre; el cierre queda pendiente
let r0;
r0 = llamar(ed, 'fichar', { tipo: 'Entrada' }); assert.ok(r0.ok, JSON.stringify(r0));
assert.deepStrictEqual(llamar(ed, 'miJornada', {}).datos.cierrePendiente, []);
let r = llamar(ed, 'fichar', { tipo: 'Salida' });
assert.ok(r.ok, JSON.stringify(r));
assert.deepStrictEqual(llamar(ed, 'miJornada', {}).datos.cierrePendiente, [hoy]);
ok('la salida se ficha sin el cierre y el cierre de hoy queda pendiente');
let mc = llamar(ed, 'miCierre', {}).datos;
assert.ok(mc.reparto && mc.reparto.length === 5 && mc.hoy === null);
assert.ok(!llamar(ed, 'guardarCierre', { hecho: 'Revisé la obra y compré material', pendiente: 'Mañana alicatado' }).ok, 'el Edson tiene que repartir horas');
r = llamar(ed, 'guardarCierre', { hecho: 'Revisé la obra y compré material', pendiente: 'Mañana alicatado', bloqueo: 'Falta el plato de ducha',
  dr, horas: { hMaterial: '3,5', hObra: '3', hMano: '', hClientes: '0.5', hOficina: '1' } });
assert.ok(r.ok, JSON.stringify(r));
assert.deepStrictEqual(llamar(ed, 'miJornada', {}).datos.cierrePendiente, []);
ok('el Edson reparte sus horas (furgoneta, obra…) y el aviso de cierre pendiente desaparece');
// Guardar otra vez el mismo día actualiza, no duplica
llamar(ed, 'guardarCierre', { hecho: 'Revisé la obra y compré material y más', pendiente: 'Mañana alicatado', horas: { hMaterial: 4, hObra: 3 } });
assert.strictEqual(gas.leer_('admin', 'CierreDia').filter((c) => c.usuario === 'U03').length, 1);
ok('volver a guardar el cierre el mismo día lo corrige, no lo repite');

// Fabíola: avance de proyectos
mc = llamar(fa, 'miCierre', {}).datos;
assert.ok(mc.proyectos.some((p) => p.dr === dr));
// avance de hace 8 días (apuntado directamente)
gas.anadir_('admin', 'AvanceProyecto', { id: 'AP-T1', fecha: gas.parseISO_(gas.sumarDias_(hoy, -8)), dr, avance: 20, nota: 'planos', usuario: 'U02', nombre: 'Fabíola', momento: new Date(), archivado: 'No' });
assert.ok(!llamar(fa, 'guardarCierre', { hecho: 'Proyecto de ejecución', pendiente: 'Mediciones', proyectos: [{ dr, avance: '150' }] }).ok);
const jpg = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(300, 7)]).toString('base64');
r = llamar(fa, 'guardarCierre', { hecho: 'Proyecto de ejecución del baño', pendiente: 'Mediciones', proyectos: [{ dr, avance: '45', nota: 'Planta y alzados' }] });
assert.ok(!r.ok && /captura/.test(r.mensaje), JSON.stringify(r));
assert.strictEqual(gas.leer_('admin', 'CierreDia').filter((c) => c.usuario === 'U02').length, 0, 'si falta la captura no se guarda nada');
assert.ok(!llamar(fa, 'guardarCierre', { hecho: 'Proyecto de ejecución del baño', pendiente: 'Mediciones', proyectos: [{ dr, avance: '45', archivo: Buffer.alloc(300, 1).toString('base64') }] }).ok);
r = llamar(fa, 'guardarCierre', { hecho: 'Proyecto de ejecución del baño', pendiente: 'Mediciones', proyectos: [{ dr, avance: '45', nota: 'Planta y alzados', archivo: jpg }] });
assert.ok(r.ok && r.datos.proyectos === 1, JSON.stringify(r));
const apr = gas.leer_('admin', 'AvanceProyecto').find((a) => a.dr === dr && a.usuario === 'U02' && gas.iso_(a.fecha) === hoy);
assert.ok(apr && /^https?:/.test(apr.archivo), JSON.stringify(apr));
// el mismo día puede corregir el % sin volver a subir la captura
assert.ok(llamar(fa, 'guardarCierre', { hecho: 'Proyecto de ejecución del baño', pendiente: 'Mediciones', proyectos: [{ dr, avance: '45', nota: 'Planta y alzados' }] }).ok);
ok('la Fabíola apunta el % de cada proyecto con una captura o PDF obligatorio (se guarda en la carpeta de la obra)');
assert.ok(!llamar(isa, 'guardarCierre', { hecho: 'corto', pendiente: 'x' }).ok);
assert.ok(llamar(isa, 'guardarCierre', { hecho: 'Conciliación de BBVA y cobros', pendiente: 'Pagos de la semana' }).ok);
assert.ok(!llamar(isa, 'panel', {}).ok);
ok('la Isa hace su cierre (sin horas ni proyectos) y no ve el panel');

// Fernando: panel
estado.email = F;
const p = gas.llamar({}, 'panel', { fresco: true }).datos;
assert.strictEqual(p.cierres.hoy.length, 3);
assert.ok(p.accion.some((a) => /necesita de ti.*plato de ducha/.test(a.texto)) === false, 'el bloqueo se borró al corregir');
const rep7 = p.cierres.reparto[0];
assert.strictEqual(rep7.conDatos, 1); assert.strictEqual(rep7.por[0].horas, 4); assert.strictEqual(rep7.materialDia, 4);
const pr = p.cierres.proyectos.find((x) => x.dr === dr);
assert.ok(pr && pr.antes === 20 && pr.ahora === 45 && pr.archivos.length === 1, JSON.stringify(pr));
ok('Fernando ve los cierres, el reparto del Edson (4 h/día en furgoneta) y el avance de proyectos en 7 días (20 % → 45 %)');
// Día sin cierre: entrada ayer sin cierre
gas.anadir_('admin', 'Jornada', { id: 'JR-T1', usuario: 'U04', nombre: 'Isa', fecha: gas.parseISO_(gas.sumarDias_(hoy, -1)), tipo: 'Entrada', hora: new Date(), corrige: '', motivo: '', registradoPor: 'U04', momento: new Date() });
const p2 = gas.llamar({}, 'panel', { fresco: true }).datos;
assert.ok(p2.accion.some((a) => /no hizo el cierre del día/.test(a.texto)), JSON.stringify(p2.accion));
ok('si alguien trabajó y no dejó cierre, a Fernando le sale al día siguiente');
// 0.9.63: la Isa hace al día siguiente el cierre de ayer
const ayer = gas.sumarDias_(hoy, -1);
assert.ok(llamar(isa, "miJornada", {}).datos.cierrePendiente.includes(ayer));
let mcA = llamar(isa, 'miCierre', { dia: ayer });
assert.ok(mcA.ok && mcA.datos.dia === ayer && mcA.datos.esHoy === false, JSON.stringify(mcA));
r = llamar(isa, 'guardarCierre', { dia: ayer, hecho: 'Ayer concilié el banco y revisé facturas', pendiente: 'Seguir con facturas' });
assert.ok(r.ok, JSON.stringify(r));
assert.ok(!llamar(isa, "miJornada", {}).datos.cierrePendiente.includes(ayer));
assert.strictEqual(llamar(isa, 'miCierre', { dia: gas.sumarDias_(hoy, -10) }).codigo, 'DATOS');
ok('el cierre de un día que faltó se puede hacer después (hasta 3 días) y deja de salir el aviso');
// 0.9.68: al día siguiente ve lo que dejó pendiente
const pa = llamar(isa, 'miJornada', {}).datos.pendienteAnterior;
assert.ok(pa && pa.pendiente === 'Seguir con facturas', JSON.stringify(pa));
assert.ok(llamar(isa, 'miCierre', {}).datos.anterior.pendiente === 'Seguir con facturas');
// casillas
assert.strictEqual(pa.items.length, 1);
assert.ok(llamar(isa, 'marcarPendiente', { iso: pa.iso, i: 0, hecho: true }).ok);
assert.ok(llamar(isa, 'miJornada', {}).datos.pendienteAnterior.items[0].hecho);
assert.strictEqual(llamar(ed, 'miJornada', {}).datos.pendienteAnterior, null);
assert.strictEqual(llamar(ed, 'marcarPendiente', { iso: pa.iso, i: 0, hecho: true }).codigo, 'SIN_PERMISO');
ok('la Isa ve lo que dejó pendiente en su último cierre como lista con casillas que se quedan marcadas (solo la Isa)');
// 0.9.69: la Isa ve lo suyo de «Hoy necesita acción»
r = llamar(isa, 'misAcciones', {});
assert.ok(r.ok, JSON.stringify(r));
estado.email = F;
const todas = gas.llamar({}, 'panel', { fresco: true }).datos.accion.filter((a) => a.persona === 'Isa');
estado.email = '';
assert.strictEqual(llamar(isa, 'misAcciones', {}).datos.acciones.length, todas.length);
assert.strictEqual(llamar(ed, 'misAcciones', {}).codigo, 'SIN_PERMISO');
ok('la Isa ve sus líneas de «Hoy necesita acción» (las mismas que Fernando); el Edson no');
console.log('TODO CORRECTO: ' + n + ' comprobaciones.');
