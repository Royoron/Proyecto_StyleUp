import { readFileSync } from "node:fs";
import {
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  ImageRun,
  ShadingType,
  PageBreak,
} from "docx";

// Paleta exacta extraída de "segunda entrega .pdf"
export const COLOR_TEXTO = "000000";
export const COLOR_BLANCO = "FFFFFF";
export const COLOR_ROJO = "ED0000";
export const COLOR_AZUL_HEADER = "4472C4";
export const COLOR_AZUL_FILA = "D9E2F3";
export const COLOR_AZUL_BORDE = "8EAADB";
export const COLOR_GRIS_FILA = "F2F2F2";
export const COLOR_GRIS_BORDE = "BFBFBF";

export const FUENTE_CUERPO = "Arial";
export const FUENTE_PORTADA = "Times New Roman";
export const TAM_12PT = 24; // 12 pt en half-points
export const TAM_11PT = 22; // 11 pt
export const TAM_10PT = 20; // 10 pt (para tablas anchas de 6+ columnas)

/** Lee ancho y alto reales desde la cabecera IHDR de un archivo PNG */
export function dimensionesPng(buffer) {
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { width, height };
}

/** Párrafo de portada centrado en Times New Roman Bold negro */
export function pPortada(texto, { bold = true, size = TAM_12PT, before = 0, after = 120 } = {}) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before, after },
    children: [
      new TextRun({
        text: texto,
        bold,
        size,
        font: FUENTE_PORTADA,
        color: COLOR_TEXTO,
      }),
    ],
  });
}

/** Salto de página explícito */
export function saltoPagina() {
  return new Paragraph({
    children: [new PageBreak()],
  });
}

/** Línea vacía con el espaciado estándar de Word */
export function espacio(after = 120) {
  return new Paragraph({
    spacing: { before: 0, after },
    children: [new TextRun({ text: "", font: FUENTE_CUERPO, size: TAM_12PT })],
  });
}

/** Título / Encabezado en Arial 12 pt Negrita #000000 (igual a "segunda entrega") */
export function titulo(texto, { centrado = false, before = 240, after = 140 } = {}) {
  return new Paragraph({
    alignment: centrado ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { before, after, line: 276 },
    keepNext: true,
    children: [
      new TextRun({
        text: texto,
        bold: true,
        size: TAM_12PT,
        font: FUENTE_CUERPO,
        color: COLOR_TEXTO,
      }),
    ],
  });
}

/** Subtítulo en Arial 12 pt Negrita #000000 */
export function subtitulo(texto, { before = 200, after = 120, cursiva = false, bold = true } = {}) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before, after, line: 276 },
    keepNext: true,
    children: [
      new TextRun({
        text: texto,
        bold,
        italics: cursiva,
        size: TAM_12PT,
        font: FUENTE_CUERPO,
        color: COLOR_TEXTO,
      }),
    ],
  });
}

/** Párrafo normal en Arial 12 pt #000000 */
export function p(texto, { align = AlignmentType.LEFT, bold = false, italics = false, before = 0, after = 160 } = {}) {
  return new Paragraph({
    alignment: align,
    spacing: { before, after, line: 276 },
    children: [
      new TextRun({
        text: texto,
        bold,
        italics,
        size: TAM_12PT,
        font: FUENTE_CUERPO,
        color: COLOR_TEXTO,
      }),
    ],
  });
}

/** Párrafo con fragmentos mixtos (negritas, cursivas, colores inline) en Arial 12 pt */
export function pMixto(partes, { align = AlignmentType.LEFT, before = 0, after = 160 } = {}) {
  return new Paragraph({
    alignment: align,
    spacing: { before, after, line: 276 },
    children: partes.map(
      (pt) =>
        new TextRun({
          text: pt.t,
          bold: Boolean(pt.b),
          italics: Boolean(pt.i),
          size: pt.size || TAM_12PT,
          font: pt.font || FUENTE_CUERPO,
          color: pt.color || COLOR_TEXTO,
        }),
    ),
  });
}

/** Viñeta estándar en Arial 12 pt #000000 */
export function vineta(textoOMixto, { after = 100 } = {}) {
  const runs = Array.isArray(textoOMixto)
    ? textoOMixto.map(
        (pt) =>
          new TextRun({
            text: pt.t,
            bold: Boolean(pt.b),
            italics: Boolean(pt.i),
            size: TAM_12PT,
            font: FUENTE_CUERPO,
            color: pt.color || COLOR_TEXTO,
          }),
      )
    : [
        new TextRun({
          text: textoOMixto,
          size: TAM_12PT,
          font: FUENTE_CUERPO,
          color: COLOR_TEXTO,
        }),
      ];

  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.LEFT,
    spacing: { before: 0, after, line: 276 },
    children: runs,
  });
}

/** Imagen incrustada desde archivo PNG manteniendo relación de aspecto exacta */
export function imagen(rutaPng, { anchoPx = 460, centrado = false, leyenda = null, before = 100, after = 180 } = {}) {
  const buf = readFileSync(rutaPng);
  const { width, height } = dimensionesPng(buf);
  const escala = anchoPx / width;
  const w = Math.round(width * escala);
  const h = Math.round(height * escala);

  const bloques = [
    new Paragraph({
      alignment: centrado ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { before, after: leyenda ? 60 : after },
      children: [
        new ImageRun({
          data: buf,
          transformation: { width: w, height: h },
          type: "png",
        }),
      ],
    }),
  ];

  if (leyenda) {
    bloques.push(
      new Paragraph({
        alignment: centrado ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { before: 0, after },
        children: [
          new TextRun({
            text: leyenda,
            italics: true,
            size: TAM_10PT,
            font: FUENTE_CUERPO,
            color: COLOR_TEXTO,
          }),
        ],
      }),
    );
  }

  return bloques;
}

/** Convierte un valor de celda flexible en arreglo de Paragraphs */
function renderCeldaContenido(celda, { font = FUENTE_CUERPO, size = TAM_11PT, defaultBold = false, color = COLOR_TEXTO } = {}) {
  if (celda && typeof celda === "object" && celda.__paragraphs) {
    return celda.__paragraphs;
  }
  if (celda && typeof celda === "object" && Array.isArray(celda.runs)) {
    return [
      new Paragraph({
        alignment: celda.align || AlignmentType.LEFT,
        spacing: { before: 30, after: 30, line: 250 },
        children: celda.runs.map(
          (r) =>
            new TextRun({
              text: r.t,
              bold: r.b !== undefined ? r.b : defaultBold,
              italics: Boolean(r.i),
              size: r.size || size,
              font: r.font || font,
              color: r.color || color,
            }),
        ),
      }),
    ];
  }
  if (Array.isArray(celda)) {
    return celda.map(
      (linea) =>
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { before: 20, after: 20, line: 250 },
          children: [
            new TextRun({
              text: String(linea),
              bold: defaultBold,
              size,
              font,
              color,
            }),
          ],
        }),
    );
  }
  const lineas = String(celda ?? "").split("\n");
  return lineas.map(
    (ln) =>
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { before: 25, after: 25, line: 250 },
        children: [
          new TextRun({
            text: ln,
            bold: defaultBold,
            size,
            font,
            color,
          }),
        ],
      }),
  );
}

/** Construye una celda personalizada con párrafos e imágenes (útil para tabla de herramienta 3.3) */
export function celdaCompuesta(paragraphs) {
  return { __paragraphs: paragraphs };
}

/**
 * Tabla Azul estilo Word "segunda entrega":
 * Encabezado #4472C4 texto blanco negrita, filas impares #D9E2F3, pares #FFFFFF, bordes #8EAADB
 */
export function tablaAzul(
  encabezados,
  filas,
  { primeraColNegrita = true, size = TAM_11PT, colWidthsPct = null, filaTotalesNegrita = false } = {},
) {
  const bordes = {
    top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
    left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
    right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
  };

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: encabezados.map(
          (enc, cIdx) =>
            new TableCell({
              width: colWidthsPct ? { size: colWidthsPct[cIdx], type: WidthType.PERCENTAGE } : undefined,
              borders: bordes,
              shading: { fill: COLOR_AZUL_HEADER, type: ShadingType.CLEAR, color: "auto" },
              margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: renderCeldaContenido(enc, {
                font: FUENTE_CUERPO,
                size,
                defaultBold: true,
                color: COLOR_BLANCO,
              }),
            }),
        ),
      }),
      ...filas.map((fila, rIdx) => {
        const esUltimaTotales = filaTotalesNegrita && rIdx === filas.length - 1;
        const fill = rIdx % 2 === 0 ? COLOR_AZUL_FILA : COLOR_BLANCO;
        return new TableRow({
          children: fila.map(
            (celda, cIdx) =>
              new TableCell({
                width: colWidthsPct ? { size: colWidthsPct[cIdx], type: WidthType.PERCENTAGE } : undefined,
                borders: bordes,
                shading: fill !== COLOR_BLANCO ? { fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
                margins: { top: 75, bottom: 75, left: 100, right: 100 },
                children: renderCeldaContenido(celda, {
                  font: FUENTE_CUERPO,
                  size,
                  defaultBold: esUltimaTotales || (primeraColNegrita && cIdx === 0),
                  color: COLOR_TEXTO,
                }),
              }),
          ),
        });
      }),
    ],
  });
}

/**
 * Tabla Gris clara usada en Casos de Uso (págs. 6 a 8 de "segunda entrega")
 */
export function tablaGris(encabezados, filas, { font = FUENTE_CUERPO, size = TAM_12PT, colWidthsPct = null } = {}) {
  const bordes = {
    top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_GRIS_BORDE },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_GRIS_BORDE },
    left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_GRIS_BORDE },
    right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_GRIS_BORDE },
  };

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: encabezados.map(
          (enc, cIdx) =>
            new TableCell({
              width: colWidthsPct ? { size: colWidthsPct[cIdx], type: WidthType.PERCENTAGE } : undefined,
              borders: bordes,
              margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: renderCeldaContenido(enc, { font, size, defaultBold: true, color: COLOR_TEXTO }),
            }),
        ),
      }),
      ...filas.map((fila, rIdx) => {
        const fill = rIdx % 2 === 0 ? COLOR_GRIS_FILA : COLOR_BLANCO;
        return new TableRow({
          children: fila.map(
            (celda, cIdx) =>
              new TableCell({
                width: colWidthsPct ? { size: colWidthsPct[cIdx], type: WidthType.PERCENTAGE } : undefined,
                borders: bordes,
                shading: fill !== COLOR_BLANCO ? { fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
                margins: { top: 75, bottom: 75, left: 100, right: 100 },
                children: renderCeldaContenido(celda, {
                  font,
                  size,
                  defaultBold: cIdx === 0,
                  color: COLOR_TEXTO,
                }),
              }),
          ),
        });
      }),
    ],
  });
}

/**
 * Tabla de "Medición de la característica con una herramienta" (formato exacto de la Plantilla, pág. 17):
 * Fila 1: HERRAMIENTA (nombre) | Resultado de la medición con una herramienta digital (+ captura)
 * Fila 2: Interpretación de los resultados | Análisis / interpretación detallada
 */
export function tablaHerramientaCalidad({ nombreHerramienta, textoResultado, rutaImagen, anchoImagen = 430, interpretacion }) {
  const bordes = {
    top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
    left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
    right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_AZUL_BORDE },
  };

  const bloquesResultado = [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { before: 30, after: 80, line: 250 },
      children: [
        new TextRun({
          text: textoResultado,
          size: TAM_10PT,
          font: FUENTE_CUERPO,
          color: COLOR_TEXTO,
        }),
      ],
    }),
    ...imagen(rutaImagen, { anchoPx: anchoImagen, centrado: true, before: 60, after: 60 }),
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            width: { size: 24, type: WidthType.PERCENTAGE },
            borders: bordes,
            shading: { fill: COLOR_AZUL_HEADER, type: ShadingType.CLEAR, color: "auto" },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: renderCeldaContenido("HERRAMIENTA", { size: TAM_11PT, defaultBold: true, color: COLOR_BLANCO }),
          }),
          new TableCell({
            width: { size: 76, type: WidthType.PERCENTAGE },
            borders: bordes,
            shading: { fill: COLOR_AZUL_HEADER, type: ShadingType.CLEAR, color: "auto" },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: renderCeldaContenido("Resultado de la medición de la característica con una herramienta digital", {
              size: TAM_11PT,
              defaultBold: true,
              color: COLOR_BLANCO,
            }),
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 24, type: WidthType.PERCENTAGE },
            borders: bordes,
            shading: { fill: COLOR_AZUL_FILA, type: ShadingType.CLEAR, color: "auto" },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: renderCeldaContenido(nombreHerramienta, { size: TAM_10PT, defaultBold: true, color: COLOR_TEXTO }),
          }),
          new TableCell({
            width: { size: 76, type: WidthType.PERCENTAGE },
            borders: bordes,
            shading: { fill: COLOR_AZUL_FILA, type: ShadingType.CLEAR, color: "auto" },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: bloquesResultado,
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 24, type: WidthType.PERCENTAGE },
            borders: bordes,
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: renderCeldaContenido("Interpretación de los resultados", {
              size: TAM_10PT,
              defaultBold: true,
              color: COLOR_TEXTO,
            }),
          }),
          new TableCell({
            width: { size: 76, type: WidthType.PERCENTAGE },
            borders: bordes,
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: renderCeldaContenido(interpretacion, { size: TAM_10PT, defaultBold: false, color: COLOR_TEXTO }),
          }),
        ],
      }),
    ],
  });
}
