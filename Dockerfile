FROM node:22-alpine AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

FROM nginx:1.28-alpine
COPY nginx/default.conf.template /etc/duxuan/default.conf.template
COPY nginx/40-duxuan.sh /docker-entrypoint.d/40-duxuan.sh
RUN sed -i 's/\r$//' /docker-entrypoint.d/40-duxuan.sh && chmod +x /docker-entrypoint.d/40-duxuan.sh
COPY --from=build /build/dist /usr/share/nginx/html
EXPOSE 80 443
