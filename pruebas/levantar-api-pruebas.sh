#!/usr/bin/env bash
# Levanta la API de StyleUp en modo producción contra una BD aislada (perf.db)
# para pruebas de rendimiento, fiabilidad y seguridad (ZAP).
# Uso: ./pruebas/levantar-api-pruebas.sh   (puerto 3002)
set -euo pipefail
cd "$(dirname "$0")/../apiStyleup"

export DATABASE_URL="file:./perf.db"
export PORT="${PORT:-3002}"
export JWT_ACCESS_SECRET="perf_access_secret_styleup_2026"
export JWT_REFRESH_SECRET="perf_refresh_secret_styleup_2026"
export JWT_ACCESS_EXPIRES_IN="1h"
export JWT_REFRESH_EXPIRES_IN="30d"
export SUPERADMIN_EMAIL="admin@styleup.com"
export SUPERADMIN_PASSWORD="Admin12345!"

rm -f perf.db perf.db-journal
npx prisma migrate deploy >/dev/null
npx tsx prisma/seed.ts
npm run build >/dev/null
echo "API de pruebas en http://localhost:${PORT}"
exec node dist/index.js

