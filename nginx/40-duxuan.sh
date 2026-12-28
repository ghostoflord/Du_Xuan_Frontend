#!/bin/sh
set -eu

DOMAIN="${DOMAIN:-localhost}"
HTTPS_ENABLED="${HTTPS_ENABLED:-false}"
OUT=/etc/nginx/conf.d/default.conf

case "$DOMAIN" in
    *[!a-zA-Z0-9.-]*|'') echo "Invalid DOMAIN" >&2; exit 1 ;;
esac

render() {
    awk -v domain="$DOMAIN" -v listen="$1" -v ssl="$2" '
        {
            gsub(/\$\{DOMAIN\}/, domain)
            if (index($0, "${LISTEN}")) { print "    " listen; next }
            if (index($0, "${SSL}")) { print "    " ssl; next }
            print
        }
    ' /etc/duxuan/default.conf.template
}

if [ "$HTTPS_ENABLED" = "true" ]; then
    if [ ! -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
        echo "Missing HTTPS certificate for $DOMAIN" >&2
        exit 1
    fi
    cat > "$OUT" <<EOF
server {
    listen 80;
    server_name $DOMAIN;
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    location = /nginx-health {
        access_log off;
        return 200 "ok";
    }
    location / {
        return 301 https://$DOMAIN\$request_uri;
    }
}
EOF
    render "listen 443 ssl;" "ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem; ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem; ssl_protocols TLSv1.2 TLSv1.3;" >> "$OUT"
elif [ "$HTTPS_ENABLED" = "false" ]; then
    render "listen 80;" "" > "$OUT"
else
    echo "HTTPS_ENABLED must be true or false" >&2
    exit 1
fi

nginx -t
