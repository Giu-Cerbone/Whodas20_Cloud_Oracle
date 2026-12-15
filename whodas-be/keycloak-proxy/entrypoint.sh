#!/bin/sh
set -e
SSL_DIR=/etc/nginx/ssl
CERT="$SSL_DIR/keycloak.crt"
KEY="$SSL_DIR/keycloak.key"
if [ ! -s "$CERT" ] || [ ! -s "$KEY" ]; then
    HOST="${KC_HOSTNAME:-localhost}"
    echo "WARN: certificato CA assente in $SSL_DIR, generazione self-signed per $HOST (solo sviluppo)" >&2
    mkdir -p "$SSL_DIR"
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout "$KEY" -out "$CERT" \
        -subj "/CN=$HOST" \
        -addext "subjectAltName=DNS:$HOST"
fi
exec nginx -g "daemon off;"
