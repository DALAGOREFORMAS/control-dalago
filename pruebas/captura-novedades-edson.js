/* Capturas reales de la app (simulador) para el tramo «Novedades» del vídeo del Edson. Uso: node captura-novedades-edson.js carpeta */
'use strict';
const path = require('path'); const fs = require('fs');
const { chromium, devices } = require('playwright');
const { crearEntorno } = require('./simulador-gas');
const SAL = process.argv[2] || '/tmp/cap'; fs.mkdirSync(SAL, { recursive: true });
const F = 'fernando@dalagoreformas.net';
const { gas, estado } = crearEntorno();
estado.emailDueno = F; estado.email = F; gas.instalar(); gas.OCULTAR_EJEMPLOS = true;
const FIRM = fs.readFileSync(__dirname + '/datos/presupuesto-firmado.txt', 'utf8');
const EJEC = fs.readFileSync(__dirname + '/datos/lista-ejecucion.txt', 'utf8');
const dr = gas.llamar({}, 'guardarObra', { cliente: 'Martínez Ruiz, Javier', direccion: 'C/ Ficticia 12', barrio: 'Santa Pola', tipo: 'Reforma de dos baños', estado: 'En curso' }).datos.dr;
const prop = gas.llamar({}, 'leerPartidas', { dr, textoFirmado: FIRM, textoEjecucion: EJEC }).datos.partidas;
gas.llamar({}, 'guardarPartidas', { dr, partidas: prop });
['U05', 'U06'].forEach((id) => gas.actualizarFila_('admin', 'Usuarios', gas.leer_('admin', 'Usuarios').find((x) => x.id === id)._fila, { activo: 'Sí' }));
gas.CacheService.getScriptCache().remove('USUARIOS');
const hoy = gas.iso_(new Date());
const lunes = gas.lunesDe_(gas.sumarDias_(hoy, 1));
const viernes = gas.sumarDias_(lunes, 4);
gas.llamar({}, 'asignarAgenda', { usuario: 'U05', dr, desde: lunes, hasta: viernes });
gas.llamar({}, 'asignarAgenda', { usuario: 'U06', dr, desde: lunes, hasta: viernes });
const p = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: lunes }).datos.partidas;
gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: lunes, tareas: [{ codigo: p[0].codigo, objetivo: 100 }, { codigo: p[1].codigo, objetivo: 50 }, { descripcion: 'Recoger escombro y dejar la zona limpia' }] });
// un parte con avance pendiente de revisar
const enl6 = gas.llamar({}, 'crearEnlace', { id: 'U06' }).datos; estado.email = '';
const op = { s: gas.entrar(enl6.url.split('?u=')[1], enl6.pin).datos.s };
const jpg = fs.readFileSync(process.env.FOTO || '/tmp/ve/foto.jpg').toString('base64');
const rp = gas.llamar(op, 'guardarParte', { dr, fecha: hoy, trabajo: 'Picado del alicatado del baño 1', avances: [{ codigo: p[2].codigo, porcentaje: 50 }], fotos: [jpg, jpg] });
if (!rp.ok) console.log('parte', JSON.stringify(rp));
estado.email = F;
const enlE = gas.llamar({}, 'crearEnlace', { id: 'U03' }).datos;
const SHIM = `(function(){function runner(ok,mal){return new Proxy({},{get:function(_,n){if(n==='withSuccessHandler')return function(f){return runner(f,mal)};if(n==='withFailureHandler')return function(f){return runner(ok,f)};return function(){var a=Array.prototype.slice.call(arguments);window.__gas(n,JSON.stringify(a)).then(function(r){setTimeout(function(){ok&&ok(JSON.parse(r))},100)},function(e){mal&&mal(e)})}}})}window.google={script:{}};Object.defineProperty(window.google.script,'run',{get:function(){return runner(null,null)}})})();`;
(async () => {
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ ...devices['iPhone 13'], locale: 'es-ES', viewport: { width: 390, height: 795 }, deviceScaleFactor: 3 });
  const pg = await ctx.newPage();
  await pg.exposeFunction('__gas', (n, a) => { estado.email = ''; return JSON.stringify(gas[n].apply(null, JSON.parse(a))); });
  const t = gas.HtmlService.createTemplateFromFile('Index'); t.enlace = enlE.url.split('?u=')[1];
  await pg.setContent(t.evaluate().getContent().replace('<head>', '<head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"><script>' + SHIM + '</script>'), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#pin'); await pg.fill('#pin', enlE.pin); await pg.click('#b-pin');
  await pg.waitForSelector('#bi-fichar');
  await pg.click('#bi-fichar'); await pg.waitForTimeout(4200);
  await pg.waitForSelector('#bi-fichar'); await pg.screenshot({ path: path.join(SAL, '0-inicio.png') });
  // 1) Revisar partes
  await pg.click('#pestanas button[data-p="revisarPartes"]');
  await pg.waitForFunction(() => { const v = document.getElementById('rev-vacio'); return v && !/Buscando/.test(v.textContent); }, null, { timeout: 15000 });
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: path.join(SAL, '1-revisar.png') });
  // 2) Agenda: abrir el lunes de Antonio y «Cambiar tareas»
  await pg.click('#pestanas button[data-p="agenda"]');
  await pg.waitForSelector('td.ag-dia', { timeout: 15000 });
  if (!(await pg.$('td.ag-dia[data-titulo^="Antonio"] .ag-obra'))) { const sig = await pg.$('#ag-sig, button:has-text("▶")'); if (sig) { await sig.click(); await pg.waitForTimeout(1200); } }
  await pg.click('td.ag-dia[data-titulo^="Antonio"] >> nth=0'); await pg.waitForTimeout(500);
  await pg.screenshot({ path: path.join(SAL, '2a-agenda.png') });
  await pg.click('td.ag-dia.abierta .ag-tar, .ag-tar:has-text("Cambiar tareas") >> nth=0');
  await pg.waitForSelector('#tl-guardar', { timeout: 15000 }); await pg.waitForTimeout(500);
  const tl = await pg.$('#tl-guardar'); await (await pg.$('.tarjeta:has(#tl-guardar)')).scrollIntoViewIfNeeded();
  await pg.evaluate(() => { const t = document.querySelector('.tarjeta:has(#tl-guardar)'); window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 70); });
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: path.join(SAL, '2b-tareas.png') });
  // 3) Cierre del día al fichar la salida
  await pg.click('#pestanas button[data-p="inicio"]'); await pg.waitForSelector('#bi-fichar'); await pg.waitForTimeout(500);
  await pg.click('#bi-fichar');
  await pg.waitForSelector('#f-cierre textarea[name=hecho]', { timeout: 15000 });
  await pg.fill('#f-cierre textarea[name=hecho]', 'Revisé los baños de Santa Pola, compré el material del alicatado y repartí las tareas de mañana.');
  await pg.fill('#f-cierre textarea[name=pendiente]', 'Mañana: plato de ducha y revisar el alicatado con Antonio.');
  await pg.fill('#f-cierre input[name=bloqueo]', 'Falta confirmar con el cliente el color de la mampara.');
  await pg.evaluate(() => { const f = document.querySelector('#f-cierre form'); window.scrollTo(0, f.getBoundingClientRect().top + window.scrollY - 70); });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => document.activeElement && document.activeElement.blur()); await pg.screenshot({ path: path.join(SAL, '3a-cierre.png') });
  const hs = { hMaterial: '3', hObra: '3,5', hMano: '0,5', hClientes: '0,5', hOficina: '0,5' };
  for (const k of Object.keys(hs)) await pg.fill('#f-cierre input[name=h_' + k + ']', hs[k]);
  await pg.evaluate(() => { const h = document.querySelector('#f-cierre h3'); window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 90); });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => document.activeElement && document.activeElement.blur()); await pg.screenshot({ path: path.join(SAL, '3b-horas.png') });
  await nav.close();
  console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
