# ---- Stage 1: compile TS 
FROM node:22-alpine AS build

WORKDIR /app

# Install all dependencies (including dev ones needed to compile)
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

# ---- Stage 2: runtime image 
FROM node:22-alpine AS runtime

WORKDIR /app
# declares directory

ENV NODE_ENV=production

# needed production dependencies only (no TS, vitest, etc.)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist 
# pulls only the compiled JavaScript out of the build stage


USER node
ARG PORT=3000
ENV PORT=${PORT}
EXPOSE ${PORT}
#declare port (passed from BACKEND_PORT by docker compose)

CMD ["node", "dist/02_server.js"]


