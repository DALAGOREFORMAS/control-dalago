/* Pruebas de Ventas (solo Fernando): leads, seguimiento, perdido, ganado → obra e importación. */
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');

const FERNANDO = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = FERNANDO;
estado.email = FERNANDO;
gas.instalar();
let n = 0;
const ok = (t) => { n++; console.log('  ✓ ' + t); };
const hoy = gas.iso_(new Date());
const anio = Number(hoy.slice(0, 4));
const primero = 'DR-' + anio + '-' + String((gas.DR_YA_USADOS[anio] || 0) + 1).padStart(3, '0');

console.log('Ventas');
let r = gas.llamar({}, 'inicio', {});
assert.ok(Array.from(r.datos.pantallas).includes('ventas'));
r = gas.llamar({}, 'ventas', {});
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.siguiente, primero);
ok('Fernando ve Ventas; el primer código es ' + primero + ' (sigue a las carpetas de Drive)');

r = gas.llamar({}, 'guardarLead', { nombre: 'Cristian Méndez', telefono: '600000000', origen: 'Kubik', servicio: 'Reforma integral', zona: 'San Juan', valor: '25.000' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.dr, primero);
const dr = r.datos.dr;
const clientes = gas.leer_('ventas', 'Clientes').filter((c) => /^CL-\d+$/.test(c.id));
assert.strictEqual(clientes.length, 1);
assert.strictEqual(gas.llamar({}, 'ventas', {}).datos.siguiente.slice(-3), String(Number(primero.slice(-3)) + 1).padStart(3, '0'));
ok('al crear un lead se crea también el cliente y el siguiente DR avanza');

r = gas.llamar({}, 'guardarLead', { dr, nombre: 'Cristian Méndez', estado: 'Presupuesto enviado', importe: '30.250' });
assert.strictEqual(r.codigo, 'DATOS');
const envio = gas.sumarDias_(hoy, -3);
r = gas.llamar({}, 'guardarLead', { dr, nombre: 'Cristian Méndez', origen: 'Kubik', estado: 'Presupuesto enviado', fechaEnvio: envio, importe: '30.250' });
assert.ok(r.ok, JSON.stringify(r));
let v = gas.llamar({}, 'ventas', {}).datos;
let l = v.hoyToca.find((x) => x.dr === dr);
assert.ok(l, 'toca llamar (2 días tras el envío)');
assert.match(l.tocaQue, /1 de 3/);
r = gas.llamar({}, 'llamadaHecha', { dr, nota: 'Lo está pensando' });
assert.ok(r.ok);
v = gas.llamar({}, 'ventas', {}).datos;
l = v.leads.find((x) => x.dr === dr);
assert.strictEqual(l.toca, gas.sumarDias_(envio, 7));
assert.ok(!v.hoyToca.some((x) => x.dr === dr));
assert.match(l.observaciones, /Lo está pensando/);
ok('presupuesto enviado: llamada a los 2 días; al hacerla, la siguiente pasa al día 7');

r = gas.llamar({}, 'guardarLead', { nombre: 'Lead viejo', origen: 'DAMI', estado: 'Presupuesto enviado', fechaEnvio: gas.sumarDias_(hoy, -31), importe: '8000' });
assert.ok(r.ok);
v = gas.llamar({}, 'ventas', {}).datos;
assert.ok(v.hoyToca.find((x) => x.dr === r.datos.dr).perdidoPropuesto);
const viejo = r.datos.dr;
assert.strictEqual(gas.llamar({}, 'guardarLead', { dr: viejo, nombre: 'Lead viejo', estado: 'Perdido' }).codigo, 'DATOS');
r = gas.llamar({}, 'guardarLead', { dr: viejo, nombre: 'Lead viejo', origen: 'DAMI', estado: 'Perdido', motivo: 'No contesta' });
assert.ok(r.ok, JSON.stringify(r));
v = gas.llamar({}, 'ventas', {}).datos;
assert.deepStrictEqual(v.motivos.map((m) => m.motivo), ['No contesta']);
ok('30 días sin respuesta: propone perdido; perderlo exige el motivo y sale en "Por qué se pierden"');

r = gas.llamar({}, 'ganarLead', { dr, importe: '30.250' });
assert.ok(r.ok, JSON.stringify(r));
const obra = gas.leer_('ventas', 'Obras').find((o) => o.dr === dr);
assert.ok(obra && gas.num_(obra.presupuesto) === 30250 && obra.cliente === 'Cristian Méndez');
assert.ok(String(obra.carpeta).length > 10, 'carpeta en Drive');
v = gas.llamar({}, 'ventas', {}).datos;
assert.strictEqual(v.resumen.vendidoMes, 30250);
assert.strictEqual(v.resumen.cierre, 50);
assert.strictEqual(gas.llamar({}, 'ganarLead', { dr, importe: '1' }).codigo, 'DATOS');
assert.strictEqual(gas.llamar({}, 'panel', {}).datos.vendido >= 30250, true);
ok('ganado → crea la ficha de obra con el mismo DR y su carpeta; cuenta como vendido del mes (cierre 50 %)');

// Importación de la hoja antigua (solo lectura)
const vieja = gas.SpreadsheetApp.create('Control_Leads_Ventas_DALAGO');
const h = vieja.getSheets()[0];
h.getRange(1, 1, 1, 1).setValues([['DALAGO REFORMAS | CONTROL COMERCIAL DE LEADS']]);
h.getRange(4, 1, 1, 11).setValues([['Fecha de entrada', 'Cliente / Lead', 'Teléfono', 'Email', 'Origen del lead', 'Obra / Servicio', 'Estado', 'Valor estimado (€)', 'Fecha de visita / acción', 'Próximo seguimiento', 'Observaciones']]);
h.getRange(5, 1, 3, 11).setValues([
  ['28/10/2026', 'Antiguo', '', '', 'DAMI', 'BAÑO', 'LLAMAR', '', '', '', ''],
  ['15/11/2026', 'María Noviembre', '611111111', '', 'LEADS LAND PAGE', 'REFORMA INTEGRAL', 'AGENDADO VISITA', '', '30/11/2026', '', 'Con arquitecto'],
  [new Date(2026, 11, 2, 12), 'Pepe Diciembre', '', '', 'RECOMENDADO', 'COCINA', 'PROJETO', '', '', '', 'Esperando a Fabíola']
]);
estado.libros[gas.HOJA_LEADS_ANTIGUA] = vieja;
const antes = h.datos.map((f) => f.slice());
r = gas.llamar({}, 'importarLeads', { desde: '2026-11-01' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.traidos, 2); assert.strictEqual(r.datos.saltados, 1);
assert.deepStrictEqual(h.datos, antes, 'la hoja antigua no se toca');
v = gas.llamar({}, 'ventas', {}).datos;
const maria = v.leads.find((x) => x.nombre === 'María Noviembre');
assert.strictEqual(maria.estado, 'Visita agendada'); assert.strictEqual(maria.fechaVisita, '2026-11-30');
assert.strictEqual(v.leads.find((x) => x.nombre === 'Pepe Diciembre').estado, 'Proyecto');
assert.strictEqual(gas.llamar({}, 'importarLeads', { desde: '2026-11-01' }).datos.traidos, 0);
ok('trae de la hoja antigua solo noviembre y diciembre, sin tocarla y sin repetir');

console.log('\nTODO CORRECTO: ' + n + ' comprobaciones.');
