# Instalar Control Dalago (primera vez)

**Quién lo hace:** Fernando, en el **ordenador**, con la cuenta **fernando@dalagoreformas.net**.
**Tiempo:** unos 20 minutos.
**Qué necesitas:** dos pestañas del navegador: una con Google (hojas de cálculo) y otra con GitHub (donde está el código).

> Ve haciendo **un paso cada vez**. Si algo no sale igual que aquí, para y escríbeme qué ves (una captura de pantalla ayuda).

---

## PARTE A · Crear la hoja de Administración

**Paso 1.** Abre esta dirección: **https://sheets.new**
Comprueba arriba a la derecha que la foto/inicial es la de **fernando@dalagoreformas.net**. Si no, cambia de cuenta.

**Paso 2.** Arriba a la izquierda, donde pone *Hoja de cálculo sin título*, haz clic y escribe:
**Control Dalago · Administración** → pulsa Intro.

**Paso 3.** En el menú de arriba pulsa **Extensiones → Apps Script**.
Se abre una pestaña nueva con el editor de código.

**Paso 4.** Arriba a la izquierda, donde pone *Proyecto sin título*, haz clic y escribe **Control Dalago** → **Cambiar nombre**.

## PARTE B · Copiar el código (4 archivos)

Los 4 archivos están en GitHub, en la carpeta **apps-script**:
https://github.com/DALAGOREFORMAS/control-dalago/tree/claude/sweet-davinci-cal96d/apps-script

Para copiar cada archivo: ábrelo en GitHub y pulsa el botón **Copy raw file** (icono de dos cuadraditos, arriba a la derecha del texto). Así se copia todo de golpe.

**Paso 5.** En el editor de Apps Script, a la izquierda, pulsa la **rueda ⚙️ (Configuración del proyecto)**.
Marca la casilla **"Mostrar el archivo de manifiesto «appsscript.json» en el editor"**.
Vuelve al editor pulsando el icono **< >** (Editor) de la izquierda.

**Paso 6.** Haz clic en **appsscript.json**. Selecciona todo su texto (Ctrl+A), bórralo y pega el contenido de
`apps-script/appsscript.json` de GitHub.

**Paso 7.** Haz clic en **Código.gs** (o *Code.gs*). Pulsa los **tres puntos ⋮** al lado → **Cambiar nombre** → escribe **Servidor** → Intro.
Selecciona todo su texto, bórralo y pega el contenido de `apps-script/Servidor.gs`.

**Paso 8.** Pulsa el **+** que hay al lado de *Archivos* → **Secuencia de comandos** → escribe **Instalar** → Intro.
Borra lo que trae y pega el contenido de `apps-script/Instalar.gs`.

**Paso 9.** Pulsa otra vez el **+** → **HTML** → escribe **Index** (con I mayúscula) → Intro.
Borra lo que trae y pega el contenido de `apps-script/Index.html`.

**Paso 10.** Pulsa el icono del **disquete 💾 (Guardar proyecto)**. Deben quedar 4 archivos:
`appsscript.json`, `Servidor.gs`, `Instalar.gs`, `Index.html`.

## PARTE C · Instalar (crea hojas, carpetas y datos de ejemplo)

**Paso 11.** Vuelve a la pestaña de la hoja **Control Dalago · Administración** y **recarga la página** (tecla F5).
Espera unos segundos: arriba aparece un menú nuevo, **Control Dalago**.

**Paso 12.** Pulsa **Control Dalago → Instalar o reparar**.
Google pedirá permiso la primera vez:
1. **Continuar**.
2. Elige **fernando@dalagoreformas.net**.
3. Si sale *"Google no ha verificado esta aplicación"*: pulsa **Configuración avanzada** → **Ir a Control Dalago (no seguro)**.
   *Es normal: la app es tuya, nadie de fuera la ha revisado. No cuesta nada.*
4. Revisa la lista (hojas de cálculo, Drive, ver tu correo) y pulsa **Permitir**.

**Paso 13.** Pulsa **otra vez** **Control Dalago → Instalar o reparar** (la primera vez solo daba permiso).
Espera hasta que salga el mensaje **"Instalación terminada"** (puede tardar 1 minuto). Pulsa **Aceptar**.

Ahora en tu Drive tienes la carpeta **Control Dalago** con:
- *Control Dalago · Administración* (pestañas Usuarios, Config, Listas, Registro)
- *Control Dalago · Ventas (clientes y obras)*
- *Control Dalago · Producción*
- *Control Dalago · Financiero*
- la carpeta **OBRAS** con las 4 obras de ejemplo (DR-EJ-A … DR-EJ-D)

**Paso 14.** En la pestaña **Usuarios**, fila de **Fabíola** (U02), escribe en la columna C: **proyectos@dalagoreformas.net**.
(Edson e Isa no necesitan correo: entran con enlace + PIN.)

## PARTE D · Publicar la app

**Paso 15.** Vuelve al editor de Apps Script. Arriba a la derecha pulsa **Implementar → Nueva implementación**.

**Paso 16.** Al lado de *Seleccionar tipo* pulsa la **rueda ⚙️** → **Aplicación web**. Rellena:
- **Descripción:** Prueba 1
- **Ejecutar como:** **Yo (fernando@dalagoreformas.net)**
- **Quién tiene acceso:** **Cualquier usuario con una cuenta de Google**

Pulsa **Implementar**. Si vuelve a pedir permisos, repite lo del paso 12.

> Si no aparece la opción *"Cualquier usuario con una cuenta de Google"*, para y avísame: es un ajuste de tu consola de Google Workspace.

**Paso 17.** Copia la **URL de la aplicación web** (termina en **/exec**) con el botón **Copiar**. Pulsa **Hecho**.

**Paso 18.** En la hoja **Control Dalago · Administración**, pestaña **Config**, pega esa dirección en la fila **URL de la app**, columna **Valor**.

**Paso 19.** Abre esa dirección en una pestaña nueva y guárdala en **Marcadores** (la estrella ☆).
Debe salir tu **Panel** con el aviso amarillo *"Datos de EJEMPLO"*.

> Si en lugar del panel sale *"No tienes acceso"*, avísame con una captura.

¡Instalado! Sigue con el tutorial: **docs/tutoriales/Fernando.md**.

---

## Cuando yo cambie el código (actualizaciones)

1. Copia de nuevo en el editor los archivos que te diga (igual que en los pasos 6–9) y pulsa **Guardar 💾**.
2. **Implementar → Gestionar implementaciones**.
3. Pulsa el **lápiz ✏️** → en **Versión** elige **Nueva versión** → **Implementar**.

La dirección de la app **no cambia**: nadie tiene que hacer nada.

## Seguridad: lo que conviene saber

- El código **no** contiene contraseñas, PIN ni claves. Los PIN se guardan **cifrados** dentro del proyecto de Apps Script (Propiedades del script), nunca en las hojas ni en GitHub.
- La app comprueba **en el servidor**, en cada clic, quién eres y qué puedes ver.
- **No compartas** las hojas de cálculo con nadie: el equipo entra **solo por la app**. Así cada persona ve solo lo suyo.
- Para quitar el acceso a alguien: en **Usuarios**, columna **Activo**, pon **No**. Deja de entrar en menos de 1 minuto.
