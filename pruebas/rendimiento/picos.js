// PRUEBA DE PICOS — salto brusco de 10 a 200 usuarios en 10 s y recuperación.
import { sleep } from "k6";
import { prepararDatos, flujoCliente } from "./comun.js";
import { resumen } from "./resumen.js";

export const options = {
  setupTimeout: "180s",
  stages: [
    { duration: "15s", target: 10 },
    { duration: "10s", target: 200 },
    { duration: "30s", target: 200 },
    { duration: "10s", target: 10 },
    { duration: "15s", target: 10 },
    { duration: "5s", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<1000"],
    http_req_failed: ["rate<0.01"],
  },
};

export function setup() { return prepararDatos(300); }
export default function (data) { flujoCliente(data); sleep(1); }
export const handleSummary = resumen("picos");

