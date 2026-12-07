/* Pruebas: presupuesto en PDF → partidas con peso → el operario dice el % en su parte → el Edson lo acepta → sube el avance de la obra. */
const assert = require('assert');
const fs = require('fs');
const { crearEntorno } = require('./simulador-gas');
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar(); gas.OCULTAR_EJEMPLOS = true;
let n = 0; const ok = (t) => { n++; console.log('  ✓ ' + t); };
const FIRM = fs.readFileSync(__dirname + '/datos/presupuesto-firmado.txt', 'utf8');
const EJEC = fs.readFileSync(__dirname + '/datos/lista-ejecucion.txt', 'utf8');

const f = gas.partidasDePresupuesto_(FIRM);
assert.strictEqual(f.find((p) => p.codigo === '07.01').importe, 1093.68);
assert.strictEqual(f.find((p) => p.codigo === '10.04').descripcion, 'Pintura de techo y falso techo del baño');
assert.ok(!f.some((p) => p.codigo === '15.07'), 'no confunde 15.070,81 con un código');
ok('lee código, título e importe del presupuesto firmado (comprueba cantidad × precio)');
const e = gas.partidasDeEjecucion_(EJEC);
const p13 = e.find((p) => p.codigo === '13.01');
assert.strictEqual(e[0].codigo, '10.01'); assert.strictEqual(e[0].fase, '1. Preparación'); assert.strictEqual(e[0].oficio, 'Pintor');
assert.strictEqual(p13.oficio, 'Fontanero / mamparista');
ok('lee fases, orden y oficio de la lista de ejecución');

const dr = gas.llamar({}, 'guardarObra', { cliente: 'Elisângela', direccion: 'Beniarda 7', barrio: 'Alicante', tipo: 'Dos baños', estado: 'En curso' }).datos.dr;
let r = gas.llamar({}, 'leerPartidas', { dr, textoFirmado: FIRM, textoEjecucion: EJEC });
assert.ok(r.ok, JSON.stringify(r));
const prop = r.datos.partidas;
assert.ok(prop.length >= 10 && prop.every((p) => p.importe !== ''), JSON.stringify(r.datos.avisos));
r = gas.llamar({}, 'guardarPartidas', { dr, partidas: prop });
assert.ok(r.ok, JSON.stringify(r));
const tot = prop.reduce((t, p) => t + p.importe, 0);
const pres = gas.llamar({}, 'presupuestoObra', { dr }).datos;
assert.ok(Math.abs(pres.partidas.reduce((t, p) => t + p.peso, 0) - 100) < 0.2);
ok('Fernando revisa y guarda las partidas: el peso de cada una es su importe sobre el total (' + tot.toFixed(2) + ' €)');

// el operario (con enlace y PIN) ve las partidas sin precios y marca su avance
const us = gas.leer_('admin', 'Usuarios');
gas.actualizarFila_('admin', 'Usuarios', us.find((x) => x.id === 'U05')._fila, { activo: 'Sí' });
gas.CacheService.getScriptCache().remove('USUARIOS');
const enl = gas.llamar({}, 'crearEnlace', { id: 'U05' }).datos;
estado.email = '';
const op = { s: gas.entrar(enl.url.split('?u=')[1], enl.pin).datos.s };
const pp = gas.llamar(op, 'partidasParte', { dr }).datos;
assert.ok(pp.partidas.length && !('importe' in pp.partidas[0]) && !('peso' in pp.partidas[0]));
ok('en el parte, el operario ve las partidas sin importes ni pesos');
const grande = prop.slice().sort((a, b) => b.importe - a.importe)[0];
r = gas.llamar(op, 'guardarParte', { dr, fecha: gas.iso_(new Date()), horas: '8', trabajo: 'Alicatado de la suite', avances: [{ codigo: grande.codigo, porcentaje: 50 }] });
assert.ok(r.ok, JSON.stringify(r)); assert.strictEqual(r.datos.avances, 1);
assert.ok(!gas.llamar(op, 'guardarParte', { dr, fecha: gas.iso_(new Date()), horas: '8', trabajo: 'Otra cosa hecha', avances: [{ codigo: grande.codigo, porcentaje: 33 }] }).ok);
assert.ok(!gas.llamar(op, 'avancesPorValidar', {}).ok);
estado.email = F;
assert.strictEqual(gas.llamar({}, 'presupuestoObra', { dr }).datos.avance, 0);
ok('el operario marca 50 % en su parte; no cuenta hasta que se revisa (solo 25/50/75/100; él no puede validar)');

const pv = gas.llamar({}, 'avancesPorValidar', {}).datos.grupos;
assert.strictEqual(pv.length, 1); assert.strictEqual(pv[0].avances[0].ahora, 50);
r = gas.llamar({}, 'validarAvance', { ids: [pv[0].avances[0].id], validar: true });
assert.ok(r.ok, JSON.stringify(r));
const esperado = Math.round(grande.importe / tot * 100 * 50 / 100 * 10) / 10;
const av = gas.llamar({}, 'presupuestoObra', { dr }).datos.avance;
assert.ok(Math.abs(av - esperado) < 0.2, av + ' vs ' + esperado);
assert.strictEqual(gas.leer_('ventas', 'Obras').find((o) => o.dr === dr).avance, Math.round(av));
ok('el Edson acepta y el avance de la obra sube según el peso de la partida (' + av + ' %) y se apunta en la ficha');

// volver a guardar partidas conserva el avance
r = gas.llamar({}, 'guardarPartidas', { dr, partidas: prop });
assert.strictEqual(gas.llamar({}, 'presupuestoObra', { dr }).datos.avance, av);
ok('si Fernando vuelve a guardar las partidas, se conserva el avance (lo anterior queda archivado)');
// Lista de calidad: para dar una partida al 100 % hay que marcar todos los puntos de su oficio
estado.email = '';
const pp2 = gas.llamar(op, 'partidasParte', { dr }).datos.partidas;
const alic = pp2.find((p) => p.codigo === '07.01');
assert.ok(alic.checklist.length >= 3 && alic.checklist.some((x) => /juntas/i.test(x)), JSON.stringify(alic.checklist));
const hoyIso = gas.iso_(new Date());
r = gas.llamar(op, 'guardarParte', { dr, fecha: hoyIso, horas: '8', trabajo: 'Alicatado terminado', avances: [{ codigo: '07.01', porcentaje: 100 }] });
assert.ok(!r.ok && /lista de calidad/.test(r.mensaje));
r = gas.llamar(op, 'guardarParte', { dr, fecha: hoyIso, horas: '8', trabajo: 'Alicatado terminado', avances: [{ codigo: '07.01', porcentaje: 100, checklist: alic.checklist.map(() => true) }] });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.leer_('produccion', 'Calidad').length, 1);
ok('para dar una partida por terminada hay que marcar su lista de calidad (alicatado: juntas, niveles, silicona) y queda apuntado');

// Estoy parado
r = gas.llamar(op, 'estoyParado', { dr, motivo: 'Falta material', detalle: 'Falta el cemento cola' });
assert.ok(r.ok, JSON.stringify(r));
estado.email = F;
let par = gas.llamar({}, 'paradas', {}).datos.paradas;
assert.strictEqual(par.length, 1); assert.strictEqual(par[0].motivo, 'Falta material');
assert.ok(gas.llamar({}, 'panel', {}).datos.accion.some((a) => /está parado/.test(a.texto)));
assert.ok(gas.llamar({}, 'resolverParada', { id: par[0].id, nota: 'Llevado a las 10:00' }).ok);
assert.strictEqual(gas.llamar({}, 'paradas', {}).datos.paradas.length, 0);
ok('"Estoy parado": le sale al Edson y en el panel de Fernando; se marca como resuelto');

// Compras por partida
const foto = Buffer.concat([Buffer.from([0xFF, 0xD8]), Buffer.alloc(200)]).toString('base64');
const compra = (codigo) => gas.llamar({}, 'guardarCompra', { dr, codigo, proveedor: 'Almacén', descripcion: 'Cemento cola', pago: gas.listas_().pago[0], fecha: hoyIso, importe: '1.500', fotos: [foto] });
r = compra('07.01'); assert.ok(r.ok, JSON.stringify(r));
r = compra(''); assert.ok(r.ok, JSON.stringify(r));
const sinP = gas.llamar({}, 'comprasSinPartida', {}).datos;
assert.strictEqual(sinP.compras.length, 1);
assert.ok(gas.llamar({}, 'asignarPartida', { compra: sinP.compras[0].id, codigo: '07.01' }).ok);
const pr = gas.llamar({}, 'presupuestoObra', { dr }).datos;
assert.strictEqual(pr.partidas.find((p) => p.codigo === '07.01').compras, 3000);
assert.strictEqual(pr.comprasSinPartida.compras, 0);
ok('compras por partida: si no se sabe, queda pendiente de asignar; luego se asigna y se ve el gasto de cada partida');
console.log('TODO CORRECTO: ' + n + ' comprobaciones.');
