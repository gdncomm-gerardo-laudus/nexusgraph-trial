# ---- Build frontend ----
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# ---- Production image ----
FROM node:20-alpine AS production
WORKDIR /app

# Backend dependencies
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

# Backend source
COPY server/ ./server/

# Built frontend (served as static files by Express)
COPY --from=client-build /app/client/build ./server/public

EXPOSE 3000
ENV NODE_ENV=production

CMD ["node", "server/src/index.js"]
