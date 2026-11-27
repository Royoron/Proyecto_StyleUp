/**
 * SECCIÓN 2.5.6 — ANALIZADOR DE MÉTRICAS DE MANTENIBILIDAD (ISO/IEC 25010)
 * Calcula sobre el código fuente real de Frontend (src/) y Backend (apiStyleup/src/):
 * - Líneas de código efectivas (SLOC) y densidad de comentarios
 * - Complejidad ciclomática de McCabe (promedio y máxima por archivo/función)
 * - Tamaño promedio de módulo/función
 * - Índice de Mantenibilidad (MI en escala 0..100)
 */
import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

function listarArchivosTS(dir, acum = []) {
  for (const entrada of readdirSync(dir)) {
    if (["node_modules", "dist", "generated", ".git"].includes(entrada)) continue;
    const ruta = join(dir, entrada);
    const st = statSync(ruta);
    if (st.isDirectory()) listarArchivosTS(ruta, acum);
    else if (/\.(ts|tsx)$/.test(entrada) && !entrada.endsWith(".d.ts")) acum.push(ruta);
  }
  return acum;
}

function analizarArchivo(ruta) {
  const contenido = readFileSync(ruta, "utf8");
  const lineas = contenido.split(/\r?\n/);
  let sloc = 0;
  let comentarios = 0;
  let enBloque = false;

  for (const l of lineas) {
    const t = l.trim();
    if (!t) continue;
    if (enBloque) {
      comentarios++;
      if (t.includes("*/")) enBloque = false;
      continue;
    }
    if (t.startsWith("//")) {
      comentarios++;
      continue;
    }
    if (t.startsWith("/*")) {
      comentarios++;
      if (!t.includes("*/")) enBloque = true;
      continue;
    }
    sloc++;
  }

  // Puntos de decisión para complejidad ciclomática (McCabe)
  const decisiones = (
    contenido.match(/\b(if|else\s+if|for|while|case|catch)\b|&&|\|\||\?\?|\?\s*[^:]/g) || []
  ).length;
  const funciones = Math.max(
    1,
    (
      contenido.match(
        /\bfunction\b|\b[a-zA-Z0-9_]+\s*=\s*(async\s*)?\([^)]*\)\s*=>|\b(async\s+)?[a-zA-Z0-9_]+\s*\([^)]*\)\s*\{/g,
      ) || []
    ).length,
  );

  const ccTotal = 1 + decisiones;
  const ccPromedioPorFuncion = Number((ccTotal / funciones).toFixed(2));
  const slocPorFuncion = Number((sloc / funciones).toFixed(1));

  // Estimación de volumen de Halstead promedio por función/módulo
  const tokens = contenido.match(/[A-Za-z_]\w*|\d+|==|!=|<=|>=|=>|[+\-*/%=<>!&|^~?:.,;()[\]{}]/g) || [];
  const N = Math.max(1, tokens.length / funciones);
  const n = Math.max(2, new Set(tokens).size);
  const V = N * Math.log2(n);

  // Fórmula estándar SEI / Visual Studio normalizada a 0..100 por función promedio:
  // MI = max(0, (171 - 5.2*ln(V_fn) - 0.23*CC_fn - 16.2*ln(SLOC_fn)) * 100 / 171)
  const miRaw =
    ((171 -
      5.2 * Math.log(Math.max(1, V)) -
      0.23 * ccPromedioPorFuncion -
      16.2 * Math.log(Math.max(1, slocPorFuncion))) *
      100) /
    171;
  const mi = Number(Math.min(100, Math.max(0, miRaw)).toFixed(1));

  return {
    archivo: relative(process.cwd(), ruta),
    lineasTotales: lineas.length,
    sloc,
    comentarios,
    funciones,
    complejidadTotal: ccTotal,
    complejidadPromedioFuncion: ccPromedioPorFuncion,
    slocPorFuncion,
    indiceMantenibilidad: mi,
  };
}

function resumirSubsistema(nombre, dir) {
  const archivos = listarArchivosTS(dir).map(analizarArchivo);
  const totalSloc = archivos.reduce((a, x) => a + x.sloc, 0);
  const totalComentarios = archivos.reduce((a, x) => a + x.comentarios, 0);
  const totalFunciones = archivos.reduce((a, x) => a + x.funciones, 0);
  const ccProm = Number(
    (archivos.reduce((a, x) => a + x.complejidadPromedioFuncion, 0) / archivos.length).toFixed(2),
  );
  const ccMaxArchivo = [...archivos].sort((a, b) => b.complejidadPromedioFuncion - a.complejidadPromedioFuncion)[0];
  const miProm = Number(
    (archivos.reduce((a, x) => a + x.indiceMantenibilidad, 0) / archivos.length).toFixed(1),
  );

  return {
    subsistema: nombre,
    totalArchivos: archivos.length,
    totalSloc,
    totalComentarios,
    densidadComentariosPct: Number(((totalComentarios / Math.max(1, totalSloc + totalComentarios)) * 100).toFixed(1)),
    totalFunciones,
    complejidadCiclomaticaPromedioPorFuncion: ccProm,
    mayorComplejidadPorFuncion: {
      archivo: ccMaxArchivo.archivo,
      ccPromedioFuncion: ccMaxArchivo.complejidadPromedioFuncion,
      ccTotalArchivo: ccMaxArchivo.complejidadTotal,
    },
    indiceMantenibilidadPromedio: miProm,
    archivos,
  };
}

const front = resumirSubsistema("Frontend (React + TypeScript)", "src");
const back = resumirSubsistema("Backend (Express + Prisma + TypeScript)", "apiStyleup/src");

const salida = {
  fecha: new Date().toISOString(),
  resumenGlobal: {
    totalArchivos: front.totalArchivos + back.totalArchivos,
    totalSloc: front.totalSloc + back.totalSloc,
    totalFunciones: front.totalFunciones + back.totalFunciones,
    complejidadCiclomaticaPromedio: Number(
      ((front.complejidadCiclomaticaPromedioPorFuncion + back.complejidadCiclomaticaPromedioPorFuncion) / 2).toFixed(2),
    ),
    indiceMantenibilidadGlobal: Number(
      ((front.indiceMantenibilidadPromedio + back.indiceMantenibilidadPromedio) / 2).toFixed(1),
    ),
  },
  frontend: front,
  backend: back,
};

mkdirSync("pruebas/reportes/mantenibilidad", { recursive: true });
writeFileSync("pruebas/reportes/mantenibilidad/metricas-codigo.json", JSON.stringify(salida, null, 2));
console.log(JSON.stringify(salida.resumenGlobal, null, 2));
console.log("Frontend MI:", front.indiceMantenibilidadPromedio, "CC/fn:", front.complejidadCiclomaticaPromedioPorFuncion);
console.log("Backend  MI:", back.indiceMantenibilidadPromedio, "CC/fn:", back.complejidadCiclomaticaPromedioPorFuncion);
