/**
 * Variables de entorno para las pruebas. Se cargan antes de importar la app,
 * de modo que src/config/env.ts y src/config/prisma.ts usen la BD de pruebas.
 */
process.env.DATABASE_URL = "file:./tests/test.db";
process.env.JWT_ACCESS_SECRET = "test_access_secret_styleup_2026";
process.env.JWT_REFRESH_SECRET = "test_refresh_secret_styleup_2026";
process.env.JWT_ACCESS_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_EXPIRES_IN = "30d";
process.env.SUPERADMIN_EMAIL = "admin@styleup.com";
process.env.SUPERADMIN_PASSWORD = "Admin12345!";

