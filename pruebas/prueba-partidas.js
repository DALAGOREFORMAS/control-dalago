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
const FIRM_CAR = '01 CARPINTERÍA\n\n01.01 Armario empotrado\n\nUd 1 1.200,00 1.200,00\n\n01.02 Puerta de paso\n\nUd 2 300,00 600,00\n';
const EJEC_CAR = '1. Montaje\n\n[ ] 01.01 Dormitorio · Armario empotrado Carpintero 1 Ud\n\n[ ] 01.02 Pasillo · Puerta de paso Carpintero 2 Ud\n';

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
// Presupuesto y partidas desde el lead: al ganarlo, la obra nace con ellas
const lead = gas.llamar({}, 'guardarLead', { nombre: 'Cliente lead', telefono: '600222333', servicio: 'Baños', zona: 'San Juan', estado: 'Visita hecha' }).datos.dr;
r = gas.llamar({}, 'leerPartidas', { dr: lead, textoFirmado: FIRM, textoEjecucion: EJEC });
assert.ok(r.ok, JSON.stringify(r));
assert.ok(gas.llamar({}, 'guardarPartidas', { dr: lead, partidas: r.datos.partidas }).ok);
assert.ok(gas.llamar({}, 'presupuestoObra', { dr: lead }).datos.esLead);
const vl = gas.llamar({}, 'ventas', {}).datos.leads.find((x) => x.dr === lead);
assert.ok(Math.abs(vl.totalPartidas - tot) < 0.01);
assert.ok(!gas.llamar({}, 'partidasParte', { dr: lead }).ok, 'un lead no sale en los partes');
r = gas.llamar({}, 'ganarLead', { dr: lead, importe: '14.000' });
assert.ok(r.ok, JSON.stringify(r));
const pl = gas.llamar({}, 'presupuestoObra', { dr: lead }).datos;
assert.ok(!pl.esLead && pl.partidas.length === prop.length);
assert.strictEqual(gas.leer_('ventas', 'Obras').find((o) => o.dr === lead).avance, 0);
ok('se pueden subir el presupuesto y las partidas en el lead; al ganarlo, la obra nace con ellas (y propone el importe)');
// Varios presupuestos en el mismo lead (obra y carpintería), cada uno con su lista de ejecución
const lead2 = gas.llamar({}, 'guardarLead', { nombre: 'Cliente dos', telefono: '600444555', servicio: 'Reforma', zona: 'Centro', estado: 'Visita hecha' }).datos.dr;
const pdf = Buffer.from('%PDF-1.4 prueba ' + 'x'.repeat(200)).toString('base64');
const textos = {};
[['firmado', 'Obra', FIRM], ['ejecucion', 'Obra', EJEC], ['firmado', 'Carpintería', FIRM_CAR], ['ejecucion', 'Carpintería', EJEC_CAR]].forEach(([tipo, grupo, txt]) => {
  const x = gas.llamar({}, 'subirPresupuesto', { dr: lead2, tipo, grupo, pdf });
  assert.ok(x.ok, JSON.stringify(x));
  const fila = gas.leer_('ventas', 'Presupuestos').find((p) => p.id === x.datos.id);
  textos[fila.fileId] = txt;
});
gas.textoDePdf_ = (id) => textos[id];
assert.strictEqual(gas.llamar({}, 'presupuestoObra', { dr: lead2 }).datos.pdfs.length, 4);
r = gas.llamar({}, 'leerPartidas', { dr: lead2 });
assert.ok(r.ok, JSON.stringify(r));
const cods = r.datos.partidas.map((p) => p.codigo);
assert.ok(cods.includes('OBR-07.01') && cods.includes('CAR-01.01'), cods.join(','));
assert.ok(r.datos.partidas.find((p) => p.codigo === 'CAR-01.01').fase.startsWith('Carpintería · '));
assert.ok(gas.llamar({}, 'guardarPartidas', { dr: lead2, partidas: r.datos.partidas }).ok);
ok('varios presupuestos en el mismo lead (Obra y Carpintería): cada uno se junta con su lista y los códigos no se mezclan');
// 0.9.49: solo con la lista de ejecución (sin presupuesto firmado)
const dr3 = gas.llamar({}, 'guardarObra', { cliente: 'Cedes Agua', direccion: 'Nave', barrio: 'San Vicente', tipo: 'Nave', estado: 'En curso' }).datos.dr;
const xe = gas.llamar({}, 'subirPresupuesto', { dr: dr3, tipo: 'ejecucion', grupo: 'Obra', pdf });
assert.ok(xe.ok, JSON.stringify(xe));
textos[gas.leer_('ventas', 'Presupuestos').find((p) => p.id === xe.datos.id).fileId] = EJEC;
r = gas.llamar({}, 'leerPartidas', { dr: dr3 });
assert.ok(r.ok, JSON.stringify(r));
assert.ok(r.datos.partidas.length > 3 && r.datos.partidas.every((p) => p.importe === ''));
assert.ok(r.datos.avisos.some((a) => /sin presupuesto firmado/.test(a)));
const g3 = gas.llamar({}, 'guardarPartidas', { dr: dr3, partidas: r.datos.partidas });
assert.ok(g3.ok && g3.datos.sinImportes, JSON.stringify(g3));
const pesos = gas.leer_('produccion', 'Partidas').filter((p) => p.dr === dr3 && !gas.siNo_(p.archivado)).map((p) => gas.num_(p.peso));
assert.ok(pesos.length === r.datos.partidas.length && Math.abs(pesos[0] - pesos[pesos.length - 1]) < 0.01);
ok('con solo la lista de ejecución se guardan las partidas (sin importes, todas pesan lo mismo)');
// 0.9.60: hoja de costes y material: no se lee como partidas; la abren el Edson y la Fabíola (el operario no)
estado.email = F;
const xc = gas.llamar({}, 'subirPresupuesto', { dr: dr3, tipo: 'costes', grupo: 'Obra', pdf });
assert.ok(xc.ok, JSON.stringify(xc));
textos[gas.leer_('ventas', 'Presupuestos').find((p) => p.id === xc.datos.id).fileId] = 'COSTES INTERNOS 99.999,00';
r = gas.llamar({}, 'leerPartidas', { dr: dr3 });
assert.ok(r.ok && r.datos.partidas.every((p) => p.importe === ''), 'la hoja de costes no se lee como precio');
const uE = gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U03');
gas.actualizarFila_('admin', 'Usuarios', uE._fila, { activo: 'Sí' }); gas.CacheService.getScriptCache().remove('USUARIOS');
const enlE = gas.llamar({}, 'crearEnlace', { id: 'U03' }).datos;
estado.email = '';
const se3 = { s: gas.entrar(enlE.url.split('?u=')[1], enlE.pin).datos.s };
let hc = gas.llamar(se3, 'hojaCostes', { dr: dr3 });
assert.ok(hc.ok && hc.datos.pdf.length > 10, JSON.stringify(hc).slice(0, 200));
assert.strictEqual(gas.llamar(op, 'hojaCostes', { dr: dr3 }).codigo, 'SIN_PERMISO');
assert.strictEqual(gas.llamar(se3, 'hojaCostes', { dr: dr }).codigo, 'NO_EXISTE');
estado.email = F;
ok('hoja de costes y material: no cuenta como precio; la abre el Edson, el operario no');
// 0.9.62: el Edson cambia, añade y quita partidas (sin importes)
estado.email = '';
let ep = gas.llamar(se3, 'partidasEditar', { dr: dr3 });
assert.ok(ep.ok && ep.datos.partidas.length > 3 && !('importe' in ep.datos.partidas[0]), JSON.stringify(ep).slice(0, 200));
const n0 = ep.datos.partidas.length, c0 = ep.datos.partidas[0].codigo;
r = gas.llamar(se3, 'editarPartida', { dr: dr3, accion: 'cambiar', codigo: c0, descripcion: 'Quitar los azulejos de la cocina con cuidado', fase: 'Demolición', oficio: 'Albañil' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(gas.partidasDe_(dr3).find((p) => p.codigo === c0).descripcion, 'Quitar los azulejos de la cocina con cuidado');
r = gas.llamar(se3, 'editarPartida', { dr: dr3, accion: 'nueva', descripcion: 'Tapar los agujeros del garaje', oficio: 'Albañil' });
assert.ok(r.ok && r.datos.codigo === 'EXT-01', JSON.stringify(r));
r = gas.llamar(se3, 'editarPartida', { dr: dr3, accion: 'archivar', codigo: c0 });
assert.ok(r.ok, JSON.stringify(r));
const pz = gas.partidasDe_(dr3);
assert.strictEqual(pz.length, n0);
const sumaPesos = pz.reduce((t, p) => t + gas.num_(p.peso), 0);
assert.ok(Math.abs(sumaPesos - 100) < 1, 'pesos ' + sumaPesos);
assert.strictEqual(gas.llamar(op, 'editarPartida', { dr: dr3, accion: 'nueva', descripcion: 'xxx' }).codigo, 'SIN_PERMISO');
estado.email = F;
ok('el Edson cambia el texto de una partida, añade otra (EXT-01) y quita otra; los pesos se reparten; el operario no puede');
// Informe de la semana
const inf = gas.llamar({}, 'informeSemana', {});
assert.ok(inf.ok, JSON.stringify(inf));
const io = inf.datos.obras.find((o) => o.dr === dr);
assert.ok(io && io.ganado > 0 && io.partes >= 2 && io.compras === 2 && io.partidasAvanzadas.length >= 1, JSON.stringify(io));
assert.ok(io.paradas.some((p) => !p.abierta), 'la parada resuelta sale como "estuvo parado"');
estado.email = '';
assert.ok(!gas.llamar(op, 'informeSemana', {}).ok, 'solo Fernando');
estado.email = F;
ok('informe de la semana: avance ganado, partes, horas, compras y paradas de cada obra (solo para Fernando)');
console.log('TODO CORRECTO: ' + n + ' comprobaciones.');

// 0.9.22: al ganar un lead con los PDF subidos, las partidas se cargan solas
{
  const lead3 = gas.llamar({}, 'guardarLead', { nombre: 'Ramón', telefono: '647000000', origen: 'Recomendado', estado: 'Presupuesto enviado', fechaEnvio: gas.iso_(new Date()) }).datos.dr;
  const tf = gas.leer_('ventas', 'Presupuestos').find((x) => /^firmado/.test(x.tipo));
  gas.anadir_('ventas', 'Presupuestos', { id: 'PR-T1', dr: lead3, tipo: 'firmado|Obra', archivo: 'f.pdf', enlace: 'x', fileId: tf ? tf.fileId : 'F1', subido: new Date(), por: 'Fernando', archivado: 'No' });
  const g = gas.llamar({}, 'ganarLead', { dr: lead3, importe: 1000 });
  assert.ok(g.ok, JSON.stringify(g));
  assert.ok(g.datos.partidas > 0, 'partidas cargadas solas: ' + JSON.stringify(g.datos));
  assert.strictEqual(gas.partidasDe_(lead3).length, g.datos.partidas);
  ok('al ganar el lead, las partidas del PDF se cargan solas (' + g.datos.partidas + ')');
}
