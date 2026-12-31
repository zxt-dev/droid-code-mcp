#!/usr/bin/env bash
# Sets up Droid Code MCP on a fresh Ubuntu VM (Oracle Cloud Always Free works).
#   bash setup-oracle.sh                      uses a free <ip>.sslip.io address
#   bash setup-oracle.sh NAME DUCKDNS_TOKEN   uses NAME.duckdns.org (free at duckdns.org)
set -euo pipefail
NAME="${1:-}"
DTOKEN="${2:-}"

echo "== Installing Docker"
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
fi

echo "== Opening ports 80 and 443 in the VM firewall"
sudo iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 1 -p tcp --dport 80 -j ACCEPT
sudo iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 1 -p tcp --dport 443 -j ACCEPT
(sudo DEBIAN_FRONTEND=noninteractive apt-get install -y iptables-persistent >/dev/null 2>&1 && sudo netfilter-persistent save >/dev/null 2>&1) || true

IP="$(curl -fsS https://api.ipify.org)"
if [ -n "$NAME" ] && [ -n "$DTOKEN" ]; then
  curl -fsS "https://www.duckdns.org/update?domains=${NAME}&token=${DTOKEN}&ip=${IP}" | grep -q OK
  DOMAIN="${NAME}.duckdns.org"
else
  DOMAIN="$(echo "$IP" | tr . -).sslip.io"
fi

echo "== Getting the server code"
mkdir -p "$HOME/droid-code-mcp"
cd "$HOME/droid-code-mcp"
if [ -d .git ]; then
  git pull -q
else
  git clone -q https://github.com/zxt-dev/droid-code-mcp.git .
fi
cd deploy

if [ -f .env ] && grep -q '^DROID_CODE_TOKEN=' .env; then
  TOKEN="$(grep '^DROID_CODE_TOKEN=' .env | cut -d= -f2)"
else
  TOKEN="$(openssl rand -hex 24)"
fi
printf 'DOMAIN=%s\nDROID_CODE_TOKEN=%s\n' "$DOMAIN" "$TOKEN" > .env

echo "== Starting the server"
sudo docker compose up -d --build

echo "== Waiting for the HTTPS certificate (up to 2 minutes)"
for i in $(seq 1 24); do
  if curl -fsS "https://${DOMAIN}/health" >/dev/null 2>&1; then OK=1; break; fi
  sleep 5
done

echo
if [ "${OK:-0}" = "1" ]; then
  echo "READY. Add this as a custom connector on claude.ai:"
else
  echo "Started, but HTTPS is not answering yet. Check that ports 80 and 443 are open in the Oracle console (see the README), then wait a minute. The address will be:"
fi
echo
echo "  https://${DOMAIN}/mcp/${TOKEN}"
echo
echo "Keep that address secret."
