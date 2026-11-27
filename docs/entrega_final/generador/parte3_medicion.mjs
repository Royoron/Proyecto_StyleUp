import { join } from "node:path";
import {
  saltoPagina,
  espacio,
  titulo,
  subtitulo,
  p,
  pMixto,
  vineta,
  imagen,
  tablaAzul,
  tablaHerramientaCalidad,
  TAM_11PT,
  TAM_10PT,
} from "./estilos.mjs";

export function construirParte3Medicion(projectRoot, dirEvidenciasP3P4) {
  const T = join(projectRoot, "pruebas/reportes/capturas-herramientas");
  const M = (nombre) => join(dirEvidenciasP3P4, nombre);

  return [
    // =========================================================================
    // TERCERA PARTE: III. MEDICIÓN DEL SOFTWARE
    // =========================================================================
    titulo("TERCERA PARTE", { centrado: true }),
    titulo("3. MEDICIÓN DEL SOFTWARE"),

    // -------------------------------------------------------------------------
    // 3.1 INTRODUCCIÓN
    // -------------------------------------------------------------------------
    titulo("3.1. Introducción"),
    p(
      "En la ingeniería de software, la medición constituye el proceso formal mediante el cual se asignan números o símbolos a los atributos de las entidades del mundo real —productos, procesos y recursos— de acuerdo con reglas claramente definidas (Fenton y Pfleeger, 2014; ISO/IEC 15939). Como expresan los principios clásicos de Tom DeMarco (“No es posible controlar o predecir lo que no se puede medir”) y Peter Drucker (“Lo que se puede medir se puede mejorar”), cuantificar las propiedades internas y externas de una aplicación transforma apreciaciones subjetivas en evidencia objetiva para la toma de decisiones.",
    ),
    p(
      "De acuerdo con Fenton y Pfleeger (1997), la medición del software persigue tres objetivos fundamentales: (1) entender qué ocurre durante el desarrollo y el mantenimiento, (2) controlar qué sucede en los proyectos mediante líneas base verificables, y (3) mejorar de forma continua tanto los procesos como los productos finales. Para ello, el ingeniero de software recopila medidas directas e indirectas (datos sin refinar y datos refinados) y aplica modelos matemáticos para obtener métricas e indicadores que evalúan una necesidad de información concreta.",
    ),
    p(
      "En el presente apartado se ejecuta sobre la plataforma web StyleUp el ciclo metodológico completo de medición —compuesto por las etapas de formulación, colección, análisis, interpretación y realimentación, alineadas con las actividades de planificación, realización y evaluación de mediciones propuestas por McGarry et al. (2002)— con el beneficio directo de diagnosticar la salud estructural del código fuente, verificar cuantitativamente los ocho factores de calidad de la norma ISO/IEC 25010 y establecer una línea base confiable para la estimación de esfuerzo, tiempo y costo.",
    ),

    // -------------------------------------------------------------------------
    // 3.1.1 OBJETIVOS + ENFOQUE GQM
    // -------------------------------------------------------------------------
    titulo("3.1.1. Objetivos"),
    subtitulo("Objetivo General"),
    p(
      "Evaluar cuantitativamente la calidad técnica interna y la calidad externa en uso de la plataforma web StyleUp mediante la formulación, recolección, cálculo e interpretación de métricas de software orientadas al tamaño, al diseño modular por clases y a las ocho características del estándar ISO/IEC 25010, empleando herramientas automatizadas de análisis estático y dinámico para identificar áreas críticas y proponer acciones de mejora.",
    ),
    subtitulo("Objetivos Específicos"),
    vineta("Formular un programa de medición estructurado bajo el paradigma GQM (Goal-Question-Metric) que vincule los objetivos de calidad de StyleUp con preguntas verificables, medidas directas e indicadores de decisión."),
    vineta("Cuantificar los atributos internos del código fuente de Frontend (React + TypeScript + CSS) y Backend (Node.js + Express + Prisma) mediante métricas de tamaño (LOC del compilador TypeScript, NCLOC en SonarQube y modelo Hewlett-Packard LOC = NCLOC + CLOC) y métricas orientadas a clases de Chidamber y Kemerer (No. de métodos, WMC, DIT, CBO y grado de cohesión)."),
    vineta("Medir y analizar los atributos externos de calidad de StyleUp frente a las ocho características de la norma ISO/IEC 25010 (Usabilidad, Seguridad, Portabilidad, Mantenibilidad, Rendimiento, Fiabilidad, Compatibilidad y Adecuación Funcional), contrastando las fórmulas matemáticas con mediciones reales obtenidas en herramientas digitales."),
    vineta("Interpretar los indicadores obtenidos para emitir un diagnóstico objetivo de calidad y establecer recomendaciones de refactorización y mejora continua."),

    subtitulo("Formulación del Modelo GQM (Goal-Question-Metric)"),
    p(
      "Siguiendo el enfoque GQM propuesto por Basili y Weiss (1984) y Basili y Rombach (1988), toda medición en StyleUp se deriva de arriba hacia abajo en tres niveles: Objetivos conceptuales (Goals), Preguntas operacionales (Questions) y Métricas cuantitativas (Metrics):",
    ),
    tablaAzul(
      ["Objetivo (Goal)", "Preguntas (Questions)", "Medidas Intermedias", "Métricas Asociadas (Metrics)"],
      [
        [
          "G1. Diagnosticar el tamaño y la complejidad estructural interna del código fuente de StyleUp.",
          "P1.1 ¿Cuál es la longitud efectiva y comentada del código?\nP1.2 ¿Qué módulos concentran mayor complejidad y acoplamiento?",
          "Líneas físicas, NCLOC, CLOC, número de métodos, puntos de decisión e importaciones entre módulos.",
          "LOC = NCLOC + CLOC; Densidad DC = CLOC / LOC; WMC = ΣCi; DIT; CBO; Grado de cohesión (LCOM).",
        ],
        [
          "G2. Verificar el cumplimiento de la calidad externa en operación según ISO/IEC 25010.",
          "P2.1 ¿Qué tan usable, rápido y fiable es StyleUp para clientes y barberos?\nP2.2 ¿Existen vulnerabilidades o fallos de portabilidad entre entornos?",
          "Tareas exitosas, tiempos de respuesta p50/p95, peticiones fallidas, alertas DAST/SAST y perfiles de navegador superados.",
          "Puntaje SUS; Conformidad WCAG; Latencia p95 (ms); Disponibilidad Soak (%); Densidad de defectos (def/KLOC); Portabilidad = 1 - (ET/ER).",
        ],
        [
          "G3. Asegurar la mantenibilidad futura y establecer la línea base de estimación del proyecto.",
          "P3.1 ¿Cuál es la deuda técnica y duplicación actual del producto?\nP3.2 ¿Qué tamaño funcional aporta el sistema al usuario?",
          "Minutos de remediación (SQALE), bloques clonados, entradas, salidas, consultas y archivos lógicos.",
          "Índice de Mantenibilidad (MI); Ratio de deuda técnica (%); Densidad de duplicación (%); Puntos de Función (PF = PFS × FCP).",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [22, 26, 25, 27] },
    ),
    espacio(120),

    // -------------------------------------------------------------------------
    // 3.1.2 ALCANCE
    // -------------------------------------------------------------------------
    titulo("3.1.2. Alcance"),
    p(
      "De conformidad con la clasificación de entidades del dominio de la ingeniería de software (ISO/IEC 15939), el programa de medición cubre de manera integral los dos subsistemas que conforman la arquitectura de StyleUp —el Frontend SPA ubicado en src/ (45 módulos TypeScript/React y 2 hojas de estilo CSS) y el Backend API REST ubicado en apiStyleup/src/ (39 módulos TypeScript sobre Express 5 y Prisma ORM, excluyendo código autogenerado por librerías)— abarcando tres alcances complementarios:",
    ),
    vineta([
      { t: "Métricas de Producto — Atributos Internos: ", b: true },
      {
        t: "Se miden las entidades de código fuente y diseño modular sin requerir la ejecución del entorno, evaluando la longitud física y efectiva (LOC, NCLOC, CLOC, KLOC, sentencias ejecutables ES y densidad de comentarios DC) así como las propiedades estructurales orientadas a clases y módulos encapsulados (número de métodos, complejidad ponderada WMC, profundidad de herencia DIT, acoplamiento CBO y cohesión interna).",
      },
    ]),
    vineta([
      { t: "Métricas de Producto — Atributos Externos: ", b: true },
      {
        t: "Se mide el comportamiento del producto completo interactuando con su entorno operacional (usuarios, navegadores, base de datos SQLite y concurrencia HTTP), descomponiendo los ocho factores de calidad de alto nivel de la norma ISO/IEC 25010 en criterios y métricas de calidad verificables según ISO/IEC 25023.",
      },
    ]),
    vineta([
      { t: "Métricas de Proyecto y Recurso (Línea Base para la Parte 4): ", b: true },
      {
        t: "Los tamaños físicos (KSLOC) y funcionales obtenidos en esta unidad constituyen la entrada directa para los modelos de estimación de esfuerzo (persona-mes), duración cronológica (meses), dotación de personal (3 desarrolladores) y costo económico (COP) desarrollados en la Cuarta Parte.",
      },
    ]),

    // -------------------------------------------------------------------------
    // 3.1.3 TIPOS Y HERRAMIENTAS DE MÉTRICAS
    // -------------------------------------------------------------------------
    titulo("3.1.3. Tipos y herramientas de métricas"),
    p(
      "Bajo el Modelo Estructural de Medición de Kitchenham et al. e ISO/IEC 15939, para cuantificar formalmente un atributo del mundo empírico y trasladarlo a un modelo numérico se emplean en este trabajo medidas directas (aquellas que no dependen de ningún otro atributo, como el conteo de líneas NCLOC, el número de métodos o el tiempo de respuesta de una petición) y medidas indirectas o derivadas (aquellas calculadas mediante una función matemática que combina dos o más medidas directas, como la densidad de comentarios DC = CLOC / LOC, la densidad de defectos o la tasa de productividad). Asimismo, se aplican métodos de medición objetivos (reglas numéricas automatizadas y repetibles) complementados puntualmente con métodos subjetivos estructurados (valoración de satisfacción SUS y pesos de influencia).",
    ),
    p(
      "Cada métrica utilizada se clasifica rigurosamente en su respectivo tipo de escala (Nominal, Ordinal, Intervalo, Ratio/Proporción o Absoluta), garantizando que las operaciones estadísticas aplicadas sean matemáticamente admisibles:",
    ),
    tablaAzul(
      ["Entidad", "Concepto Medible / Atributo", "Métrica y Clase", "Unidad", "Tipo de Escala", "Método", "Herramienta Utilizada"],
      [
        [
          "Producto (Código fuente)",
          "Tamaño físico y efectivo (Longitud)",
          "LOC compilador, NCLOC, CLOC (Directas) y DC = CLOC/LOC (Indirecta)",
          "LOC, KLOC, %",
          "Absoluta (conteos) / Ratio (DC y KLOC)",
          "Objetivo",
          "TypeScript Compiler (tsc --extendedDiagnostics), SonarQube 9.9 LTS y Analizador SLOC/HP",
        ],
        [
          "Producto (Diseño OO / Módulos)",
          "Complejidad, herencia, acoplamiento y cohesión",
          "No. métodos, DIT, CBO (Directas); WMC = ΣCi y Grado de cohesión (Indirectas)",
          "Métodos, caminos, clases",
          "Absoluta / Ratio / Ordinal (Grado)",
          "Objetivo",
          "Analizador AST TypeScript (Suite CK) y SonarQube Complexity",
        ],
        [
          "Producto en ejecución",
          "Usabilidad y Accesibilidad (ISO 25010)",
          "Tasa de éxito, clics, conformidad WCAG (Indirectas) y Escala SUS",
          "%, segundos, clics, pts (0–100)",
          "Ratio / Intervalo-Ordinal (SUS)",
          "Objetivo y Subjetivo",
          "Playwright 1.52 + @axe-core/playwright + Cuestionario SUS",
        ],
        [
          "Producto en ejecución",
          "Seguridad (Confidencialidad e Integridad)",
          "Bloqueo de accesos no autorizados, cumplimiento DAST y Security Rating",
          "%, alertas, letra (A–E)",
          "Ratio / Ordinal (Rating A–E)",
          "Objetivo",
          "OWASP ZAP 2.17 (DAST), Supertest y SonarQube Security",
        ],
        [
          "Producto / Entorno",
          "Portabilidad y Compatibilidad",
          "Portabilidad = 1-(ET/ER), Facilidad de instalación y Grado de coexistencia",
          "Proporción [0..1], %",
          "Ratio (Proporción)",
          "Objetivo",
          "Playwright Multi-Browser (Chromium, Firefox Gecko, iOS/Android) + Docker",
        ],
        [
          "Producto (Código fuente)",
          "Mantenibilidad (Analizabilidad y Modificabilidad)",
          "Índice SEI (MI), Ratio de deuda técnica y Densidad de duplicación",
          "Puntos (0–100), min, %",
          "Ratio",
          "Objetivo",
          "SonarQube 9.9 LTS (SQALE) + jscpd + Analizador McCabe/SEI",
        ],
        [
          "Producto en ejecución",
          "Rendimiento y Fiabilidad operacional",
          "Latencia p50/p95, Throughput RPS, Disponibilidad Soak y Densidad de defectos",
          "ms, req/s, %, def/KLOC",
          "Ratio",
          "Objetivo",
          "Grafana k6 (Carga, Estrés, Picos y Soak) + Vitest + SonarQube",
        ],
        [
          "Producto (Especificación vs Sistema)",
          "Adecuación Funcional",
          "Completitud, Corrección y Pertinencia funcional; Cobertura de código",
          "Proporción [0..1], %",
          "Ratio",
          "Objetivo",
          "Playwright E2E (Gherkin) + Vitest @vitest/coverage-v8",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [13, 16, 19, 10, 13, 10, 19] },
    ),
    espacio(140),

    // =========================================================================
    // 3.2 MEDICIÓN DEL SOFTWARE – ATRIBUTOS INTERNOS
    // =========================================================================
    titulo("3.2. Medición del software – Atributos internos"),
    p(
      "Los atributos internos describen al producto de software en función de sí mismo —su tamaño y sus propiedades estructurales de flujo de control, flujo de datos y organización modular— sin depender de su interacción con el entorno. A continuación se presenta el diagnóstico técnico del código fuente propio de StyleUp.",
    ),

    // -------------------------------------------------------------------------
    // 3.2.1 MÉTRICAS DE TAMAÑO DEL CÓDIGO
    // -------------------------------------------------------------------------
    subtitulo("3.2.1. Métricas de Tamaño del código"),

    subtitulo("a. Tamaño en líneas de código dadas por el lenguaje de programación (TypeScript)"),
    p(
      "El lenguaje principal de desarrollo tanto en el Frontend (React TSX/TS) como en el Backend (Node.js/Express TS) es TypeScript. El compilador oficial del lenguaje incorpora la bandera nativa --extendedDiagnostics, la cual analiza el árbol sintáctico de todas las unidades de compilación propias del proyecto y reporta la medida exacta 'Lines of TypeScript'. Al ejecutar el compilador sobre el código fuente propio de ambos subsistemas (excluyendo el cliente autogenerado de Prisma ORM), se obtuvieron 6.244 líneas en el Frontend (45 archivos .ts/.tsx) y 2.170 líneas en el Backend (39 archivos .ts), para un total de 8.414 líneas de código (8,414 KLOC):",
    ),
    ...imagen(M("MET-01-tsc-diagnostics.png"), {
      anchoPx: 465,
      centrado: true,
      leyenda: "Medición oficial de líneas de código entregada por el compilador del lenguaje TypeScript (tsc --extendedDiagnostics): 8.414 LOC.",
    }),

    subtitulo("b. Tamaño de la aplicación en líneas de código utilizando SONARQUBE"),
    p(
      "Para obtener una medición industrial estandarizada se desplegó localmente un servidor SonarQube 9.9 LTS Community Edition en contenedor Docker y se ejecutó SonarScanner CLI 6.2 sobre los directorios src/ y apiStyleup/src/ (86 archivos propios: 84 módulos TypeScript y 2 hojas de estilo CSS). SonarQube contabiliza como medida principal las líneas de código efectivas no comentadas (NCLOC: Non-Commenting Lines of Code), registrando un tamaño exacto de 8.143 líneas de código (7.409 en TypeScript y 734 en CSS), dentro de un volumen físico total de 9.239 líneas, con 1.567 sentencias ejecutables (ES), 473 funciones, 2 clases explícitas y 191 líneas de comentarios (2,3 %):",
    ),
    ...imagen(M("SONAR-01-dashboard.png"), {
      anchoPx: 465,
      centrado: true,
      leyenda: "Panel general (Overall Code) de StyleUp en SonarQube 9.9 LTS mostrando calificación A en Fiabilidad, Seguridad y Mantenibilidad sobre 8,1k NCLOC.",
    }),
    ...imagen(M("SONAR-02b-size-domain.png"), {
      anchoPx: 465,
      centrado: true,
      leyenda: "Vista detallada de métricas de Tamaño (Measures → Size) en SonarQube: 8.143 Lines of Code (NCLOC), 9.239 Lines totales, 1.567 Statements y 86 archivos.",
    }),

    subtitulo("c. Comparación y análisis del tamaño en LOC entre el lenguaje de programación, SonarQube y otra herramienta"),
    p(
      "Como tercera herramienta independiente se empleó el analizador estático SLOC bajo la convención clásica de Hewlett-Packard (HP), la cual define la longitud total del código como la suma de las líneas efectivas no comentadas (NCLOC) más las líneas comentadas (CLOC), descartando únicamente las líneas en blanco:",
    ),
    p("LOC = NCLOC + CLOC = 8.038 + 236 = 8.274 LOC   (8,274 KLOC)", { bold: true }),
    p("Densidad de Comentarios:   DC = CLOC / LOC = 236 / 8.274 = 0,0285   (2,85 %)", { bold: true }),
    ...imagen(M("MET-02-sloc-hp.png"), {
      anchoPx: 465,
      centrado: true,
      leyenda: "Medición de tamaño con la tercera herramienta (Analizador estático SLOC bajo el modelo Hewlett-Packard LOC = NCLOC + CLOC): 8.274 LOC.",
    }),
    p("En la siguiente tabla reglamentaria se consolidan y comparan los tres modelos de medición aplicados sobre StyleUp:"),
    tablaAzul(
      ["Modelo de medición", "TAMAÑO"],
      [
        ["LOC – LENGUAJE DE PROGRAMACION (Compilador TypeScript tsc --extendedDiagnostics)", "8.414 LOC (6.244 LOC Frontend TS/TSX + 2.170 LOC Backend TS; líneas físicas en 84 archivos)"],
        ["LOC – HERRAMIENTA SONARQUBE (SonarQube 9.9 LTS — NCLOC efectivas)", "8.143 LOC (7.409 NCLOC TypeScript + 734 NCLOC CSS en 86 archivos; 9.239 líneas físicas)"],
        ["LOC – OTRA HERRAMIENTA (Analizador SLOC — Modelo Hewlett-Packard: NCLOC + CLOC)", "8.274 LOC (8.038 NCLOC efectivas + 236 CLOC comentadas en 86 archivos; DC = 2,85 %)"],
      ],
      { size: TAM_11PT, colWidthsPct: [48, 52] },
    ),
    espacio(100),
    pMixto([
      { t: "Análisis comparativo y explicación de las diferencias: ", b: true },
      {
        t: "Aunque las tres mediciones convergen estrechamente alrededor de las 8,14 – 8,41 KLOC (una dispersión máxima de apenas el 3,2 %), existen diferencias exactas de 271 líneas entre el compilador TypeScript y SonarQube, y de 131 líneas respecto al analizador SLOC/HP. Dichas diferencias obedecen a tres reglas formales de conteo distintas:",
      },
    ]),
    vineta([
      { t: "1. Inclusión de líneas en blanco y comentarios vs. solo código efectivo (NCLOC): ", b: true },
      {
        t: "El compilador tsc --extendedDiagnostics (8.414 LOC) cuenta todas las líneas físicas del flujo de caracteres de los archivos .ts y .tsx —incluyendo las 806 líneas en blanco, las 223 líneas de comentarios y el salto de línea final EOF de cada archivo— porque necesita rastrear números de línea exactos para los mapas de origen (source maps) y mensajes de error. En contraste, SonarQube (8.143 NCLOC) descarta por completo líneas vacías y comentarios para reflejar únicamente código ejecutable/declarativo.",
      },
    ]),
    vineta([
      { t: "2. Cobertura de tecnologías web multiparadigma (.css vs. solo .ts/.tsx): ", b: true },
      {
        t: "El compilador tsc solo procesa unidades pertenecientes a la gramática TypeScript, por lo que ignora los 2 archivos de hojas de estilo (estilos.css y dashboard.css, que aportan 734 líneas efectivas). SonarQube y el analizador SLOC/HP sí son políglotas e integran tanto TypeScript como CSS dentro del inventario del producto.",
      },
    ]),
    vineta([
      { t: "3. Tratamiento léxico de comentarios de bloque y plantillas JSX: ", b: true },
      {
        t: "El modelo Hewlett-Packard en SLOC (8.274 LOC) suma explícitamente las 236 líneas de comentarios (CLOC) a las 8.038 líneas efectivas (NCLOC), mientras que el analizador AST de SonarQube excluye los comentarios (contabilizando 191 líneas comentadas con texto útil, sin contar líneas que solo contienen delimitadores '/*' o '*/') pero contabiliza cada línea interna de expresiones literales y fragmentos JSX multilínea como NCLOC, dando 8.143 NCLOC.",
      },
    ]),

    // -------------------------------------------------------------------------
    // 3.2.2 MÉTRICAS DE TAMAÑO ORIENTADAS A CLASES (SUITE CK)
    // -------------------------------------------------------------------------
    subtitulo("3.2.2. Métricas de Tamaño orientadas a clases"),
    p(
      "En los sistemas modernos desarrollados con TypeScript, Express y React, los principios fundamentales de la orientación a objetos —localización, encapsulamiento, ocultamiento de información, herencia y abstracción— se materializan combinando clases explícitas de dominio/error (como ApiError extends Error) con módulos de servicio y componentes encapsulados que agrupan estado privado y operaciones públicas cohesivas. Para diagnosticar la calidad estructural del diseño de StyleUp se calculó mediante análisis estático AST la suite de métricas de Chidamber y Kemerer (CK) sobre las 12 clases y módulos de dominio principales que implementan el modelo del sistema:",
    ),
    vineta([
      { t: "No. métodos (NCM / NOM — Lorenz y Kidd): ", b: true },
      { t: "Cantidad total de operaciones o métodos encapsulados en la clase o módulo." },
    ]),
    vineta([
      { t: "Métodos ponderados por clase (WMC = ΣCi): ", b: true },
      { t: "Suma de la complejidad ciclomática de McCabe (Ci = a - n + 2 = puntos de decisión + 1) de todos los métodos de la unidad; cuantifica el esfuerzo requerido para implementarla, probarla y mantenerla." },
    ]),
    vineta([
      { t: "Profundidad del árbol de herencia (DIT): ", b: true },
      { t: "Distancia jerárquica máxima desde la clase hasta la raíz de herencia." },
    ]),
    vineta([
      { t: "Acoplamiento entre clases (CBO): ", b: true },
      { t: "Número de clases o módulos distintos del proyecto con los que la unidad está acoplada (eferente o aferentemente). Según la literatura vista en clase, valores CBO > 14 degradan severamente la modularidad y el reúso." },
    ]),
    vineta([
      { t: "Grado de cohesión (basado en LCOM — Lack of Cohesion in Methods): ", b: true },
      { t: "Evalúa la similitud interna de los métodos según el grado en que acceden al mismo conjunto de atributos de instancia o entidad de datos (p. ej. prisma.cliente, prisma.barbero, API_URL)." },
    ]),

    tablaAzul(
      [
        "Clases / Módulos de Dominio",
        "No métodos",
        "Métodos ponderados por clase WMC",
        "Profundidad del árbol de herencia DIT",
        "Acoplamiento entre clases CBO",
        "Grado de cohesión",
      ],
      [
        ["ApiError (Backend - utils/apiError.ts)", "1", "1", "1", "8", "Alta (LCOM = 0; encapsula statusCode y details)"],
        ["ApiClient / ApiError (Frontend - api/client.ts)", "5", "18", "1", "9", "Alta (80 % comparte estado API_URL y token)"],
        ["AuthService (Backend - modules/auth)", "8", "22", "0", "5", "Alta (responsabilidad única en sesión JWT)"],
        ["ClienteService (Entidad CLIENTES)", "4", "12", "0", "4", "Muy Alta (LCOM = 0; 4/4 operan en clientes)"],
        ["BarberoService (Entidad BARBEROS)", "6", "23", "0", "4", "Muy Alta (LCOM = 0; 6/6 operan en barberos)"],
        ["EspecialidadService (Entidad ESPECIALIDADES)", "5", "14", "0", "3", "Muy Alta (LCOM = 0; 5/5 en especialidades)"],
        ["HorarioService (HORARIO y ESTADO_BARBERO)", "8", "14", "0", "3", "Alta (cohesión funcional en franjas y estados)"],
        ["CitaService (Entidades CITAS e HISTORIAL)", "10", "21", "0", "4", "Alta (transacción ACID de reservas y consultas)"],
        ["ReporteService (Métricas / Consolidado)", "5", "22", "0", "2", "Alta (agregación estadística del negocio)"],
        ["useAuth (Frontend - hooks/useAuth.ts)", "2", "33", "0", "5", "Media (agrupa autenticación de 3 roles y perfil)"],
        ["PanelReservar (Frontend - panels/Reservar.tsx)", "3", "41", "0", "7", "Media (combina UI, filtros y validaciones)"],
        ["DashboardBarbero (Frontend - DashboardBarbero.tsx)", "10", "49", "0", "5", "Baja-Media (concentra 5 subpaneles distintos)"],
        ["Totales (y Promedios del Sistema)", "67 (Prom: 5,58)", "270 (Prom: 22,50)", "Máx: 1 (Prom: 0,17)", "Máx: 9 (Prom: 4,92)", "Cohesión Global: Alta (9 de 12 en nivel Alto)"],
      ],
      { size: TAM_10PT, colWidthsPct: [28, 11, 15, 14, 13, 19], filaTotalesNegrita: true },
    ),
    ...imagen(M("MET-03-ck-clases.png"), {
      anchoPx: 465,
      centrado: true,
      leyenda: "Ejecución del analizador AST sobre las clases y módulos de dominio de StyleUp para obtener las métricas CK.",
    }),
    ...imagen(M("SONAR-05-complexity.png"), {
      anchoPx: 465,
      centrado: true,
      leyenda: "Medición global de Complejidad en SonarQube (Complejidad ciclomática total = 869 en 473 funciones, promedio 1,84; Complejidad cognitiva = 463).",
    }),

    pMixto([
      { t: "Análisis de modularidad, reutilización, mantenibilidad y conclusión sobre la calidad del diseño: ", b: true },
      {
        t: "El análisis conjunto de las métricas CK y de complejidad en SonarQube evidencia una arquitectura backend sobresaliente y puntos focalizados de mejora en la capa de presentación:",
      },
    ]),
    vineta([
      { t: "Modularidad y Acoplamiento (CBO): ", b: true },
      {
        t: "El acoplamiento promedio es de apenas 4,92 clases/módulos y el valor máximo en todo el sistema es CBO = 9 (presente en ApiClient, que actúa deliberadamente como fachada HTTP común para los servicios del frontend). Ningún módulo se acerca al umbral crítico de riesgo (CBO > 14), demostrando una separación limpia en capas (rutas → controladores → servicios → acceso a datos Prisma).",
      },
    ]),
    vineta([
      { t: "Herencia vs. Composición y Reutilización (DIT y Tamaño): ", b: true },
      {
        t: "El árbol de herencia se mantiene intencionalmente plano (DIT = 1 únicamente en las clases de excepción ApiError extends Error y DIT = 0 en los servicios y componentes funcionales). Al privilegiar la composición de hooks y servicios pequeños (promedio de 5,58 métodos por módulo) por encima de jerarquías profundas de herencia, las unidades presentan un comportamiento predecible, bajo impacto colateral y alta facilidad de reutilización.",
      },
    ]),
    vineta([
      { t: "Mantenibilidad, Cohesión y Áreas Críticas Detectadas (WMC y LCOM): ", b: true },
      {
        t: "En el backend todos los servicios exhiben cohesión Alta o Muy Alta y valores WMC entre 12 y 23 (complejidad promedio de 2,1 a 4,4 por método, ubicada en el rango '1–10: Simple, sin riesgos' de McCabe). Sin embargo, el diagnóstico revela tres áreas críticas en el frontend: DashboardBarbero.tsx (WMC = 49, cohesión Baja-Media), PanelReservar.tsx (WMC = 41) y useAuth.ts (WMC = 33), que entran en la franja '21–50: Complejo, riesgo moderado-elevado'. Como acción concreta de mejora se recomienda descomponer DashboardBarbero.tsx extrayendo sus 5 subpaneles a archivos independientes en src/components/panels/barbero/ y separar la lógica de validación de PanelReservar en un custom hook dedicado. En conclusión, la calidad global del diseño arquitectónico de StyleUp es Alta, respaldada por una calificación 'A' de mantenibilidad en SonarQube y un bajo acoplamiento estructural.",
      },
    ]),

    // =========================================================================
    // 3.3 MEDICIÓN DE LA CALIDAD DEL SOFTWARE - ATRIBUTOS EXTERNOS (ISO 25010)
    // =========================================================================
    titulo("3.3. Medición de la calidad del software - Atributos externos"),
    p(
      "Los atributos externos miden cómo se relaciona el producto completo con su entorno operacional y con los usuarios finales. A continuación se evalúan las ocho características del modelo de calidad de producto de la norma ISO/IEC 25010 (y sus métricas asociadas en ISO/IEC 25023), contrastando el cálculo matemático con la medición obtenida en herramientas digitales:",
    ),

    // -------------------------------------------------------------------------
    // 3.3.1 USABILIDAD
    // -------------------------------------------------------------------------
    subtitulo("3.3.1. Métricas de Usabilidad"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Usabilidad (Efectividad y Operabilidad)",
          "Tasa de éxito de ejecución de tareas (Completitud de tarea)",
          "X = A / B × 100\n(A = tareas completadas con éxito; B = tareas intentadas en los 6 flujos de usuario)",
          "100 % (6 / 6 tareas clave completadas sin asistencia)",
          "Los clientes, barberos y administradores logran finalizar el 100 % de los objetivos operativos (registro, reserva, agenda y cancelación).",
        ],
        [
          "Usabilidad (Eficiencia en uso)",
          "Tiempo medio y número de clics para agendar una cita",
          "T_prom = Σ ti / n ;\nClics = pasos de interacción hasta confirmar",
          "6,8 s en prueba automatizada (~28 s usuario humano) y 5 clics",
          "Flujo directo en una sola vista guiada (especialidad → fecha → barbero → hora → confirmar), minimizando la carga cognitiva.",
        ],
        [
          "Usabilidad (Accesibilidad técnica)",
          "Tasa de conformidad de reglas WCAG 2.1 A/AA por vista",
          "X = (1 - V / R) × 100\n(V = violaciones detectadas; R = reglas auditadas)",
          "95,15 % (98 aprobaciones sobre 103 chequeos totales en 5 vistas; Home = 100 %)",
          "Cumplimiento elevado de etiquetas, roles ARIA y navegación por teclado; solo 2 ajustes menores sugeridos (contraste en subtítulo gris y salto h1→h4).",
        ],
        [
          "Usabilidad (Satisfacción del usuario)",
          "Escala de Usabilidad del Sistema (SUS) e Inspección de Nielsen",
          "SUS = 2,5 × (Σ(Xi - 1)impar + Σ(5 - Xj)par)",
          "SUS = 95,0 / 100 (Grado A+) · Heurísticas = 92,5 / 100",
          "Supera ampliamente el estándar industrial de buena usabilidad (68 puntos), reflejando alta satisfacción y mínima frustración.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "Playwright 1.52 + Motor @axe-core/playwright (WCAG 2.1 AA)",
      textoResultado:
        "Auditoría automatizada DOM sobre las 5 rutas principales (/, /login, /register, /admin y panel administrativo) más validación automática de mensajes de error y cambio reactivo de etiquetas por rol: 7/7 pruebas ejecutadas, vista principal Home con 0 violaciones WCAG y latencia de retroalimentación visual inmediata (< 50 ms).",
      rutaImagen: join(T, "TOOL-07-axe-usabilidad.png"),
      interpretacion:
        "El motor axe-core confirma que los formularios interactivos de StyleUp cuentan con controles accesibles, foco visible y prevención activa de errores (selectores dependientes bloqueados hasta elegir especialidad y fecha). Corregir la jerarquía semántica h4→h2 en los modales elevará la conformidad WCAG al 100 % en todas las vistas.",
    }),
    espacio(140),

    // -------------------------------------------------------------------------
    // 3.3.2 SEGURIDAD
    // -------------------------------------------------------------------------
    subtitulo("3.3.2. Métricas de Seguridad"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Seguridad (Confidencialidad y Autenticidad)",
          "Tasa de bloqueo de intentos de autenticación inválida e inyección",
          "X = A / B × 100\n(A = ataques bloqueados con 400/401/403; B = vectores probados)",
          "100 % en criptografía JWT/bcrypt e inyección SQL/NoSQL/XSS (16 / 28 global incluyendo BOLA)",
          "Los mecanismos criptográficos (bcrypt costo 10, JWT HS256 con secretos separados y SHA-256 en refresh tokens) e inyecciones son 100 % efectivos; se documentaron mejoras RBAC en 2 rutas.",
        ],
        [
          "Seguridad (Integridad DAST)",
          "Índice de reglas de seguridad aprobadas en escaneo dinámico",
          "I_DAST = Reglas_PASS / Total_Reglas × 100",
          "91,18 % (62 PASS, 0 FAIL críticos/altos, 6 WARN sobre 68 reglas)",
          "Cero vulnerabilidades de severidad Crítica o Alta en ejecución; las 6 advertencias corresponden a cabeceras HTTP endurecibles con Helmet.",
        ],
        [
          "Seguridad (Análisis estático SAST)",
          "Vulnerabilidades explotables y Calificación de Seguridad en código",
          "Conteo directo SAST de vulnerabilidades en el AST",
          "0 Vulnerabilidades (Security Rating = A en SonarQube) y 7 Security Hotspots informativos",
          "El código fuente no contiene secretos expuestos ni inyecciones de código; los 7 hotspots corresponden a configuración estándar de CORS y expresiones regulares seguras.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "OWASP ZAP 2.17 (DAST) + SonarQube 9.9 Security",
      textoResultado:
        "Escaneo dinámico automatizado OWASP ZAP Baseline contra la API activa (http://localhost:3002): 0 alertas de riesgo Alto, 2 Medias (CORS y cabeceras CSP), 3 Bajas (X-Powered-By / X-Content-Type-Options) y 1 Informativa, complementado con 0 Vulnerabilidades (Rating A) en SonarQube.",
      rutaImagen: join(T, "TOOL-04-owasp-zap-resumen.png"),
      interpretacion:
        "La combinación de análisis dinámico (OWASP ZAP) y estático (SonarQube) demuestra que StyleUp está libre de fallos críticos de inyección o fuga de contraseñas. Incorporar el middleware helmet(), restringir el origen CORS al dominio del frontend y añadir validación de propietario en /clientes/:cedula y /citas cerrará el 100 % de las advertencias preventivas.",
    }),
    espacio(140),

    // -------------------------------------------------------------------------
    // 3.3.3 PORTABILIDAD
    // -------------------------------------------------------------------------
    subtitulo("3.3.3. Métricas de Portabilidad"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Portabilidad (General — Esfuerzo de transferencia)",
          "Grado de Portabilidad entre entornos operativos (Windows / Linux)",
          "Portabilidad = 1 - (ET / ER)\n(ET = esfuerzo de mover el sistema = 0,25 h; ER = esfuerzo de creación residente = 1.222 h)",
          "0,9998 (99,98 %)",
          "Al basarse en estándares multiplataforma (Node.js, Vite y SQLite embebido con Prisma), trasladar el sistema de Windows 10+ a Linux requiere menos de 15 minutos sin modificar código.",
        ],
        [
          "Portabilidad (Adaptabilidad multi-entorno)",
          "Tasa de adaptabilidad a motores web y resoluciones móviles",
          "X = A / B × 100\n(A = entornos adaptados sin errores ni overflow; B = entornos evaluados)",
          "100 % (5 / 5 perfiles: Chrome, Firefox Gecko, iPhone 13, Pixel 7 e iPad Mini)",
          "El diseño responsive adapta menús, grillas y tablas desde 390 px hasta escritorio sin desbordamiento horizontal ni fallos JS.",
        ],
        [
          "Portabilidad (Facilidad de instalación)",
          "Éxito en la operación automatizada de instalación y despliegue",
          "X = A / B\n(A = instalaciones limpias exitosas; B = intentos en local, test y contenedor)",
          "1,00 (3 / 3 instalaciones exitosas = 100 %)",
          "Los comandos npm ci, prisma migrate deploy, prisma db seed y vite build automatizan por completo la puesta en marcha.",
        ],
        [
          "Portabilidad (Capacidad para ser reemplazado)",
          "Grado de reemplazabilidad respecto al proceso previo",
          "Grado_Reemp = 1 - (A / B)\n(A = funciones que no logran el propósito = 0; B = 13 RF ejecutados)",
          "1,00 (100 %)",
          "StyleUp sustituye íntegramente la gestión manual por llamadas/mensajería cubriendo todas las funciones del negocio en el mismo entorno web del cliente.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "Playwright Multi-Browser & Device Emulation + Vite Production Build",
      textoResultado:
        "Ejecución automatizada de 10 pruebas E2E cruzadas sobre motores Chromium 136 y Firefox Gecko 137, emulación táctil iOS (390×844), Android (412×915) y Tablet (768×1024), más empaquetado estático de producción (102,67 kB gzip): 10/10 pruebas aprobadas con 0 errores de consola.",
      rutaImagen: join(T, "TOOL-09-portabilidad-multibrowser.png"),
      interpretacion:
        "La verificación multi-motor y multi-dispositivo confirma una portabilidad sobresaliente (99,98 %). El desacoplamiento mediante variables de entorno (.env y VITE_API_URL) permite desplegar el frontend en cualquier CDN estático y la API en cualquier servidor Linux o Windows.",
    }),
    espacio(140),

    // -------------------------------------------------------------------------
    // 3.3.4 MANTENIBILIDAD
    // -------------------------------------------------------------------------
    subtitulo("3.3.4. Métricas de Mantenibilidad"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Mantenibilidad (Analizabilidad y Modificabilidad)",
          "Ratio de Deuda Técnica (SQALE Debt Ratio)",
          "R_deuda = Esfuerzo_remediación / Costo_desarrollo_código × 100",
          "0,1 % (175 min = 2 h 55 min sobre 8.143 NCLOC) · Rating A",
          "Un ratio inferior al 5 % corresponde a la máxima calificación (A) del estándar SQALE; corregir los 20 code smells detectados demanda menos de 3 horas.",
        ],
        [
          "Mantenibilidad (Modularidad y Facilidad de cambio)",
          "Índice de Mantenibilidad Compuesto (SEI)",
          "MI = max(0, (171 - 5,2·ln(V) - 0,23·CC - 16,2·ln(SLOC)) × 100 / 171)",
          "57,0 / 100 global (Frontend: 54,4 · Backend: 59,6)",
          "Supera el umbral de buena mantenibilidad (>= 50 en la escala normalizada 0–100 de Visual Studio / SEI).",
        ],
        [
          "Mantenibilidad (Reusabilidad / No redundancia)",
          "Densidad de líneas de código duplicadas",
          "D_dup = Líneas_duplicadas / Líneas_totales × 100",
          "2,4 % en SonarQube (8 bloques) · 5,30 % en jscpd estricto",
          "Muy por debajo del límite aceptable de la industria (<= 10 %), confirmando el aprovechamiento efectivo de componentes UI reutilizables.",
        ],
        [
          "Mantenibilidad (Facilidad de prueba)",
          "Complejidad ciclomática media por función",
          "CC_media = Complejidad_Total / Total_Funciones",
          "1,84 en SonarQube (869 / 473 fn)",
          "Funciones cortas y lineales (<< 10), lo que facilita aislar y probar unitariamente cada regla del negocio.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "SonarQube 9.9 LTS (Maintainability / SQALE)",
      textoResultado:
        "Análisis estático de mantenibilidad sobre los 86 archivos del proyecto: Calificación SQALE Rating = A (1,0), 20 Code Smells totales, deuda técnica estimada de 2h 55min, Technical Debt Ratio = 0,1 % y densidad de duplicación = 2,4 %.",
      rutaImagen: M("SONAR-03-maintainability.png"),
      interpretacion:
        "SonarQube otorga la máxima calificación de mantenibilidad (A). Los 20 code smells se concentran en la complejidad cognitiva de los componentes extensos del frontend (DashboardBarbero y Reservar), cuya división modular reducirá aún más el esfuerzo futuro de modificación y prueba.",
    }),
    espacio(140),

    // -------------------------------------------------------------------------
    // 3.3.5 RENDIMIENTO
    // -------------------------------------------------------------------------
    subtitulo("3.3.5. Métricas de Rendimiento"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Rendimiento (Comportamiento en el tiempo)",
          "Tiempo de respuesta mediano (p50) y percentil 95 (p95) bajo carga nominal",
          "Percentil 95 de ti en N = 19.079 peticiones concurrentes (55 VUs)",
          "p(50) = 4,13 ms · p(95) = 82,60 ms (Umbral < 500 ms)",
          "Tiempo de respuesta 6 veces más rápido que el umbral objetivo, garantizando navegación fluida e instantánea (RNF-03).",
        ],
        [
          "Rendimiento (Capacidad / Throughput)",
          "Tasa máxima de procesamiento de transacciones por segundo",
          "RPS = Peticiones_completadas / Tiempo_total_prueba",
          "107,11 req/s en carga normal (55 VUs) y 393,94 req/s en estrés (300 VUs)",
          "Capacidad sobrada para absorber horas pico de agendamiento simultáneo en una barbería comercial sin degradación crítica.",
        ],
        [
          "Rendimiento (Utilización de recursos y Conformidad)",
          "Peso comprimido del bundle cliente y éxito bajo estrés",
          "Tamaño_gzip (kB) y Tasa_éxito = Checks_OK / Checks_Totales × 100",
          "102,67 kB gzip JS y 99,96 % de éxito bajo 300 VUs (p95 = 402,90 ms)",
          "Consumo ligero de ancho de banda y memoria en dispositivos móviles, cumpliendo holgadamente los SLA de eficiencia.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "Grafana k6 (Pruebas de Carga, Estrés y Picos)",
      textoResultado:
        "Ejecución de 96.671 peticiones HTTP reales distribuidas en tres perfiles de carga (55, 200 y 300 usuarios virtuales concurrentes): latencia p(95) = 82,60 ms en operación normal, pico sostenido de 393,94 peticiones/segundo en estrés y tasa de cumplimiento funcional superior al 99,95 %.",
      rutaImagen: join(T, "TOOL-06-k6-rendimiento.png"),
      interpretacion:
        "Los indicadores generados por Grafana k6 demuestran que la arquitectura Node.js + Express + SQLite indexada (índices compuestos en fecha, cedula_barbero y estado) ofrece una eficiencia temporal sobresaliente incluso al sextuplicar la concurrencia nominal esperada.",
    }),
    espacio(140),

    // -------------------------------------------------------------------------
    // 3.3.6 FIABILIDAD
    // -------------------------------------------------------------------------
    subtitulo("3.3.6. Métricas de Fiabilidad"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Fiabilidad (Madurez — Calidad basada en defectos)",
          "Densidad de defectos conocidos sobre el tamaño del producto",
          "DD = Número_defectos_conocidos / Tamaño_KLOC\n(4 defectos de mapeo HTTP detectados en pruebas / 8,143 KLOC)",
          "0,49 defectos / KLOC (0 Bugs estáticos en SonarQube — Rating A)",
          "Una densidad inferior a 1,0 defecto/KLOC indica alta madurez del software; ninguno de los 4 defectos detectados tumba el proceso ni corrompe datos.",
        ],
        [
          "Fiabilidad (Disponibilidad operacional)",
          "Proporción de disponibilidad continua bajo carga prolongada (Soak)",
          "Disp = Peticiones_exitosas / Peticiones_totales × 100",
          "99,95 % (6.094 / 6.097 peticiones exitosas con 22 VUs continuos)",
          "Supera el estándar de alta disponibilidad (>= 99,9 %) manteniendo una mediana estable de 3,48 ms sin fugas de memoria.",
        ],
        [
          "Fiabilidad (Tolerancia a fallos y Concurrencia)",
          "Tasa de prevención de colisiones en reservas simultáneas",
          "X = 1 - (Dobles_reservas / Intentos_paralelos_mismo_turno)",
          "1,00 (100 %: 1 cita creada y 9 rechazadas con 409 Conflict ante 10 peticiones simultáneas)",
          "La transacción createCitaTx preserva la consistencia ACID evitando por completo cruces o duplicación de horarios.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "Grafana k6 (Soak Test) + Vitest Concurrencia + SonarQube Reliability",
      textoResultado:
        "Prueba de resistencia continua (6.097 peticiones, 1.827 iteraciones completas) con disponibilidad del 99,95 % y p(95) = 84,77 ms, sumada a 0 Bugs de fiabilidad (Reliability Rating = A) en SonarQube y recuperación inmediata del endpoint /health tras inyección controlada de fallos.",
      rutaImagen: join(T, "TOOL-10-fiabilidad-soak.png"),
      interpretacion:
        "StyleUp exhibe un comportamiento altamente fiable y robusto frente a condiciones adversas y concurrencia real. Mapear las excepciones Prisma P2002/P2003 en el errorHandler reducirá la densidad de defectos de respuesta HTTP prácticamente a cero.",
    }),
    espacio(140),

    // -------------------------------------------------------------------------
    // 3.3.7 COMPATIBILIDAD
    // -------------------------------------------------------------------------
    subtitulo("3.3.7. Métricas de Compatibilidad"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Compatibilidad (Coexistencia)",
          "Grado de coexistencia con otros servicios en el mismo entorno",
          "Grado_Coexistencia = 1 - (A / B)\n(A = errores de incompatibilidad al compartir host con PostgreSQL, Docker y otros servidores Node = 0; B = 71 pruebas ejecutadas)",
          "1,00 (100 %)",
          "StyleUp coexiste pacíficamente con otros contenedores y bases de datos en el mismo sistema operativo sin conflictos de puertos, bloqueos de archivos ni degradación.",
        ],
        [
          "Compatibilidad (Interoperabilidad)",
          "Conformidad de intercambio de datos en contratos API REST / JSON",
          "I_interop = Endpoints_conformes_esquema / Total_endpoints_API × 100",
          "100 % (23 / 23 endpoints REST validan y serializan JSON estándar UTF-8 con Zod)",
          "El uso estricto de JSON sobre HTTP/1.1, esquemas tipados Zod y tokens estándar RFC 7519 (JWT) garantiza interoperabilidad directa con clientes web o futuros clientes móviles.",
        ],
        [
          "Compatibilidad (Multi-navegador)",
          "Consistencia funcional entre motores de renderizado estándar",
          "X = Motores_compatibles / Motores_evaluados × 100",
          "100 % (Blink/Chromium, Gecko/Firefox y WebKit móvil)",
          "Cumple el requerimiento no funcional RNF-05 garantizando compatibilidad en los navegadores modernos más utilizados.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "Supertest (Contratos HTTP/JSON) + Playwright Cross-Engine",
      textoResultado:
        "Validación automatizada de los 4 hilos de interoperabilidad cliente-servidor y las 7 capas de contratos REST/JSON en Supertest (71/71 pruebas exitosas) ejecutándose simultáneamente en un entorno compartido con servicios Docker activos sin colisiones de recursos.",
      rutaImagen: join(T, "TOOL-01-vitest-integracion.png"),
      interpretacion:
        "El grado de coexistencia e interoperabilidad alcanza el valor óptimo de 1,00 (100 %). Gracias a su API REST desacoplada y validada mediante esquemas formales, StyleUp puede integrarse sin fricción con pasarelas externas de notificaciones o aplicaciones móviles nativas.",
    }),
    espacio(140),

    // -------------------------------------------------------------------------
    // 3.3.8 ADECUACIÓN FUNCIONAL
    // -------------------------------------------------------------------------
    subtitulo("3.3.8. Métricas de Adecuación Funcional"),
    tablaAzul(
      ["CARACTERISTICA", "METRICAS", "FORMULA", "RESULTADO", "ANALISIS DEL RESULTADO"],
      [
        [
          "Adecuación Funcional (Completitud funcional)",
          "Índice de cobertura de implementación de requisitos funcionales",
          "I_comp = 1 - (A / B)\n(A = requisitos funcionales faltantes = 0; B = 13 RF especificados en la sección 1.3)",
          "1,00 (13 / 13 RF implementados = 100 %)",
          "La totalidad de las funciones especificadas para clientes, barberos y administradores se encuentran implementadas y operativas.",
        ],
        [
          "Adecuación Funcional (Corrección funcional)",
          "Precisión de resultados en casos de aceptación e integración",
          "I_corr = Casos_exactos / Casos_funcionales_ejecutados × 100",
          "100 % (77 / 77 casos: 71 de integración + 6 historias E2E producen la salida exacta esperada)",
          "Los cálculos de horarios libres, cambios de estado de cita y métricas administrativas entregan resultados exactos sin desviaciones lógicas.",
        ],
        [
          "Adecuación Funcional (Pertinencia funcional y Cobertura)",
          "Pertinencia de casos de uso y cobertura de código verificado",
          "Pertinencia = CU_útiles / CU_totales ; Cobertura V8 de sentencias",
          "100 % pertinencia (11 / 11 CU orientados al objetivo) y 90,17 % de cobertura de líneas en backend",
          "Cada módulo implementado responde directamente al problema de agendamiento de barberías sin funciones superfluas.",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [21, 17, 21, 16, 25] },
    ),
    espacio(80),
    subtitulo("Medición de la característica con una herramienta"),
    tablaHerramientaCalidad({
      nombreHerramienta: "Vitest Coverage V8 + Reporte HTML Oficial de Playwright E2E",
      textoResultado:
        "Verificación automatizada del 100 % de las historias de aceptación extremo a extremo en Playwright y medición de cobertura con @vitest/coverage-v8 alcanzando 90,17 % en líneas y sentencias, 89,58 % en funciones y 78,24 % en ramas lógicas sobre los módulos del backend.",
      rutaImagen: join(T, "TOOL-02-vitest-cobertura.png"),
      interpretacion:
        "Los indicadores confirman que StyleUp satisface con exactitud y completitud las necesidades funcionales planteadas en la Primera Parte, evolucionando desde una simulación inicial hacia una plataforma cliente-servidor completamente funcional con persistencia transaccional real.",
    }),
    espacio(140),

    // =========================================================================
    // 3.4 CONCLUSIONES (TERCERA PARTE)
    // =========================================================================
    titulo("3.4. CONCLUSIONES"),
    p(
      "La aplicación rigurosa del proceso de medición sobre la plataforma web StyleUp permitió evaluar de manera objetiva, consistente y normalizada tanto su estructura interna como su calidad externa en operación bajo la norma ISO/IEC 25010, llegando a las siguientes conclusiones:",
    ),
    vineta([
      { t: "Diagnóstico de Tamaño y Estructura Interna: ", b: true },
      {
        t: "StyleUp posee un tamaño efectivo de 8.143 NCLOC según SonarQube (8.274 LOC bajo el modelo Hewlett-Packard y 8.414 líneas físicas de TypeScript en el compilador tsc), distribuidas en 86 archivos con una complejidad ciclomática media muy baja (1,84 por función) y un acoplamiento máximo CBO = 9 (inferior al umbral crítico de 14). Esto confirma un diseño modular, desacoplado y altamente cohesivo en el backend, identificando de manera preventiva la conveniencia de subdividir los componentes extensos del frontend (DashboardBarbero.tsx y Reservar.tsx) y elevar ligeramente la densidad de comentarios JSDoc (actualmente en 2,3 % – 2,85 %) en las funciones transaccionales complejas.",
      },
    ]),
    vineta([
      { t: "Excelencia en Calidad Externa (ISO/IEC 25010): ", b: true },
      {
        t: "Las mediciones con herramientas digitales otorgaron calificaciones sobresalientes en los atributos externos: triple calificación 'A' en SonarQube (0 Bugs en Fiabilidad, 0 Vulnerabilidades en Seguridad y 0,1 % de ratio de deuda técnica en Mantenibilidad), puntaje SUS de 95,0/100 en Usabilidad, 99,98 % de Portabilidad multiplataforma, 100 % de Coexistencia e Interoperabilidad, 100 % de Completitud y Corrección Funcional, y un rendimiento capaz de sostener 393,94 peticiones/segundo con 99,95 % de disponibilidad continua.",
      },
    ]),
    vineta([
      { t: "Valor de Realimentación para la Mejora y la Estimación: ", b: true },
      {
        t: "El modelo GQM demostró que combinar métricas estáticas (SonarQube, AST CK) y dinámicas (Grafana k6, OWASP ZAP, Playwright/axe-core) permite priorizar con precisión matemática las mejoras de ingeniería antes del paso a producción y provee medidas exactas de tamaño para sustentar el proceso de estimación de la Cuarta Parte.",
      },
    ]),
    saltoPagina(),
  ];
}
