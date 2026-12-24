# syntax=docker/dockerfile:1

FROM nginx:1.27-alpine

# Remove default nginx static files and config
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static web application files
COPY index.html style.css audio.js data.js game.js /usr/share/nginx/html/
COPY png200 /usr/share/nginx/html/png200

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:80/healthz >/dev/null || exit 1

