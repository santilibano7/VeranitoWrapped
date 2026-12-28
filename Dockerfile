FROM node:22-alpine
WORKDIR /srv
ENV NODE_ENV=production PORT=8080
COPY --chown=node:node infra/server.mjs infra/server.mjs
COPY --chown=node:node dist/index.html dist/index.html
COPY --chown=node:node dist/assets/ dist/assets/
USER node
EXPOSE 8080
CMD ["node","infra/server.mjs"]
