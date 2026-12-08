# ProjectDSM: reconocimiento de rocas y minerales

[![CI](https://github.com/kripiman/ProjectDSM_2026_2/actions/workflows/ci.yml/badge.svg)](https://github.com/kripiman/ProjectDSM_2026_2/actions/workflows/ci.yml)
![Versión](https://img.shields.io/badge/versi%C3%B3n-1.0.0-2f6f4f)
[![Licencia: AGPL v3](https://img.shields.io/badge/licencia-AGPL--3.0--or--later-a42e2b)](LICENSE)
![Node.js 22](https://img.shields.io/badge/Node.js-22-5fa04e?logo=nodedotjs&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003b57?logo=sqlite&logoColor=white)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-compose-2496ed?logo=docker&logoColor=white)

Sistema para reconocer rocas y minerales desde el teléfono. El repositorio tiene tres partes:

| Carpeta | Qué es | Documentación |
|---|---|---|
| [`backend/`](backend/) | API REST en Node.js, Express y SQLite: usuarios y roles, catálogo, reconocimiento de imágenes (API GeoDex con respaldo local), colección, logros, retroalimentación y administración. | [`backend/README.md`](backend/README.md) |
| [`frontend/`](frontend/) | **Litos**, la aplicación móvil en React Native con Expo y TypeScript. La usan invitados, usuarios registrados y administradores. | [`frontend/README.md`](frontend/README.md) |
| [`web/`](web/) | Sitio público de Litos (landing, privacidad, términos, eliminación de cuenta y soporte) y panel de administración del catálogo de rocas con dashboard, en Next.js. Funciona solo, sin el backend. | [`web/README.md`](web/README.md) |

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

- Protección de `main`: cambios solo por pull request, con los jobs del flujo como checks obligatorios y una aprobación. En un repositorio privado de una cuenta gratuita GitHub no la aplica; hace falta que el repositorio sea público o tener GitHub Pro.
- Entorno `production` con aprobación manual antes de desplegar: tiene la misma restricción, y hoy no hay un servidor para la API.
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
