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

// Leads desde el correo (formularios de la web)
const correo = (id, asunto, cuerpo) => ({ getId: () => id, getSubject: () => asunto, getPlainBody: () => cuerpo, getDate: () => new Date() });
const landing = 'Nombre: María Jose\nTeléfono: 628087456\nCorreo electrónico: mj@example.com\nTipo de reforma: Otra\nCiudad: Torre Pacheco (Murcia)\n10.000-29.999€\nComentarios: Reforma de fachada y jardín\non\n\n---\n\nFecha: diciembre 5, 2026\nURL de la página: https://www.dalagoreformas.com/landing/?utm_medium=paid&utm_source=ig\n';
const presu = 'Nombre: Juan Pérez\nTeléfono: 611222333\nEmail: jp@example.com\nMunicipio de la obra: Alicante\nestancias: Baño, Cocina\ncuando: Lo antes posible\nest_min: 12200\nest_max: 16300\nestimacion: 12.200 € – 16.300 € + IVA\n\n---\nURL de la página: https://www.dalagoreformas.com/presupuesto-reforma/\n';
const prueba = 'Nombre: PRUEBA Kubik\nTeléfono: 600000000\ncomentarios: test, no contactar\n';
const hilos = [{ getMessages: () => [correo('m1', 'Lead LP Reformas Dalago', landing)] },
  { getMessages: () => [correo('m2', 'Nuevo presupuesto web · Baño, Cocina', presu), correo('m3', 'Nuevo presupuesto web', prueba)] }];
gas.GmailApp = { search: () => hilos };
r = gas.llamar({}, 'leadsCorreo', {});
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.creados, 2); assert.strictEqual(r.datos.omitidos, 1);
v = gas.llamar({}, 'ventas', {}).datos;
const mj = v.leads.find((x) => x.nombre === 'María Jose');
assert.strictEqual(mj.telefono, '628087456'); assert.strictEqual(mj.origen, 'Instagram'); assert.strictEqual(mj.zona, 'Torre Pacheco (Murcia)');
assert.strictEqual(mj.valor, 20000); assert.strictEqual(mj.estado, 'Lead'); assert.ok(v.hoyToca.some((x) => x.dr === mj.dr));
const jp = v.leads.find((x) => x.nombre === 'Juan Pérez');
assert.strictEqual(jp.valor, 14250); assert.strictEqual(jp.servicio, 'Baño, Cocina'); assert.strictEqual(jp.origen, 'Web / landing page');
assert.strictEqual(gas.llamar({}, 'leadsCorreo', {}).datos.creados, 0, 'no repite');
hilos.push({ getMessages: () => [correo('m4', 'Lead LP Reformas Dalago', 'Nombre: Mª José\nTeléfono: +34 628 087 456\nComentarios: Sigo interesada\n---\nURL de la página: x'),
  correo('m5', 'Lead LP Reformas Dalago', 'Nombre: Alfonso\nTeléfono: 619662258\nCiudad: Biar\nMás de 50.000€\nComentarios: Edificio\n---\nURL de la página: https://x/?utm_source=an')] });
r = gas.llamar({}, 'leadsCorreo', {});
assert.strictEqual(r.datos.creados, 1);
v = gas.llamar({}, 'ventas', {}).datos;
assert.match(v.leads.find((x) => x.nombre === 'María Jose').observaciones, /Volvió a escribir.*Sigo interesada/);
const alf = v.leads.find((x) => x.nombre === 'Alfonso');
assert.strictEqual(alf.valor, 60000); assert.strictEqual(alf.origen, 'Facebook');
ok('lee los formularios de la web del correo: crea lead + cliente con teléfono, origen, zona y valor; ignora pruebas y no repite');

{ const r1 = gas.llamar({}, 'guardarLead', { nombre: 'Recomendada', telefono: '611000111', origen: 'Recomendado', origenDetalle: 'Antonio Pérez', estado: 'Lead' });
  assert.ok(r1.ok, JSON.stringify(r1));
  const r2 = gas.llamar({}, 'guardarLead', { nombre: 'De feria', telefono: '611000222', origen: 'Otro', origenDetalle: 'Feria de Alicante', estado: 'Lead' });
  const vv = gas.llamar({}, 'ventas', {}).datos;
  assert.strictEqual(vv.leads.find((x) => x.dr === r1.datos.dr).origen, 'Recomendado (Antonio Pérez)');
  assert.strictEqual(vv.leads.find((x) => x.dr === r2.datos.dr).origen, 'Otro (Feria de Alicante)');
  assert.ok(vv.origenes.some((o) => o.origen === 'Recomendado') && !vv.origenes.some((o) => /\(/.test(o.origen)));
  console.log('  ✓ origen "Recomendado (quién)" y "Otro (de dónde)"; en las cuentas por origen cuentan como Recomendado y Otro'); }
console.log('\nTODO CORRECTO: ' + n + ' comprobaciones.');

// 0.9.20: descartar un lead por estar a más de 50 km (un clic)
{
  const { crearEntorno } = require('./simulador-gas');
  const F2 = 'fernando@dalagoreformas.net'; const e2 = crearEntorno(); e2.estado.emailDueno = F2; e2.estado.email = F2; e2.gas.instalar(); e2.gas.OCULTAR_EJEMPLOS = true;
  const g = e2.gas;
  const r1 = g.llamar({}, 'guardarLead', { nombre: 'María José', telefono: '628000000', origen: 'Instagram', zona: 'Torre Pacheco (Murcia)', estado: 'Lead' });
  require('assert').ok(r1.ok, JSON.stringify(r1));
  const r2 = g.llamar({}, 'descartarLejos', { dr: r1.datos.dr });
  require('assert').ok(r2.ok, JSON.stringify(r2));
  const l = g.leer_('ventas', 'Leads').find((x) => x.dr === r1.datos.dr);
  require('assert').strictEqual(l.estado, 'Perdido'); require('assert').ok(/50 km/.test(l.motivo));
  require('assert').ok(!g.llamar({}, 'descartarLejos', { dr: r1.datos.dr }).ok, 'no dos veces');
  console.log('  ✓ descartar lead a más de 50 km: queda Perdido con su motivo');
}

// 0.9.28: los presupuestos enviados salen arriba en la lista de leads
{
  const ls = gas.llamar({}, 'ventas', {}).datos.leads;
  const pos = ls.map((l) => gas.ORDEN_LEAD[l.estado]);
  for (let i = 1; i < pos.length; i++) assert.ok(pos[i - 1] <= pos[i], 'orden de estados: ' + ls.map((l) => l.estado).join(', '));
  console.log('  ✓ la lista de leads empieza por los presupuestos enviados (0.9.28)');
}

// 0.9.31: llamada hecha con próxima cita: deja de salir en "Hoy toca" y no se propone perdido hasta esa fecha
{
  const { crearEntorno } = require('./simulador-gas');
  const F3 = 'fernando@dalagoreformas.net'; const e3 = crearEntorno(); e3.estado.emailDueno = F3; e3.estado.email = F3; e3.gas.instalar(); e3.gas.OCULTAR_EJEMPLOS = true;
  const g = e3.gas, A = require('assert');
  const hace40 = g.sumarDias_(g.iso_(new Date()), -40), dentro5 = g.sumarDias_(g.iso_(new Date()), 5);
  const r1 = g.llamar({}, 'guardarLead', { nombre: 'Cristian', telefono: '600123123', estado: 'Presupuesto enviado', fechaEnvio: hace40, importe: '11975,32' });
  A.ok(r1.ok, JSON.stringify(r1));
  let v = g.llamar({}, 'ventas', {}).datos;
  A.ok(v.hoyToca.some((l) => l.dr === r1.datos.dr), 'antes de la llamada sale en Hoy toca');
  const r2 = g.llamar({}, 'llamadaHecha', { dr: r1.datos.dr, nota: 'Reunión el lunes', proximaFecha: dentro5, proxima: 'Reunión para aprobar' });
  A.ok(r2.ok, JSON.stringify(r2));
  v = g.llamar({}, 'ventas', {}).datos;
  A.ok(!v.hoyToca.some((l) => l.dr === r1.datos.dr), 'tras la llamada con cita ya no sale hoy');
  const l = v.leads.find((x) => x.dr === r1.datos.dr);
  A.strictEqual(l.toca, dentro5); A.strictEqual(l.tocaQue, 'Reunión para aprobar'); A.ok(!l.perdidoPropuesto);
  A.strictEqual(g.llamar({}, 'llamadaHecha', { dr: r1.datos.dr, proximaFecha: hace40 }).codigo, 'DATOS');
  console.log('  ✓ "Llamada hecha" con próxima cita: sale de Hoy toca y no se propone perdido (0.9.31)');
}

// 0.9.31: también se apunta la llamada en un lead "En espera"
{
  const { crearEntorno } = require('./simulador-gas');
  const F4 = 'fernando@dalagoreformas.net'; const e4 = crearEntorno(); e4.estado.emailDueno = F4; e4.estado.email = F4; e4.gas.instalar(); e4.gas.OCULTAR_EJEMPLOS = true;
  const g = e4.gas, A = require('assert');
  const r1 = g.llamar({}, 'guardarLead', { nombre: 'Javi', telefono: '600999888', estado: 'En espera', proximaFecha: g.iso_(new Date()), proxima: 'Llamar' });
  A.ok(r1.ok, JSON.stringify(r1));
  const r2 = g.llamar({}, 'llamadaHecha', { dr: r1.datos.dr, nota: 'sigue en espera', proximaFecha: g.sumarDias_(g.iso_(new Date()), 5), proxima: 'Volver a llamar' });
  A.ok(r2.ok, JSON.stringify(r2));
  A.ok(!g.llamar({}, 'ventas', {}).datos.hoyToca.some((l) => l.dr === r1.datos.dr));
  console.log('  ✓ "Llamada hecha" también en un lead En espera; pasa a dentro de 5 días (0.9.31)');
}
