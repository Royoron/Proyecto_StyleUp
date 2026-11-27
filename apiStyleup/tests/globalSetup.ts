import { execSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";

/**
 * Se ejecuta una vez antes de toda la suite:
 * 1. Elimina la BD de pruebas anterior.
 * 2. Aplica las migraciones de Prisma.
 * 3. Ejecuta el seed (superadmin + estados de barbero).
 */
export default function setup() {
  const env = {
    ...process.env,
    DATABASE_URL: "file:./tests/test.db",
    SUPERADMIN_EMAIL: "admin@styleup.com",
    SUPERADMIN_PASSWORD: "Admin12345!",
  };

  for (const f of ["tests/test.db", "tests/test.db-journal"]) {
    if (existsSync(f)) rmSync(f);
  }

  execSync("npx prisma migrate deploy", { env, stdio: "pipe" });
  execSync("npx tsx prisma/seed.ts", { env, stdio: "pipe" });
}

