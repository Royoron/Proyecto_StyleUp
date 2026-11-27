// PRUEBA DE ESTRÉS — aumenta la carga hasta 300 usuarios para hallar el punto de quiebre.
import { sleep } from "k6";
import { prepararDatos, flujoCliente } from "./comun.js";
import { resumen } from "./resumen.js";

export const options = {
  setupTimeout: "180s",
  stages: [
    { duration: "15s", target: 50 },
    { duration: "15s", target: 100 },
    { duration: "15s", target: 200 },
    { duration: "15s", target: 300 },
    { duration: "20s", target: 300 },
    { duration: "10s", target: 0 },
  ],
  thresholds: {
    // Umbrales informativos: en estrés se espera degradación
    http_req_duration: ["p(95)<1500"],
    http_req_failed: ["rate<0.05"],
  },
};

export function setup() { return prepararDatos(300); }
export default function (data) { flujoCliente(data); sleep(0.5); }
export const handleSummary = resumen("estres");

