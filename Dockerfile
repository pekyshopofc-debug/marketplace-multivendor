FROM node:18-bullseye AS builder

WORKDIR /app

# Dependências de compilação para better-sqlite3
RUN apt-get update \
  && apt-get install -y python3 build-essential --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

# Copiar manifesto e instalar dependências
COPY package*.json ./
COPY package-lock.json ./
RUN npm ci --production=false

# Copiar código e build
COPY . .
RUN npm run build

FROM node:18-bullseye-slim AS runner
WORKDIR /app

# Runtime dependencies
RUN apt-get update \
  && apt-get install -y ca-certificates --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

# Copiar artefatos do builder
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/scripts ./scripts

# Instalar apenas dependências de produção na imagem final
RUN npm ci --production

ENV NODE_ENV=production
ENV PORT=3000

RUN if [ -f ./scripts/docker-entrypoint.sh ]; then chmod +x ./scripts/docker-entrypoint.sh; fi

EXPOSE 3000

ENTRYPOINT ["./scripts/docker-entrypoint.sh"]
CMD ["npm", "run", "start"]
