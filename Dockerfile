# Imagem do portal para hospedar (Railway, Render, Fly.io ou um servidor próprio).
# O portal não tem dependências: só precisa do Node.
FROM node:22-alpine

WORKDIR /app
COPY package.json ./
COPY server ./server
COPY public ./public

# contas e ranking ficam num arquivo JSON nesta pasta: na hospedagem, ligue um volume (disco) em /data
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
