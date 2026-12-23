/**
 * Prueba de las pantallas en un navegador real (Chromium) con el simulador.
 * Ejecutar:  node pruebas/prueba-pantalla.js [carpeta-capturas] [escala]
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium, devices } = require('playwright');
const { crearEntorno } = require('./simulador-gas');

const SALIDA = process.argv[2] || path.join(__dirname, 'capturas');
const ESCALA = Number(process.argv[3] || 1);
fs.mkdirSync(SALIDA, { recursive: true });

const FERNANDO = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = FERNANDO;
estado.email = FERNANDO;
gas.instalar();
const r = gas.llamar({}, 'crearEnlace', { id: 'U03' });
const enlaceEdson = r.datos.url.split('?u=')[1];
const pinEdson = r.datos.pin;

const SHIM = `window.SIN_PLEGAR = true;

  (function () {
    function runner(ok, mal) {
      return new Proxy({}, { get: function (_, nombre) {
        if (nombre === 'withSuccessHandler') return function (f) { return runner(f, mal); };
        if (nombre === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () {
          var args = Array.prototype.slice.call(arguments);
          window.__gas(nombre, JSON.stringify(args)).then(function (r) { setTimeout(function () { ok && ok(JSON.parse(r)); }, 150); }, function (e) { mal && mal(e); });
        };
      } });
    }
    window.google = { script: {} };
    Object.defineProperty(window.google.script, 'run', { get: function () { return runner(null, null); } });
  })();`;

const PUBLICAS = ['llamar', 'entrar'];
async function preparar(pagina, enlace) {
  const errores = [];
  pagina.on('pageerror', (e) => errores.push(e.message));
  await pagina.exposeFunction('__gas', (nombre, args) => {
    if (!PUBLICAS.includes(nombre)) throw new Error('función no pública');
    return JSON.stringify(gas[nombre].apply(null, JSON.parse(args)));
  });
  const t = gas.HtmlService.createTemplateFromFile('Index');
  t.enlace = enlace;
  // setContent no ejecuta addInitScript: el simulador de google.script.run va dentro del HTML
  const html = t.evaluate().getContent().replace('<head>', '<head><script>' + SHIM + '</script>');
  await pagina.setContent(html, { waitUntil: 'domcontentloaded' });
  return errores;
}

(async () => {
  const nav = await chromium.launch();
  let fallos = 0;
  const comprobar = (cond, txt) => { console.log((cond ? '  ✓ ' : '  ✗ ') + txt); if (!cond) fallos++; };

  // ---------- EDSON en el móvil ----------
  console.log('Edson (móvil)');
  const movil = await nav.newContext({ ...devices['iPhone 13'] });
  const pe = await movil.newPage();
  const erroresE = await preparar(pe, enlaceEdson);
  await pe.waitForSelector('#v-pin:not(.oculto)');
  await pe.screenshot({ path: path.join(SALIDA, '1-edson-pin.png') });
  await pe.fill('#pin', '000000' === pinEdson ? '111111' : '000000');
  await pe.click('#b-pin');
  await pe.waitForSelector('#pin-error:not(.oculto)');
  comprobar(/incorrecto/.test(await pe.textContent('#pin-error')), 'PIN erróneo muestra aviso');
  await pe.fill('#pin', pinEdson);
  await pe.click('#b-pin');
  await pe.waitForSelector('#bi-fichar');
  comprobar((await pe.$$eval('#pestanas button', (b) => b.map((x) => x.dataset.p))).join() === 'inicio,compra,revisarPartes,agenda,ejecucion,personal', 'Edson (etapa 1) tiene Inicio, Nueva compra, Revisar partes, Agenda del equipo y Mis días y nóminas');
  comprobar((await pe.$$eval('.bt-inicio', (b) => b.map((x) => x.id))).join() === 'bi-fichar,bi-compra,bi-revisar,bi-visita,bi-extras,bi-retrabajos,bi-agenda,bi-ejecucion', 'Inicio del Edson: Fichar, Nueva compra, Revisar partes, Visita de obra, Extras de obra, Retrabajos y Agenda, en botones grandes');
  await pe.screenshot({ path: path.join(SALIDA, '0-edson-inicio.png'), fullPage: true });
  await pe.click('#bi-revisar');
  await pe.waitForSelector('#rev-vacio');
  await pe.waitForFunction(() => !/Buscando/.test(document.getElementById('rev-vacio').textContent), null, { timeout: 15000 });
  comprobar(!(await pe.$('#f-compra')), '«Revisar partes» abre solo lo que hay que revisar, sin el formulario de Nueva compra');
  await pe.screenshot({ path: path.join(SALIDA, '0-edson-revisar.png'), fullPage: true });
  await pe.click('#pestanas button[data-p="inicio"]');
  await pe.waitForSelector('#bi-visita');
  await pe.click('#bi-visita');
  await pe.waitForSelector('#visita-form select[name="dr"]', { timeout: 15000 });
  comprobar((await pe.$$eval('#visita-form select[name="dr"] option', (o) => o.length)) > 1, '«Visita de obra» abre el formulario con la lista de obras');
  await pe.screenshot({ path: path.join(SALIDA, '0-edson-visita.png'), fullPage: true });
  await pe.click('#pestanas button[data-p="inicio"]');
  await pe.waitForSelector('#bi-compra');
  await pe.click('#bi-compra');
  await pe.waitForSelector('#f-compra');
  comprobar(!/€/.test(await pe.innerText('body')), 'no aparece ningún euro en su pantalla');
  await pe.screenshot({ path: path.join(SALIDA, '2-edson-compra-vacia.png'), fullPage: true });

  await pe.click('#b-compra');
  comprobar(/Elige la obra/.test(await pe.textContent('#compra-error')), 'avisa si falta la obra');
  await pe.selectOption('#c-obra', 'DR-EJ-B');
  // foto de ticket generada al vuelo
  const ticketPag = await nav.newPage({ viewport: { width: 600, height: 900 } });
  await ticketPag.setContent('<body style="margin:0;background:#fff;font:28px monospace;padding:40px">FERRETERÍA DE BARRIO<br>------------------<br>Silicona x3<br>Tornillos 6x60<br><br>TOTAL 23,85 €</body>');
  const ticket = path.join(SALIDA, 'ticket-prueba.jpg');
  await ticketPag.screenshot({ path: ticket, type: 'jpeg', quality: 80 });
  await ticketPag.close();
  await pe.setInputFiles('#c-foto', ticket);
  await pe.waitForSelector('#c-fotos .foto');
  await pe.selectOption('#c-prov', '__otro');
  await pe.fill('#c-prov-otro', '<b>Ferretería</b> de barrio');
  await pe.fill('#c-desc', 'Silicona y tornillos para el baño');
  await pe.click('#c-pago .opcion >> nth=0');
  await pe.fill('#c-importe', '23,85');
  await pe.screenshot({ path: path.join(SALIDA, '3-edson-compra-rellena.png'), fullPage: true });
  await pe.click('#b-compra');
  await pe.waitForSelector('#compra-ok:not(.oculto)', { timeout: 10000 });
  comprobar(/Compra guardada/.test(await pe.textContent('#compra-ok')), 'compra guardada con mensaje de confirmación');
  await pe.waitForSelector('#mis-compras .item');
  comprobar((await pe.innerHTML('#mis-compras')).includes('&lt;b&gt;Ferretería&lt;/b&gt;'), 'el texto del usuario se muestra como texto, no como código');
  await pe.screenshot({ path: path.join(SALIDA, '4-edson-compra-guardada.png'), fullPage: true });
  comprobar(erroresE.length === 0, 'sin errores de JavaScript en el móvil' + (erroresE.length ? ': ' + erroresE.join(' | ') : ''));

  // ---------- FERNANDO en el ordenador ----------
  console.log('Fernando (ordenador)');
  const pc = await nav.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: ESCALA });
  const pf = await pc.newPage();
  const erroresF = await preparar(pf, '');
  await pf.waitForSelector('.kpis');
  const textoPanel = await pf.textContent('#contenido');
  comprobar(/32\.580\s€/.test(textoPanel), 'bancos hoy: 32.580 €');
  comprobar(/22\.400\s€/.test(textoPanel) && /32 % de la meta de 70\.000\s€/.test(textoPanel), 'vendido en el mes: 22.400 € (32 % de 70.000 €)');
  comprobar(/Vencido: 16\.420\s€/.test(textoPanel), 'cobros vencidos: 16.420 €');
  await pf.screenshot({ path: path.join(SALIDA, '5-fernando-panel.png'), fullPage: true });

  await pf.click('nav button[data-p=ventas]');
  await pf.waitForSelector('#b-nuevo-lead');
  await pf.click('#b-nuevo-lead');
  await pf.fill('#f-lead input[name=nombre]', 'Cristian Méndez');
  await pf.selectOption('#f-lead select[name=origen]', 'Kubik');
  await pf.fill('#f-lead input[name=servicio]', 'Reforma integral');
  await pf.selectOption('#f-lead select[name=estado]', 'Presupuesto enviado');
  await pf.fill('#f-lead input[name=fechaEnvio]', gas.sumarDias_(gas.iso_(new Date()), -2));
  await pf.fill('#f-lead input[name=importe]', '30.250');
  await pf.click('#f-lead button[type=submit]');
  await pf.waitForSelector('.b-llamada');
  comprobar(/Llamada de seguimiento 1 de 3/.test(await pf.textContent('#contenido')), 'Ventas: crea un lead con presupuesto enviado y sale en "Hoy toca llamar"');
  await pf.screenshot({ path: path.join(SALIDA, '10-fernando-ventas.png'), fullPage: true });

  await pf.click('nav button[data-p=obras]');
  await pf.waitForSelector('button[data-proy]');
  await pf.click('button[data-proy] >> nth=0');
  await pf.waitForSelector('#b-nuevo-mat');
  await pf.click('#b-nuevo-mat');
  await pf.fill('#f-mat input[name=material]', 'Porcelánico 60×120 gris');
  await pf.fill('#f-mat input[name=cantidad]', '12,5');
  await pf.fill('#f-mat input[name=precio]', '32,40');
  await pf.click('#f-mat button[type=submit]');
  await pf.waitForSelector('text=Total materiales');
  comprobar(/405,00/.test(await pf.textContent('#ficha')), 'Proyecto y materiales: añade un material y calcula el total (405 €)');
  await pf.screenshot({ path: path.join(SALIDA, '11-proyecto-materiales.png'), fullPage: true });

  await pf.click('nav button[data-p=revisar]');
  await pf.waitForSelector('.importe-form');
  comprobar((await pf.inputValue('.importe-form input')) === '23,85', 'la compra llega con el importe que puso el Edson, para que Fernando o la Isa lo confirmen');
  await pf.screenshot({ path: path.join(SALIDA, '6-fernando-compras-sin-importe.png'), fullPage: true });
  await pf.fill('.importe-form input', '23,85');
  await pf.click('.importe-form button');
  await pf.waitForSelector('#contenido .etiqueta.ok');
  comprobar(/23,85\s€/.test(await pf.textContent('#contenido')), 'importe 23,85 € guardado');

  await pf.click('nav button[data-p=accesos]');
  await pf.waitForSelector('button[data-id=U04]');
  await pf.click('button[data-id=U04]');
  await pf.waitForSelector('.velo');
  comprobar(/^\d{6}$/.test((await pf.textContent('#v-pin-num')).trim()), 'crea enlace y PIN para la Isa');
  await pf.screenshot({ path: path.join(SALIDA, '7-fernando-accesos-pin.png') });
  await pf.click('#v-cerrar');
  // 0.9.114: tarjetas plegables en las pantallas de Fernando
  await pf.evaluate(() => { window.SIN_PLEGAR = false; abrir('cobros'); });
  await pf.waitForSelector('.tarjeta.plg');
  await pf.waitForTimeout(1500);
  const plg = await pf.evaluate(() => { const c = document.querySelector('.tarjeta.plg'); const antes = c.classList.contains('abierta'); c.querySelector('h2').click(); return { antes, despues: c.classList.contains('abierta'), n: document.querySelectorAll('.tarjeta.plg').length }; });
  comprobar(!plg.antes && plg.despues && plg.n > 3, 'las tarjetas de Cobros y pagos salen plegadas y se despliegan al pulsar el título (' + plg.n + ')');
  await pf.screenshot({ path: path.join(SALIDA, '7b-fernando-cobros-plegado.png') });
  await pf.evaluate(() => { window.SIN_PLEGAR = true; });
  comprobar(erroresF.length === 0, 'sin errores de JavaScript en el ordenador' + (erroresF.length ? ': ' + erroresF.join(' | ') : ''));

  // ---------- ISA (pantalla provisional) ----------
  console.log('Isa');
  const isaUrl = gas.llamar({}, 'crearEnlace', { id: 'U04' }).datos;
  const pi = await (await nav.newContext({ ...devices['iPhone 13'] })).newPage();
  await preparar(pi, isaUrl.url.split('?u=')[1]);
  await pi.waitForSelector('#pin');
  await pi.fill('#pin', isaUrl.pin);
  await pi.click('#b-pin');
  await pi.waitForSelector('form.cobrar');
  comprobar(/Cobros pendientes/.test(await pi.textContent('#contenido')) && /Pagos/.test(await pi.textContent('#contenido')), 'la Isa ve su pantalla de cobros y pagos');
  await pi.screenshot({ path: path.join(SALIDA, '8-isa-cobros.png'), fullPage: true });
  await pi.click('#b-plan-cobros');
  await pi.waitForSelector('#pc-lineas .pc-fila');
  await pi.fill('#f-nuevo-cobro input[name=total]', '10.000');
  await pi.fill('#pc-lineas .pc-fila:nth-child(1) .pc-pc', '30');
  comprobar((await pi.inputValue('#pc-lineas .pc-fila:nth-child(1) .pc-imp')) === '3000,00', 'plan de cobros: el 30 % de 10.000 calcula 3.000');
  await pi.click('#pc-mas');
  comprobar((await pi.$$('#pc-lineas .pc-fila')).length === 5, 'plan de cobros: «+ Añadir línea» añade una línea');
  await pi.selectOption('form.cobrar >> nth=0 >> select', { index: 1 });
  await pi.click('form.cobrar >> nth=0 >> button');
  await pi.waitForSelector('text=Cobrado en los últimos 30 días');
  await pi.waitForFunction(() => document.querySelectorAll('#contenido table tbody tr').length > 0, null, { timeout: 10000 });
  comprobar(true, 'la Isa apunta un cobro y aparece en "Cobrado en los últimos 30 días"');

  // 0.9.48: nóminas y pagas extra
  await pi.waitForTimeout(1500);
  await pi.waitForSelector('#lista-sue p, #lista-sue h3');
  await pi.click('#b-sue-nuevo');
  await pi.selectOption('#f-sue select[name=usuario]', { index: 1 });
  await pi.selectOption('#f-sue select[name=tipo]', 'Paga extra');
  await pi.fill('#f-sue input[name=importe]', '1.200,00');
  await pi.fill('#f-sue input[name=coste]', '1.650,00');
  await pi.click('#f-sue button[type=submit]');
  await pi.waitForSelector('#lista-sue .b-sue-pag');
  comprobar(/Paga extra de/.test(await pi.textContent('#lista-sue')) && /1\.200,00/.test(await pi.textContent('#lista-sue')), 'la Isa apunta una paga extra y sale en «Nóminas y pagas extra»');
  // 0.9.58: la Isa también apunta adelantos de la paga extra
  comprobar((await pi.$$('#lista-sue .b-sue-ade')).length >= 1, 'la Isa ve «+ Adelanto» en la paga extra');
  await pi.click('#lista-sue .b-sue-ade');
  await pi.fill('#lista-sue .f-sue-cor input[name=importe]', '200');
  await pi.click('#lista-sue .f-sue-cor button[type=submit]');
  await pi.waitForFunction(() => /Falta por pagar: 1\.000,00/.test(document.getElementById('lista-sue').textContent), null, { timeout: 15000 });
  comprobar(true, 'la Isa apunta un adelanto y baja lo que falta por pagar');
  await pi.screenshot({ path: path.join(SALIDA, '8b-isa-nominas.png'), fullPage: true });

  // 0.9.51: cierre del día de la Isa
  await pi.click('#b-cierre');
  await pi.waitForSelector('#f-cierre textarea[name=hecho]');
  await pi.fill('#f-cierre textarea[name=hecho]', 'Conciliación de bancos y nóminas de diciembre');
  await pi.fill('#f-cierre textarea[name=pendiente]', 'Pagos de la semana');
  await pi.click('#f-cierre button[type=submit]');
  await pi.waitForFunction(() => !document.querySelector('#f-cierre form'));
  comprobar(true, 'la Isa guarda su cierre del día desde la barra del fichaje');

  await pi.click('#b-nuevo-fijo');
  await pi.fill('#f-nuevo-fijo input[name=entidad]', 'Volkswagen Financial');
  await pi.fill('#f-nuevo-fijo input[name=concepto]', 'Furgoneta Transporter');
  await pi.fill('#f-nuevo-fijo input[name=cuota]', '238,00');
  await pi.fill('#f-nuevo-fijo input[name=cuotas]', '24');
  await pi.click('#f-nuevo-fijo button[type=submit]');
  await pi.waitForSelector('text=Furgoneta Transporter');
  comprobar(/falta por pagar/.test(await pi.textContent('#contenido')), 'la Isa apunta una deuda y ve lo que falta por pagar');
  await pi.screenshot({ path: path.join(SALIDA, '9-isa-deudas.png'), fullPage: true });

  // ---------- OPERARIO (Daverson) ----------
  console.log('Operario');
  estado.email = FERNANDO;
  const dav = gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U06');
  gas.actualizarFila_('admin', 'Usuarios', dav._fila, { activo: 'Sí' });
  gas.CacheService.getScriptCache().remove('USUARIOS');
  const enlDav = gas.llamar({}, 'crearEnlace', { id: 'U06' }).datos;
  const po = await nav.newPage({ viewport: { width: 400, height: 860 } });
  await preparar(po, enlDav.url.split('?u=')[1]);
  await po.waitForSelector('#v-pin:not(.oculto)');
  await po.fill('#pin', enlDav.pin);
  await po.click('#b-pin');
  await po.waitForSelector('#bi-fichar');
  comprobar((await po.$$eval('#pestanas button', (b) => b.map((x) => x.dataset.p))).join() === 'inicio,parte,personal', 'el operario solo tiene Inicio, su parte diario y Mis días y nóminas');
  comprobar((await po.$$eval('.bt-inicio', (b) => b.map((x) => x.id))).join() === 'bi-fichar,bi-parte,bi-semana,bi-parado', 'Inicio del operario: Fichar, Parte de hoy, Mi semana y Estoy parado');
  comprobar(/Fichar entrada/.test(await po.textContent('#bi-fichar')), 'el botón grande dice "Fichar entrada" antes de llegar');
  await po.screenshot({ path: path.join(SALIDA, '11-operario-inicio.png'), fullPage: true });
  await po.click('#bi-parado');
  await po.waitForSelector('#f-parado form');
  comprobar(true, '"Estoy parado" abre directamente el aviso al Edson');
  await po.click('#b-parado');
  await po.selectOption('#f-parte select[name=dr]', { index: 1 });
  await po.fill('#f-parte textarea[name=trabajo]', 'Alicatado de la pared de la ducha');
  await po.setInputFiles('#p-foto', ticket);
  await po.waitForSelector('#p-fotos .foto');
  await po.click('#f-parte button[type=submit]');
  await po.waitForSelector('#mis-partes .item');
  comprobar(/Alicatado/.test(await po.textContent('#mis-partes')), 'el operario envía su parte con foto y lo ve en "Mis partes"');
  await po.click('#pestanas button[data-p=inicio]');
  await po.waitForSelector('#bi-fichar:not([disabled])');
  await po.click('#bi-fichar');
  await po.waitForFunction(() => /Fichar salida/.test((document.querySelector('#bi-fichar') || {}).textContent || ''));
  comprobar(true, 'el operario ficha la entrada con el botón grande y pasa a "Fichar salida"');
  await po.click('#pestanas button[data-p=parte]');
  await po.waitForSelector('#jornada button[data-t=Salida]');
  comprobar(/Entrada a las/.test(await po.textContent('#jornada')), 'la barra de jornada de las otras pestañas muestra la entrada');
  await po.screenshot({ path: path.join(SALIDA, '12-operario-parte.png'), fullPage: true });

  // ---------- RRHH: la Isa sube la nómina del Daverson y apunta un curso ----------
  console.log('RRHH');
  await pi.click('nav button[data-p=rrhh]');
  await pi.waitForSelector('#f-nom');
  const pdf = { name: 'nomina-daverson.pdf', mimeType: 'application/pdf', buffer: Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(400, 32)]) };
  await pi.selectOption('#f-nom select[name=usuario]', 'U06');
  await pi.setInputFiles('#f-nom input[name=pdf]', pdf);
  await pi.click('#f-nom button[type=submit]');
  await pi.waitForSelector('.b-ver-nom');
  comprobar(/sin abrir/.test(await pi.textContent('#contenido')), 'la Isa sube la nómina (PDF) y ve "Subida · sin abrir"');
  await pi.click('#b-nuevo-curso');
  await pi.waitForSelector('#f-curso form');
  await pi.selectOption('#f-curso select[name=usuario]', 'U06');
  await pi.selectOption('#f-curso select[name=tipo]', { index: 1 });
  await pi.fill('#f-curso input[name=caduca]', gas.sumarDias_(gas.iso_(new Date()), 15));
  await pi.click('#f-curso button[type=submit]');
  await pi.waitForFunction(() => /Daverson/.test((document.querySelector('#contenido') || {}).textContent || '') && document.querySelectorAll('.b-arch-curso').length > 0);
  comprobar(/caduca|Caduca/.test(await pi.textContent('#contenido')), 'la Isa apunta un curso que caduca en 15 días y sale en Avisos');
  await pi.screenshot({ path: path.join(SALIDA, '13-isa-rrhh.png'), fullPage: true });

  // ---------- el Daverson: Mis días y nóminas ----------
  await po.click('nav button[data-p=personal]');
  await po.waitForSelector('.b-nom');
  comprobar(/Te quedan 22 días/.test(await po.textContent('#contenido')), 'el operario ve "Te quedan 22 días"');
  comprobar(/Mis cursos/.test(await po.textContent('#contenido')) && (await po.$$('.punto.ambar')).length > 0, 've su curso en ámbar (caduca pronto)');
  await po.screenshot({ path: path.join(SALIDA, '14-operario-mis-dias.png'), fullPage: true });
  await po.click('.b-nom');
  await po.waitForSelector('.velo input.pin');
  await po.screenshot({ path: path.join(SALIDA, '15-operario-pin-nomina.png') });
  await po.fill('.velo input.pin', enlDav.pin);
  const [descarga] = await Promise.all([po.waitForEvent('download'), po.click('.velo button[type=submit]')]);
  comprobar(/\.pdf$/.test(descarga.suggestedFilename()), 'pide el PIN otra vez y descarga la nómina (' + descarga.suggestedFilename() + ')');
  await po.click('#b-pedir-dias');
  await po.waitForSelector('#f-vac form');
  comprobar(true, 'el botón "Pedir vacaciones / días libres" abre el formulario');
  await pi.click('nav button[data-p=rrhh]');
  await pi.waitForFunction(() => /vista/.test(document.querySelector('#contenido').textContent));
  comprobar(true, 'la Isa ve "✓ vista" (acuse de recibo)');

  // ---------- 0.9.93 Ejecución de obras ----------
  await pf.click('nav button[data-p=ejecucion]');
  await pf.waitForSelector('#ej-obra');
  const opts = await pf.$$eval('#ej-obra option', (l) => l.map((o) => o.value).filter(Boolean));
  comprobar(opts.length > 0, 'Fernando abre «Ejecución de obras» y elige obra');
  await pf.selectOption('#ej-obra', opts[0]);
  await pf.waitForFunction(() => /Quién está en la obra|aún no tiene partidas/.test(document.querySelector('#contenido').textContent));
  comprobar(true, 'el panel de la obra se abre (fases o aviso de partidas)');
  await pf.screenshot({ path: path.join(SALIDA, '16-ejecucion.png'), fullPage: true });

  // ---------- FERNANDO activa a un operario desde Accesos ----------
  console.log('Fernando activa a Antonio');
  pf.on('dialog', (d) => d.accept());
  await pf.click('nav button[data-p=accesos]');
  await pf.waitForSelector('button[data-activar=U05]');
  await pf.click('button[data-activar=U05]');
  await pf.waitForSelector('.velo');
  comprobar(/Antonio/.test(await pf.textContent('.ventana h2')) && /^\d{6}$/.test((await pf.textContent('#v-pin-num')).trim()), 'botón "Activar y crear enlace y PIN": Antonio recibe enlace y PIN');
  await pf.screenshot({ path: path.join(SALIDA, '9-fernando-activa-operario.png') });
  await pf.click('#v-cerrar');
  await pf.waitForSelector('button[data-quitar=U05]');
  await pf.screenshot({ path: path.join(SALIDA, '10-fernando-accesos-tras-activar.png'), fullPage: true });
  comprobar(true, 'Antonio aparece activo con "Renovar" y "Quitar acceso"');

  await nav.close();
  fs.unlinkSync(ticket);
  console.log(fallos ? '\nFALLOS: ' + fallos : '\nPANTALLAS CORRECTAS. Capturas en ' + SALIDA);
  process.exit(fallos ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
