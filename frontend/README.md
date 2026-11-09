# Litos: aplicación móvil de reconocimiento de rocas

Litos es la app de React Native del sistema de reconocimiento de rocas. Le tomas una foto a una roca o eliges una de la galería, el backend la reconoce y la app muestra la ficha de la roca identificada. Cada hallazgo se guarda en tu colección, suma progreso y desbloquea logros.

Hay tres formas de usarla:

| Rol | Cómo entra | Qué puede hacer |
|---|---|---|
| Invitado | Botón **Probar sin cuenta** | 10 reconocimientos por sesión, colección, logros y progreso temporales. Puede crear una cuenta y llevarse ese avance. |
| Usuario | Registro o inicio de sesión | Reconocimientos sin límite, colección y logros permanentes, historial y evaluación de cada resultado. |
| Administrador | Inicio de sesión con una cuenta de rol `admin` | Todo lo anterior, más la pestaña **Admin**: usuarios, rocas, tipos, categorías, logros, estadísticas, reconocimientos y retroalimentación. |

La app solo muestra lo que el rol permite, pero quien decide es el backend: cada operación usa el token de la sesión y la app muestra la respuesta de la API (por ejemplo, el `403 GUEST_LIMIT_REACHED` del undécimo reconocimiento de un invitado).

## Tecnologías y dependencias

| Área | Paquete | Uso |
|---|---|---|
| Base | Expo SDK 58, React Native 0.88, React 19, TypeScript 6 | App para Android e iOS (y una vista web para desarrollo). |
| Navegación | `@react-navigation/native`, `native-stack`, `bottom-tabs` | Stack raíz con pestañas y pantallas de detalle. |
| Estado del servidor | `@tanstack/react-query` | Caché, reintentos, paginación infinita e invalidación tras cada cambio. |
| Estado de la sesión | `zustand` | Solo la sesión (token y usuario) es estado global. |
| Validación | `zod` | Valida cada respuesta de la API y los formularios. Los tipos se derivan de los esquemas. |
| Sesión segura | `expo-secure-store` | El token vive en el llavero del sistema (Keychain o Keystore). |
| Imágenes | `expo-image-picker`, `expo-image-manipulator`, `expo-image` | Cámara y galería, reducción de la foto antes de subirla y caché de imágenes. |
| Tipografía e íconos | `expo-font`, `@expo-google-fonts/fraunces`, `@expo/vector-icons` | Fraunces para títulos y Material Community Icons. |
| Áreas seguras | `react-native-safe-area-context`, `react-native-screens` | Notch, barra de gestos y pantallas nativas. |
| Calidad | Biome, ESLint con `typescript-eslint`, Jest con `jest-expo` y Testing Library | Formato, lint, reglas con tipos y pruebas. |

Para la calidad del código se usan tres herramientas:
- **Biome** formatea y revisa el código.
- **ESLint** queda solo para las reglas que usan tipos: promesas sin manejar, `any` inseguro, aserciones con `as`, tipos de retorno públicos y `switch` exhaustivos.
- **Jest con `jest-expo`** corre las pruebas, porque es el runner que Expo mantiene para React Native.

Metro es el bundler de Expo, y el alias `@/` del `tsconfig.json` funciona en Metro sin configuración extra.

## Instalación y ejecución

Requisitos:
- Node.js 22.13 o superior (lo exige Expo SDK 58; el backend funciona desde la 20.17).
- El backend del repositorio funcionando (`../backend`).
- La app **Expo Go** en el teléfono, o un emulador de Android.

1. **Levanta el backend** (ver [`../backend/README.md`](../backend/README.md)):
   ```bash
   cd backend
   npm install
   cp .env.example .env    # define JWT_SECRET, ADMIN_EMAIL y ADMIN_PASSWORD
   npm start               # queda en http://<IP-del-PC>:8080
   ```
2. **Instala la app**:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   ```
3. **Configura la dirección del backend** en `frontend/.env`:
   ```bash
   # Teléfono en la misma Wi-Fi que el PC: la IP local del PC (ip addr / ipconfig)
   EXPO_PUBLIC_API_URL=http://192.168.1.20:8080
   # Emulador de Android:
   # EXPO_PUBLIC_API_URL=http://10.0.2.2:8080
   ```
   No es un secreto: Expo copia esta variable dentro de la app. La app no guarda ninguna clave privada; la API key del modelo de reconocimiento vive solo en el backend. Si cambias el `.env`, reinicia Expo con `npx expo start --clear`.
4. **Ejecuta la app**:
   ```bash
   npm start          # muestra un código QR
   ```
   - **Teléfono:** escanea el QR con Expo Go. El teléfono y el PC deben estar en la misma red, y el firewall del PC debe permitir dos puertos: 8081 (Metro, que entrega la app) y 8080 (el backend). Si Expo Go muestra `java.io.IOException: Failed to download remote update`, casi siempre es el firewall bloqueando el 8081. En Linux con UFW:
     ```bash
     sudo ufw allow from 192.168.1.0/24 to any port 8080,8081 proto tcp
     ```
     Cambia `192.168.1.0/24` por tu red. Para comprobarlo, abre `http://<IP-del-PC>:8081/status` en el navegador del teléfono: debe decir `packager-status:running`.
   - **Emulador de Android:** presiona `a`.
   - **Navegador:** presiona `w` o usa `npm run web`. Es solo una vista para desarrollo: no hay cámara (sí galería) y la sesión termina al recargar la página.

Comandos de calidad:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # Biome + ESLint con reglas de tipos
npm test            # Jest
npm run check       # los tres anteriores
```

## Credenciales y roles de prueba

El repositorio no trae contraseñas. Para tener los tres roles:

- **Administrador:** antes del primer arranque del backend, define `ADMIN_EMAIL` y `ADMIN_PASSWORD` (8 o más caracteres) en `backend/.env`. El seeder crea esa cuenta una sola vez. Inicia sesión con ella en la app y aparece la pestaña **Admin**.
- **Usuario:** en la app, toca **Crear cuenta**. También puedes ascender una cuenta a administrador desde **Admin > Usuarios**.
- **Invitado:** toca **Probar sin cuenta** en la pantalla de inicio.

## Estructura de carpetas

El código se organiza por funcionalidad. Cada carpeta de `features/` reúne:

- `api.ts` (llamadas al backend);
- `schemas.ts` (esquemas Zod, de los que salen los tipos);
- `queries.ts` (consultas y mutaciones de TanStack Query);
- sus pantallas y componentes.

Las features que otras usan (auth, catalog, feedback, progress y recognition) exponen solo eso en su `index.ts`; admin y profile no tienen consumidores externos. Lo que es genérico vive en `shared/`.

```text
frontend/
├── index.ts                 # Punto de entrada de Expo
├── app.json                 # Nombre, tema, permisos de cámara y fotos
├── DESIGN.md                # Dirección visual y razón de cada decisión
├── docs/screenshots/        # Capturas de este README
└── src/
    ├── app/                 # Proveedores (Query, áreas seguras, navegación) y navegadores
    │   └── navigation/      # RootNavigator (stack), MainTabs (pestañas), tipos de rutas, tema
    ├── features/
    │   ├── auth/            # Sesión: invitado, login, registro con migración, restauración
    │   ├── catalog/         # Catálogo con filtros, ficha de la roca, imagen y ficha de exhibición
    │   ├── recognition/     # Cámara o galería, envío, resultado, historial y detalle
    │   ├── feedback/        # Evaluación de un resultado y "Mis evaluaciones"
    │   ├── progress/        # Progreso, colección, logros y actividad
    │   ├── profile/         # Perfil, edición y cierre de sesión
    │   └── admin/           # Panel, usuarios, rocas, tipos y categorías, logros, supervisión
    └── shared/
        ├── a11y/            # Anuncios y foco del lector de pantalla, ocultar textos repetidos
        ├── api/             # Cliente HTTP validado con Zod, errores en español, caché, listas paginadas
        ├── config/          # Dirección del backend y tiempos máximos
        ├── media/           # Selección y preparación de fotos (nativo y web)
        ├── model/           # Esquemas compartidos (usuario, roca, paginación)
        ├── storage/         # Token en SecureStore (nativo) o en memoria (web)
        ├── theme/           # Colores, espacios, radios y tipografía
        ├── ui/              # Botón, campo, chips, banners, QueryList, QueryScreen, diálogo...
        ├── hooks/ y lib/    # Utilidades sin dominio
```

## Flujos de navegación

La navegación combina un stack con pestañas. El stack raíz cambia según el estado de la sesión:

- **Sin sesión:** Bienvenida → Iniciar sesión / Crear cuenta. "Probar sin cuenta" abre la sesión de invitado.
- **Con sesión:** pestañas **Catálogo**, **Reconocer**, **Progreso** y **Perfil**, más **Admin** para administradores. Las pantallas de detalle se abren sobre las pestañas y siempre tienen "atrás":
  - Catálogo → Ficha de la roca.
  - Reconocer → Vista previa → Analizar (cancelable) → Resultado → Ficha o Evaluar.
  - Progreso → Colección → Roca de tu colección → Reconocimiento.
  - Progreso → Logros, o → Reconocimientos → Detalle con la evaluación.
  - Perfil → Editar perfil, Mis reconocimientos y Mis evaluaciones.
  - Admin → Usuarios, Rocas, Categorías, Tipos, Logros, Reconocimientos y Retroalimentación, cada una con su formulario.
- **Invitado que crea su cuenta:** Registro (modal) → Cuenta creada, que muestra si el avance se transfirió → Progreso.
- Las pantallas de administración solo existen para el rol `admin`. Las de gestión (usuarios, rocas, tipos, categorías, logros y supervisión) se cargan en diferido (`React.lazy`) la primera vez que se abren; el panel inicial de la pestaña Admin se carga con la app.

## Funcionalidades implementadas

**Inicio, navegación y acceso**
- Pantalla inicial con tres accesos: probar sin cuenta, crear cuenta e iniciar sesión.
- Registro e inicio de sesión con validación previa. Los errores del backend se muestran en español:
  - un correo o usuario repetido (409) aparece junto a su campo;
  - los demasiados intentos (429) indican los minutos de espera.
- La sesión se guarda en SecureStore y se valida al abrir la app contra `/user/profile`.
  - Si el token venció, avisa y vuelve al inicio.
  - Si no hay conexión, conserva la sesión y ofrece reintentar.
- Cerrar sesión pide confirmación. Para un invitado, el aviso explica que pierde su avance.
- Si el servidor responde 401 en cualquier llamada, la sesión termina con un aviso.

**Catálogo**
- Lista en dos columnas con nombre, nombre científico, categoría e imagen. Si no hay foto, se muestra "Sin fotografía".
- Búsqueda, filtro por categoría y por tipo, y paginación infinita.
- Estados de carga, vacío (con "Quitar filtros") y error (con "Reintentar").
- Ficha con descripción, tipo, categoría, rareza y características: dureza, brillo, color, raya, sistema cristalino, exfoliación, fractura, magnetismo, densidad y fórmula.

**Reconocimiento**
- Cámara o galería, con el permiso pedido recién al usarlas. Si se niega, hay un botón para abrir los ajustes. Si la cámara o la galería no se pueden abrir, un aviso lo explica y se puede intentar de nuevo.
- Vista previa antes de enviar, con opción de cambiar la foto.
- La foto se reduce a 1600 px y se comprime en JPEG antes de subirla.
- El análisis muestra "Puede tardar hasta 30 segundos" y se puede cancelar. Si falla, la foto se conserva para reintentar.
- El resultado muestra:
  - la ficha de la roca identificada y la confianza en número y barra;
  - si es un descubrimiento nuevo o cuántas veces ya la reconociste;
  - los logros desbloqueados, la explicación y las otras posibilidades;
  - acceso a la ficha y a la evaluación.
- Un invitado ve cuántos reconocimientos le quedan. Al llegar a 10, o cuando el backend responde `GUEST_LIMIT_REACHED`, la app ofrece crear la cuenta o iniciar sesión.

**Colección personal**
- Rocas descubiertas, con la fecha del primer hallazgo y cuántas veces se reconoció cada una.
- Total de especies distintas, e interruptor para ver también las que faltan.
- Detalle con los reconocimientos de esa roca, marca de favorita y notas.
- Estados de colección vacía y de error.

**Logros y progreso**
- Logros desbloqueados y bloqueados, con su condición, avance, XP y fecha.
- Indicadores: reconocimientos, rocas distintas, logros obtenidos y nivel.
- Porcentaje del catálogo descubierto, avance por categoría e historial de actividad.
- Para un invitado, todo se presenta como "Progreso temporal de esta sesión", con la opción de crear la cuenta para conservarlo.

**Retroalimentación**
- Formulario con tres opciones: Correcto, Incorrecto o No estoy seguro.
- La roca sugerida solo aparece al marcar "Incorrecto" y no incluye la que identificó la app.
- Comentario opcional con contador de 1000 caracteres.
- Si ya existe una evaluación, se carga y se edita con PUT. "Guardar cambios" queda desactivado mientras no haya cambios.
- Confirmación al guardar, y lista "Mis evaluaciones".

**Sesión de invitado y migración**
- Al registrarse desde una sesión de invitado, la app envía su `guest_token`.
- La pantalla "Cuenta creada" informa:
  - si el backend transfirió el avance, con cuántos reconocimientos, rocas y logros quedó la cuenta;
  - o que no se pudo transferir, cuando la sesión de invitado ya no era válida.
- Iniciar sesión con una cuenta existente avisa antes que el avance de invitado no se transfiere.

**Administración**
- Pestaña y encabezados propios ("Administración", ícono de escudo).
- Estadísticas: cuentas, sesiones de invitado, reconocimientos, rocas más reconocidas, porcentaje de aciertos según la retroalimentación y logros.
- Usuarios: búsqueda y filtros por rol y estado. El cambio de rol o estado pide confirmación. Se maneja el 409 del último administrador.
- Rocas: lista con las desactivadas incluidas y formulario para crear o editar:
  - foto, categoría, tipo, rareza y características;
  - activar o desactivar, y eliminar con confirmación.
- Tipos y categorías: crear, editar y eliminar. "Eliminar" queda desactivado, con la explicación, mientras haya rocas asociadas.
- Logros: crear y editar la regla de desbloqueo. Para la regla por categoría, la categoría se elige de una lista. Se desactivan con confirmación.
- Supervisión: historial de reconocimientos filtrable por estado y retroalimentación filtrable por calificación.

## Decisiones de UX/UI y accesibilidad

La dirección visual completa está en [`DESIGN.md`](DESIGN.md). Estas son las decisiones que se ven en las pantallas:

- **Tareas al frente.** Reconocer es la pestaña central, y la acción principal de cada pantalla es el único botón ámbar, ubicado al pie, al alcance del pulgar. Los textos de los botones dicen lo que hacen: "Analizar foto", "Crear cuenta y conservar avance", "Guardar cambios".
- **Estado del sistema visible.** Cada consulta tiene estados de carga, vacío y error que dicen qué pasó y qué hacer. El análisis muestra su progreso, y la cuota del invitado está a la vista antes de gastarla.
- **Prevención y recuperación de errores.** Los formularios validan antes de enviar, con las mismas reglas que el backend, y muestran el error junto al campo. Las acciones destructivas o sensibles piden confirmación en un diálogo:
  - cerrar sesión de invitado;
  - eliminar la cuenta, una roca o una categoría;
  - cambiar un rol o suspender una cuenta.

  Cancelar un análisis no se trata como error, y un fallo conserva la foto.
- **Jerarquía visual.** Fraunces marca los nombres de las rocas y los títulos; la fuente del sistema lleva el cuerpo. La escala tipográfica es 13/14/16/18/24/36 y el espaciado 4/8/12/16/24/32/48. La profundidad se marca con tonos de superficie, no con sombras.
- **Contraste.** Cada par de colores de texto se verificó con la fórmula WCAG: todos superan 4.5:1 y el contorno de los controles supera 3:1.
- **No depender del color.** Los estados llevan siempre ícono y texto:
  - logros con candado o check y la palabra "Bloqueado" o "Desbloqueado";
  - chips seleccionados con un check;
  - errores con un ícono de alerta y un mensaje.
- **Lectores de pantalla (TalkBack y VoiceOver).**
  - Botones, chips (`radio`), pestañas (`tab`), interruptores (`switch`) y barras de progreso con `accessibilityRole`, etiqueta y estado (`selected`, `checked`, `disabled`, `busy`).
  - Títulos marcados como encabezado, incluido "Litos" en la bienvenida, para que la navegación por títulos empiece ahí. Íconos y textos repetidos, ocultos al lector.
  - Errores y confirmaciones anunciados con `announce()` (`src/shared/a11y`), que funciona en Android y en iOS. `accessibilityLiveRegion` solo existe en Android, así que no se usa.
  - En un formulario con errores, el foco va al primer campo marcado y el lector lee su nombre junto con el error ("Correo. Error: …").
  - Reconocer se puede usar sin mirar la pantalla. El foco acompaña cada paso: al elegir la foto va a la vista previa ("Foto elegida, lista para analizar"), al analizar se queda en ella ("Analizando la roca. Suele tardar menos de 30 segundos."), si el análisis falla pasa al mensaje de error y en el resultado llega al nombre de la roca.
  - Durante el análisis, el lector avisa cada 10 segundos ("Seguimos analizando la roca."). Con GeoDex la espera puede pasar los 30 segundos y, sin aviso, parece que la app se colgó. Los avisos solo suenan con la pestaña Reconocer a la vista; si el análisis falla en otra pestaña, al volver el foco va al error.
  - En cada cambio de paso se mueve el foco o se anuncia, nunca las dos cosas: en Android, si coinciden, una corta a la otra.
  - Bajo 40 % de confianza (donde empieza el rango intermedio del backend) se agrega "Confianza baja: el resultado podría estar equivocado." y el lector lo lee junto al porcentaje.
  - Los consejos para la foto se pueden seguir sin ver la pantalla: la roca sola sobre una mesa, los codos apoyados con el teléfono a unos 20 cm, luz de día y sin flash.
  - Cada logro, la confianza de un resultado y cada fila con interruptor se leen en una sola parada.
  - En iOS, Login y Registro (que se abren como modal) tienen un botón "Cancelar"; sin él solo se cerraban deslizando hacia abajo.
- **Diseño móvil.**
  - Objetivos táctiles de al menos 48 dp, chips y pestañas incluidos; en un interruptor se puede tocar toda la fila.
  - Formularios dentro de `KeyboardAvoidingView` y `ScrollView`, que no quedan bajo el teclado; "Siguiente" en el teclado pasa al campo siguiente.
  - Áreas seguras en todas las pantallas y en la barra de pestañas.
  - Funciona en vertical y en horizontal. Con poca altura útil (teléfono en horizontal o texto muy grande), los botones del pie pasan al final del contenido para no taparlo.
  - Texto que respeta el tamaño de letra del sistema. Con texto grande, el catálogo pasa a una columna, los nombres no se recortan y la barra de pestañas crece.
  - Foco visible para quien usa teclado externo o acceso por interruptor.
  - Contenido con ancho máximo en pantallas grandes.
- **Coherencia.** Las mismas pestañas para todos los roles (más Admin), el mismo patrón de listas y formularios en toda la app, y la ficha de exhibición repetida dondequiera que aparece una roca.

### Probar con TalkBack

Expo Go usa los componentes nativos, así que TalkBack se comporta igual que en una compilación propia.

1. En Ajustes → Accesibilidad → TalkBack, activa el atajo: mantener las dos teclas de volumen 3 segundos enciende y apaga TalkBack.
2. Abre la app en Expo Go con TalkBack apagado (escanear el QR con TalkBack es incómodo) y enciéndelo ya dentro.
3. En la configuración de TalkBack → Configuración avanzada → Configuración para desarrolladores, activa "Mostrar salida de voz". Así se ve en pantalla lo que se lee.
4. Recorre la app deslizando a la derecha (siguiente elemento) y activa con doble toque. Lo que debería oírse:

| Dónde | Qué se oye |
|---|---|
| Bienvenida | "Litos, del griego lithos, piedra, encabezado" como primera parada |
| Login vacío → Iniciar sesión | El foco salta a "Correo. Error: …" |
| Reconocer → Tomar foto | Al volver de la cámara: "Foto elegida, lista para analizar" |
| Analizar foto | "Analizando la roca. Suele tardar menos de 30 segundos." y, con GeoDex, "Seguimos analizando la roca." cada 10 segundos |
| Resultado | El foco en el nombre de la roca; luego la confianza, con el aviso si es baja |
| Backend detenido → Analizar foto | El foco en "No pudimos reconocer la roca. …", y a la derecha "Reintentar con esta foto" |
| Catálogo → buscar "cuarzo" | "1 roca encontrada" |

La app Accessibility Scanner de Google (gratis en Play Store) revisa sobre Expo Go las etiquetas, el tamaño de los botones y el contraste de cada pantalla.

## Capturas

Se tomaron de la versión web en una ventana de 390 × 844 con datos de prueba. Las fotos de rocas son las que trae el seeder del backend ([créditos](../backend/src/database/seed_data/images/CREDITS.md)); la de los reconocimientos es la del cuarzo. Las capturas 4 a 7 son de una sesión reconocida con GeoDex. Las demás usaron el clasificador heurístico local, que falló con esa foto: por eso la evaluación de la captura 11 lo marca como incorrecto y sugiere Cuarzo.

| | | |
|:-:|:-:|:-:|
| ![Bienvenida](docs/screenshots/01-bienvenida.png) <br> Bienvenida | ![Catálogo](docs/screenshots/02-catalogo.png) <br> Catálogo con filtros | ![Ficha](docs/screenshots/03-ficha-roca.png) <br> Ficha de la roca |
| ![Vista previa](docs/screenshots/04-vista-previa.png) <br> Vista previa y cuota | ![Resultado](docs/screenshots/05-resultado.png) <br> Resultado | ![Progreso de invitado](docs/screenshots/06-progreso-invitado.png) <br> Progreso temporal |
| ![Colección](docs/screenshots/07-coleccion.png) <br> Colección | ![Límite de invitado](docs/screenshots/08-limite-invitado.png) <br> Límite de invitado | ![Cuenta creada](docs/screenshots/09-cuenta-creada.png) <br> Migración del avance |
| ![Logros](docs/screenshots/10-logros.png) <br> Logros | ![Evaluación](docs/screenshots/11-evaluacion.png) <br> Evaluación del resultado | ![Error de inicio de sesión](docs/screenshots/12-login-error.png) <br> Error de inicio de sesión |
| ![Panel de administración](docs/screenshots/13-admin-panel.png) <br> Panel de administración | ![Confirmar cambio de rol](docs/screenshots/14-admin-confirmar-rol.png) <br> Confirmar un cambio de rol | ![Formulario de roca](docs/screenshots/15-admin-roca.png) <br> Formulario de roca |
| ![Categoría con rocas](docs/screenshots/16-admin-categoria.png) <br> Categoría con rocas asociadas | | |

## Limitaciones conocidas

- **Fin de la sesión de invitado.** Un invitado no puede volver a entrar a su sesión: si cierra la sesión o el token vence (30 días), el avance se pierde. El avance solo se transfiere al **crear** una cuenta, no al iniciar sesión en una existente.
- **Tiempo de reconocimiento.** Con la API GeoDex tarda entre 6 y 30 segundos. Sin su clave en el backend, se usa el clasificador local y la respuesta es inmediata.
- **Detección de fotos que no son rocas.** El rechazo `422` del backend se basa sobre todo en el nombre del archivo. La app envía un nombre neutro (`roca_<fecha>.jpg`) para no gatillarlo por error.
- **Encuadrar sin ver la pantalla.** La app no puede saber si la roca quedó dentro de la foto. El aviso de confianza baja ayuda, pero no basta: el clasificador local puede dar una confianza alta a un resultado equivocado.
- **HTTP sin cifrar.** Funciona en Expo Go y en desarrollo. Una compilación independiente para Android necesita HTTPS en el backend o habilitar tráfico HTTP en la configuración nativa.
- **Edición de rocas.** El backend no acepta dejar vacíos el nombre científico ni la dureza, así que el formulario los exige al editar. Los demás textos opcionales sí se pueden vaciar.
- **Vista web.**
  - El token vive en memoria, por lo que la sesión termina al recargar.
  - No hay cámara.
  - El botón "atrás" se anuncia en inglés, porque esa etiqueta la genera la librería de navegación en web; en Android e iOS el botón es nativo.
  - react-native-web no traduce `accessibilityState`, así que en web los chips, pestañas e interruptores no exponen si están marcados. En Android e iOS sí.
- **Tamaño de letra extremo.** Con el texto del sistema al máximo, una etiqueta larga de la barra de pestañas ("Reconocer") puede cortarse. El lector de pantalla la lee completa.
- **Lint de accesibilidad.** El plugin de React Native no soporta ESLint 10. En su lugar, `eslint.config.mjs` usa `no-restricted-syntax` para rechazar:
  - un `Pressable` sin `accessibilityRole`;
  - `accessibilityLiveRegion`;
  - `allowFontScaling={false}` y `maxFontSizeMultiplier`;
  - `aria-invalid`.

  Las pruebas de los componentes compartidos revisan rol, nombre, estado y anuncios; las de Reconocer, a dónde va el foco en cada paso.
- **Fuera de alcance.** Los cuestionarios (`/quiz`) y el refinamiento de un reconocimiento (`/analysis/:id/refine`) existen en el backend, pero no forman parte de esta app.
