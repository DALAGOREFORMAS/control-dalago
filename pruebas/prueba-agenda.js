/* Pruebas: agenda del equipo, una semana día por día. */
const assert=require('assert');
const { crearEntorno } = require('./simulador-gas');
const F='fernando@dalagoreformas.net'; const { gas, estado } = crearEntorno(); estado.emailDueno=F; estado.email=F; gas.instalar(); gas.OCULTAR_EJEMPLOS=true;
['U05','U06'].forEach(id=>gas.actualizarFila_('admin','Usuarios',gas.leer_('admin','Usuarios').find(x=>x.id===id)._fila,{activo:'Sí'})); gas.CacheService.getScriptCache().remove('USUARIOS');
const dr=gas.llamar({}, 'guardarObra',{cliente:'Prueba',direccion:'x',barrio:'y',tipo:'z',estado:'En curso'}).datos.dr;
const dr2=gas.llamar({}, 'guardarObra',{cliente:'Otra',direccion:'x',barrio:'y',tipo:'z',estado:'En curso'}).datos.dr;
const hoy=gas.iso_(new Date()), lun=gas.lunesDe_(hoy), sab=gas.sumarDias_(lun,5);
// U05: de lunes a viernes de la semana siguiente (pasa por un fin de semana)
let r=gas.llamar({}, 'asignarAgenda',{usuario:'U05',dr,desde:lun,hasta:gas.sumarDias_(lun,11)}); assert.ok(r.ok,JSON.stringify(r));
r=gas.llamar({}, 'asignarAgenda',{usuario:'U05',dr,desde:lun,hasta:lun}); assert.ok(/ya tenía/.test(r.datos.aviso));
let a=gas.llamar({}, 'agenda',{}).datos;
const festivos = a.dias.filter(d=>d.festivo).length;
assert.strictEqual(a.dias.length, 5, 'de lunes a viernes si nadie tiene sábado');
assert.strictEqual(a.filas.find(f=>f.id==='U05').celdas[0].obras.length >= 1 || a.dias[0].festivo, true);
assert.strictEqual(a.hueco2.semana, gas.fmtFecha_(gas.parseISO_(gas.sumarDias_(lun,14))));
// U06: solo el miércoles, en un día
r=gas.llamar({}, 'asignarAgenda',{usuario:'U06',dr:dr2,desde:gas.sumarDias_(lun,2),hasta:gas.sumarDias_(lun,2)}); assert.ok(r.ok);
a=gas.llamar({}, 'agenda',{}).datos;
const u6=a.filas.find(f=>f.id==='U06');
if (!a.dias[2].festivo) { assert.strictEqual(u6.celdas[2].obras[0].dr, dr2); }
if (!a.dias[1].festivo) assert.strictEqual(u6.celdas[1].libre, true);
// el sábado solo sale si alguien lo tiene puesto ese día
r=gas.llamar({}, 'asignarAgenda',{usuario:'U06',dr:dr2,desde:sab,hasta:sab}); assert.ok(r.ok);
a=gas.llamar({}, 'agenda',{}).datos; assert.strictEqual(a.dias.length, 6); assert.strictEqual(a.dias[5].sabado, true);
assert.strictEqual(a.filas.find(f=>f.id==='U05').celdas[5].libre, true, 'el rango de lunes a viernes no ocupa el sábado de en medio');
// semana siguiente: sin sábado
assert.strictEqual(gas.llamar({}, 'agenda',{desde:a.siguiente}).datos.dias.length, 5);
// quitar un día del medio: se parte en dos, nada se borra
const larga=gas.leer_('produccion','Agenda').find(x=>x.usuario==='U05' && gas.iso_(x.hasta)===gas.sumarDias_(lun,11));
r=gas.llamar({}, 'quitarAgenda',{id:larga.id, dia:gas.sumarDias_(lun,3)}); assert.ok(r.ok,JSON.stringify(r)); assert.strictEqual(r.datos.nuevos.length, 2);
const filasAg=gas.leer_('produccion','Agenda');
assert.ok(filasAg.find(x=>x.id===larga.id).archivado==='Sí');
a=gas.llamar({}, 'agenda',{}).datos; const u5=a.filas.find(f=>f.id==='U05');
if (!a.dias[3].festivo) { assert.strictEqual(u5.celdas[3].obras.filter(o=>o.dr===dr && o.hasta!==gas.fmtFecha_(gas.parseISO_(lun))).length, 0); }
// el operario ve su semana día por día, y no la de los demás
const enl=gas.llamar({}, 'crearEnlace',{id:'U06'}).datos; estado.email=''; const op={s:gas.entrar(enl.url.split('?u=')[1],enl.pin).datos.s};
const m=gas.llamar(op,'miAgenda',{}); assert.ok(m.ok); assert.strictEqual(m.datos.dias.length, 6, 'U06 tiene el sábado');
if (!m.datos.dias[2].festivo) assert.strictEqual(m.datos.dias[2].obras.length, 1);
const m2=gas.llamar(op,'miAgenda',{desde:m.datos.siguiente}); assert.strictEqual(m2.datos.dias.length, 5);
assert.ok(!gas.llamar(op,'agenda',{}).ok); assert.ok(!gas.llamar(op,'asignarAgenda',{usuario:'U05',dr,desde:lun,hasta:lun}).ok); assert.ok(!gas.llamar(op,'quitarAgenda',{id:larga.id}).ok);
console.log('TODO CORRECTO: agenda semanal por días (lunes a viernes, sábado solo si se pone, quitar un día, cada operario ve la suya).' + (festivos ? ' (semana con festivo)' : ''));
