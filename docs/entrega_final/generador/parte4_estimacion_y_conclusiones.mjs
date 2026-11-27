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
  TAM_11PT,
  TAM_10PT,
} from "./estilos.mjs";

export function construirParte4YConclusiones(dirEvidenciasP3P4) {
  const M = (nombre) => join(dirEvidenciasP3P4, nombre);

  return [
    // =========================================================================
    // CUARTA PARTE: IV. ESTIMACIÓN DEL SOFTWARE
    // =========================================================================
    titulo("CUARTA PARTE", { centrado: true }),
    titulo("4. ESTIMACIÓN DEL SOFTWARE"),
    p(
      "La estimación de software permite predecir de forma sistemática el tamaño funcional o físico de un producto y derivar a partir de él el esfuerzo requerido en persona-mes (pm), la duración cronológica en meses, el número de personas necesarias y el costo financiero total del proyecto. Con el propósito de garantizar una comparación justa, homogénea y trazable en el apartado 4.6, los cinco modelos aplicados sobre la plataforma StyleUp emplean los mismos parámetros base del proyecto:",
    ),
    vineta([
      { t: "Equipo de desarrollo asignado (No. de personas): ", b: true },
      { t: "3 integrantes (Jefrey Remolina, Daniel Antonio Melo y Héctor Ríos Cuadros)." },
    ]),
    vineta([
      { t: "Jornada estándar por persona-mes (pm): ", b: true },
      { t: "160 horas efectivas al mes (40 horas/semana × 4 semanas)." },
    ]),
    vineta([
      { t: "Costo laboral mensual de referencia por desarrollador: ", b: true },
      { t: "$3.000.000 COP / persona-mes (pesos colombianos), incluyendo carga prestacional de referencia para perfil junior/semi-senior en Colombia." },
    ]),

    // -------------------------------------------------------------------------
    // 4.1 ESTIMACIÓN POR PUNTO DE FUNCIÓN (PF)
    // -------------------------------------------------------------------------
    titulo("4.1. Estimación por punto de función (PF)"),
    p(
      "Propuesta por Allan Albrecht (1979) y estandarizada por IFPUG, la técnica de Puntos de Función mide el tamaño del sistema desde la perspectiva de la funcionalidad entregada al usuario, de manera independiente de la tecnología empleada. Se calcula a partir de los Puntos de Función Sin Ajuste (PFS) y el Factor de Complejidad de Procesamiento (FCP) mediante la expresión:",
    ),
    p("PF = PFS × FCP     donde     PFS = Σ (Conteo_i × Peso_i)     y     FCP = 0,65 + (0,01 × PCP)", { bold: true }),

    subtitulo("A. Identificación y conteo de elementos funcionales de StyleUp (PFS)"),
    p(
      "A partir de los requerimientos funcionales (RF-01 a RF-13), casos de uso, endpoints REST y esquema relacional Prisma (schema.prisma), se descompuso StyleUp en las cinco categorías elementales de Albrecht:",
    ),
    tablaAzul(
      ["Categoría Funcional", "Elementos Identificados en StyleUp", "Simple", "Medio", "Complejo", "Subtotal PFS"],
      [
        [
          "Entradas de Usuario (EI)\n[Pesos: S=3, M=4, C=6]",
          "12 entradas: Registro cliente (M), Login multi-rol (M), Refresh/Logout (S), Crear cita/reserva (C), Cancelar cita (S), Cambiar estado cita barbero (M), Configurar horario semanal (C), Actualizar perfil cliente (M), Actualizar perfil barbero (M), Crear barbero admin (M), Eliminar barbero admin (M), Gestionar especialidad (S).",
          "3 × 3 = 9",
          "7 × 4 = 28",
          "2 × 6 = 12",
          "49",
        ],
        [
          "Salidas de Usuario (EO)\n[Pesos: S=4, M=5, C=7]",
          "5 salidas con datos derivados: Dashboard global de métricas e ingresos (C), Ranking desempeño de barberos (M), Reporte de clientes fieles (M), Resumen estadístico de agenda diaria del barbero (M), Confirmación y alertas globales de cita (S).",
          "1 × 4 = 4",
          "3 × 5 = 15",
          "1 × 7 = 7",
          "26",
        ],
        [
          "Consultas Externas (EQ)\n[Pesos: S=3, M=4, C=6]",
          "8 consultas interactivas: Catálogo de servicios (S), Directorio de barberos (S), Disponibilidad dinámica por fecha/especialidad (C), Mis citas activas cliente (M), Historial citas cliente (S), Agenda filtrada del barbero (M), Consulta horario barbero (S), Consulta perfil autenticado (S).",
          "5 × 3 = 15",
          "2 × 4 = 8",
          "1 × 6 = 6",
          "29",
        ],
        [
          "Archivos Lógicos Internos (ILF)\n[Pesos: S=7, M=10, C=15]",
          "6 grupos lógicos mantenidos en BD: Clientes (S), Barberos (M), Especialidades (S), Citas + HistorialCitas maestro-detalle (C), HorariosBarbero + EstadosBarbero (M), SuperAdmin + RefreshTokens (S).",
          "3 × 7 = 21",
          "2 × 10 = 20",
          "1 × 15 = 15",
          "56",
        ],
        [
          "Interfaces Externas (EIF)\n[Pesos: S=5, M=7, C=10]",
          "1 interfaz externa: Carga y previsualización de activos/imágenes de referencia del cliente mediante FileReader / navegador (S).",
          "1 × 5 = 5",
          "0 × 7 = 0",
          "0 × 10 = 0",
          "5",
        ],
        [
          "TOTAL PFS (Puntos de Función Sin Ajuste)",
          "32 piezas funcionales elementales totales en el sistema",
          "54",
          "71",
          "40",
          "165 PFS",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [19, 39, 10, 10, 11, 11], filaTotalesNegrita: true },
    ),
    espacio(100),

    subtitulo("B. Factor de Complejidad de Procesamiento (FCP) — 14 Factores de Influencia"),
    p(
      "Cada uno de los 14 factores generales del sistema se valoró en la escala de 0 (sin influencia) a 5 (influencia esencial) acorde con los requerimientos no funcionales (RNF-01 a RNF-12) de StyleUp:",
    ),
    tablaAzul(
      ["No.", "Factor de Ajuste / Influencia", "Justificación en StyleUp", "Peso (0–5)"],
      [
        ["1", "Comunicación de datos", "Arquitectura cliente-servidor vía API REST HTTP/JSON con autenticación Bearer.", "4"],
        ["2", "Procesamiento distribuido", "Separación lógica entre SPA en el navegador del cliente y servidor Express/SQLite.", "2"],
        ["3", "Objetivos de rendimiento", "Tiempos de respuesta exigentes (< 100 ms p95 bajo carga concurrente, RNF-03).", "4"],
        ["4", "Configuraciones fuertemente utilizadas", "Ejecución ligera sobre infraestructura web estándar.", "2"],
        ["5", "Tasas de transacción rápidas", "Control concurrente de agendamiento y validación de disponibilidad en línea.", "3"],
        ["6", "Entrada de datos en línea", "El 100 % de las entradas de clientes, barberos y administradores son interactivas en línea.", "5"],
        ["7", "Diseño para la eficiencia del usuario final", "Interfaz intuitiva, selectores reactivos y diseño responsive (RNF-01, RNF-02, RNF-07).", "4"],
        ["8", "Actualizaciones en línea", "Actualización inmediata de citas, estados, perfiles y horarios en tiempo real.", "4"],
        ["9", "Procesamiento complejo", "Validación algorítmica de traslapes horarios, estados de barbero y transacciones ACID.", "3"],
        ["10", "Reusabilidad", "Desarrollo modular basado en componentes reutilizables de React y hooks (RNF-11).", "4"],
        ["11", "Facilidad de instalación", "Migraciones y semilla de datos automatizadas mediante Prisma CLI.", "3"],
        ["12", "Facilidad operacional", "Paneles administrativos, gestión de sesiones y monitoreo de salud (/health).", "3"],
        ["13", "Puestos múltiples / multi-entorno", "Concepción multi-navegador y multi-dispositivo (escritorio, tablet y móvil, RNF-05).", "4"],
        ["14", "Facilidad de cambio", "Arquitectura desacoplada en capas para facilitar mantenimiento evolutivo (RNF-08).", "4"],
        ["TDI", "GRADO TOTAL DE INFLUENCIA (PCP)", "Suma de los 14 factores de complejidad de procesamiento", "49"],
      ],
      { size: TAM_10PT, colWidthsPct: [7, 29, 52, 12], filaTotalesNegrita: true },
    ),
    espacio(100),

    subtitulo("C. Cálculo de PF, KLOC, Esfuerzo, Tiempo, Personas y Costo"),
    vineta([{ t: "Factor de Complejidad de Procesamiento (FCP): ", b: true }, { t: "FCP = 0,65 + (0,01 × 49) = 0,65 + 0,49 = 1,14." }]),
    vineta([{ t: "Puntos de Función Ajustados (PF): ", b: true }, { t: "PF = PFS × FCP = 165 × 1,14 = 188,10 PF." }]),
    vineta([
      { t: "Equivalencia en KLOC (según tabla de correlación de lenguajes): ", b: true },
      { t: "Tomando el factor promedio para JavaScript/TypeScript (54 LOC/PF): KLOC = (188,10 × 54) / 1000 = 10,16 KLOC (y con el factor mínimo de 45 LOC/PF se obtienen 8,46 KLOC, prácticamente idéntico a las 8,14 – 8,41 KLOC reales del proyecto)." },
    ]),
    vineta([
      { t: "Esfuerzo estimado (pm): ", b: true },
      { t: "Aplicando una tasa de productividad estándar de la industria web moderna de 7,0 horas/PF: Horas totales = 188,10 PF × 7,0 h/PF = 1.316,70 horas. Dividiendo entre 160 horas/persona-mes: Esfuerzo = 1.316,70 / 160 = 8,23 persona-mes (pm)." },
    ]),
    vineta([
      { t: "Tiempo de desarrollo y No. de personas: ", b: true },
      { t: "Con un equipo asignado de 3 personas: Tiempo = 8,23 pm / 3 personas = 2,74 meses." },
    ]),
    vineta([
      { t: "Costo total estimado: ", b: true },
      { t: "Costo = 8,23 pm × $3.000.000 COP/pm = $24.690.000 COP." },
    ]),

    // -------------------------------------------------------------------------
    // 4.2 ESTIMACIÓN POR PUNTOS DE CASOS DE USO (PCU)
    // -------------------------------------------------------------------------
    titulo("4.2. Estimación por puntos de casos de uso (PCU)"),
    p(
      "El método de Puntos de Casos de Uso (Use Case Points — UCP), formulado por Gustav Karner (1993), estima el tamaño y esfuerzo del software a partir del modelo de actores y casos de uso definido en la etapa de requerimientos, ajustándolo por factores técnicos y ambientales:",
    ),
    p("PCU = UUCP × TCF × ECF     donde     UUCP = UAW + UUCW", { bold: true }),

    subtitulo("A. Peso de los Actores sin Ajustar (UAW) y de los Casos de Uso sin Ajustar (UUCW)"),
    p(
      "Los tres actores identificados en la sección 1.4 (Cliente, Barbero y Administrador) interactúan con el sistema a través de una interfaz gráfica web interactiva (GUI), por lo que cada uno se clasifica como actor Complejo (peso = 3): UAW = 3 × 3 = 9. Por su parte, los 11 casos de uso del sistema (CU-01 a CU-11) se ponderan según su número de transacciones (Simple <= 3 transacciones, peso 5; Medio 4 a 7 transacciones, peso 10; Complejo > 7 transacciones, peso 15):",
    ),
    tablaAzul(
      ["Componente / Clasificación", "Detalle en StyleUp", "Cantidad", "Peso", "Subtotal"],
      [
        ["Actores Complejos (Interfaz Gráfica GUI)", "Cliente, Barbero y Administrador", "3", "3", "9 (UAW)"],
        ["Casos de Uso Simples (1 a 3 transacciones)", "CU-01 Visualizar servicios, CU-02 Visualizar barberos, CU-03 Seleccionar servicio, CU-04 Seleccionar barbero, CU-05 Seleccionar fecha, CU-09 Navegar por la plataforma, CU-10 Visualizar especialidades y servicios", "7", "5", "35"],
        ["Casos de Uso Medios (4 a 7 transacciones)", "CU-06 Consultar horarios disponibles (filtro cruzado fecha/especialidad), CU-07 Registrar datos del cliente (validaciones y persistencia)", "2", "10", "20"],
        ["Casos de Uso Complejos (> 7 transacciones)", "CU-08 Realizar reserva de cita (transacción integral con verificación de colisión), CU-11 Organizar horarios, barberos, servicios y métricas administrativas", "2", "15", "30"],
        ["TOTAL UUCP (Puntos de Caso de Uso sin Ajustar)", "UAW (9) + UUCW (85)", "14 ítems", "—", "94 UUCP"],
      ],
      { size: TAM_10PT, colWidthsPct: [24, 44, 10, 10, 12], filaTotalesNegrita: true },
    ),
    espacio(100),

    subtitulo("B. Factor de Complejidad Técnica (TCF) y Factor Ambiental (ECF)"),
    tablaAzul(
      ["Factor Técnico (Ti)", "Descripción", "Peso", "Valor (0–5)", "Peso × Valor"],
      [
        ["T1", "Sistema distribuido (Frontend SPA + Backend API REST)", "2,0", "2", "4,0"],
        ["T2", "Objetivos de rendimiento o tiempo de respuesta", "1,0", "4", "4,0"],
        ["T3", "Eficiencia respecto al usuario final", "1,0", "4", "4,0"],
        ["T4", "Procesamiento interno complejo", "1,0", "3", "3,0"],
        ["T5", "El código debe ser reutilizable", "1,0", "4", "4,0"],
        ["T6", "Facilidad de instalación", "0,5", "3", "1,5"],
        ["T7", "Facilidad de uso (usabilidad)", "0,5", "5", "2,5"],
        ["T8", "Portabilidad multi-navegador y multi-dispositivo", "2,0", "4", "8,0"],
        ["T9", "Facilidad de cambio / mantenibilidad", "1,0", "4", "4,0"],
        ["T10", "Concurrencia de múltiples usuarios", "1,0", "3", "3,0"],
        ["T11", "Características especiales de seguridad (JWT, RBAC, bcrypt)", "1,0", "3", "3,0"],
        ["T12", "Provee acceso directo a terceros", "1,0", "0", "0,0"],
        ["T13", "Se requieren facilidades especiales de entrenamiento", "1,0", "1", "1,0"],
        ["TFactor", "TCF = 0,6 + (0,01 × 42,0) = 1,02", "—", "—", "42,0"],
      ],
      { size: TAM_10PT, colWidthsPct: [11, 47, 12, 14, 16], filaTotalesNegrita: true },
    ),
    espacio(80),
    tablaAzul(
      ["Factor Ambiental (Fi)", "Descripción", "Peso", "Valor (0–5)", "Peso × Valor"],
      [
        ["F1", "Familiaridad con el proceso de desarrollo (Scrum / XP)", "1,5", "4", "6,0"],
        ["F2", "Experiencia en la aplicación / dominio del problema", "0,5", "3", "1,5"],
        ["F3", "Experiencia en orientación a objetos / modularidad TypeScript", "1,0", "4", "4,0"],
        ["F4", "Capacidad del analista líder", "0,5", "3", "1,5"],
        ["F5", "Motivación del equipo de trabajo", "1,0", "5", "5,0"],
        ["F6", "Estabilidad de los requerimientos", "2,0", "4", "8,0"],
        ["F7", "Personal a tiempo parcial (dedicación académica compartida)", "-1,0", "3", "-3,0"],
        ["F8", "Dificultad del lenguaje de programación (TypeScript estricto)", "-1,0", "2", "-2,0"],
        ["EFactor", "ECF = 1,4 + (-0,03 × 21,0) = 0,77", "—", "—", "21,0"],
      ],
      { size: TAM_10PT, colWidthsPct: [11, 47, 12, 14, 16], filaTotalesNegrita: true },
    ),
    espacio(100),

    subtitulo("C. Cálculo de PCU, Esfuerzo, Tiempo, Personas y Costo"),
    vineta([{ t: "Puntos de Casos de Uso Ajustados (PCU): ", b: true }, { t: "PCU = 94 × 1,02 × 0,77 = 73,83 PCU." }]),
    vineta([
      { t: "Esfuerzo estimado (pm): ", b: true },
      { t: "Empleando el factor estándar de productividad de Karner de 20 horas hombre por cada PCU: Horas totales = 73,83 PCU × 20 h/PCU = 1.476,60 horas. En persona-mes: Esfuerzo = 1.476,60 / 160 = 9,23 persona-mes (pm)." },
    ]),
    vineta([
      { t: "Tiempo de desarrollo y No. de personas: ", b: true },
      { t: "Para el equipo de 3 personas: Tiempo = 9,23 pm / 3 personas = 3,08 meses." },
    ]),
    vineta([
      { t: "Costo total estimado: ", b: true },
      { t: "Costo = 9,23 pm × $3.000.000 COP/pm = $27.690.000 COP." },
    ]),

    // -------------------------------------------------------------------------
    // 4.3 ESTIMACIÓN POR PUNTOS DE OBJETOS (PO)
    // -------------------------------------------------------------------------
    titulo("4.3. Estimación por puntos de objetos (PO)"),
    p(
      "El modelo de Puntos de Objeto (Object Points), integrado por Barry Boehm en el Modelo de Composición de Aplicaciones de COCOMO II, cuantifica el tamaño a partir de objetos visibles y arquitectónicos de alto nivel: Pantallas (Screens), Reportes (Reports) y Componentes de Tercera Generación (3GL Components), descontando el porcentaje de reutilización (%Reúso):",
    ),
    p("NOP = PO × (100 - %Reúso) / 100       y       Esfuerzo (pm) = NOP / PROD", { bold: true }),

    tablaAzul(
      ["Tipo de Objeto", "Inventario Real en el Código de StyleUp", "Simples", "Medios", "Complejos", "Puntos (PO)"],
      [
        [
          "Pantallas / Vistas\n[Pesos: S=1, M=2, C=3]",
          "18 vistas/modales en src/pages y src/components:\n• Simples (5): AdminLogin, LoginModal, Historial Cliente, Historial Barbero, GlobalAlert.\n• Medias (8): Home, Login, Register, RegistroClienteModal, Panel Inicio Cliente, Mis Citas, Perfil Cliente, Perfil Barbero.\n• Complejas (5): Nueva Reserva (Reservar), Agenda y Gestión de Citas Barbero, Horario Barbero, Panel Barberos Admin, Panel Crear/Editar Barbero.",
          "5 × 1 = 5",
          "8 × 2 = 16",
          "5 × 3 = 15",
          "36",
        ],
        [
          "Reportes\n[Pesos: S=2, M=5, C=8]",
          "4 vistas analíticas y de resumen:\n• Simple (1): Resumen diario de contadores de agenda del barbero.\n• Medios (2): Ranking desempeño de barberos y Reporte de clientes fieles.\n• Complejo (1): Dashboard analítico global de métricas, estados e ingresos.",
          "1 × 2 = 2",
          "2 × 5 = 10",
          "1 × 8 = 8",
          "20",
        ],
        [
          "Componentes 3GL\n[Peso único = 10]",
          "7 módulos de servicio transaccionales del backend en apiStyleup/src/modules/: auth, clientes, barberos, especialidades, horarios, citas y reportes.",
          "—",
          "—",
          "7 × 10 = 70",
          "70",
        ],
        [
          "TOTAL PO BRUTOS",
          "29 objetos arquitectónicos contabilizados en el sistema",
          "7",
          "26",
          "93",
          "126 PO",
        ],
      ],
      { size: TAM_10PT, colWidthsPct: [18, 42, 10, 10, 10, 10], filaTotalesNegrita: true },
    ),
    espacio(100),
    vineta([
      { t: "Nuevos Puntos de Objeto (NOP): ", b: true },
      { t: "Considerando un %Reúso = 20 % gracias a la biblioteca interna de componentes UI reutilizables (src/components/ui/), estilos Bootstrap 5 y cliente Prisma ORM: NOP = 126 × (100 - 20) / 100 = 100,80 NOP." },
    ]),
    vineta([
      { t: "Tasa de Productividad (PROD) y Esfuerzo (pm): ", b: true },
      { t: "Según la tabla de Boehm, para una experiencia de desarrolladores y madurez del entorno CASE en nivel 'Nominal' corresponde PROD = 13 NOP/pm. Por tanto: Esfuerzo = 100,80 / 13 = 7,75 persona-mes (pm)." },
    ]),
    vineta([
      { t: "Tiempo de desarrollo y No. de personas: ", b: true },
      { t: "Con el equipo de 3 personas: Tiempo = 7,75 pm / 3 personas = 2,58 meses." },
    ]),
    vineta([
      { t: "Costo total estimado: ", b: true },
      { t: "Costo = 7,75 pm × $3.000.000 COP/pm = $23.250.000 COP." },
    ]),

    // -------------------------------------------------------------------------
    // 4.4 ESTIMACIÓN POR PUNTOS DE HISTORIA (PH)
    // -------------------------------------------------------------------------
    titulo("4.4. Estimación por puntos de historia (PH)"),
    p(
      "Fundamento investigado: En metodologías ágiles como Scrum y XP (empleadas en el desarrollo de StyleUp según la sección 1.2), la estimación por Puntos de Historia (Story Points, popularizada por Mike Cohn en Agile Estimating and Planning) es una medida relativa y adimensional que pondera simultáneamente tres factores de cada Historia de Usuario: volumen de trabajo, complejidad técnica e incertidumbre/riesgo. El equipo estima mediante consenso (Planning Poker) usando la sucesión de Fibonacci modificada (1, 2, 3, 5, 8, 13, 21) y proyecta la duración dividiendo el tamaño total del Product Backlog entre la Velocidad empírica del equipo por Sprint (Velocity).",
    ),
    p(
      "A continuación se presenta el Product Backlog completo de StyleUp desglosado en 14 Historias de Usuario organizadas a lo largo de los 5 Sprints del proyecto:",
    ),
    tablaAzul(
      ["Sprint", "ID", "Historia de Usuario", "Complejidad / Criterio Técnico", "Puntos (PH)"],
      [
        ["Sprint 1", "HU-01", "Visualización del portal principal Home y catálogo de servicios", "Diseño visual moderno, tarjetas e iconos", "5"],
        ["Sprint 1", "HU-02", "Consulta pública del directorio de barberos y especialidades", "Integración con endpoint público GET /barberos", "3"],
        ["Sprint 1", "HU-03", "Barra de navegación adaptable (responsive) y pie de página", "Drawer móvil, breakpoints y redes sociales", "5"],
        ["Sprint 2", "HU-04", "Registro de clientes con validaciones de cédula, correo y clave", "Esquemas Zod, unicidad en BD y hash bcrypt", "8"],
        ["Sprint 2", "HU-05", "Inicio de sesión multi-rol (Cliente, Barbero, Admin) con JWT", "Modal/vistas de acceso y rotación refresh tokens", "8"],
        ["Sprint 2", "HU-06", "Gestión de perfil personal y actualización de contraseña", "Persistencia autenticada y feedback visual", "5"],
        ["Sprint 3", "HU-07", "Configuración de horario laboral semanal y estados del barbero", "Reemplazo transaccional de 7 días laborales", "8"],
        ["Sprint 3", "HU-08", "Consulta dinámica de barberos y horas libres según fecha", "Cruce algorítmico entre horarios y citas activas", "8"],
        ["Sprint 3", "HU-09", "Agendamiento transaccional de nueva reserva de cita", "Transacción ACID sin doble reserva e imagen opcional", "13"],
        ["Sprint 4", "HU-10", "Consulta de 'Mis citas' y cancelación con liberación de turno", "Actualización reactiva e historial de cliente", "5"],
        ["Sprint 4", "HU-11", "Panel del barbero para confirmar, completar y auditar citas", "Filtros por hoy/semana y máquina de estados", "8"],
        ["Sprint 5", "HU-12", "Administración CRUD de barberos y especialidades (SuperAdmin)", "Control de acceso RBAC e integridad foránea", "8"],
        ["Sprint 5", "HU-13", "Dashboard administrativo de métricas, ingresos y clientes fieles", "Consultas agregadas y rankings estadísticos", "8"],
        ["Sprint 5", "HU-14", "Suite integral de pruebas unitarias, integración, carga y E2E", "Automatización en Vitest, Playwright, k6 y ZAP", "8"],
        ["TOTAL", "14 HU", "Tamaño total del Product Backlog en 5 Sprints", "Escala Fibonacci Planning Poker", "100 PH"],
      ],
      { size: TAM_10PT, colWidthsPct: [11, 10, 41, 26, 12], filaTotalesNegrita: true },
    ),
    espacio(100),
    vineta([
      { t: "Velocidad del equipo y Número de Sprints: ", b: true },
      { t: "Para el equipo de 3 desarrolladores trabajando en Sprints de 2 semanas (0,5 meses por Sprint), la velocidad sostenida es de 20 PH / Sprint. Número de Sprints = 100 PH / 20 PH/Sprint = 5,0 Sprints exactos (coincidiendo fielmente con los 5 Sprints planificados en la sección 1.2)." },
    ]),
    vineta([
      { t: "Tiempo cronológico (Meses): ", b: true },
      { t: "Tiempo = 5 Sprints × 0,5 meses/Sprint = 2,50 meses (10 semanas)." },
    ]),
    vineta([
      { t: "Esfuerzo estimado (pm) y No. de personas: ", b: true },
      { t: "Con las 3 personas dedicadas durante los 2,50 meses: Esfuerzo = 3 personas × 2,50 meses = 7,50 persona-mes (pm)." },
    ]),
    vineta([
      { t: "Costo total estimado: ", b: true },
      { t: "Costo = 7,50 pm × $3.000.000 COP/pm = $22.500.000 COP (equivalente a $225.000 COP por Punto de Historia)." },
    ]),

    // -------------------------------------------------------------------------
    // 4.5 ESTIMACIÓN CON UNA HERRAMIENTA DIGITAL (COCOMO II WEB TOOL)
    // -------------------------------------------------------------------------
    titulo("4.5. Estimación con una herramienta digital"),
    p(
      "Fundamento investigado y herramienta seleccionada: Se utilizó la herramienta digital oficial COCOMO II Web Tool (Constructive Cost Model II — Post-Architecture, desarrollada por el Center for Systems and Software Engineering de USC y Ray Madachy en la Naval Postgraduate School). COCOMO II calcula el esfuerzo nominal y ajustado en función del tamaño real en miles de líneas de código fuente (KSLOC), cinco conductores exponenciales de escala (SFj) y diecisiete multiplicadores de esfuerzo (EMi):",
    ),
    p("PM = 2,94 × (Size)^E × Π EM_i       donde       E = 0,91 + 0,01 × Σ SF_j", { bold: true }),
    p(
      "Se alimentó la herramienta exactamente con las 8.143 SLOC (8,143 KSLOC) medidas por SonarQube en la sección 3.2.1 y el costo mensual de $3.000.000 por persona-mes, ajustando los conductores al contexto real del equipo de StyleUp (Precedentedness = High, Development Flexibility = High, Architecture/Risk Resolution = High, Team Cohesion = Very High, Process Maturity = Nominal; capacidades de analista/programador/lenguaje/plataforma = High; uso de herramientas CASE modernas VS Code/Prisma/Vite/Playwright = Very High; colaboración multisitio Git = Very High), lo que arrojó un Factor de Ajuste de Esfuerzo EAF = 0,33:",
    ),
    ...imagen(M("EST-01c-cocomo2-results.png"), {
      anchoPx: 465,
      centrado: true,
      leyenda: "Ejecución real en la herramienta digital COCOMO II Web Tool para StyleUp (8.143 SLOC, tarifa $3.000.000/PM): Esfuerzo = 8,6 pm y Costo = $25.767.955.",
    }),

    tablaAzul(
      ["Parámetro / Fase COCOMO II", "Resultado Entregado por la Herramienta Digital", "Interpretación para el Equipo de 3 Personas"],
      [
        ["Tamaño Equivalente Ingresado", "8.143 SLOC (8,143 KSLOC)", "Medida exacta de código efectivo (NCLOC) obtenida en SonarQube."],
        ["Esfuerzo de Desarrollo (Elaboración + Construcción)", "8,60 persona-mes (pm) [exacto: 8,589 pm]", "Incluye análisis detallado, diseño, codificación e integración (EAF = 0,33)."],
        ["Cronograma y Personal", "7,10 meses con 1,2 personas promedio (óptimo Boehm) → 2,87 meses con 3 personas", "COCOMO II sugiere por defecto una dotación pequeña secuencial (1,2 pers.); al paralelizar el esfuerzo de 8,60 pm entre los 3 integrantes del equipo, la duración efectiva es de 2,87 meses."],
        ["Costo Total de Desarrollo", "$25.767.955 COP", "Calculado directamente por la herramienta a razón de $3.000.000 COP / pm."],
        ["Distribución por Fases RUP/MBASE", "Incepción: 0,5 pm ($1,55M) · Elaboración: 2,1 pm ($6,18M) · Construcción: 6,5 pm ($19,58M) · Transición: 1,0 pm ($3,09M)", "El 75,6 % del esfuerzo de desarrollo se concentra en la fase de Construcción e implementación de pruebas."],
      ],
      { size: TAM_10PT, colWidthsPct: [24, 34, 42] },
    ),
    espacio(120),

    // -------------------------------------------------------------------------
    // 4.6 ANÁLISIS COMPARATIVO
    // -------------------------------------------------------------------------
    titulo("4.6. Análisis comparativo"),
    p(
      "Para establecer una comparación rigurosa en igualdad de condiciones, todos los resultados obtenidos en los apartados 4.1 a 4.5 se expresan en las mismas unidades estándar: esfuerzo en persona-mes (pm, base 160 horas/mes), tiempo cronológico en meses para el equipo fijo de 3 personas, número de personas = 3 desarrolladores y costo total en pesos colombianos (COP):",
    ),
    tablaAzul(
      ["MODELO", "TAMAÑO", "ESFUERZO (pm)", "TIEMPO (Meses)", "Personas", "COSTO (COP)"],
      [
        ["Puntos de función", "188,10 PF (≈ 10,16 KLOC)", "8,23 pm", "2,74 meses", "3", "$24.690.000"],
        ["Puntos de casos de usos", "73,83 PCU (94 UUCP)", "9,23 pm", "3,08 meses", "3", "$27.690.000"],
        ["Puntos de objeto", "126 PO (100,80 NOP)", "7,75 pm", "2,58 meses", "3", "$23.250.000"],
        ["Puntos de historia", "100 PH (14 HU / 5 Sprints)", "7,50 pm", "2,50 meses", "3", "$22.500.000"],
        ["HERRAMIENTA (COCOMO II)", "8,143 KSLOC (8.143 SLOC)", "8,60 pm", "2,87 meses (7,10 m a 1,2 p)", "3 (1,2 ópt.)", "$25.767.955"],
        ["PROMEDIO CONSOLIDADO", "≈ 8,14 – 10,16 KLOC", "8,26 pm", "2,75 meses", "3", "$24.779.591"],
      ],
      { size: TAM_10PT, colWidthsPct: [19, 19, 16, 15, 14, 17], filaTotalesNegrita: true },
    ),
    espacio(100),

    subtitulo("Análisis de resultados y determinación de la propuesta más viable"),
    p(
      "Al contrastar las cinco estimaciones normalizadas se observa una notable convergencia técnica: todos los métodos se agrupan en una banda estrecha entre 7,50 pm y 9,23 pm (media de 8,26 pm y desviación estándar de apenas ±0,69 pm, equivalente a un coeficiente de variación del 8,3 %), con tiempos de ejecución entre 2,50 y 3,08 meses y presupuestos entre $22.500.000 COP y $27.690.000 COP.",
    ),
    p(
      "Al analizar las particularidades de cada enfoque: (1) Puntos de Casos de Uso (9,23 pm; $27,69M) entrega la estimación más conservadora y alta debido al factor clásico de Karner (20 h/PCU), concebido originalmente para arquitecturas empresariales pesadas; (2) COCOMO II en herramienta digital (8,60 pm; $25,77M) y Puntos de Función (8,23 pm; $24,69M) se sitúan justo en el centro estadístico, validando de forma independiente el volumen transaccional y algorítmico del backend y frontend; y (3) Puntos de Objeto (7,75 pm; $23,25M) y Puntos de Historia (7,50 pm; $22,50M) capturan mejor la ganancia real de productividad obtenida mediante reutilización de componentes React, tipado TypeScript y entregas incrementales.",
    ),
    pMixto([
      { t: "¿Cuál es la propuesta más viable y por qué? ", b: true },
      {
        t: "Según nuestros criterios técnicos y metodológicos, la propuesta más viable para la gestión y ejecución de StyleUp es la Estimación por Puntos de Historia (PH) respaldada por Puntos de Objeto / Puntos de Función como cota de reserva presupuestal (estableciendo un presupuesto objetivo entre $22.500.000 COP y $24.690.000 COP durante 2,50 a 2,74 meses con 3 personas). Las razones son tres: primero, StyleUp se desarrolló bajo Scrum y principios de XP en 5 Sprints, por lo que los Puntos de Historia (100 PH a una velocidad de 20 PH/Sprint = 2,50 meses) se alinean de forma nativa con la cadencia iterativa del proyecto y contemplan explícitamente las pruebas automatizadas (HU-14); segundo, los Puntos de Objeto (7,75 pm) reflejan con fidelidad el reúso del 20 % en pantallas y componentes visuales React; y tercero, mantener la referencia de Puntos de Función (8,23 pm) proporciona un margen de contingencia del 9,7 % frente a imprevistos sin inflar artificialmente el costo como ocurre en PCU.",
      },
    ]),

    // -------------------------------------------------------------------------
    // 4.7 CONCLUSIONES (CUARTA PARTE)
    // -------------------------------------------------------------------------
    titulo("4.7. Conclusiones"),
    vineta([
      { t: "Convergencia Multiparadigma: ", b: true },
      {
        t: "La aplicación de cinco modelos independientes —funcional (PF = 8,23 pm), orientado a casos de uso (PCU = 9,23 pm), composición de objetos visuales (PO = 7,75 pm), ágil iterativo (PH = 7,50 pm) y paramétrico algorítmico en herramienta digital (COCOMO II = 8,60 pm)— arrojó una estimación media de 8,26 persona-mes, 2,75 meses y $24.779.591 COP para un equipo de 3 desarrolladores, reduciendo drásticamente el riesgo de subestimación o sobrecosto.",
      },
    ]),
    vineta([
      { t: "Coherencia entre Medición Real y Estimación: ", b: true },
      {
        t: "El tamaño físico medido por SonarQube en la Tercera Parte (8,143 KSLOC) guardó plena coherencia con el tamaño proyectado a partir de los 188,10 Puntos de Función (8,46 – 10,16 KLOC), demostrando en la práctica cómo las métricas de producto alimentan y validan las métricas de proyecto.",
      },
    ]),
    vineta([
      { t: "Pertinencia Metodológica: ", b: true },
      {
        t: "Quedó evidenciado que ninguna técnica aislada es universal: mientras PF y PCU resultan idóneos en etapas tempranas de contratación cuando aún no existe código fuente, los Puntos de Historia y Puntos de Objeto ofrecen mayor precisión operativa en entornos modernos basados en componentes web reutilizables y ciclos Scrum.",
      },
    ]),
    saltoPagina(),

    // =========================================================================
    // 5. CONCLUSIONES GENERALES (Una por cada tema)
    // =========================================================================
    titulo("5. CONCLUSIONES GENERALES"),
    p(
      "A partir del desarrollo integral del proyecto a lo largo de sus cuatro unidades, se formulan las siguientes conclusiones generales, una por cada eje temático abordado en la asignatura Ingeniería de Software II:",
    ),
    vineta([
      { t: "1. Descripción, Requerimientos y Modelado del Sistema (Primera Parte): ", b: true },
      {
        t: "La estructuración formal del problema de agendamiento en barberías mediante requerimientos funcionales (RF-01 a RF-13), requerimientos no funcionales (RNF-01 a RNF-12), casos de uso para los tres actores del negocio (Cliente, Barbero y Administrador) y diagramas UML de clases, secuencia y despliegue estableció una arquitectura cliente-servidor clara y trazable, permitiendo materializar en StyleUp una solución web cohesiva en React, Node.js/Express, Prisma y SQLite.",
      },
    ]),
    vineta([
      { t: "2. Planificación, Automatización y Ejecución de Pruebas del Software (Segunda Parte): ", b: true },
      {
        t: "La aplicación escalonada de técnicas de caja negra (clases de equivalencia y valores límite), caja blanca (camino básico de McCabe), integración incremental ascendente en 7 niveles, pruebas basadas en hilos (71 casos con 90,17 % de cobertura V8), pruebas de sistema (OWASP ZAP, Grafana k6, Playwright/axe-core y jscpd) y aceptación E2E en Gherkin demostró que probar sistemáticamente el software no solo certifica el cumplimiento de los requisitos, sino que descubre oportunamente defectos latentes de seguridad y concurrencia antes de salir a producción.",
      },
    ]),
    vineta([
      { t: "3. Medición del Software y Evaluación de Calidad ISO/IEC 25010 (Tercera Parte): ", b: true },
      {
        t: "La implementación del enfoque GQM y la medición objetiva de atributos internos (8.143 NCLOC en SonarQube, 8.274 LOC en el modelo HP, 8.414 LOC en el compilador TypeScript y acoplamiento máximo CBO = 9 en la suite CK) junto con los ocho factores externos de la norma ISO/IEC 25010 permitieron respaldar con indicadores verificables la alta calidad técnica de StyleUp (calificaciones A en Fiabilidad, Seguridad y Mantenibilidad, 95/100 en SUS y p95 de 82,60 ms), identificando además refactorizaciones puntuales para los componentes de interfaz más extensos.",
      },
    ]),
    vineta([
      { t: "4. Estimación de Tamaño, Esfuerzo, Tiempo y Costo del Software (Cuarta Parte): ", b: true },
      {
        t: "El contraste normalizado entre Puntos de Función, Puntos de Casos de Uso, Puntos de Objeto, Puntos de Historia y la herramienta digital COCOMO II demostró una alta consistencia estadística (promedio de 8,26 persona-mes, 2,75 meses y $24,78 millones COP para 3 desarrolladores), confirmando que la combinación de estimación ágil por Puntos de Historia para el control por Sprints con modelos paramétricos/funcionales para el respaldo presupuestal constituye la estrategia más sólida y viable para proyectos web modernos.",
      },
    ]),
  ];
}
