// PRUEBA DE RESISTENCIA (SOAK) — FIABILIDAD 2.5.5
// Carga moderada sostenida para medir disponibilidad, fallos y degradación en el tiempo.
// Duración configurable: -e DURACION=30m (por defecto 30m)
import { sleep } from "k6";
import { prepararDatos, flujoCliente, flujoLogin } from "./comun.js";
import { resumen } from "./resumen.js";

const DURACION = __ENV.DURACION || "30m";

export const options = {
  setupTimeout: "180s",
  scenarios: {
    clientes: { executor: "constant-vus", exec: "clientes", vus: 20, duration: DURACION },
    logins: { executor: "constant-vus", exec: "logins", vus: 2, duration: DURACION },
  },
  thresholds: {
    http_req_failed: ["rate<0.001"], // disponibilidad >= 99,9 %
    http_req_duration: ["p(95)<500", "p(99)<1000"],
    checks: ["rate>0.999"],
  },
};

export function setup() { return prepararDatos(100); }
export function clientes(data) { flujoCliente(data); sleep(1); }
export function logins(data) { flujoLogin(data); sleep(2); }
export const handleSummary = resumen("soak");

