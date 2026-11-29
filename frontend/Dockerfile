FROM node:22-alpine AS build
WORKDIR /app #set working directory
COPY package.json package-lock.json ./     #copy all packages first
RUN npm ci #clean install packages, without the cached ones
COPY index.html tsconfig.json vite.config.ts ./ #copy actual project
COPY src ./src
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Puts the built React files where nginx looks for
COPY nginx.conf /etc/nginx/conf.d/default.conf
# puts the nginx instructions where nginx reads its configuration.
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
#when the a container built from this image starts
#keep nginx run in the forgrround, no detaching