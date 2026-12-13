/* Capturas reales de la app (simulador) para actualizar el vídeo de los operarios. Uso: node captura-novedades-operarios.js carpeta */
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
gas.llamar({}, 'guardarPartidas', { dr, partidas: gas.llamar({}, 'leerPartidas', { dr, textoFirmado: FIRM, textoEjecucion: EJEC }).datos.partidas });
gas.actualizarFila_('admin', 'Usuarios', gas.leer_('admin', 'Usuarios').find((x) => x.id === 'U05')._fila, { activo: 'Sí' });
gas.CacheService.getScriptCache().remove('USUARIOS');
const hoy = gas.iso_(new Date());
gas.llamar({}, 'asignarAgenda', { usuario: 'U05', dr, desde: hoy, hasta: hoy });
const p = gas.llamar({}, 'tareasDia', { usuario: 'U05', dr, dia: hoy }).datos.partidas;
gas.llamar({}, 'guardarTareas', { usuario: 'U05', dr, dia: hoy, tareas: [{ codigo: p[0].codigo, objetivo: 100 }, { codigo: p[1].codigo, objetivo: 50 }, { descripcion: 'Recoger escombro y dejar la zona limpia' }] });
const enl = gas.llamar({}, 'crearEnlace', { id: 'U05' }).datos;
const SHIM = `(function(){function runner(ok,mal){return new Proxy({},{get:function(_,n){if(n==='withSuccessHandler')return function(f){return runner(f,mal)};if(n==='withFailureHandler')return function(f){return runner(ok,f)};return function(){var a=Array.prototype.slice.call(arguments);window.__gas(n,JSON.stringify(a)).then(function(r){setTimeout(function(){ok&&ok(JSON.parse(r))},100)},function(e){mal&&mal(e)})}}})}window.google={script:{}};Object.defineProperty(window.google.script,'run',{get:function(){return runner(null,null)}})})();`;
const quieto = (pg) => pg.evaluate(() => {
  document.activeElement && document.activeElement.blur();
  // la hora real del fichaje de la prueba se cambia por una de mañana, para el vídeo
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  const ah = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
  while ((n = w.nextNode())) if (n.nodeValue.indexOf(ah) !== -1) n.nodeValue = n.nodeValue.split(ah).join('07:58');
});
(async () => {
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ ...devices['iPhone 13'], locale: 'es-ES', viewport: { width: 390, height: 795 }, deviceScaleFactor: 3 });
  const pg = await ctx.newPage();
  await pg.exposeFunction('__gas', (n, a) => { estado.email = ''; return JSON.stringify(gas[n].apply(null, JSON.parse(a))); });
  const t = gas.HtmlService.createTemplateFromFile('Index'); t.enlace = enl.url.split('?u=')[1];
  await pg.setContent(t.evaluate().getContent().replace('<head>', '<head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"><script>' + SHIM + '</script>'), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#pin'); await pg.fill('#pin', enl.pin); await pg.click('#b-pin');
  await pg.waitForSelector('#bi-fichar'); await pg.click('#bi-fichar'); await pg.waitForTimeout(4200);
  // Parte de hoy: arriba (obra, horas que salen del fichaje, qué has hecho)
  await pg.click('#pestanas button[data-p="parte"]'); await pg.waitForSelector('#f-parte');
  await pg.selectOption('#f-parte select[name=dr]', dr);
  await pg.fill('#f-parte textarea[name=trabajo]', 'Picado del alicatado del baño 1 y protección del suelo.');
  await pg.waitForSelector('.hoy-toca', { timeout: 15000 }); await pg.waitForTimeout(800);
  await pg.evaluate(() => { const f = document.getElementById('f-parte'); window.scrollTo(0, f.closest('.tarjeta').getBoundingClientRect().top + window.scrollY - 70); });
  await quieto(pg); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(SAL, 'o1-parte.png') });
  await pg.evaluate(() => { const h = document.querySelector('.hoy-toca'); window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 140); });
  await quieto(pg); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(SAL, 'o2-hoytoca.png') });
  // Novedades: barra del fichaje con «Me olvidé de fichar» y el aviso de horas extra
  await pg.evaluate(() => window.scrollTo(0, 0)); await quieto(pg); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(SAL, 'o3-barra.png') });
  await pg.click('#b-olvido'); await pg.waitForTimeout(700); await quieto(pg);
  await pg.screenshot({ path: path.join(SAL, 'o4-olvido.png') });
  await nav.close(); console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
