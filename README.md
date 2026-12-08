# ProjectDSM: reconocimiento de rocas y minerales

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

## Credenciales

El repositorio no incluye contraseñas reales. El administrador inicial se crea al primer arranque del backend con `ADMIN_EMAIL` y `ADMIN_PASSWORD` de `backend/.env`. Las cuentas de usuario se crean desde la app, y un invitado entra con "Probar sin cuenta". Los detalles están en [`frontend/README.md`](frontend/README.md#credenciales-y-roles-de-prueba).

## Autor

Gabriel Piñones. Licencia GNU AGPL v3.0 o posterior.
