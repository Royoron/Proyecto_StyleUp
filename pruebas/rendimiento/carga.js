// PRUEBA DE CARGA — comportamiento con carga normal esperada (50 usuarios concurrentes).
// docker run --rm --network host -v $PWD/pruebas:/pruebas grafana/k6 run /pruebas/rendimiento/carga.js
import { sleep } from "k6";
import { prepararDatos, flujoCliente, flujoLogin } from "./comun.js";
import { resumen } from "./resumen.js";

export const options = {
  setupTimeout: "180s",
  scenarios: {
    clientes: {
      executor: "ramping-vus", exec: "clientes",
      stages: [{ duration: "30s", target: 50 }, { duration: "1m30s", target: 50 }, { duration: "15s", target: 0 }],
    },
    logins: { executor: "constant-vus", exec: "logins", vus: 5, duration: "2m" },
  },
  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.01"],
    checks: ["rate>0.99"],
  },
};

export function setup() { return prepararDatos(300); }
export function clientes(data) { flujoCliente(data); sleep(1); }
export function logins(data) { flujoLogin(data); sleep(1.5); }
export const handleSummary = resumen("carga");

