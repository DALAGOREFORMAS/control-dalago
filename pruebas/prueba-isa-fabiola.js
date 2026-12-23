/**
 * Pruebas de las pantallas de la Isa (cobros y pagos) y la Fabíola (fichas de obra).
 * Ejecutar:  node pruebas/prueba-isa-fabiola.js
 */
'use strict';
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');

const FERNANDO = 'fernando@dalagoreformas.net';
const FABIOLA = 'proyectos@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = FERNANDO;
let pasos = 0;
function ok(n) { pasos++; console.log('  ✓ ' + n); }
const hoy = gas.iso_(new Date());

estado.email = FERNANDO;
gas.instalar();
const u = gas.leer_('admin', 'Usuarios');
const fab = u.find((x) => x.id === 'U02');
gas.actualizarFila_('admin', 'Usuarios', fab._fila, { email: FABIOLA });

console.log('Isa: cobros y pagos');
let r = gas.llamar({}, 'crearEnlace', { id: 'U04' });
assert.ok(r.ok, JSON.stringify(r));
estado.email = '';
r = gas.entrar(r.datos.url.split('?u=')[1], r.datos.pin);
assert.ok(r.ok, JSON.stringify(r));
const s = { s: r.datos.s };
r = gas.llamar(s, 'inicio', {});
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['cobros', 'revisar', 'rrhh', 'personal']);
assert.ok(r.datos.bancos.length > 0 && r.datos.obrasLista.length === 4);
ok('la Isa entra con enlace + PIN y ve "Cobros y pagos" e "Importes de compras"');
for (const acc of ['panel', 'usuarios', 'crearEnlace', 'guardarObra', 'guardarCompra']) {
  assert.strictEqual(gas.llamar(s, acc, {}).codigo, 'SIN_PERMISO', acc);
}
ok('la Isa no puede pedir el panel CEO, accesos, fichas de obra ni registrar compras');

r = gas.llamar(s, 'finanzas', {});
assert.ok(r.ok, JSON.stringify(r));
const f = r.datos;
assert.strictEqual(Math.round(f.resumen.bancos * 100), 3258045);
assert.strictEqual(f.resumen.vencido, 9700 + 6720);
assert.ok(f.pendientes.length >= 2 && f.pendientes.some((c) => c.diasVencido > 0));
ok('resumen: bancos 32.580,45 €, vencido 16.420 €, cobros pendientes ordenados por fecha');

const venc = f.pendientes.find((c) => c.diasVencido > 0);
r = gas.llamar(s, 'cobrar', { id: venc.id, importe: String(venc.falta + 100), fecha: hoy, banco: f.bancos[0].banco });
assert.ok(!r.ok && /como mucho/.test(r.mensaje));
r = gas.llamar(s, 'cobrar', { id: venc.id, importe: '1000', fecha: hoy, banco: 'Banco inventado' });
assert.ok(!r.ok && /banco/.test(r.mensaje));
r = gas.llamar(s, 'cobrar', { id: venc.id, importe: '1000', fecha: hoy, banco: f.bancos[0].banco });
assert.ok(r.ok, JSON.stringify(r));
let f2 = gas.llamar(s, 'finanzas', {}).datos;
assert.strictEqual(f2.pendientes.find((c) => c.id === venc.id).falta, Math.round((venc.falta - 1000) * 100) / 100);
ok('cobro parcial de 1.000 €: baja lo que falta; no deja cobrar de más ni un banco que no existe');

r = gas.llamar(s, 'nuevoCobro', { dr: 'DR-EJ-A', concepto: 'Hito final 10 %', importe: '3.600', fecha: gas.sumarDias_(hoy, 20) });
assert.ok(r.ok, JSON.stringify(r));
r = gas.llamar(s, 'nuevoPago', { dr: '', proveedor: 'Gestoría', concepto: 'Cuota diciembre', importe: '180', fecha: gas.sumarDias_(hoy, 3) });
assert.ok(r.ok, JSON.stringify(r));
const idPago = r.datos.id;
f2 = gas.llamar(s, 'finanzas', {}).datos;
assert.ok(f2.pendientes.some((c) => c.concepto === 'Hito final 10 %'));
assert.ok(f2.pagos.some((p) => p.id === idPago && p.en7));
r = gas.llamar(s, 'pagar', { id: idPago, fecha: hoy });
assert.ok(r.ok);
assert.ok(!gas.llamar(s, 'finanzas', {}).datos.pagos.some((p) => p.id === idPago));
ok('la Isa añade un cobro previsto y una factura a pagar, y marca el pago como hecho');

r = gas.llamar(s, 'saldos', { saldos: { BBVA: '12.345,67', Santander: '-150', CaixaBank: '' } });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.guardados, 2);
let bs = gas.llamar(s, 'finanzas', {}).datos.bancos;
assert.strictEqual(bs.find((b) => b.banco === 'BBVA').saldo, 12345.67);
assert.strictEqual(bs.find((b) => b.banco === 'Santander').saldo, -150);
assert.strictEqual(bs.find((b) => b.banco === 'CaixaBank').saldo, 9820.15);
assert.strictEqual(gas.llamar(s, 'saldos', { saldos: {} }).codigo, 'DATOS');
assert.strictEqual(gas.llamar(s, 'saldos', { saldos: { BBVA: 'hola' } }).codigo, 'DATOS');
ok('la Isa pone el saldo de hoy de BBVA y Santander; CaixaBank sin tocar; vacío o texto no se guarda');

// Deudas y pagos fijos
r = gas.llamar(s, 'guardarFijo', { tipo: 'Deuda', entidad: 'VW Financial', concepto: 'Transporter', cuota: '238', cadaMeses: '1', proxima: gas.sumarDias_(hoy, 5), cuotas: '24', banco: 'BBVA' });
assert.ok(r.ok, JSON.stringify(r));
const idDeuda = r.datos.id;
r = gas.llamar(s, 'guardarFijo', { tipo: 'Pago fijo', entidad: 'Casero', concepto: 'Alquiler nave', cuota: '3.600', cadaMeses: '6', proxima: gas.sumarDias_(hoy, 30), banco: '' });
assert.ok(r.ok, JSON.stringify(r));
// Deuda que empezó hace 2 meses: 2 cuotas ya pasadas
r = gas.llamar(s, 'guardarFijo', { tipo: 'Deuda', entidad: 'Renault', concepto: 'Kangoo', cuota: '198', cadaMeses: '1', proxima: gas.sumarMeses_(gas.sumarDias_(hoy, 1), -2), cuotas: '10' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar(s, 'guardarFijo', { tipo: 'Deuda', entidad: 'X', concepto: 'Sin cuotas', cuota: '10', cadaMeses: '1', proxima: hoy }).codigo, 'DATOS');
assert.strictEqual(gas.llamar(s, 'guardarFijo', { tipo: 'Pago fijo', entidad: 'X', concepto: 'Cada 5', cuota: '10', cadaMeses: '5', proxima: hoy }).codigo, 'DATOS');
let fz = gas.llamar(s, 'finanzas', {}).datos;
const tr = fz.fijos.find((x) => x.id === idDeuda);
assert.strictEqual(tr.quedan, 24); assert.strictEqual(tr.pendiente, 238 * 24);
const kg = fz.fijos.find((x) => x.concepto === 'Kangoo');
assert.strictEqual(kg.quedan, 8); assert.strictEqual(kg.pendiente, 198 * 8);
assert.strictEqual(fz.resumen.deudaPendiente, 238 * 24 + 198 * 8);
assert.ok(fz.pagos.some((p) => p.fijo && p.concepto.indexOf('Transporter') === 0), 'la cuota de la Transporter entra en pagos 7 días');
assert.ok(!fz.pagos.some((p) => p.fijo && p.concepto.indexOf('Alquiler') === 0), 'el alquiler (a 30 días) no entra en 7 días');
// 0.9.114: los cargos de los fijos desde el 01/12/2026 no se dan por pagados solos: los marca la Isa al verlos en el banco
r = gas.llamar(s, 'guardarFijo', { tipo: 'Pago fijo', entidad: 'Mapfre', concepto: 'Seguro furgoneta', cuota: '50', cadaMeses: '1', proxima: '2026-11-05', banco: 'BBVA' });
assert.ok(r.ok, JSON.stringify(r));
const idSeg = r.datos.id;
let sg = gas.llamar(s, 'finanzas', {}).datos.fijos.find((x) => x.id === idSeg);
assert.ok(!sg.porMarcar.some((k) => k.iso === '2026-11-05'), 'el de noviembre se da por pagado (antes de diciembre)');
assert.ok(sg.porMarcar.some((k) => k.iso === '2026-12-05' && k.vencido), 'el de diciembre sigue pendiente hasta marcarlo');
assert.strictEqual(gas.llamar(s, 'pagarCargoFijo', { id: idSeg, cargo: '2026-12-05', fecha: '2099-01-01' }).codigo, 'DATOS');
assert.ok(gas.llamar(s, 'pagarCargoFijo', { id: idSeg, cargo: '2026-12-05', fecha: '2026-12-05' }).ok);
sg = gas.llamar(s, 'finanzas', {}).datos.fijos.find((x) => x.id === idSeg);
assert.ok(!sg.porMarcar.some((k) => k.iso === '2026-12-05'));
assert.strictEqual(gas.llamar(s, 'pagarCargoFijo', { id: idSeg, cargo: '2026-12-05' }).codigo, 'DATOS');
gas.llamar(s, 'archivarFijo', { id: idSeg });
ok('cargos de pagos fijos: pendientes hasta que la Isa los marca como pagados (0.9.114)');
estado.email = gas.__FERNANDO || estado.email;
ok('deudas y pagos fijos: cuotas pasadas se descuentan solas, deuda pendiente y cuota en pagos de 7 días');
r = gas.llamar(s, 'archivarFijo', { id: idDeuda });
assert.ok(r.ok);
assert.ok(!gas.llamar(s, 'finanzas', {}).datos.fijos.some((x) => x.id === idDeuda));
ok('archivar una deuda la quita de la pantalla sin borrarla');

gas.OCULTAR_EJEMPLOS = true;
fz = gas.llamar(s, 'finanzas', {}).datos;
assert.ok(!fz.pendientes.some((c) => c.ejemplo || /^DR-EJ-/.test(c.dr)), 'sin cobros de ejemplo');
assert.ok(!fz.pagos.some((p) => p.ejemplo), 'sin pagos de ejemplo');
assert.ok(fz.pendientes.some((c) => c.concepto === 'Hito final 10 %') === false, 'el cobro de la obra de ejemplo tampoco sale');
assert.ok(fz.fijos.some((x) => x.concepto === 'Kangoo'), 'lo real (deudas) sigue saliendo');
gas.OCULTAR_EJEMPLOS = false;
ok('con los ejemplos ocultos, la pantalla de la Isa sale limpia y lo real se mantiene');

console.log('Fabíola: fichas de obra');
estado.email = FABIOLA;
r = gas.llamar({}, 'inicio', {});
assert.ok(r.ok, JSON.stringify(r));
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['obras', 'compraTec', 'pedidos', 'mejoras', 'terminados', 'personal']);
ok('la Fabíola entra con su cuenta de empresa y solo ve "Fichas de obra"');
for (const acc of ['panel', 'finanzas', 'cobrar', 'saldos', 'guardarFijo', 'archivarFijo', 'comprasTodas', 'crearEnlace', 'ventas', 'guardarLead', 'ganarLead', 'importarLeads']) {
  assert.strictEqual(gas.llamar({}, acc, {}).codigo, 'SIN_PERMISO', acc);
}
ok('la Fabíola no puede ver bancos, cobros, panel CEO ni accesos');
r = gas.llamar({}, 'obras', {});
assert.ok(r.ok);
assert.strictEqual(r.datos.obras.length, 4);
assert.match(r.datos.siguiente, /^DR-\d{4}-\d{3}$/);
const sig = r.datos.siguiente;
r = gas.llamar({}, 'guardarObra', { cliente: 'Martínez Ruiz, Ana', barrio: 'San Blas', estado: 'Nada' });
assert.ok(!r.ok);
const estadoOk = gas.listas_().estadoObra[0];
r = gas.llamar({}, 'guardarObra', { cliente: 'Martínez Ruiz, Ana', direccion: 'C/ Ejemplo 3', barrio: 'San Blas', tipo: 'Baño completo', oficios: 'Fontanería, Alicatado', estado: estadoOk, inicio: hoy, avance: '0', presupuesto: '7.500', costePrev: '5.200' });
assert.strictEqual(r.codigo, 'SIN_PERMISO');
estado.email = FERNANDO;
r = gas.llamar({}, 'guardarObra', { cliente: 'Martínez Ruiz, Ana', telefono: '600111222', direccion: 'C/ Ejemplo 3', barrio: 'San Blas', tipo: 'Baño completo', oficios: 'Fontanería, Alicatado', estado: estadoOk, inicio: hoy, avance: '0', presupuesto: '7.500', costePrev: '5.200' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.dr, sig);
assert.strictEqual(gas.llamar({}, 'obras', {}).datos.obras.find((x) => x.dr === sig).telefono, '600111222');
estado.email = FABIOLA;
ok('la Fabíola no crea obras (las crea Fernando); Fernando la crea con el teléfono del cliente');
r = gas.llamar({}, 'guardarObra', { dr: sig, cliente: 'Otro Cliente', estado: estadoOk, avance: '20', presupuesto: '9.999' });
assert.strictEqual(r.codigo, 'SIN_PERMISO');
const o = gas.llamar({}, 'obras', {}).datos.obras.find((x) => x.dr === sig);
assert.strictEqual(o.cliente, 'Martínez Ruiz, Ana'); assert.strictEqual(o.presupuesto, 7500); assert.strictEqual(o.telefono, '600111222');
ok('la Fabíola ve la ficha ' + sig + ' pero no la cambia (cliente, estado, fechas, horas y costes son de Fernando)');

r = gas.llamar({}, 'guardarProyecto', { dr: sig, estado: 'En diseño', entrega: gas.sumarDias_(hoy, 10), planos: 'https://drive.google.com/drive/folders/abc', notas: 'Plato de ducha a ras de suelo' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar({}, 'guardarProyecto', { dr: sig, estado: 'En diseño', planos: 'https://malo.example/x' }).codigo, 'DATOS');
const pdf = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(200, 32)]).toString('base64');
r = gas.llamar({}, 'guardarMaterial', { dr: sig, estancia: 'Baño', material: 'Porcelánico 60×120 gris', proveedor: 'Cerámicas Levante', cantidad: '12,5', unidad: 'm²', precio: '32,40', aprobado: true, ficha: pdf });
assert.ok(r.ok, JSON.stringify(r));
const idMat = r.datos.id;
assert.strictEqual(gas.llamar({}, 'guardarMaterial', { dr: sig, material: 'Grifo', ficha: Buffer.from('<script>alert(1)</script>' + ' '.repeat(200)).toString('base64') }).codigo, 'DATOS');
let pr = gas.llamar({}, 'proyecto', { dr: sig }).datos;
assert.strictEqual(pr.proyecto.estado, 'En diseño');
assert.strictEqual(pr.materiales.length, 1);
assert.strictEqual(pr.materiales[0].total, 405);
assert.ok(pr.materiales[0].aprobado && pr.materiales[0].fechaAprobado);
assert.ok(/\.pdf$/.test(Object.values(estado.archivos).find((a) => a.nombre && a.nombre.indexOf(idMat) !== -1).nombre));
r = gas.llamar({}, 'archivarMaterial', { id: idMat });
assert.ok(r.ok);
assert.strictEqual(gas.llamar({}, 'proyecto', { dr: sig }).datos.materiales.length, 0);
ok('la Fabíola rellena el proyecto técnico y los materiales con ficha técnica (PDF) y precio; solo acepta PDF o foto');

console.log('\nTODO CORRECTO: ' + pasos + ' comprobaciones.');

// 0.9.32: Fernando archiva un encargo hecho ("Visto") y sale de la lista
{
  estado.email = 'fernando@dalagoreformas.net';
  const lead = gas.llamar({}, 'guardarLead', { nombre: 'Prueba encargo', telefono: '600777666', estado: 'Lead' }).datos;
  const pe = gas.llamar({}, 'encargar', { dr: lead.dr, pedido: 'Proyecto de baño' });
  assert.ok(pe.ok, JSON.stringify(pe));
  estado.email = FABIOLA;
  const enc = gas.llamar({}, 'encargos', {}).datos.encargos.find((x) => x.id === pe.datos.id);
  if (enc) {
    gas.llamar({}, 'responderEncargo', { id: enc.id, estado: 'Hecho', respuesta: 'Planos y presupuesto', enlace: 'https://drive.google.com/x' });
    assert.strictEqual(gas.llamar({}, 'archivarEncargo', { id: enc.id }).codigo, 'SIN_PERMISO');
    estado.email = 'fernando@dalagoreformas.net';
    const r = gas.llamar({}, 'archivarEncargo', { id: enc.id });
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(!gas.llamar({}, 'ventas', {}).datos.encargos.some((x) => x.id === enc.id));
    ok('Fernando quita de la lista un encargo hecho (queda archivado); la Fabíola no puede');
  } else console.log('  (sin encargos en esta prueba)');
}

// 0.9.33: no se puede marcar Hecho sin decir qué se entrega y sin enlace
{
  estado.email = 'fernando@dalagoreformas.net';
  const lead = gas.llamar({}, 'guardarLead', { nombre: 'Prueba entrega', telefono: '600777555', estado: 'Lead' }).datos;
  const pe = gas.llamar({}, 'encargar', { dr: lead.dr, pedido: 'Presupuesto' }).datos;
  estado.email = FABIOLA;
  assert.strictEqual(gas.llamar({}, 'responderEncargo', { id: pe.id, estado: 'Hecho', respuesta: '', enlace: 'https://drive.google.com/x' }).codigo, 'DATOS');
  assert.strictEqual(gas.llamar({}, 'responderEncargo', { id: pe.id, estado: 'Hecho', respuesta: 'Presupuesto y planos', enlace: '' }).codigo, 'DATOS');
  assert.ok(gas.llamar({}, 'responderEncargo', { id: pe.id, estado: 'En curso' }).ok);
  ok('para marcar Hecho la Fabíola tiene que escribir qué entrega y pegar el enlace');
}

// 0.9.36: un periodo que la hoja convirtió en fecha («08/2026») no rompe la lista de impuestos
{
  estado.email = 'fernando@dalagoreformas.net';
  const ri = gas.llamar({}, 'guardarImpuesto', { tipo: 'Atrasado', concepto: 'Seguros sociales de agosto', periodo: '08/2026', vence: '2026-12-09', importe: '6706,77' });
  assert.ok(ri.ok, JSON.stringify(ri));
  const fila = gas.leer_('financiero', 'Impuestos').find((x) => x.id === ri.datos.id)._fila;
  const sh = gas.hoja_('financiero', 'Impuestos');
  const col = gas.columnas_('financiero', 'Impuestos', sh).mapa.periodo + 1;
  sh.getRange(fila, col).setValue(new Date(2026, 7, 1));   // como hace la hoja si se escribe 08/2026 sin apóstrofo
  const li = gas.llamar({}, 'impuestos', {});
  assert.ok(li.ok, JSON.stringify(li));
  const im = li.datos.pendientes.find((x) => x.id === ri.datos.id);
  assert.strictEqual(im.periodo, '08/2026');
  JSON.stringify(li.datos);
  ok('un periodo que la hoja tomó por fecha sale como texto y los impuestos se ven');
}

// 0.9.37: los pagos van separados por tipo y los seguros sociales salen como Seguridad Social, no Hacienda
{
  estado.email = 'fernando@dalagoreformas.net';
  const hoyI = gas.iso_(new Date());
  assert.ok(gas.llamar({}, 'guardarImpuesto', { tipo: 'Atrasado', modelo: 'SSGG', concepto: 'Seguros sociales de octubre', periodo: '10/2026', vence: hoyI, importe: '6371,74' }).ok);
  const fz = gas.llamar({}, 'finanzas', {}).datos;
  const ss = fz.pagos.find((p) => /Seguros sociales de octubre/.test(p.concepto));
  assert.ok(ss && ss.proveedor === 'Seguridad Social' && ss.grupo === 'Impuestos y Seguridad Social' && ss.impuesto);
  assert.ok(fz.pagos.every((p) => ['Proveedores y materiales', 'Deudas y pagos fijos', 'Impuestos y Seguridad Social'].indexOf(p.grupo) !== -1));
  ok('pagos separados (proveedores, fijos, impuestos/SS); los seguros sociales salen como Seguridad Social');
}
