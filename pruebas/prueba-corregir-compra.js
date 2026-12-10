/* Pruebas 0.9.38: Fernando corrige una compra del Edson (forma de pago, obra…) sobre la misma fila, con su foto. */
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar();
let n = 0; const ok = (t) => { n++; console.log('  ✓ ' + t); };
function jpegFalso() { const b = Buffer.alloc(400, 7); b[0] = 0xff; b[1] = 0xd8; return b.toString('base64'); }
const hoy = gas.iso_(new Date());

// La lista tiene ya «Efectivo de la empresa» (como en la hoja real)
const filaListas = gas.leer_('admin', 'Listas').find((x) => !x.pago);
gas.actualizarFila_('admin', 'Listas', filaListas._fila, { pago: 'Efectivo de la empresa' });

// El Edson registra una compra con «Efectivo (lo adelanté yo)» por error
const enl = gas.llamar({}, 'crearEnlace', { id: 'U03' }).datos;
estado.email = '';
const edson = { s: gas.entrar(enl.url.split('?u=')[1], enl.pin).datos.s };
let r = gas.llamar(edson, 'guardarCompra', { dr: 'DR-EJ-A', fecha: hoy, proveedor: 'Obramat', descripcion: 'Mueble baño y válvula', pago: 'Efectivo (lo adelanté yo)', notas: '', importe: '257,55', fotos: [jpegFalso()] });
assert.ok(r.ok, JSON.stringify(r));
const id = r.datos.id;
r = gas.llamar(edson, 'corregirCompra', { id, pago: 'Tarjeta de empresa', dr: 'DR-EJ-A', proveedor: 'Obramat', descripcion: 'x x x' });
assert.strictEqual(r.codigo, 'SIN_PERMISO');
ok('el Edson no puede corregir compras (solo Fernando o la Isa)');

estado.email = F;
r = gas.llamar({}, 'comprasTodas', { filtro: 'pendientes', conListas: true });
assert.ok(r.ok && r.datos.compras.some((c) => c.id === id) && r.datos.pagos.includes('Efectivo de la empresa') && r.datos.obras.length);
ok('la pantalla recibe las compras y las listas para corregir');

const filasAntes = gas.leer_('produccion', 'Compras').length;
r = gas.llamar({}, 'corregirCompra', { id, pago: 'Pago inventado', dr: 'DR-EJ-A', proveedor: 'Obramat', descripcion: 'Mueble baño y válvula' });
assert.ok(!r.ok);
ok('una forma de pago que no está en la lista: rechazada');
r = gas.llamar({}, 'corregirCompra', { id, pago: 'Efectivo de la empresa', dr: 'DR-EJ-A', proveedor: 'Obramat', descripcion: 'Mueble baño y válvula' });
assert.ok(r.ok, JSON.stringify(r));
const c = gas.leer_('produccion', 'Compras').find((x) => x.id === id);
assert.strictEqual(c.pago, 'Efectivo de la empresa');
assert.ok(/Corregida el .* por Fernando \(antes pago: Efectivo \(lo adelanté yo\)\)/.test(c.notas), c.notas);
assert.strictEqual(c.estado, 'Pendiente de revisar');
assert.ok(/^https:/.test(c.fotos));
assert.strictEqual(gas.leer_('produccion', 'Compras').length, filasAntes);
ok('corregida en la MISMA fila: misma foto, sigue pendiente, lo de antes en Notas, sin filas nuevas');

r = gas.llamar({}, 'corregirCompra', { id, pago: 'Efectivo de la empresa', dr: 'DR-EJ-A', proveedor: 'Obramat', descripcion: 'Mueble baño y válvula' });
assert.ok(r.ok && r.datos.sinCambios);
ok('sin cambios: no apunta nada');

r = gas.llamar({}, 'corregirCompra', { id, pago: 'Efectivo de la empresa', dr: 'DR-INVENTADA', proveedor: 'Obramat', descripcion: 'Mueble baño y válvula' });
assert.ok(!r.ok);
r = gas.llamar({}, 'corregirCompra', { id, pago: 'Efectivo de la empresa', dr: 'DR-EJ-B', proveedor: 'Obramat', descripcion: 'Mueble baño y válvula' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.leer_('produccion', 'Compras').find((x) => x.id === id).dr, 'DR-EJ-B');
ok('cambiar de obra: solo a una obra que existe');

r = gas.llamar({}, 'ponerImporte', { id, importe: '257,55' });
assert.ok(r.ok);
assert.strictEqual(gas.leer_('produccion', 'Compras').find((x) => x.id === id).estado, 'Revisada');
ok('después se aprueba con OK · Revisada como siempre');

// Una fila sin ID (escrita a mano por error) no sale en la lista
gas.anadir_('produccion', 'Compras', { pago: 'Tarjeta de empresa', importe: 10, estado: 'Pendiente de revisar' });
r = gas.llamar({}, 'comprasTodas', { filtro: 'pendientes' });
assert.ok(r.ok && r.datos.every((x) => x.id));
ok('una fila sin ID no aparece para aprobar');

console.log('\n' + n + ' pruebas OK');
