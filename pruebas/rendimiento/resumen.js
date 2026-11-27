// Genera el resumen de cada prueba en texto y JSON dentro de pruebas/reportes/rendimiento/
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.2/index.js";

export function resumen(nombre) {
  return function (data) {
    return {
      stdout: textSummary(data, { indent: " ", enableColors: false }),
      [`/pruebas/reportes/rendimiento/${nombre}.json`]: JSON.stringify(data, null, 2),
      [`/pruebas/reportes/rendimiento/${nombre}.txt`]: textSummary(data, { indent: " ", enableColors: false }),
    };
  };
}

