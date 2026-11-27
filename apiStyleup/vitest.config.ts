import { defineConfig } from "vitest/config";

/**
 * Configuración de pruebas de la API StyleUp.
 * - Usa una BD SQLite aislada (tests/test.db) para no tocar dev.db.
 * - Ejecuta los archivos en serie porque comparten la misma BD.
 */
export default defineConfig({
  test: {
    environment: "node",
    globalSetup: ["./tests/globalSetup.ts"],
    setupFiles: ["./tests/setupEnv.ts"],
    fileParallelism: false,
    sequence: { concurrent: false },
    testTimeout: 20000,
    hookTimeout: 60000,
    reporters: ["default", "html", "json"],
    outputFile: {
      html: "../pruebas/reportes/backend/index.html",
      json: "../pruebas/reportes/backend/resultados.json",
    },
    coverage: {
      provider: "v8",
      reportOnFailure: true,
      include: ["src/**/*.ts"],
      exclude: ["src/generated/**", "src/index.ts"],
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "../pruebas/reportes/cobertura",
    },
  },
});

