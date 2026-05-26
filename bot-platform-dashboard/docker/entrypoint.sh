#!/bin/sh
# =====================================================================
# Runtime config injection
# Genera /usr/share/nginx/html/assets/config.json desde variables de
# entorno ANTES de que arranque nginx (docker-entrypoint.d/ scripts).
#
# Variables soportadas (todas opcionales; default = "" = mismo origen):
#   API_BASE_URL          URL absoluta del API Gateway (o "" para mismo origen)
#   AUTH_API_BASE_URL     URL absoluta del auth (default = API_BASE_URL)
#   API_VERSION_PREFIX    Prefijo versionado (default /api/v1)
# =====================================================================
set -eu

API_BASE_URL="${API_BASE_URL:-}"
AUTH_API_BASE_URL="${AUTH_API_BASE_URL:-${API_BASE_URL}}"
API_VERSION_PREFIX="${API_VERSION_PREFIX:-/api/v1}"

CONFIG_FILE="/usr/share/nginx/html/assets/config.json"
mkdir -p "$(dirname "$CONFIG_FILE")"

cat > "$CONFIG_FILE" <<EOF
{
  "apiBaseUrl": "${API_BASE_URL}",
  "authApiBaseUrl": "${AUTH_API_BASE_URL}",
  "apiVersionPrefix": "${API_VERSION_PREFIX}"
}
EOF

echo "[runtime-config] Wrote $CONFIG_FILE:"
cat "$CONFIG_FILE"
