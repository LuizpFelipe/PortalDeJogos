# Imagem do portal para hospedar (Railway, Render, Fly.io ou um servidor próprio).
# Única dependência: o "pg", usado só quando as contas ficam num banco Postgres (DATABASE_URL).
FROM node:22-alpine

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server ./server
COPY public ./public

# sem DATABASE_URL, contas e ranking ficam num arquivo JSON nesta pasta: ligue um volume (disco) em /data
ENV NODE_ENV=production \
    PORT=3000 \
    PORTAL_DATA=/data \
    TRUST_PROXY=1
RUN mkdir -p /data && chown node:node /data
VOLUME ["/data"]

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server/index.mjs"]
