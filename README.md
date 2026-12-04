# Control Dalago

App interna de Dalago Reformas (FAVIDAM Renovaciones & Inversiones SL), hecha con Google Apps Script, Google Sheets y Google Drive.
Las reglas del proyecto están en **CLAUDE.md**.

| Carpeta | Contenido |
|---|---|
| `apps-script/` | Los 4 archivos que se copian al editor de Apps Script |
| `docs/INSTALAR.md` | Instalación paso a paso |
| `docs/tutoriales/` | Tutoriales de cada persona |
| `pruebas/` | Pruebas automáticas con un simulador de Google (no se copian a Apps Script) |

## Pruebas (para el programador)

```bash
node pruebas/prueba-servidor.js
```

```bash
node pruebas/prueba-pantalla.js
```

## Versión actual: 0.1 · Primera tanda · Parte 1

- Acceso: cuenta de empresa (Fernando, Fabíola) o enlace personal + PIN (Edson, Isa, después operarios). Se comprueba siempre en el servidor.
- Edson: compras con foto del ticket y código DR, sin euros. Las fotos se guardan en `OBRAS/DR-…/Tickets de compras/`.
- Fernando: panel (bancos, por cobrar, vendido frente a meta, semáforo, caja 6 semanas, "Hoy necesita acción"), importes de compras y accesos.
- Datos de ejemplo: obras ficticias DR-EJ-A … DR-EJ-D.
