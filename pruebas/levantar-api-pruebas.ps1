# Levanta la API de StyleUp en modo producción contra una BD aislada (perf.db)
# para pruebas de rendimiento, fiabilidad y seguridad (ZAP).
# Uso: .\pruebas\levantar-api-pruebas.ps1   (puerto 3002)

$ErrorActionPreference = "Stop"

# Navegar al directorio apiStyleup relativo a la ubicación de este script
Set-Location -Path (Join-Path $PSScriptRoot "..\apiStyleup")

# Variables de entorno
$env:DATABASE_URL = "file:./perf.db"
if (-not $env:PORT) { $env:PORT = "3002" }
$env:JWT_ACCESS_SECRET = "perf_access_secret_styleup_2026"
$env:JWT_REFRESH_SECRET = "perf_refresh_secret_styleup_2026"
$env:JWT_ACCESS_EXPIRES_IN = "1h"
$env:JWT_REFRESH_EXPIRES_IN = "30d"
$env:SUPERADMIN_EMAIL = "admin@styleup.com"
$env:SUPERADMIN_PASSWORD = "Admin12345!"

# Eliminar bases de datos previas si existen
Remove-Item -Path "perf.db", "perf.db-journal" -Force -ErrorAction SilentlyContinue

# Ejecutar migraciones, seed y compilación (verificando códigos de salida)
npx prisma migrate deploy | Out-Null
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx tsx prisma/seed.ts
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npm run build | Out-Null
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "API de pruebas en http://localhost:$($env:PORT)"
node dist/index.js