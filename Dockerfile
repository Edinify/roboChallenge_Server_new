FROM node:24-bookworm-slim AS build

WORKDIR /usr/app

COPY ./package*.json ./

RUN --mount=type=cache,target=/usr/app/.npm \
  npm set cache /usr/app/.npm && \
  npm install

COPY ./ ./


FROM node:24-alpine AS runtime


WORKDIR /usr/app

COPY --from=build /usr/app/package*.json ./

COPY --from=build /usr/app/server.js ./

COPY --from=build /usr/app/node_modules ./node_modules

RUN npm install --global npm@latest

RUN addgroup -S app && adduser -S app -G app

RUN mkdir -p /usr/app/.data /usr/app/node_modules/.vite && \
  chown app:app /usr/app/.data /usr/app/node_modules/.vite

USER app

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:3000').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"


EXPOSE 3000

CMD [ "node", "server.js" ]