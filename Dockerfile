FROM node:18-bullseye AS builder

WORKDIR /app

RUN apt-get update \
  && apt-get install -y python3 build-essential --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json package-lock.json ./
RUN npm ci --production=false

COPY . .
RUN npm run build

FROM node:18-bullseye-slim AS runner
WORKDIR /app

RUN apt-get update \
  && apt-get install -y ca-certificates --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

# Cache da camada de prod deps separado do código
COPY --from=builder /app/package*.json /app/package-lock.json ./
RUN npm ci --omit=dev

# Copiar apenas artefatos compilados
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node_modules/.bin/next", "start"]
