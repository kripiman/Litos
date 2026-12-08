# syntax=docker/dockerfile:1

# Misma versión exacta de Node y Alpine en todos los equipos y en el servidor.
ARG NODE_IMAGE=node:22.23.5-alpine3.25@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
# sqlite3 trae binarios precompilados; si no hay uno para musl, node-gyp lo compila con esto.
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
# tar, node-gyp y prebuild-install solo sirven para instalar sqlite3; se borran donde npm los haya dejado.
RUN npm ci --omit=dev \
 && find /app/node_modules \( -path '*/node_modules/tar' -o -path '*/node_modules/node-gyp' -o -path '*/node_modules/prebuild-install' \) -prune -exec rm -rf {} + \
 && npm cache clean --force

FROM ${NODE_IMAGE}
ENV NODE_ENV=production \
    PORT=8080 \
    DATABASE_STORAGE=data/rock.sqlite
WORKDIR /app
# npm, corepack y yarn vienen con la imagen base pero no se usan al ejecutar; quitarlos saca sus dependencias del escaneo.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
# La base y las fotos viven en volúmenes montados aquí; deben existir con dueño node.
RUN mkdir -p data uploads && chown node:node data uploads
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health > /dev/null || exit 1
CMD ["node", "src/index.js"]
