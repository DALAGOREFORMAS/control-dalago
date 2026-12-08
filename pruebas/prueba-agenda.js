/* Pruebas: agenda del equipo por semanas. */
const assert=require('assert');
const { crearEntorno } = require('./simulador-gas');
const F='fernando@dalagoreformas.net'; const { gas, estado } = crearEntorno(); estado.emailDueno=F; estado.email=F; gas.instalar(); gas.OCULTAR_EJEMPLOS=true;
['U05','U06'].forEach(id=>gas.actualizarFila_('admin','Usuarios',gas.leer_('admin','Usuarios').find(x=>x.id===id)._fila,{activo:'Sí'})); gas.CacheService.getScriptCache().remove('USUARIOS');
const dr=gas.llamar({}, 'guardarObra',{cliente:'Prueba',direccion:'x',barrio:'y',tipo:'z',estado:'En curso'}).datos.dr;
const hoy=gas.iso_(new Date()), lun=gas.lunesDe_(hoy);
let r=gas.llamar({}, 'asignarAgenda',{usuario:'U05',dr,desde:lun,hasta:gas.sumarDias_(lun,13)}); assert.ok(r.ok,JSON.stringify(r));
r=gas.llamar({}, 'asignarAgenda',{usuario:'U05',dr,desde:lun,hasta:lun}); assert.ok(/ya tenía/.test(r.datos.aviso));
const a=gas.llamar({}, 'agenda',{}).datos; assert.strictEqual(a.semanas.length, 6); assert.strictEqual(a.filas.find(f=>f.id==='U05').celdas[0].libre, false); assert.strictEqual(a.hueco2.semana, gas.fmtFecha_(gas.parseISO_(gas.sumarDias_(lun,14))));
const enl=gas.llamar({}, 'crearEnlace',{id:'U05'}).datos; estado.email=''; const op={s:gas.entrar(enl.url.split('?u=')[1],enl.pin).datos.s};
const m=gas.llamar(op,'miAgenda',{}); assert.ok(m.ok); assert.strictEqual(m.datos.semanas[0].obras.length, 2);
assert.ok(!gas.llamar(op,'agenda',{}).ok); assert.ok(!gas.llamar(op,'asignarAgenda',{usuario:'U05',dr,desde:lun,hasta:lun}).ok);
console.log('TODO CORRECTO: agenda del equipo (asignar, avisos de choque, huecos libres, cada operario solo ve la suya).');
