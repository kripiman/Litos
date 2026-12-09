<p align="center">
  <img src="web/public/og/litos.png" alt="Litos: fotografía una roca y Litos te dice cuál es" width="100%">
</p>

<h1 align="center">Litos</h1>

<p align="center">
  Reconocimiento de rocas y minerales desde el teléfono: app móvil, API y sitio web.<br>
  ProjectDSM 2026-2 · Desarrollo de Soluciones Móviles · UCN
</p>

<p align="center">
  <a href="https://github.com/kripiman/ProjectDSM_2026_2/actions/workflows/ci.yml"><img src="https://github.com/kripiman/ProjectDSM_2026_2/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/versi%C3%B3n-1.0.0-e9a93e" alt="Versión 1.0.0">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-AGPL--3.0--or--later-a42e2b" alt="Licencia AGPL-3.0-or-later"></a>
  <br>
  <img src="https://img.shields.io/badge/Node.js-22-5fa04e?logo=nodedotjs&logoColor=white" alt="Node.js 22">
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express 5">
  <img src="https://img.shields.io/badge/SQLite-3-003b57?logo=sqlite&logoColor=white" alt="SQLite 3">
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/Docker-compose-2496ed?logo=docker&logoColor=white" alt="Docker compose">
</p>

<p align="center">
  <a href="#cómo-funciona">Cómo funciona</a> ·
  <a href="#capturas">Capturas</a> ·
  <a href="#documentación">Documentación</a> ·
  <a href="#puesta-en-marcha">Puesta en marcha</a> ·
  <a href="#contenedores">Contenedores</a> ·
  <a href="#integración-continua">CI</a> ·
  <a href="#licencia">Licencia</a>
</p>

---

## Cómo funciona

Le tomas una foto a una roca con la app, el backend la reconoce y la app muestra su ficha como una pieza de museo: nombre científico, categoría, rareza, descripción y características como la dureza y el brillo. Cada hallazgo entra a tu colección, suma progreso y desbloquea logros. Se puede probar sin cuenta (10 reconocimientos por sesión) y llevarse ese avance al registrarse.

```mermaid
flowchart LR
  app["App Litos<br>Expo · React Native"] -->|"REST con JWT"| api["API<br>Express · Sequelize"]
  api --> db[("SQLite")]
  api --> fotos[("Fotos subidas")]
  api -->|"reconoce la foto"| geodex["API GeoDex"]
  api -.->|"si GeoDex no responde"| local["Clasificador<br>heurístico local"]
  web["Sitio y panel<br>Next.js"] --> ls[("localStorage<br>catálogo del panel")]

  classDef litos fill:#111b1c,stroke:#e9a93e,color:#efe8dc
  classDef dato fill:#192626,stroke:#7e9994,color:#efe8dc
  class app,api,web,geodex,local litos
  class db,fotos,ls dato
```

El sitio web funciona por su cuenta: presenta la app, publica sus documentos legales y trae un panel que administra un catálogo de 33 rocas guardado en el navegador.

## Capturas

<p align="center">
  <img src="frontend/docs/screenshots/02-catalogo.png" alt="Catálogo de rocas con filtros" width="22%">
  <img src="frontend/docs/screenshots/03-ficha-roca.png" alt="Ficha de una roca" width="22%">
  <img src="frontend/docs/screenshots/05-resultado.png" alt="Resultado de un reconocimiento" width="22%">
  <img src="frontend/docs/screenshots/10-logros.png" alt="Logros desbloqueados" width="22%">
</p>
<p align="center"><sub>App móvil: catálogo, ficha de la roca, resultado de un reconocimiento y logros.</sub></p>

<p align="center">
  <img src=".github/readme/web-landing.webp" alt="Landing del sitio de Litos" width="49%">
  <img src=".github/readme/web-dashboard.webp" alt="Dashboard del panel de administración" width="49%">
</p>
<p align="center"><sub>Sitio web: landing y dashboard del panel de administración.</sub></p>

## Documentación

Cada parte tiene su propio README con la instalación, la estructura y las pruebas.

### API · [`backend/`](backend/)

API REST en Node.js, Express y SQLite: usuarios y roles, catálogo, reconocimiento de imágenes, colección, logros, retroalimentación y administración.

[README del backend](backend/README.md) ·
[Endpoints](backend/README.md#documentación-de-la-api) ·
[Variables de entorno](backend/README.md#variables-de-entorno) ·
[Base de datos y seeders](backend/README.md#base-de-datos) ·
[Reglas de negocio](backend/README.md#reglas-de-negocio) ·
[Reconocimiento con GeoDex](backend/README.md#reconocimiento-con-geodex) ·
[Pruebas](backend/README.md#pruebas)

### App móvil · [`frontend/`](frontend/)

Litos en React Native con Expo y TypeScript, para invitados, usuarios registrados y administradores.

[README de la app](frontend/README.md) ·
[Instalación](frontend/README.md#instalación-y-ejecución) ·
[Roles de prueba](frontend/README.md#credenciales-y-roles-de-prueba) ·
[Flujos de navegación](frontend/README.md#flujos-de-navegación) ·
[Accesibilidad](frontend/README.md#decisiones-de-uxui-y-accesibilidad) ·
[Capturas](frontend/README.md#capturas) ·
[Dirección visual](frontend/DESIGN.md)

### Sitio web · [`web/`](web/)

Sitio público (landing, privacidad, términos, eliminación de cuenta y soporte) y panel de administración del catálogo con dashboard, en Next.js.

[README del sitio](web/README.md) ·
[Rutas y funciones](web/README.md#funcionalidades) ·
[Componentes de interfaz](web/README.md#componentes-de-interfaz) ·
[Despliegue en Vercel](web/README.md#despliegue-en-vercel) ·
[Evidencia de pruebas](web/docs/evidence/README.md)

## Puesta en marcha

1. **Backend** (Node.js 20.17 o superior):
   ```bash
   cd backend
   npm install
   cp .env.example .env    # define JWT_SECRET, ADMIN_EMAIL y ADMIN_PASSWORD
   npm start               # http://localhost:8080 (GET /health para comprobarlo)
   ```
2. **App** (Node.js 22.13 o superior), en otra terminal:
   ```bash
   cd frontend
   npm install
   cp .env.example .env    # EXPO_PUBLIC_API_URL=http://<IP-del-PC>:8080
   npm start               # escanea el QR con Expo Go
   ```
   El teléfono y el PC deben estar en la misma red Wi-Fi, y el firewall del PC debe dejar pasar los puertos 8081 (Metro) y 8080 (backend); si Expo Go no descarga la app, revisa [la sección del firewall](frontend/README.md#instalación-y-ejecución). `localhost` en el teléfono apunta al propio teléfono; en el emulador de Android se usa `http://10.0.2.2:8080`.

3. **Sitio web** (Node.js 22.13 o superior), independiente de los dos anteriores:
   ```bash
   cd web
   npm install
   npm run dev             # http://localhost:3000
   ```

Cada carpeta tiene sus propias dependencias, pruebas y README: `npm test` en `backend/` corre las pruebas de la API y `npm run check` en `frontend/` y en `web/` revisa tipos, lint y pruebas.

## Si ya tenías el repositorio clonado

El backend se movió a `backend/`. Git mueve el código, pero no los archivos locales que ignora. Muévelos a mano antes de arrancar, con el servidor detenido:

```bash
mv .env rock.sqlite rock.sqlite-shm rock.sqlite-wal uploads backend/
```

Mueve `rock.sqlite` junto con sus archivos `-shm` y `-wal`: guardan datos que todavía no pasan al archivo principal. Después reinstala las dependencias con `cd backend && npm install`.

## Contenedores

La API y el sitio web también corren en contenedores, desde la raíz del repositorio:

```bash
cp backend/.env.example backend/.env   # JWT_SECRET de 32 caracteres o más, ADMIN_PASSWORD propia y CORS_ORIGINS
docker compose up --build              # API en :8080 y sitio en :3000 (con Podman: podman-compose up --build)
```

Compose arranca la API en modo producción, así que rechaza los valores de ejemplo de `.env.example` y pide `CORS_ORIGINS` (por ejemplo `http://localhost:3000`). Un secreto se genera con `openssl rand -hex 32`. La base SQLite y las fotos quedan en los volúmenes `litos-db` y `litos-uploads`: `docker compose down` los conserva y `docker compose down -v` los borra.

Las dos imágenes usan Node 22.23.5 sobre Alpine 3.25, fijado por digest, corren con el usuario `node` y no llevan npm ni las herramientas que solo sirven para instalar. La app de Expo no va en un contenedor: corre en el teléfono.

## Integración continua

El flujo está en [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

| Evento | Qué corre |
|---|---|
| Pull request a `main` | Pruebas del backend, de la app y del sitio, build del sitio, revisión de seguridad, y construcción y escaneo de las dos imágenes. No publica nada. |
| Push a `main` | Lo mismo, y publica las imágenes en GitHub Container Registry con las etiquetas `main` y `sha-<commit>`. |
| Tag `v*` | Lo mismo, con la versión como etiqueta (`v1.1.0` publica `1.1.0`). |

Las imágenes se construyen solo si pasan los cuatro jobs anteriores, y se publican solo si Trivy no encuentra vulnerabilidades altas o críticas con arreglo disponible. La revisión de seguridad corre `npm audit` sobre las dependencias de producción de las tres carpetas y gitleaks sobre los commits. `npm audit` acepta una sola excepción, `tar` en el backend: llega por `sqlite3`, solo se usa al instalarlo, no hay versión de `sqlite3` compatible con la que trae el arreglo, y la imagen de la API lo borra. Dependabot propone cada semana las actualizaciones de npm, de las imágenes base y de las acciones.

Para volver a una versión anterior se despliega la imagen con la etiqueta de esa versión, que sigue en el registro.

Lo siguiente se configura en GitHub y no desde el repositorio:

- Protección de `main` (Settings → Rules): cambios solo por pull request, con una aprobación y los jobs del flujo como checks obligatorios.
- Entorno `production` con aprobación manual antes de desplegar, cuando exista un servidor para la API.
- Sitio web: Vercel, con Root Directory `web`, despliega una vista previa por pull request y producción con cada push a `main`. La variable de repositorio `NEXT_PUBLIC_SITE_URL` fija la URL pública dentro de la imagen del sitio.

## Credenciales

El repositorio no incluye contraseñas reales. El administrador inicial se crea al primer arranque del backend con `ADMIN_EMAIL` y `ADMIN_PASSWORD` de `backend/.env`. Las cuentas de usuario se crean desde la app, y un invitado entra con "Probar sin cuenta". Los detalles están en [`frontend/README.md`](frontend/README.md#credenciales-y-roles-de-prueba).

## Licencia

El código del repositorio se distribuye bajo la [GNU Affero General Public License v3.0 o posterior](LICENSE). Si alguien modifica el backend o el sitio y los ofrece como servicio en red, debe publicar el código fuente de esa versión a quienes lo usen.

Quedan fuera de esa licencia:

- Las fotos de rocas, de James St. John vía Wikimedia Commons, con licencia [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). El detalle por imagen está en [`CREDITS.md`](backend/src/database/seed_data/images/CREDITS.md).
- Los componentes de [React Bits](https://github.com/DavidHDev/react-bits) en `web/src/components/reactbits/`, con licencia MIT + Commons Clause de David Haz, y los de [Skiper UI](https://skiper-ui.com) en `web/src/components/ui/skiper-ui/`, que conservan la licencia de su autor.

## Autor

Gabriel Piñones.
