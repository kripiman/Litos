# Evidencias de pruebas

Capturas y reportes tomados sobre el build de producción (`npm run build` y `npm start`) el 8 de diciembre de 2026, en un navegador Chromium. Cada recorrido parte con el `localStorage` vacío, es decir, con el catálogo inicial de 33 rocas.

## Pruebas automatizadas

[`pruebas.txt`](pruebas.txt) tiene la salida completa de tipos, Biome, Vitest (94 pruebas en 15 archivos, una por línea) y el build. Lo que cubren:

- Esquemas de los formularios de eliminación de cuenta, soporte y rocas: campos obligatorios, largos, correo normalizado, confirmación explícita.
- Formularios completos con Testing Library: envío vacío con errores y envío válido con su confirmación.
- Catálogo: crear, editar, eliminar y cambiar estado; IDs sin duplicados; rechazo de rutas de imagen peligrosas; `localStorage` corrupto ignorado al cargar.
- CRUD de `/admin/rocas`: primera página, búsqueda, alta, validación, eliminación con confirmación y cambio de estado.
- Dashboard: al eliminar una roca bajan el total, la dona y las barras.
- SEO: el sitemap solo lista rutas públicas, robots bloquea `/admin` y cada página conserva su imagen Open Graph.

## Recorrido del CRUD y el dashboard

| Paso | Captura |
| --- | --- |
| Dashboard inicial: 33 rocas, 11 por clasificación | [crud-1-dashboard-antes](capturas/crud-1-dashboard-antes.webp) |
| Formulario enviado vacío: cada campo muestra su error | [crud-2-formulario-errores](capturas/crud-2-formulario-errores.webp) |
| Formulario completo con vista previa de la imagen | [crud-3-formulario-valido](capturas/crud-3-formulario-valido.webp) |
| Ignimbrita (ígnea) agregada: aparece en su página con aviso | [crud-4-roca-agregada](capturas/crud-4-roca-agregada.webp) |
| Búsqueda por nombre, con el filtro en la URL | [crud-5-busqueda](capturas/crud-5-busqueda.webp) |
| Filtros combinados: metamórficas activas | [crud-6-filtros](capturas/crud-6-filtros.webp) |
| Confirmación antes de eliminar Travertino | [crud-7-confirmar-eliminar](capturas/crud-7-confirmar-eliminar.webp) |
| Dashboard después: el total vuelve a 33 y la dona pasa a 12 ígneas y 10 sedimentarias | [crud-8-dashboard-despues](capturas/crud-8-dashboard-despues.webp) |

## Formularios públicos

| Paso | Captura |
| --- | --- |
| Eliminación de cuenta enviada sin datos | [flujo-eliminar-errores](capturas/flujo-eliminar-errores.webp) |
| Solicitud registrada con correo enmascarado y referencia | [flujo-eliminar-confirmacion](capturas/flujo-eliminar-confirmacion.webp) |
| Soporte enviado sin datos | [flujo-soporte-errores](capturas/flujo-soporte-errores.webp) |
| Respuesta simulada con número de ticket | [flujo-soporte-respuesta](capturas/flujo-soporte-respuesta.webp) |

## Páginas completas

Escritorio (1440 px) y móvil (390 px), página entera:

| Página | Escritorio | Móvil |
| --- | --- | --- |
| Inicio | [ver](capturas/escritorio-landing.webp) | [ver](capturas/movil-landing.webp) |
| Privacidad | [ver](capturas/escritorio-privacidad.webp) | [ver](capturas/movil-privacidad.webp) |
| Términos | [ver](capturas/escritorio-terminos.webp) | [ver](capturas/movil-terminos.webp) |
| Eliminar cuenta | [ver](capturas/escritorio-eliminar-cuenta.webp) | [ver](capturas/movil-eliminar-cuenta.webp) |
| Soporte | [ver](capturas/escritorio-soporte.webp) | [ver](capturas/movil-soporte.webp) |
| Dashboard | [ver](capturas/escritorio-admin-dashboard.webp) | [ver](capturas/movil-admin-dashboard.webp) |
| Rocas | [ver](capturas/escritorio-admin-rocas.webp) | [ver](capturas/movil-admin-rocas.webp) |

Ninguna página registró errores ni advertencias en la consola del navegador durante los recorridos.

## Lighthouse

Lighthouse 13 sobre el build de producción. Los reportes móviles completos están en [`lighthouse/`](lighthouse/).

| Página | Móvil (rendimiento · accesibilidad · buenas prácticas · SEO) | Escritorio |
| --- | --- | --- |
| `/` | 97 · 100 · 100 · 100 | 99 · 100 · 100 · 100 |
| `/privacidad` | 100 · 100 · 100 · 100 | 100 · 100 · 100 · 100 |
| `/terminos` | 100 · 100 · 100 · 100 | 100 · 100 · 100 · 100 |
| `/eliminar-cuenta` | 100 · 100 · 100 · 100 | 100 · 100 · 100 · 100 |
| `/soporte` | 100 · 100 · 100 · 100 | 100 · 100 · 100 · 100 |
| `/admin` | 91 · 100 · 100 · 63 | 99 · 100 · 100 · 63 |
| `/admin/rocas` | 98 · 100 · 100 · 66 | 100 · 100 · 100 · 66 |

El SEO del panel es bajo a propósito: las páginas de `/admin` declaran `noindex, nofollow` y `robots.txt` las bloquea, y Lighthouse descuenta eso.
