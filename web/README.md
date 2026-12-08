# Litos web

Sitio público y panel de administración de Litos, la app móvil que reconoce rocas y minerales a partir de una fotografía. El sitio presenta la app, publica sus documentos legales, recibe solicitudes de soporte y de eliminación de cuenta, y trae un panel para administrar el catálogo de rocas con su dashboard de indicadores.

Corresponde a la Cátedra III de Desarrollo de Soluciones Móviles (UCN). El enunciado habla de "RockDex"; aquí se usa Litos, el nombre que ya tiene la app.

## Funcionalidades

**Sitio público**

| Ruta | Contenido |
| --- | --- |
| `/` | Landing: navegación, hero con capturas reales de la app, sala de exhibición con cifras del catálogo, funciones, carrusel de pantallas, preguntas frecuentes y llamado a descargar. |
| `/privacidad` | Política de privacidad en 10 puntos, con índice y barra de lectura. |
| `/terminos` | Términos y condiciones, con la tabla de créditos de las fotografías en `#creditos`. |
| `/eliminar-cuenta` | Qué datos se borran, cuáles se conservan sin vínculo personal y por qué, y un flujo en tres pasos (advertencia, formulario y confirmación con número de referencia). |
| `/soporte` | Contacto, temas de ayuda, preguntas de soporte y formulario con respuesta y número de ticket. |

Los formularios validan cada campo con mensajes en español y simulan el envío: no mandan correos ni borran cuentas, y lo dicen en pantalla.

**Panel de administración** (`/admin`, fuera de buscadores con `noindex`)

| Ruta | Contenido |
| --- | --- |
| `/admin` | Dashboard con cuatro indicadores (rocas en el catálogo, rocas activas, usuarios registrados, descubrimientos), gráfico de líneas de usuarios nuevos por mes, dona de rocas por clasificación y barras de las rocas más descubiertas. Cada gráfico tiene una tabla equivalente para lectores de pantalla. |
| `/admin/rocas` | CRUD del catálogo: búsqueda por nombre, filtros por clasificación y estado, paginación, ficha de detalle, formulario de alta y edición, eliminación con confirmación, activar o desactivar y restaurar el catálogo inicial. Los filtros y la página quedan en la URL. |

El catálogo parte de 33 rocas (11 ígneas, 11 sedimentarias y 11 metamórficas) en `src/data/rocks.json` y se guarda en el `localStorage` del navegador: cada cambio del CRUD se refleja de inmediato en el dashboard. Los usuarios por mes y los descubrimientos son datos de demostración (`src/data/users-monthly.json`, `src/data/discoveries.json`) y el panel los marca como tales.

## Tecnologías

- Next.js 16 (App Router, Cache Components) con React 19 y TypeScript estricto
- Tailwind CSS 4 y shadcn/ui (Radix) para formularios, diálogos, tablas y acordeones
- Componentes de [React Bits](https://reactbits.dev) y [Skiper UI](https://skiper-ui.com), adaptados a la paleta del sitio
- Zustand con persistencia en `localStorage`, validada con Zod al cargar
- Zod y React Hook Form en todos los formularios
- Recharts (vía shadcn chart) para los gráficos
- Vitest y Testing Library para las pruebas; Biome para formato y lint

### Componentes de interfaz

| Componente | Origen | Dónde |
| --- | --- | --- |
| Pill Nav | React Bits | Navegación del sitio público |
| Progressive Blur (skiper41) | Skiper UI | Fondo de la barra de navegación |
| Light Rays | React Bits | Luz ámbar del hero, como la de una vitrina |
| Split Text y Rotating Text | React Bits | Título del hero y las tres clasificaciones |
| Tilted Card | React Bits | Captura de la app en el hero |
| Magnet | React Bits | Botones de Google Play y App Store |
| Count Up | React Bits | Cifras del catálogo y del dashboard |
| Magic Bento | React Bits | Funciones de la app |
| Perspective carousel (skiper47) | Skiper UI | Capturas de la app |
| Scroll progress (skiper89) | Skiper UI | Lectura de privacidad y términos |
| Stepper | React Bits | Flujo de eliminación de cuenta |
| Spotlight Card | React Bits | Temas de ayuda en soporte |
| Custom tooltip (skiper101) | Skiper UI | Copiar el correo de soporte |
| Line Sidebar | React Bits | Barra lateral del panel |

Los archivos de estos componentes viven en `src/components/reactbits/` y `src/components/ui/skiper-ui/`. Se instalaron desde sus registros de shadcn y quedan fuera del lint de Biome para no reescribir código de terceros.

## Estructura

```
src/
  app/              rutas: (public)/ para el sitio, admin/ para el panel, sitemap, robots e íconos
  features/
    landing/        secciones de la página de inicio
    legal/          privacidad, términos y créditos
    account-deletion/, support/   formularios con su esquema Zod
    catalog/        modelo de roca, operaciones puras y store persistido
    stats/          cálculos del dashboard
    admin/          shell del panel, dashboard y CRUD de rocas
  components/       componentes de React Bits, Skiper UI y shadcn
  data/             catálogo semilla, datos de demostración y créditos de imágenes
  lib/              datos del sitio y metadata compartida
public/rocks/       fotografías del catálogo (WebP)
public/screens/     capturas de la app móvil
```

## Instalación y ejecución

Requiere Node.js 22.13 o superior.

```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (todas las rutas se generan estáticas) |
| `npm start` | Sirve el build de producción |
| `npm run check` | Tipos, Biome y pruebas |
| `npm test` | Solo las pruebas |

Para volver al catálogo inicial basta el botón "Restaurar catálogo inicial" en `/admin/rocas`, o borrar la clave `litos-catalogo` del `localStorage`.

## Pruebas

`npm run check` corre TypeScript, Biome y 92 pruebas de Vitest: esquemas de los formularios, operaciones del catálogo, persistencia y validación del `localStorage`, cálculos del dashboard, el CRUD completo (buscar, crear, editar, eliminar, activar), el dashboard recalculando al eliminar una roca, sitemap y robots. Las evidencias (capturas, salida de las pruebas y reportes de Lighthouse) están en [`docs/evidence/`](docs/evidence/).

## Despliegue en Vercel

1. Importar el repositorio en Vercel y fijar **Root Directory** en `web`. Vercel detecta Next.js; no hace falta cambiar los comandos.
2. Opcional: definir `NEXT_PUBLIC_SITE_URL` con el dominio final (por ejemplo `https://litos.vercel.app`). Si no se define, la metadata, el sitemap y Open Graph usan el dominio de producción que entrega Vercel.
3. Cada push a la rama de producción publica una nueva versión.

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL pública para metadata, Open Graph, sitemap y robots |

## SEO

Cada página pública tiene título, descripción, URL canónica e imagen Open Graph. `sitemap.xml` lista solo las rutas públicas y `robots.txt` bloquea `/admin`, que además declara `noindex, nofollow`. El HTML usa `header`, `nav`, `main`, `section`, `article` y `footer`, un solo `h1` por página y texto alternativo en todas las imágenes.

## Créditos

- Fotografías de rocas: James St. John, licencia [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), vía Wikimedia Commons. El detalle por imagen está en `/terminos#creditos` y en `src/data/image-credits.json`.
- Componentes de interfaz: [React Bits](https://github.com/DavidHDev/react-bits) de David Haz y [Skiper UI](https://skiper-ui.com).
- Tipografías: Fraunces e IBM Plex, de Google Fonts.

## Autor

Gabriel Piñones. Licencia GNU AGPL v3.0 o posterior.
