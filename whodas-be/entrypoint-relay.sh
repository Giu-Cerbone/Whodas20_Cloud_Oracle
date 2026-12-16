#!/bin/sh
# Risoluzione DNS per Brevo relay (evita dipendenza da DNS interno Docker)
grep -q "smtp-relay.brevo.com" /etc/hosts 2>/dev/null || echo "172.246.243.66 smtp-relay.brevo.com" >> /etc/hosts

# Configurazione permanente del relay Brevo per docker-mailserver
# Il file sasl_passwd è già montato su /etc/postfix/sasl_passwd (volume ro).
if [ -f /etc/postfix/sasl_passwd ]; then
    cp /etc/postfix/sasl_passwd /tmp/sasl_passwd
    postmap hash:/tmp/sasl_passwd
    cp /tmp/sasl_passwd /etc/postfix/sasl_passwd
    cp /tmp/sasl_passwd.db /etc/postfix/sasl_passwd.db
fi
postconf -e "relayhost = [smtp-relay.brevo.com]:587"
postconf -e "smtp_sasl_auth_enable = yes"
postconf -e "smtp_sasl_password_maps = hash:/etc/postfix/sasl_passwd"
postconf -e "smtp_sasl_security_options = noanonymous"
postconf -e "smtp_tls_security_level = encrypt"
postconf -e "smtp_tls_CAfile = /etc/ssl/certs/ca-certificates.crt"
postfix reload 2>/dev/null || /bin/true
exec /usr/bin/dumb-init -- supervisord -c /etc/supervisor/supervisord.conf
