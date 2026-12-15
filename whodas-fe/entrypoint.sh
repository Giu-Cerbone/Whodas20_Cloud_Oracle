#!/bin/sh
set -e
SSL_DIR=/etc/nginx/ssl
CERT="$SSL_DIR/whodas-fe.crt"
KEY="$SSL_DIR/whodas-fe.key"
if [ ! -s "$CERT" ] || [ ! -s "$KEY" ]; then
    DOMAIN="${APP_DOMAIN:-localhost}"
    echo "WARN: certificato CA assente in $SSL_DIR, generazione self-signed per $DOMAIN (solo sviluppo)" >&2
    mkdir -p "$SSL_DIR"
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout "$KEY" -out "$CERT" \
        -subj "/CN=$DOMAIN" \
        -addext "subjectAltName=DNS:$DOMAIN"
fi
exec nginx -g "daemon off;"
