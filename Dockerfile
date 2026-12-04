# ==============================================================================
# STAGE 1: Base Dependencies
# ==============================================================================
FROM node:22-alpine AS base

WORKDIR /app

COPY package*.json ./
RUN npm ci

# ==============================================================================
# STAGE 2: Development (Vite Dev Server com HMR)
# ==============================================================================
FROM base AS development

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]

# ==============================================================================
# STAGE 3: Builder (Compilação estática Vite -> dist/)
# ==============================================================================
FROM base AS builder

COPY . .

ARG VITE_API_URL=https://api.colsaofrancisco.com.br
ARG VITE_API_BASE_URL=https://api.colsaofrancisco.com.br
ARG VITE_API_TIMEOUT=15000
ARG VITE_TOKEN_STORAGE_KEY='07da8d0ac94c6f9981b23de28422c4273b72b120d5ccef29cd5ec1b62b9e3d61'
ARG VITE_REFRESH_TOKEN_STORAGE_KEY=csfa_refresh_token

ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_API_TIMEOUT=${VITE_API_TIMEOUT}
ENV VITE_TOKEN_STORAGE_KEY=${VITE_TOKEN_STORAGE_KEY}
ENV VITE_REFRESH_TOKEN_STORAGE_KEY=${VITE_REFRESH_TOKEN_STORAGE_KEY}

RUN npm run build

# ==============================================================================
# STAGE 4: Production (Nginx Alpine sem nginx.conf no repositório do app)
# ==============================================================================
FROM nginx:stable-alpine AS production

# Fallback SPA mínimo para build standalone; no deploy via docker-compose.prod.yml
# é montado ./nginx/containers/spa.conf da raiz em /etc/nginx/conf.d/default.conf:ro
RUN printf 'server {\n  listen 80;\n  root /usr/share/nginx/html;\n  index index.html;\n  location / { try_files $uri $uri/ /index.html; }\n  location = /healthz { access_log off; return 200 "ok\\n"; }\n}\n' > /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
