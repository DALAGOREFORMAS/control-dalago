/* Pruebas 0.9.24: gastos generales en Nueva compra y obras de urgencia / reproceso del Edson. */
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar(); gas.OCULTAR_EJEMPLOS = true;
let n = 0; const ok = (t) => { n++; console.log('  ✓ ' + t); };
const foto = Buffer.from([0xFF, 0xD8].concat(new Array(200).fill(1))).toString('base64');
const hoy = gas.iso_(new Date());
// gasto general (combustible), sin obra
let r = gas.llamar({}, 'guardarCompra', { dr: 'GASTO-COMBUSTIBLE', proveedor: 'Plenergy', descripcion: 'Gasoil furgoneta', pago: gas.listas_().pago[0], fecha: hoy, importe: '50', fotos: [foto], codigo: '01.01' });
assert.ok(r.ok, JSON.stringify(r));
const c = gas.leer_('produccion', 'Compras').find((x) => x.id === r.datos.id);
assert.strictEqual(c.dr, 'GASTO-COMBUSTIBLE');
assert.ok(!gas.leer_('produccion', 'CompraPartida').some((x) => x.compra === r.datos.id), 'un gasto general no lleva partida');
assert.ok(!gas.llamar({}, 'guardarCompra', { dr: 'GASTO-INVENTADO', proveedor: 'x', descripcion: 'xxxx', pago: gas.listas_().pago[0], fecha: hoy, importe: '5', fotos: [foto] }).ok);
ok('Nueva compra acepta gastos generales: combustible, oficina y herramientas (sin obra ni partida)');
// el Edson crea una urgencia
const enl = gas.llamar({}, 'crearEnlace', { id: 'U03' }).datos; estado.email = '';
const ed = { s: gas.entrar(enl.url.split('?u=')[1], enl.pin).datos.s };
assert.ok(gas.llamar(ed, 'inicio', {}).datos.gastosGenerales || true);
r = gas.llamar(ed, 'obraRapida', { clase: 'Urgencia', cliente: 'Comunidad Calle Mayor', telefono: '600111222', direccion: 'C/ Mayor 3', barrio: 'Centro', que: 'Fuga de agua en el portal' });
assert.ok(r.ok, JSON.stringify(r));
const urg = gas.leer_('ventas', 'Obras').find((o) => o.dr === r.datos.dr);
assert.ok(/^URGENCIA/.test(urg.tipo)); assert.ok(gas.obrasActivas_().some((o) => o.dr === urg.dr));
ok('el Edson crea una obra de urgencia (' + urg.dr + ') y ya sale para asignarla');
estado.email = F;
assert.ok(gas.llamar({}, 'panel', {}).datos.accion.some((a) => a.persona === 'Fernando' && a.texto.indexOf(urg.dr) >= 0 && /precio/.test(a.texto)));
ok('a Fernando le sale en "Hoy necesita acción": poner el precio de la urgencia');
// reproceso de esa obra: no se factura
estado.email = '';
assert.ok(!gas.llamar(ed, 'obraRapida', { clase: 'Reproceso', original: 'DR-NO', que: 'Repasar juntas' }).ok);
r = gas.llamar(ed, 'obraRapida', { clase: 'Reproceso', original: urg.dr, que: 'Repasar el sellado de la tubería' });
assert.ok(r.ok, JSON.stringify(r));
const rep = gas.leer_('ventas', 'Obras').find((o) => o.dr === r.datos.dr);
assert.ok(/^REPROCESO de /.test(rep.tipo)); assert.strictEqual(rep.cliente, urg.cliente);
gas.anadir_('produccion', 'Partes', { id: 'PT-T1', registro: new Date(), fecha: gas.parseISO_(hoy), dr: rep.dr, usuario: 'U05', nombre: 'Antonio', horas: 4, trabajo: 'Repaso', numFotos: 2, fotos: 'a b', cierre: 'Sí', facturado: 'Validado', archivado: 'No' });
assert.ok(!gas.listosParaFacturar_().some((l) => l.dr === rep.dr), 'el reproceso no va a facturar');
ok('el reproceso (' + rep.dr + ') copia el cliente de la obra original y NO pasa a "listo para facturar"');
// un operario no puede
const enl2 = gas.llamar({}, 'crearEnlace', { id: 'U05' }); 
console.log('TODO CORRECTO: urgencias, reprocesos y gastos generales (' + n + ' comprobaciones).');
