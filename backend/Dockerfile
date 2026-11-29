FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci
#save current configs and clean install everything else

COPY tsconfig.json ./
COPY src ./src

RUN npm run build


FROM node:22-alpine as runtime

WORKDIR /app
# declares directory

ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev
#only production dependencies, no unecessary ts, types, vitest

COPY --from=build /app/dist ./dist 
# pulls the compiled JavaScript out of the build stage

USER node
EXPOSE 3000
#declare port

CMD ["node", "dist/server.js"]
