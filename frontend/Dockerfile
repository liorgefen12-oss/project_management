# ---- Stage 1: build the React app ----
FROM node:22-alpine AS build
WORKDIR /app

# Copy dependency files first so Docker can cache the install step
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the project (.dockerignore keeps out node_modules, dist, .env)
COPY . .
RUN npm run build

# ---- Stage 2: serve the built files with nginx ----
FROM nginx:alpine

# Built React files go where nginx serves from
COPY --from=build /app/dist /usr/share/nginx/html

# at startup nginx replaces ${BACKEND_PORT} with the
# container's environment variable and writes /etc/nginx/conf.d/default.conf
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80

# Keep nginx in the foreground, otherwise the container exits immediately
CMD ["nginx", "-g", "daemon off;"]