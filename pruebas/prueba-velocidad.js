/* Pruebas 0.9.50: Panel en caché, cada pestaña se lee una vez por llamada y números sin «ruido» de decimales. */
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar(); gas.OCULTAR_EJEMPLOS = true;
let n = 0; const ok = (t) => { n++; console.log('  ✓ ' + t); };

assert.strictEqual(gas.redondear_(58.559999999999995), 58.56);
assert.deepStrictEqual(JSON.parse(JSON.stringify(gas.redondear_({ a: [0.1 + 0.2, 3], b: 'x', c: 1.2345 }))), { a: [0.3, 3], b: 'x', c: 1.2345 });
ok('los números se limpian antes de ir a la pantalla (58,559999… → 58,56) sin tocar textos ni enteros');

let p1 = gas.llamar({}, 'panel', {});
assert.ok(p1.ok, JSON.stringify(p1));
assert.ok(estado.cache.PANEL_N, 'el panel queda en la caché');
assert.ok(/^\d{2}:\d{2}$/.test(p1.datos.calculado));
// Un cambio hecho por fuera de la app (sin pasar por sus funciones) no se ve hasta «Actualizar»
const libro = gas.libro_('financiero');
const sh = libro.getSheetByName('Bancos');
const antes = p1.datos.totalBancos;
gas.anadir_('financiero', 'Bancos', { banco: 'Prueba', saldo: 1000, fecha: new Date() });
let p2 = gas.llamar({}, 'panel', {});
assert.strictEqual(p2.datos.totalBancos, antes + 1000);
ok('al escribir con la app, el Panel guardado deja de valer y se recalcula');
// Simula el Panel guardado y comprueba que sale de la caché
estado.cache.PANEL_N = '1'; estado.cache.PANEL_0 = JSON.stringify(Object.assign({}, p2.datos, { totalBancos: 12345 }));
assert.strictEqual(gas.llamar({}, 'panel', {}).datos.totalBancos, 12345);
assert.strictEqual(gas.llamar({}, 'panel', { fresco: true }).datos.totalBancos, antes + 1000);
ok('el Panel sale de la caché y «Actualizar» (fresco) lo recalcula');
gas.refrescarPanelCache();
assert.ok(estado.cache.PANEL_N && gas.panelDeCache_().totalBancos === antes + 1000);
ok('el activador deja el Panel calculado en la caché');

// Una pestaña se lee una vez por llamada
gas.reiniciarMemoria_();
let lecturas = 0;
const orig = sh.getRange.bind(sh);
sh.getRange = function () { lecturas++; return orig.apply(null, arguments); };
gas.leer_('financiero', 'Bancos'); const l1 = lecturas;
gas.leer_('financiero', 'Bancos'); gas.leer_('financiero', 'Bancos');
assert.strictEqual(lecturas, l1);
const a = gas.leer_('financiero', 'Bancos'); a[0].banco = 'CAMBIADO';
assert.notStrictEqual(gas.leer_('financiero', 'Bancos')[0].banco, 'CAMBIADO');
gas.anadir_('financiero', 'Bancos', { banco: 'Otra', saldo: 1, fecha: new Date() });
assert.ok(gas.leer_('financiero', 'Bancos').some((b) => b.banco === 'Otra'));
sh.getRange = orig;
ok('cada pestaña se lee una sola vez por llamada; lo escrito se ve al momento');
console.log('TODO CORRECTO: ' + n + ' comprobaciones.');
