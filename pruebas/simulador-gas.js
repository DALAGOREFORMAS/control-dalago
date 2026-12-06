/**
 * Simulador mínimo de Google Apps Script para probar Control Dalago
 * en un ordenador sin conexión con Google. Solo para pruebas: no se copia a Apps Script.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

function crearEntorno() {
  let seq = 0;
  const nuevoId = (p) => p + '_' + (++seq).toString().padStart(28, 'x');
  const estado = { email: '', emailDueno: 'dueno@ejemplo.test', libros: {}, carpetas: {}, archivos: {}, props: {}, cache: {}, escriturasCrudas: [] };

  /* ---------- Hojas ---------- */
  class Rango {
    constructor(h, r, c, nr, nc) { Object.assign(this, { h, r, c, nr: nr || 1, nc: nc || 1 }); }
    getValues() {
      const out = [];
      for (let i = 0; i < this.nr; i++) {
        const fila = [];
        for (let j = 0; j < this.nc; j++) { const f = this.h.datos[this.r - 1 + i]; fila.push(f && f[this.c - 1 + j] !== undefined ? f[this.c - 1 + j] : ''); }
        out.push(fila);
      }
      return out;
    }
    setValues(v) {
      v.forEach((fila, i) => fila.forEach((x, j) => this.h.poner(this.r + i, this.c + j, x)));
      return this;
    }
    setValue(x) { this.h.poner(this.r, this.c, x); return this; }
    setNumberFormat() { return this; } setDataValidation() { return this; } setFontWeight() { return this; }
    setFontColor() { return this; } setBackground() { return this; } setWrap() { return this; }
  }
  class Hoja {
    constructor(nombre) { this.nombre = nombre; this.datos = []; }
    poner(r, c, x) {
      estado.escriturasCrudas.push(x);
      if (typeof x === 'string' && x[0] === "'") x = x.slice(1); // como Sheets: el apóstrofo fuerza texto
      while (this.datos.length < r) this.datos.push([]);
      const f = this.datos[r - 1];
      while (f.length < c) f.push('');
      f[c - 1] = x;
    }
    getName() { return this.nombre; }
    getLastRow() { for (let i = this.datos.length; i > 0; i--) if (this.datos[i - 1].some((x) => x !== '' && x !== null)) return i; return 0; }
    getLastColumn() { return this.datos.reduce((m, f) => { let n = 0; f.forEach((x, i) => { if (x !== '' && x !== null) n = i + 1; }); return Math.max(m, n); }, 0); }
    getRange(r, c, nr, nc) { return new Rango(this, r, c, nr, nc); }
    getDataRange() { return new Rango(this, 1, 1, Math.max(this.getLastRow(), 1), Math.max(this.getLastColumn(), 1)); }
    setFrozenRows() {} setColumnWidth() {}
  }
  class Libro {
    constructor(nombre) { this.id = nuevoId('ss'); this.nombre = nombre; this.hojas = [new Hoja('Hoja 1')]; estado.libros[this.id] = this; estado.archivos[this.id] = new Archivo(this.id, nombre); }
    getId() { return this.id; }
    getSheetByName(n) { return this.hojas.find((h) => h.nombre === n) || null; }
    insertSheet(n) { const h = new Hoja(n); this.hojas.push(h); return h; }
    getSheets() { return this.hojas.slice(); }
    deleteSheet(h) { this.hojas = this.hojas.filter((x) => x !== h); }
    setSpreadsheetTimeZone() {} setSpreadsheetLocale() {}
  }
  /* ---------- Drive ---------- */
  class Archivo {
    constructor(id, nombre, carpeta) { Object.assign(this, { id, nombre, carpeta }); }
    getId() { return this.id; } getName() { return this.nombre; }
    getUrl() { return 'https://drive.google.com/file/d/' + this.id + '/view'; }
    getParents() { const l = this.carpeta ? [this.carpeta] : []; return iter(l); }
    moveTo(c) { this.carpeta = c; }
    getBlob() { const a = this; return { getBytes: () => a.bytes, getContentType: () => a.tipo }; }
  }
  class Carpeta {
    constructor(nombre, padre) { this.id = nuevoId('fo'); this.nombre = nombre; this.padre = padre; this.archivos = []; estado.carpetas[this.id] = this; }
    getId() { return this.id; } getName() { return this.nombre; } isTrashed() { return false; }
    getUrl() { return 'https://drive.google.com/drive/folders/' + this.id; }
    createFolder(n) { return new Carpeta(n, this); }
    getFoldersByName(n) { return iter(Object.values(estado.carpetas).filter((c) => c.padre === this && c.nombre === n)); }
    createFile(blob) { const a = new Archivo(nuevoId('fi'), blob.nombre, this); a.bytes = blob.bytes; a.tipo = blob.tipo; this.archivos.push(a); estado.archivos[a.id] = a; return a; }
  }
  const iter = (l) => { let i = 0; return { hasNext: () => i < l.length, next: () => l[i++] }; };
  const validacion = () => { const b = { requireValueInList: () => b, setAllowInvalid: () => b, build: () => ({}) }; return b; };
  const adminLibro = new Libro('Hoja sin título');
  const SpreadsheetApp = {
    create: (n) => new Libro(n),
    openById: (id) => { if (!estado.libros[id]) throw new Error('no existe'); return estado.libros[id]; },
    getActiveSpreadsheet: () => adminLibro,
    newDataValidation: validacion,
    getUi: () => ({ alert: () => {}, createMenu: () => { const m = { addItem: () => m, addToUi: () => {} }; return m; } })
  };

  const DriveApp = {
    createFolder: (n) => new Carpeta(n, null),
    getFolderById: (id) => { if (!estado.carpetas[id]) throw new Error('no existe'); return estado.carpetas[id]; },
    getFileById: (id) => { if (!estado.archivos[id]) throw new Error('no existe'); return estado.archivos[id]; }
  };

  /* ---------- Servicios ---------- */
  const PropertiesService = { getScriptProperties: () => ({
    getProperty: (k) => (k in estado.props ? estado.props[k] : null),
    setProperty: (k, v) => { estado.props[k] = String(v); },
    deleteProperty: (k) => { delete estado.props[k]; },
    getProperties: () => Object.assign({}, estado.props)
  }) };
  const CacheService = { getScriptCache: () => ({
    get: (k) => (k in estado.cache ? estado.cache[k] : null),
    put: (k, v) => { estado.cache[k] = String(v); },
    remove: (k) => { delete estado.cache[k]; }
  }) };
  const LockService = { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) };
  const Session = {
    getActiveUser: () => ({ getEmail: () => estado.email }),
    getEffectiveUser: () => ({ getEmail: () => estado.emailDueno })
  };

  function partesZona(d, zona) {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' });
    const p = {}; f.formatToParts(d).forEach((x) => { p[x.type] = x.value; });
    return p;
  }
  const Utilities = {
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    formatDate(d, zona, fmt) {
      const p = partesZona(d, zona);
      const dias = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
      return fmt.replace('yyyy', p.year).replace('MM', p.month).replace('dd', p.day).replace('HH', p.hour).replace('mm', p.minute).replace(/^u$/, String(dias[p.weekday]));
    },
    parseDate(s, zona) {
      const m = s.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);
      const utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
      const p = partesZona(new Date(utc), zona);
      const local = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
      return new Date(utc - (local - utc));
    },
    computeDigest(alg, s) { return Array.from(crypto.createHash('sha256').update(s, 'utf8').digest()).map((b) => (b > 127 ? b - 256 : b)); },
    getUuid: () => crypto.randomUUID(),
    base64Decode(b64) {
      if (!/^[A-Za-z0-9+/=]*$/.test(b64)) throw new Error('base64');
      return Array.from(Buffer.from(b64, 'base64')).map((b) => (b > 127 ? b - 256 : b));
    },
    base64Encode: (bytes) => Buffer.from(bytes.map((b) => b & 255)).toString('base64'),
    newBlob: (bytes, tipo, nombre) => ({ bytes, tipo, nombre })
  };
  const HtmlService = {
    XFrameOptionsMode: { DEFAULT: 'DEFAULT' },
    createTemplateFromFile(n) {
      const html = fs.readFileSync(path.join(__dirname, '..', 'apps-script', n + '.html'), 'utf8');
      const t = { evaluate() {
        const salida = html.replace(/<\?!?= *enlace *\?>/g, t.enlace || '');
        const o = { contenido: salida, setTitle: () => o, addMetaTag: () => o, setXFrameOptionsMode: () => o, getContent: () => salida };
        return o;
      } };
      return t;
    }
  };
  const ScriptApp = { getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/PRUEBA/exec' }) };

  const contexto = vm.createContext({
    SpreadsheetApp, DriveApp, PropertiesService, CacheService, LockService, Session, Utilities, HtmlService, ScriptApp,
    console: { log: () => {}, error: (m) => estado.erroresConsola.push(m) }, Date, JSON, Math, Object, Array, String, Number, Error, RegExp, isFinite, parseInt, parseFloat
  });
  estado.erroresConsola = [];
  for (const f of ['Servidor.gs', 'Instalar.gs']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'apps-script', f), 'utf8'), contexto, { filename: f });
  }
  contexto.OCULTAR_EJEMPLOS = false; // las pruebas usan las obras de ejemplo A–D
  return { gas: contexto, estado, adminLibro };
}

module.exports = { crearEntorno };
