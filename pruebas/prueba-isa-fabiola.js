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
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['cobros', 'revisar']);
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

console.log('Fabíola: fichas de obra');
estado.email = FABIOLA;
r = gas.llamar({}, 'inicio', {});
assert.ok(r.ok, JSON.stringify(r));
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['obras']);
ok('la Fabíola entra con su cuenta de empresa y solo ve "Fichas de obra"');
for (const acc of ['panel', 'finanzas', 'cobrar', 'saldos', 'comprasTodas', 'crearEnlace']) {
  assert.strictEqual(gas.llamar({}, acc, {}).codigo, 'SIN_PERMISO', acc);
}
ok('la Fabíola no puede ver bancos, cobros, panel CEO ni accesos');
r = gas.llamar({}, 'obras', {});
assert.ok(r.ok);
assert.strictEqual(r.datos.obras.length, 4);
assert.match(r.datos.siguiente, /^DR-\d{4}-001$/);
const sig = r.datos.siguiente;
r = gas.llamar({}, 'guardarObra', { cliente: 'Martínez Ruiz, Ana', barrio: 'San Blas', estado: 'Nada' });
assert.ok(!r.ok && /estado/.test(r.mensaje));
const estadoOk = gas.listas_().estadoObra[0];
r = gas.llamar({}, 'guardarObra', { cliente: 'Martínez Ruiz, Ana', direccion: 'C/ Ejemplo 3', barrio: 'San Blas', tipo: 'Baño completo', oficios: 'Fontanería, Alicatado', estado: estadoOk, inicio: hoy, avance: '0', presupuesto: '7.500', costePrev: '5.200' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.dr, sig);
r = gas.llamar({}, 'guardarObra', { dr: sig, cliente: 'Martínez Ruiz, Ana', barrio: 'San Blas', estado: estadoOk, avance: '150' });
assert.ok(!r.ok && /avance/.test(r.mensaje));
r = gas.llamar({}, 'guardarObra', { dr: sig, cliente: 'Martínez Ruiz, Ana', barrio: 'San Blas', estado: estadoOk, avance: '20', presupuesto: '7.500' });
assert.ok(r.ok, JSON.stringify(r));
const o = gas.llamar({}, 'obras', {}).datos.obras.find((x) => x.dr === sig);
assert.strictEqual(o.avance, 20);
assert.strictEqual(o.presupuesto, 7500);
ok('la Fabíola crea la obra ' + sig + ' con el código siguiente y la edita (avance 20 %)');

console.log('\nTODO CORRECTO: ' + pasos + ' comprobaciones.');
