/* Pruebas de RRHH: ficha de empleado, saldo de vacaciones, cursos con caducidad y nóminas con PIN. */
'use strict';
const assert = require('assert');
const { crearEntorno } = require('./simulador-gas');

const FERNANDO = 'fernando@dalagoreformas.net';
const FABIOLA = 'proyectos@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = FERNANDO;
estado.email = FERNANDO;
gas.instalar();
let n = 0;
const ok = (t) => { n++; console.log('  ✓ ' + t); };
const hoy = gas.iso_(new Date());
const anio = Number(hoy.slice(0, 4));
const jpg = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(300, 7)]).toString('base64');
const pdf = (txt) => Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.from(txt), Buffer.alloc(200, 32)]).toString('base64');

// Preparación: Antonio activo, Fabíola con su correo, Edson en etapa 2
gas.llamar({}, 'activarUsuario', { id: 'U05', activo: true });
const fab = gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U02');
gas.actualizarFila_('admin', 'Usuarios', fab._fila, { email: FABIOLA });
gas.CacheService.getScriptCache().remove('USUARIOS');
gas.actualizarFila_('admin', 'Config', gas.leer_('admin', 'Config').find((x) => /Etapa/.test(x.clave))._fila, { valor: '2' });
const entrar = (id) => {
  estado.email = FERNANDO;
  const r = gas.llamar({}, 'crearEnlace', { id });
  assert.ok(r.ok, JSON.stringify(r));
  estado.email = '';
  const e = gas.entrar(r.datos.url.split('?u=')[1], r.datos.pin);
  assert.ok(e.ok, JSON.stringify(e));
  return { ctx: { s: e.datos.s }, pin: r.datos.pin };
};
const isa = entrar('U04');
const antonio = entrar('U05');
const edson = entrar('U03');

console.log('Ajustes y permisos');
let r = gas.llamar(isa.ctx, 'rrhh', {});
assert.ok(r.ok, JSON.stringify(r));
const cfg = gas.config_();
assert.strictEqual(String(cfg['Días de vacaciones al año']), '22');
assert.strictEqual(String(cfg['Días del año anterior: se pueden usar hasta (dd/mm)']), '31/03');
assert.ok('Festivos (dd/mm/aaaa, separados por comas)' in cfg);
ok('Config recibe los ajustes de RRHH (22 días, festivos, 31/03) sin tocar lo que ya había');
assert.ok(!r.datos.personas.some((p) => p.id === 'U01'));
ok('Fernando (admin) no aparece como empleado');
for (const acc of ['rrhh', 'guardarEmpleado', 'guardarFormacion', 'subirNomina', 'archivarFormacion']) {
  assert.strictEqual(gas.llamar(antonio.ctx, acc, {}).codigo, 'SIN_PERMISO', acc);
  assert.strictEqual(gas.llamar(edson.ctx, acc, {}).codigo, 'SIN_PERMISO', acc);
}
ok('operarios y Edson no pueden abrir RRHH, fichas, cursos ni subir nóminas');

console.log('Ficha de empleado y vacaciones');
const finContrato = gas.sumarDias_(hoy, 20);
r = gas.llamar(isa.ctx, 'guardarEmpleado', { id: 'U05', contrato: 'Temporal (circunstancias de la producción)', categoria: 'Oficial 1ª', jornada: 'Completa',
  horasSemana: '40', alta: gas.sumarDias_(hoy, -100), finContrato, diasVac: '', pendAnt: '5', anioPend: String(anio), notas: '=HYPERLINK("x")' });
assert.ok(r.ok, JSON.stringify(r));
assert.ok(estado.escriturasCrudas.includes('\'=HYPERLINK("x")'));
assert.strictEqual(gas.llamar(isa.ctx, 'guardarEmpleado', { id: 'U01' }).codigo, 'DATOS');
assert.strictEqual(gas.llamar(isa.ctx, 'guardarEmpleado', { id: 'U05', contrato: 'Inventado' }).codigo, 'DATOS');
ok('la Isa guarda la ficha de Antonio (contrato, categoría, fechas); el texto con "=" queda como texto');

// Petición de 5 días laborables (lunes a viernes) con un festivo en medio → cuenta 4
let lunes = gas.lunesDe_(gas.sumarDias_(hoy, 21));
// semana sin festivos nacionales (si no, la prueba depende del día en que se ejecuta)
const FIJOS = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'];
while ([0, 1, 2, 3, 4].some((k) => FIJOS.includes(gas.sumarDias_(lunes, k).slice(5)))) lunes = gas.sumarDias_(lunes, 7);
const viernes = gas.sumarDias_(lunes, 4);
const miercoles = gas.sumarDias_(lunes, 2);
const festivo = miercoles.split('-').reverse().join('/');
gas.actualizarFila_('admin', 'Config', gas.leer_('admin', 'Config').find((x) => /^Festivos/.test(x.clave))._fila, { valor: festivo });
gas._festivos = null;
r = gas.llamar(antonio.ctx, 'pedirVacaciones', { tipo: 'Vacaciones', desde: lunes, hasta: viernes, motivo: '' });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.datos.dias, 4);
const idVac = r.datos.id;
ok('el festivo de Config no cuenta: lunes a viernes con un festivo = 4 días');
r = gas.llamar(antonio.ctx, 'pedirVacaciones', { tipo: 'Día libre / asuntos propios', desde: gas.sumarDias_(lunes, 7), hasta: gas.sumarDias_(lunes, 7) });
assert.ok(r.ok);
const idLibre = r.datos.id;

r = gas.llamar(edson.ctx, 'equipo', {});
const pet = r.datos.vacaciones.find((v) => v.id === idVac);
const mismoAnio = lunes.slice(0, 4) === String(anio);
const ant = hoy > anio + '-03-31' ? 0 : 5; // los 5 días del año anterior solo valen hasta el 31/03
if (mismoAnio) assert.strictEqual(pet.saldo, 22 + ant);
assert.ok(!('usuario' in pet));
ok('el Edson ve, al aprobar, los días que le quedan a Antonio' + (mismoAnio ? ' (22 + ' + ant + ' del año anterior = ' + (22 + ant) + ')' : ''));
assert.ok(gas.llamar(edson.ctx, 'decidirVacaciones', { id: idVac, aprobar: true }).ok);
assert.ok(gas.llamar(edson.ctx, 'decidirVacaciones', { id: idLibre, aprobar: true }).ok);

r = gas.llamar(antonio.ctx, 'misDias', {});
assert.ok(r.ok, JSON.stringify(r));
const s = r.datos.saldo;
if (mismoAnio) {
  assert.strictEqual(s.aprobadas, 4);
  assert.strictEqual(s.saldo, 18 + ant);
  assert.ok(s.otros.some((o) => /Día libre/.test(o.tipo) && o.dias === 1));
  ok('Antonio ve "Te quedan ' + (18 + ant) + ' días" (22 + ' + ant + ' − 4); el día libre se apunta aparte y no descuenta');
} else {
  ok('(fechas en el año siguiente: saldo del año actual sin cambios = ' + s.saldo + ')');
}
assert.strictEqual(r.datos.pidePin, true);

// Días del año anterior: válidos hasta el 31/03; lo no usado se pierde después
const emp = { diasVac: '', pendAnt: 5, anioPend: 2027 };
const vacs = [{ usuario: 'UX', estado: 'Aprobada', tipo: 'Vacaciones', desde: gas.parseISO_('2027-02-15'), hasta: gas.parseISO_('2027-02-16'), archivado: 'No' }];
let sv = gas.saldoVacaciones_('UX', 2027, emp, vacs, '2027-03-01', { 'Días de vacaciones al año': '22', 'Días del año anterior: se pueden usar hasta (dd/mm)': '31/03' });
assert.strictEqual(sv.saldo, 25);
sv = gas.saldoVacaciones_('UX', 2027, emp, vacs, '2027-04-15', { 'Días de vacaciones al año': '22', 'Días del año anterior: se pueden usar hasta (dd/mm)': '31/03' });
assert.strictEqual(sv.anteriorPerdidos, 3);
assert.strictEqual(sv.saldo, 22);
ok('días del año anterior: antes del 31/03 cuentan los 5; después solo los 2 que gastó (se pierden 3)');

console.log('Cursos y documentos con caducidad');
r = gas.llamar(isa.ctx, 'guardarFormacion', { usuario: 'U05', tipo: 'Curso PRL 20 h del oficio', realizado: gas.sumarDias_(hoy, -1000), caduca: gas.sumarDias_(hoy, 10), archivo: jpg, notas: '' });
assert.ok(r.ok, JSON.stringify(r));
const idPrl = r.datos.id;
r = gas.llamar(isa.ctx, 'guardarFormacion', { usuario: 'U05', tipo: 'Reconocimiento médico', realizado: gas.sumarDias_(hoy, -400), caduca: gas.sumarDias_(hoy, -35), archivo: '' });
assert.ok(r.ok);
r = gas.llamar(isa.ctx, 'guardarFormacion', { usuario: 'U04', tipo: 'Entrega de EPIs', realizado: hoy, caduca: '', archivo: pdf('epis') });
assert.ok(r.ok);
const idEpisIsa = r.datos.id;
assert.strictEqual(gas.llamar(isa.ctx, 'guardarFormacion', { usuario: 'U05', tipo: 'Trabajos en altura', archivo: Buffer.from('<script>x</script>'.repeat(20)).toString('base64') }).codigo, 'DATOS');
ok('la Isa apunta cursos con su certificado (foto o PDF); un archivo que no es PDF ni foto se rechaza');
const carpeta = Object.values(estado.carpetas).find((c) => c.nombre === 'U05_Antonio');
assert.ok(carpeta && carpeta.padre.nombre === 'Formación' && carpeta.padre.padre.nombre === 'RRHH');
ok('el certificado se guarda en Drive: Control Dalago / RRHH / Formación / U05_Antonio');

r = gas.llamar(isa.ctx, 'rrhh', {});
const av = r.datos.avisos.map((a) => a.texto).join(' | ');
assert.match(av, /Antonio: Curso PRL 20 h del oficio · caduca el/);
assert.match(av, /Antonio: Reconocimiento médico · caducado el/);
assert.match(av, /Contrato de Antonio termina el/);
ok('avisos de RRHH: PRL caduca en 10 días (ámbar), reconocimiento caducado (rojo), contrato termina en 20 días');
estado.email = FERNANDO;
r = gas.llamar({}, 'panel', {});
assert.ok(r.datos.accion.some((a) => a.persona === 'Isa' && /Reconocimiento médico/.test(a.texto)));
ok('los mismos avisos salen en "Hoy necesita acción" del panel de Fernando');
estado.email = '';
r = gas.llamar(edson.ctx, 'equipo', {});
assert.ok(r.datos.avisosFormacion.some((a) => a.nombre === 'Antonio' && a.color === 'rojo'));
assert.ok(r.datos.avisosFormacion.every((a) => Object.keys(a).sort().join() === 'color,estado,nombre,tipo'));
ok('el Edson ve solo quién tiene algo caducado o a punto (nombre, curso y fecha), nada más');

r = gas.llamar(isa.ctx, 'guardarFormacion', { usuario: 'U05', tipo: 'Curso PRL 20 h del oficio', realizado: hoy, caduca: gas.sumarDias_(hoy, 1095), archivo: '' });
assert.ok(r.ok && r.datos.renovado);
assert.strictEqual(gas.leer_('admin', 'Formación').find((f) => f.id === idPrl).archivado, 'Sí');
ok('al renovar el PRL, el anterior queda archivado (no se borra)');

r = gas.llamar(antonio.ctx, 'misDias', {});
assert.ok(r.datos.cursos.length === 2 && r.datos.cursos.every((c) => c.tipo !== 'Entrega de EPIs'));
ok('Antonio ve solo sus cursos');
assert.strictEqual(gas.llamar(antonio.ctx, 'verArchivo', { clase: 'formacion', id: idEpisIsa }).codigo, 'SIN_PERMISO');
ok('Antonio no puede abrir el certificado de otra persona');

console.log('Nóminas');
const mes = hoy.slice(0, 7);
assert.strictEqual(gas.llamar(isa.ctx, 'subirNomina', { usuario: 'U05', mes, pdf: jpg }).codigo, 'DATOS');
assert.strictEqual(gas.llamar(isa.ctx, 'subirNomina', { usuario: 'U05', mes: '2026-13', pdf: pdf('x') }).codigo, 'DATOS');
r = gas.llamar(isa.ctx, 'subirNomina', { usuario: 'U05', mes, pdf: pdf('nomina antonio v1') });
assert.ok(r.ok, JSON.stringify(r));
r = gas.llamar(isa.ctx, 'subirNomina', { usuario: 'U05', mes, pdf: pdf('nomina antonio v2') });
assert.strictEqual(r.codigo, 'YA_EXISTE');
r = gas.llamar(isa.ctx, 'subirNomina', { usuario: 'U05', mes, pdf: pdf('nomina antonio v2'), reemplazar: true });
assert.ok(r.ok && r.datos.reemplazada);
const idNom = r.datos.id;
r = gas.llamar(isa.ctx, 'subirNomina', { usuario: 'U02', mes, pdf: pdf('nomina fabiola') });
const idNomFab = r.datos.id;
ok('solo se aceptan PDF; si ya hay nómina de ese mes, pregunta y la anterior queda archivada');
const cNom = Object.values(estado.carpetas).find((c) => c.nombre === mes);
assert.ok(cNom && cNom.padre.nombre === 'Nóminas' && cNom.padre.padre.nombre === 'RRHH');
ok('se guardan en Drive: Control Dalago / RRHH / Nóminas / ' + mes);

r = gas.llamar(antonio.ctx, 'misDias', {});
assert.deepStrictEqual(Array.from(r.datos.nominas, (x) => x.id), [idNom]);
assert.strictEqual(gas.llamar(antonio.ctx, 'verArchivo', { clase: 'nomina', id: idNom }).codigo, 'PIN');
assert.strictEqual(gas.llamar(antonio.ctx, 'verArchivo', { clase: 'nomina', id: idNom, pin: antonio.pin === '000000' ? '111111' : '000000' }).codigo, 'PIN');
r = gas.llamar(antonio.ctx, 'verArchivo', { clase: 'nomina', id: idNom, pin: antonio.pin });
assert.ok(r.ok, JSON.stringify(r));
assert.match(Buffer.from(r.datos.b64, 'base64').toString(), /nomina antonio v2/);
assert.strictEqual(r.datos.mime, 'application/pdf');
ok('Antonio descarga SU nómina solo después de escribir otra vez su PIN');
assert.strictEqual(gas.llamar(antonio.ctx, 'verArchivo', { clase: 'nomina', id: idNomFab, pin: antonio.pin }).codigo, 'SIN_PERMISO');
assert.strictEqual(gas.llamar(edson.ctx, 'verArchivo', { clase: 'nomina', id: idNom, pin: edson.pin }).codigo, 'SIN_PERMISO');
ok('nadie más puede abrir la nómina de Antonio (ni otro operario ni el Edson)');

r = gas.llamar(isa.ctx, 'rrhh', {});
const fila = r.datos.nominas.tabla.find((p) => p.id === 'U05');
assert.ok(fila.meses[0] && fila.meses[0].vista);
ok('la Isa ve que Antonio ya ha abierto su nómina (acuse de recibo)');

estado.email = FABIOLA;
r = gas.llamar({}, 'misDias', {});
assert.ok(r.ok && r.datos.pidePin === false);
r = gas.llamar({}, 'verArchivo', { clase: 'nomina', id: idNomFab });
assert.ok(r.ok, JSON.stringify(r));
ok('la Fabíola (cuenta de empresa) descarga la suya sin PIN: Google ya sabe quién es');

const reg = gas.leer_('admin', 'Registro');
assert.ok(reg.some((x) => x.accion === 'Nómina descargada'));
assert.ok(reg.every((x) => !/@|nomina antonio/.test(JSON.stringify(x))));
ok('cada descarga queda en el Registro, sin datos personales');

console.log('\nTODO CORRECTO: ' + n + ' comprobaciones.');
