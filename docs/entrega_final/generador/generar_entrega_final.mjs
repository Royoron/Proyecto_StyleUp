import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Document, Packer } from "docx";
import { construirSegundaEntregaBase } from "./parte1_y_2a_segunda_entrega.mjs";
import { construirParte2B } from "./parte2b_integracion_sistemas_aceptacion.mjs";
import { construirParte3Medicion } from "./parte3_medicion.mjs";
import { construirParte4YConclusiones } from "./parte4_estimacion_y_conclusiones.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, "../../..");
const BASE = join(__dirname, "..");
const EV_SEGUNDA = join(BASE, "evidencias/segunda_entrega");
const EV_P34 = join(BASE, "evidencias/parte3_4");

const children = [
  ...construirSegundaEntregaBase(EV_SEGUNDA),
  ...construirParte2B(PROJECT_ROOT),
  ...construirParte3Medicion(PROJECT_ROOT, EV_P34),
  ...construirParte4YConclusiones(EV_P34),
];

const doc = new Document({
  creator: "jefrey remolina",
  title: "Plataforma web para la gestión de reservas en una barbería — StyleUp",
  styles: {
    default: {
      document: { run: { font: "Arial", size: 24, color: "000000" } },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 }, // Carta (igual a "segunda entrega")
          margin: { top: 1418, bottom: 1418, left: 1701, right: 1701 },
        },
      },
      children,
    },
  ],
});

const buffer = await Packer.toBuffer(doc);
mkdirSync(BASE, { recursive: true });
const salidaDocs = join(BASE, "Entrega Final StyleUp - Partes 1 a 4.docx");
const salidaRaiz = join(PROJECT_ROOT, "Entrega Final StyleUp - Partes 1 a 4.docx");
writeFileSync(salidaDocs, buffer);
writeFileSync(salidaRaiz, buffer);
console.log(`Generado: ${salidaRaiz} (${(buffer.length / 1048576).toFixed(2)} MB)`);

