/* Pruebas: coste completo y margen por obra, punto de equilibrio y calendario de impuestos. */
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');

const FERNANDO = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = FERNANDO;
estado.email = FERNANDO;
gas.instalar();
gas.OCULTAR_EJEMPLOS = true;   // como en producción: solo datos reales
let n = 0;
const ok = (t) => { n++; console.log('  ✓ ' + t); };
const hoy = gas.iso_(new Date());

console.log('Coste completo y margen');
let r = gas.llamar({}, 'guardarObra', { cliente: 'Costa Blanca (Sedes Agua SL)', direccion: 'Polígono El Campillo s/n', barrio: 'Elda', tipo: 'Restauración de oficinas',
  estado: gas.listas_().estadoObra[1], inicio: hoy, avance: '50', presupuesto: '10.000', costePrev: '7.000' });
assert.ok(r.ok, JSON.stringify(r));
const dr = r.datos.dr;
const obra = gas.leer_('ventas', 'Obras').find((o) => o.dr === dr);
gas.anadir_('produccion', 'Compras', { id: 'CP-T1', fecha: gas.parseISO_(hoy), dr, proveedor: 'Leroy', importe: 1210, estado: 'Revisada', archivado: 'No' });
gas.anadir_('financiero', 'Pagos', { id: 'PG-T1', dr, proveedor: 'Subcontrata pintura', concepto: 'Factura', importe: 2420, vence: gas.parseISO_(hoy), pagado: 'No', archivado: 'No' });
gas.anadir_('produccion', 'Partes', { id: 'PT-T1', fecha: gas.parseISO_(hoy), dr, usuario: 'U06', nombre: 'Daverson', horas: 20, trabajo: 'x', numFotos: 0, cierre: 'No', archivado: 'No' });
const c = gas.costesObras_()[dr];
assert.strictEqual(c.compras, 1000); assert.strictEqual(c.facturas, 2000); assert.strictEqual(c.horasEur, 400); assert.strictEqual(c.total, 3400);
const m = gas.margenObra_(obra, c);
assert.strictEqual(m.costeEstimadoFinal, 7000); assert.strictEqual(m.margenPrevisto, 3000); assert.strictEqual(m.pctMargen, 30);
r = gas.llamar({}, 'obras', {});
assert.strictEqual(r.datos.obras.find((o) => o.dr === dr).margen.margenPrevisto, 3000);
ok('coste = compras + facturas con su DR + horas × 20 €/h, sin IVA (3.400 €); margen previsto 3.000 € (30 %)');

gas.anadir_('produccion', 'Compras', { id: 'CP-T2', fecha: gas.parseISO_(hoy), dr, proveedor: 'Leroy', importe: 6050, estado: 'Revisada', archivado: 'No' });
let p = gas.llamar({}, 'panel', {}).datos;
const mo = p.margen.obras.find((x) => x.dr === dr);
assert.ok(mo.costeFinal > 10000 && mo.margen < 0);
assert.ok(p.accion.some((a) => a.persona === 'Fernando' && a.texto.indexOf(dr) === 0 && a.nivel === 'rojo'));
ok('si el gasto se dispara frente al avance, el margen previsto sale negativo y avisa a Fernando en rojo');

console.log('Punto de equilibrio');
r = gas.llamar({}, 'guardarFijo', { tipo: 'Pago fijo', entidad: 'Casero', concepto: 'Alquiler', cuota: '3.600', cadaMeses: '6', proxima: gas.sumarDias_(hoy, 40) });
assert.ok(r.ok, JSON.stringify(r));
r = gas.llamar({}, 'guardarFijo', { tipo: 'Deuda', entidad: 'VW', concepto: 'Transporter', cuota: '238', cadaMeses: '1', proxima: gas.sumarDias_(hoy, 5), cuotas: '20' });
assert.ok(r.ok);
p = gas.llamar({}, 'panel', {}).datos;
assert.strictEqual(p.equilibrio.fijosMes, 838);
assert.strictEqual(p.equilibrio.ventasNecesarias, Math.round(838 / (p.equilibrio.pctMargen / 100)));
ok('gastos fijos al mes 838 € (alquiler 600 + furgoneta 238) → ventas mínimas según el margen medio');

console.log('Impuestos');
estado.email = FERNANDO;
r = gas.llamar({}, 'crearCalendarioFiscal', {});
assert.ok(r.ok, JSON.stringify(r));
assert.ok(r.datos.nuevos >= 10);
assert.strictEqual(gas.llamar({}, 'crearCalendarioFiscal', {}).datos.nuevos, 0);
let im = gas.llamar({}, 'impuestos', {}).datos.pendientes;
const iva4t = im.find((x) => x.modelo === '303' && x.periodo === '4T 2026');
assert.ok(iva4t); assert.strictEqual(iva4t.iso, '2027-02-01'); // el 30/01/2027 es sábado
r = gas.llamar({}, 'guardarImpuesto', { tipo: 'Atrasado', concepto: 'Retenciones de nóminas 3T 2026', modelo: '111', importe: '1.840,50', vence: hoy, notas: 'Recargo 20 %' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.llamar({}, 'guardarImpuesto', { tipo: 'Atrasado', concepto: 'Sin importe', vence: hoy }).codigo, 'DATOS');
im = gas.llamar({}, 'impuestos', {}).datos.pendientes;
assert.ok(im[0].prioridad && im[0].concepto.startsWith('Retenciones'));
p = gas.llamar({}, 'panel', {}).datos;
assert.ok(p.accion.some((a) => /PRIORIDAD/.test(a.texto) && a.nivel === 'rojo'));
r = gas.llamar({}, 'guardarImpuesto', { id: iva4t.id, importe: '2.500' });
assert.ok(r.ok);
r = gas.llamar({}, 'guardarImpuesto', { id: im[0].id, pagado: true });
assert.ok(r.ok);
assert.ok(!gas.llamar({}, 'impuestos', {}).datos.pendientes.some((x) => x.id === im[0].id));
ok('calendario de 12 meses (fechas en día hábil), impuestos atrasados como PRIORIDAD en rojo; importe y pagado');

console.log('\nTODO CORRECTO: ' + n + ' comprobaciones.');
