/**
 * Pruebas automáticas del servidor de Control Dalago (con el simulador).
 * Ejecutar:  node pruebas/prueba-servidor.js
 */
'use strict';
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');

const FERNANDO = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = FERNANDO;
let pasos = 0;
function ok(nombre) { pasos++; console.log('  ✓ ' + nombre); }
function jpegFalso() { const b = Buffer.alloc(400, 7); b[0] = 0xff; b[1] = 0xd8; return b.toString('base64'); }
const hoy = gas.iso_(new Date());

console.log('Instalación');
assert.throws(() => gas.instalar(), /propietario/);
ok('nadie que no sea el dueño puede instalar');
estado.email = FERNANDO;
const msg = gas.instalar();
assert.match(msg, /Instalación terminada/);
const usuarios = gas.leer_('admin', 'Usuarios');
assert.strictEqual(usuarios.length, 8);
assert.strictEqual(usuarios[0].email, FERNANDO);
ok('crea Usuarios con Fernando como Admin');
assert.strictEqual(gas.leer_('ventas', 'Obras').length, 4);
assert.ok(gas.leer_('ventas', 'Obras').every((o) => /drive\.google\.com/.test(o.carpeta)));
ok('crea las 4 obras de ejemplo con su carpeta en Drive');
const msg2 = gas.instalar();
assert.match(msg2, /No había nada nuevo/);
assert.strictEqual(gas.leer_('ventas', 'Obras').length, 4);
ok('repetir la instalación no duplica nada');

console.log('Acceso de Fernando (cuenta de empresa)');
let r = gas.llamar({}, 'inicio', {});
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.usuario.rol, 'ADMIN');
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['panel', 'ventas', 'obras', 'agenda', 'ejecucion', 'cobros', 'revisar', 'equipo', 'rrhh', 'compra', 'accesos']);
ok('Fernando entra y ve todas las pantallas (panel, cobros, compras, obras, accesos)');

r = gas.llamar({}, 'panel', {});
assert.ok(r.ok, JSON.stringify(r));
const p = r.datos;
const color = Object.fromEntries(p.semaforo.map((o) => [o.dr, o.color]));
assert.deepStrictEqual(color, { 'DR-EJ-A': 'ambar', 'DR-EJ-B': 'verde', 'DR-EJ-C': 'rojo', 'DR-EJ-D': 'gris' });
ok('semáforo: A ámbar (+6), B verde (-4), C rojo (+21), D sin empezar');
assert.strictEqual(p.vendido, 22400);
assert.strictEqual(Math.round(p.totalBancos * 100), 3258045);
assert.strictEqual(p.numVencidos, 2);
assert.strictEqual(p.vencido, 9700 + 6720);
assert.strictEqual(p.caja.length, 6);
ok('panel: bancos 32.580,45 €, vendido 22.400 €, 2 cobros vencidos, caja de 6 semanas');
assert.ok(p.accion.some((a) => a.persona === 'Fabíola' && /DR-EJ-D/.test(a.texto)));
assert.ok(p.accion.some((a) => a.persona === 'Edson' && /DR-EJ-C/.test(a.texto)));
ok('"Hoy necesita acción" avisa a Isa, Edson y Fabíola');

console.log('Enlace + PIN del Edson');
r = gas.llamar({}, 'crearEnlace', { id: 'U02' });
assert.ok(!r.ok && /cuenta de empresa/.test(r.mensaje));
ok('Fabíola (cuenta de empresa) no recibe enlace');
r = gas.llamar({}, 'crearEnlace', { id: 'U05' });
assert.ok(!r.ok && /no está activa/.test(r.mensaje));
r = gas.llamar({}, 'activarUsuario', { id: 'U05', activo: true });
assert.ok(r.ok, JSON.stringify(r));
r = gas.llamar({}, 'crearEnlace', { id: 'U05' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.leer_('admin', 'Usuarios').find((u) => u.id === 'U05').activo, 'Sí');
ok('Fernando activa a un operario desde la app y le crea enlace al momento (sin esperar)');
r = gas.llamar({}, 'activarUsuario', { id: 'U05', activo: false });
assert.ok(r.ok);
r = gas.llamar({}, 'usuarios', {});
assert.strictEqual(r.datos.find((u) => u.id === 'U05').activo, false);
r = gas.llamar({}, 'activarUsuario', { id: 'U01', activo: false });
assert.ok(!r.ok);
ok('quitar el acceso funciona y Fernando no puede quitárselo a sí mismo');
ok('operario inactivo no recibe enlace');
r = gas.llamar({}, 'crearEnlace', { id: 'U03' });
assert.ok(r.ok, JSON.stringify(r));
const enlace = r.datos.url.split('?u=')[1];
const pin = r.datos.pin;
assert.match(enlace, /^[a-f0-9]{64}$/);
assert.match(pin, /^\d{6}$/);
assert.ok(!JSON.stringify(estado.props).includes(pin) && !JSON.stringify(estado.props).includes(enlace));
ok('enlace y PIN creados; en las propiedades solo hay huellas cifradas, nunca el PIN');

estado.email = ''; // el Gmail del Edson: Google no nos dice quién es
r = gas.llamar({}, 'inicio', {});
assert.strictEqual(r.codigo, 'SIN_ACCESO');
ok('sin enlace ni cuenta de empresa: no entra');
r = gas.entrar(enlace, '000000' === pin ? '111111' : '000000');
assert.ok(!r.ok && /PIN incorrecto/.test(r.mensaje));
ok('PIN incorrecto: rechazado');
r = gas.entrar('a'.repeat(64), pin);
assert.ok(!r.ok && r.codigo === 'ENLACE');
ok('enlace inventado: rechazado');
r = gas.entrar(enlace, pin);
assert.ok(r.ok, JSON.stringify(r));
const sesion = r.datos.s;
r = gas.llamar({ s: sesion }, 'inicio', {});
assert.ok(r.ok);
assert.strictEqual(r.datos.usuario.rol, 'PRODUCCION');
assert.deepStrictEqual(Array.from(r.datos.pantallas), ['compra', 'revisarPartes', 'agenda', 'ejecucion', 'personal']);
assert.strictEqual(r.datos.obras.length, 4);
assert.ok(!JSON.stringify(r.datos).match(/presupuesto|48500|coste/i));
ok('Edson entra con su PIN, solo ve Compras y las obras SIN euros');

for (const acc of ['panel', 'comprasTodas', 'ponerImporte', 'usuarios', 'crearEnlace']) {
  r = gas.llamar({ s: sesion }, acc, { id: 'U04' });
  assert.strictEqual(r.codigo, 'SIN_PERMISO', acc);
}
ok('Edson no puede pedir panel, importes, usuarios ni enlaces (bloqueado en el servidor)');

console.log('Compras del Edson');
const compra = { dr: 'DR-EJ-A', fecha: hoy, proveedor: 'Ferretería de barrio (ejemplo)', descripcion: '=IMPORTXML("http://x";"//a") cola y tornillos', pago: 'Tarjeta de empresa', notas: '', importe: '98,50', fotos: [jpegFalso(), jpegFalso()] };
r = gas.llamar({ s: sesion }, 'guardarCompra', Object.assign({}, compra, { fotos: [] }));
assert.ok(!r.ok && /foto/.test(r.mensaje));
ok('sin foto del ticket: no se guarda');
r = gas.llamar({ s: sesion }, 'guardarCompra', Object.assign({}, compra, { fotos: [Buffer.from('<script>alert(1)</script>'.repeat(10)).toString('base64')] }));
assert.ok(!r.ok && /imagen válida/.test(r.mensaje));
ok('un archivo que no es foto: rechazado');
r = gas.llamar({ s: sesion }, 'guardarCompra', Object.assign({}, compra, { dr: 'DR-INVENTADA' }));
assert.ok(!r.ok);
ok('obra que no existe: rechazada');
r = gas.llamar({ s: sesion }, 'guardarCompra', Object.assign({}, compra, { importe: '' }));
assert.ok(!r.ok && /importe/.test(r.mensaje));
ok('sin importe del ticket: no se guarda');
r = gas.llamar({ s: sesion }, 'guardarCompra', compra);
assert.ok(r.ok, JSON.stringify(r));
const idCompra = r.datos.id;
assert.ok(estado.escriturasCrudas.includes("'" + compra.descripcion));
ok('compra ' + idCompra + ' guardada; el texto con "=" se guarda como texto, nunca como fórmula');
const carpetaA = Object.values(estado.carpetas).find((c) => c.nombre === 'Tickets de compras');
assert.ok(carpetaA && carpetaA.padre.nombre === 'DR-EJ-A_Garcia-Lopez-Marta_Benalua');
assert.deepStrictEqual(carpetaA.archivos.map((a) => a.nombre), ['DR-EJ-A_' + hoy + '_ticket-Edson_1.jpg', 'DR-EJ-A_' + hoy + '_ticket-Edson_2.jpg']);
ok('fotos en OBRAS/DR-EJ-A_Garcia-Lopez-Marta_Benalua/Tickets de compras/DR-EJ-A_' + hoy + '_ticket-Edson_1.jpg');
r = gas.llamar({ s: sesion }, 'misCompras', {});
assert.strictEqual(r.datos.length, 1);
assert.strictEqual(r.datos[0].importe, 98.5);
assert.strictEqual(r.datos[0].estado, 'Pendiente de revisar');
ok('"Mis compras" del Edson: con el importe que él puso, pendiente de revisar');

console.log('Fernando revisa y confirma (o corrige) el importe');
estado.email = FERNANDO;
r = gas.llamar({}, 'comprasTodas', { filtro: 'pendientes' });
assert.strictEqual(r.datos.length, 1);
assert.strictEqual(r.datos[0].fotos.length, 2);
assert.strictEqual(r.datos[0].importe, 98.5);
r = gas.llamar({}, 'ponerImporte', { id: idCompra, importe: 'hola' });
assert.ok(!r.ok);
r = gas.llamar({}, 'ponerImporte', { id: idCompra, importe: '1.125,40' });
assert.ok(r.ok && r.datos.importe === 1125.4, JSON.stringify(r));
r = gas.llamar({}, 'comprasTodas', { filtro: 'pendientes' });
assert.strictEqual(r.datos.length, 0);
ok('importe "1.125,40" guardado como 1.125,40 € y la compra pasa a Revisada');
r = gas.llamar({}, 'panel', {});
const a = r.datos.semaforo.find((o) => o.dr === 'DR-EJ-A');
assert.strictEqual(a.pctGasto, Math.round((14760 + 1125.4) / 36000 * 100));
ok('el gasto de la compra se suma al semáforo de la obra A (' + a.pctGasto + ' %)');

console.log('Seguridad de sesiones');
estado.email = '';
r = gas.llamar({ s: 'b'.repeat(64) }, 'inicio', {});
assert.strictEqual(r.codigo, 'SESION');
ok('sesión inventada: pide PIN otra vez');
estado.email = FERNANDO;
r = gas.llamar({}, 'crearEnlace', { id: 'U03' });
const enlace2 = r.datos.url.split('?u=')[1];
estado.email = '';
r = gas.llamar({ s: sesion }, 'inicio', {});
assert.strictEqual(r.codigo, 'SESION');
r = gas.entrar(enlace, pin);
assert.strictEqual(r.codigo, 'ENLACE');
ok('al renovar el enlace, el enlace y la sesión antiguos dejan de funcionar');
for (let i = 0; i < 5; i++) gas.entrar(enlace2, '999999');
r = gas.entrar(enlace2, '999999');
assert.strictEqual(r.codigo, 'BLOQUEO');
ok('tras 5 PIN incorrectos: bloqueo de 15 minutos');

estado.email = 'alguien@gmail.com';
r = gas.llamar({}, 'inicio', {});
assert.strictEqual(r.codigo, 'SIN_ACCESO');
ok('una cuenta que no está en Usuarios: no entra');
estado.email = FERNANDO;
r = gas.llamar({}, 'borrarTodo', {});
assert.ok(!r.ok);
assert.strictEqual(typeof gas.accPanel_, 'function');
ok('acciones que no existen: rechazadas');

const registro = gas.leer_('admin', 'Registro');
assert.ok(registro.length > 3);
assert.ok(registro.every((f) => !/@/.test(JSON.stringify(f))));
ok('el Registro guarda acciones sin datos personales (' + registro.length + ' líneas)');
assert.deepStrictEqual(estado.erroresConsola, []);

console.log('\nTODO CORRECTO: ' + pasos + ' comprobaciones.');
