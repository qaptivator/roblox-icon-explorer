FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY index.html legal.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY providers /usr/share/nginx/html/providers
COPY LICENSE.txt NOTICE.md /usr/share/nginx/html/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/health >/dev/null || exit 1
