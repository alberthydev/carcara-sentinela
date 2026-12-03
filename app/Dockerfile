FROM node:22-alpine as build-stage
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_VISION_WORKER_URL
ARG VITE_GOOGLE_CLIENT_ID
ARG VITE_RTSP_ENABLED
ARG VITE_APP_VERSION
ARG VITE_LPR_SIMULATION
ARG VITE_INSTITUTIONAL_SIGNUP
ARG VITE_DEMO_CPF
ARG VITE_DEMO_PASSWORD
RUN npm run build

FROM nginx:stable-alpine as production-stage
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build-stage /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
