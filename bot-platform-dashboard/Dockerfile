# =====================================================================
# Frontend (Angular) - Multi-stage Dockerfile
# Stage 1: build con Node
# Stage 2: serve con nginx-alpine + entrypoint que inyecta runtime config
# =====================================================================
FROM node:20-alpine AS build

WORKDIR /app

# Cache de dependencias: copiamos solo manifests primero
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

# Copiamos el codigo y construimos en modo production
COPY . .
RUN npx ng build --configuration production

# =====================================================================
# Runtime: nginx alpine
# =====================================================================
FROM nginx:1.27-alpine AS runtime

# Borramos config y contenido default de nginx
RUN rm -rf /etc/nginx/conf.d/default.conf /usr/share/nginx/html/*

# Copiamos config nginx y assets compilados
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/bot-platform-dashboard/browser /usr/share/nginx/html
COPY docker/entrypoint.sh /docker-entrypoint.d/40-runtime-config.sh

# Permisos para correr como nginx (UID 101) y poder reescribir config.json
RUN chmod +x /docker-entrypoint.d/40-runtime-config.sh \
    && chown -R nginx:nginx /usr/share/nginx/html

# Healthcheck simple: si nginx responde 200 al index, ok
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://127.0.0.1:80/ || exit 1

EXPOSE 80
