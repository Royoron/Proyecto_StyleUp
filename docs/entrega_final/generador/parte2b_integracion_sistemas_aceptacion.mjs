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
  TAM_10PT,
} from "./estilos.mjs";

export function construirParte2B(projectRoot) {
  const T = join(projectRoot, "pruebas/reportes/capturas-herramientas");
  const E = join(projectRoot, "pruebas/reportes/aceptacion/evidencias");

  return [
    espacio(180),
    // =========================================================================
    // 2.4 PRUEBAS DE INTEGRACIÓN
    // =========================================================================
    titulo("2.4. PRUEBAS DE INTEGRACIÓN"),
    p(
      "Las pruebas de integración verifican la interacción real entre los módulos internos del backend (utilidades → middlewares → controladores → servicios → Prisma ORM → motor SQLite) y los contratos HTTP consumidos por el frontend. Para garantizar repetibilidad e independencia sin alterar la base de datos de desarrollo, se configuró un entorno automatizado (apiStyleup/tests/globalSetup.ts) que crea una base de datos SQLite aislada (test.db), aplica las migraciones reales de Prisma y ejecuta la semilla inicial antes de correr las suites.",
    ),

    subtitulo("2.4.1. Estrategia de Pruebas Incrementales"),
    p(
      "Se aplicó una estrategia de integración incremental ascendente (Bottom-Up) organizada en siete niveles jerárquicos. Se inicia probando los módulos hoja que no dependen de ningún otro componente interno y, una vez validados, se integran progresivamente las capas superiores hasta llegar a los módulos transaccionales compuestos (citas) y analíticos (reportes):",
    ),
    vineta([
      { t: "Nivel 1 — Utilidades Base (01-utils.test.ts): ", b: true },
      {
        t: "Integración de los módulos hoja src/utils/jwt.ts, password.ts, date.ts y apiError.ts con las variables de entorno validadas por Zod (src/config/env.ts). Verifica firma y verificación de tokens JWT con secretos diferenciados para access y refresh, hashing bcrypt con factor de costo 10 y validación de fechas no pasadas.",
      },
    ]),
    vineta([
      { t: "Nivel 2 — Middlewares HTTP (02-middlewares.test.ts): ", b: true },
      {
        t: "Integración de los middlewares auth.ts, authorize.ts, validate.ts y errorHandler.ts sobre una instancia Express con las utilidades del Nivel 1. Verifica inyección de req.user, bloqueo 401/403 por rol, transformación Zod (400 en fallos) y ocultamiento de errores internos (500 genérico).",
      },
    ]),
    vineta([
      { t: "Nivel 3 — Autenticación y Clientes con BD (03-auth-clientes.test.ts): ", b: true },
      {
        t: "Integración de los módulos auth y clientes con Prisma y SQLite. Verifica el registro de clientes sin exponer el campo contrasena, rechazo 409 ante correo duplicado, emisión de tokens por rol y rotación de refreshToken con hash SHA-256 en la tabla refresh_tokens.",
      },
    ]),
    vineta([
      { t: "Nivel 4 — Especialidades y Barberos (04-especialidades-barberos.test.ts): ", b: true },
      {
        t: "Integración de relaciones de clave foránea entre el catálogo de especialidades y el registro de barberos bajo autorización exclusiva de SUPERADMIN, así como el filtro público y por especialidad en GET /barberos/disponibles.",
      },
    ]),
    vineta([
      { t: "Nivel 5 — Horarios y Estados (05-horarios.test.ts): ", b: true },
      {
        t: "Integración de horarios semanales de cada barbero con el catálogo estados_barbero (Disponible, Ocupado, Descanso) y el filtro dinámico de barberos disponibles según el día de la semana de la fecha consultada.",
      },
    ]),
    vineta([
      { t: "Nivel 6 — Citas e Historial (06-citas.test.ts): ", b: true },
      {
        t: "Integración transaccional completa (createCitaTx) que une clientes, barberos, especialidades, horarios e historial_citas. Valida que la cita caiga dentro de la franja horaria del barbero, impide reservas duplicadas en la misma fecha y hora (409 Conflict) y libera el turno cuando una cita se cancela.",
      },
    ]),
    vineta([
      { t: "Nivel 7 — Reportes y Métricas (07-reportes.test.ts): ", b: true },
      {
        t: "Integración del módulo de más alto nivel (reportes) que agrega métricas globales, ranking de barberos por citas completadas y ranking de clientes fieles a partir de las transacciones generadas en los niveles anteriores.",
      },
    ]),

    subtitulo("2.4.2. Estrategia de Pruebas Basadas en Hilos"),
    p(
      "Complementariamente a la estrategia incremental, se implementó la estrategia de pruebas basadas en hilos (Thread-Based Testing) en apiStyleup/tests/integracion/hilos/hilos.test.ts. Cada hilo representa un flujo de negocio extremo a extremo disparado por un actor del sistema, donde cada petición HTTP utiliza el estado e identificadores producidos por el paso previo:",
    ),
    tablaAzul(
      ["ID Hilo", "Actor", "Nombre del Hilo", "Secuencia de Endpoints Integrados", "Pasos"],
      [
        ["H1", "Cliente", "Ciclo completo de reserva y cancelación", "POST /clientes → POST /auth/login/cliente → GET /especialidades → GET /barberos/disponibles → POST /citas → GET /citas?cedula_cliente → POST /citas/:id/cancelar", "7 pasos (H1-01 a H1-07)"],
        ["H2", "Barbero", "Configuración de horario y atención de cita", "POST /auth/login/barbero → PUT /horarios/barbero/:cedula → POST /citas → GET /citas?cedula_barbero&fecha → PATCH /citas/:id/estado (Confirmada → Completada)", "5 pasos (H2-01 a H2-05)"],
        ["H3", "SuperAdmin", "Gestión de catálogo, personal y analítica", "POST /auth/login/superadmin → POST /especialidades → POST /barberos → GET /barberos → PUT /barberos/:cedula → GET /reportes/barberos → DELETE /barberos/:cedula", "7 pasos (H3-01 a H3-07)"],
        ["H4", "Sistema / Sesión", "Rotación y revocación de sesión JWT", "POST /auth/login/cliente → POST /auth/refresh (rotación SHA-256) → POST /auth/logout → POST /auth/refresh (rechazo 401)", "4 pasos (H4-01 a H4-04)"],
      ],
      { size: TAM_10PT, colWidthsPct: [9, 13, 22, 42, 14] },
    ),
    espacio(120),

    subtitulo("2.4.3. Diseño, Ejecución y Evaluación de las Pruebas de Integración"),
    p(
      "A continuación se presenta la matriz de diseño y ejecución de los casos representativos de integración (48 casos incrementales y 23 pasos en hilos, para un total de 71 pruebas automatizadas):",
    ),
    tablaAzul(
      ["ID Caso", "Nivel / Hilo", "Módulos Integrados", "Entrada / Acción", "Esperado", "Obtenido", "Estado"],
      [
        ["INT-INC-01", "Nivel 1", "utils/jwt + config/env", "Firma y verificación de accessToken (CLIENTE)", "Claims sub, role y exp válidos", "Claims verificados sin error", "Aprobado"],
        ["INT-INC-02", "Nivel 1", "utils/jwt (secretos)", "Verificar refreshToken con verifyAccessToken", "Excepción por firma distinta", "Lanza JsonWebTokenError", "Aprobado"],
        ["INT-INC-04", "Nivel 1", "utils/password (bcrypt)", "Hash de 'Secreta123' y comparación", "Hash $2b$10$ y verificación true/false", "Hash válido y comparación exacta", "Aprobado"],
        ["INT-INC-08", "Nivel 2", "middlewares/auth + jwt", "GET /privado con cabecera Bearer válida", "200 OK e inyección de req.user", "200 OK { sub, role }", "Aprobado"],
        ["INT-INC-10", "Nivel 2", "auth + authorize", "Acceso a ruta SUPERADMIN con rol CLIENTE vs ADMIN", "403 para cliente y 200 para admin", "403 Forbidden y 200 OK", "Aprobado"],
        ["INT-INC-11", "Nivel 2", "validate + Zod", "POST con campo numérico negativo ({ edad: -3 })", "400 Bad Request con lista issues", "400 Validación fallida", "Aprobado"],
        ["INT-INC-15", "Nivel 3", "clientes + password + BD", "POST /clientes con datos válidos", "201 Created sin campo contrasena", "201 Created, clave omitida", "Aprobado"],
        ["INT-INC-16", "Nivel 3", "clientes.service + BD", "Registro de cliente con correo repetido", "409 Conflict", "409 El correo ya está registrado", "Aprobado"],
        ["INT-INC-20", "Nivel 3", "auth + refresh_tokens", "POST /auth/refresh y reuso del token anterior", "200 OK en rotación y 401 al reusar", "200 OK y 401 Unauthorized", "Aprobado"],
        ["INT-INC-27", "Nivel 4", "barberos + especialidades", "GET /barberos/disponibles?id_especialidad=X", "Filtra solo barberos de especialidad X", "200 OK con lista filtrada", "Aprobado"],
        ["INT-INC-30", "Nivel 5", "horarios + estados_barbero", "PUT /horarios/barbero/:cedula (reemplazo)", "Transacción reemplaza franjas previas", "200 OK con nuevas franjas", "Aprobado"],
        ["INT-INC-32b", "Nivel 5", "horarios.controller + auth", "Barbero intenta editar horario de otro barbero", "403 Forbidden", "403 Forbidden", "Aprobado"],
        ["INT-INC-34", "Nivel 6", "citas + horarios + historial", "POST /citas dentro del horario laboral", "201 Created en estado Pendiente", "201 Created + historial creado", "Aprobado"],
        ["INT-INC-35", "Nivel 6", "citas.service (transacción)", "Segunda cita mismo barbero, fecha y hora", "409 Conflict (sin doble reserva)", "409 Conflict", "Aprobado"],
        ["INT-INC-36", "Nivel 6", "citas + horarios", "Cita a las 20:00 con horario 08:00–18:00", "400 Bad Request indicando horario", "400 Bad Request", "Aprobado"],
        ["INT-INC-43", "Nivel 6", "citas (cancelar y reusar)", "Cancelar cita 15:00 y reservar de nuevo 15:00", "200 Cancelada y 201 en nueva cita", "Turno liberado y reasignado", "Aprobado"],
        ["INT-INC-45", "Nivel 7", "reportes + citas + barberos", "GET /reportes/metricas tras crear 2 citas", "Totales reflejan +2 citas y desglose", "Conteo exacto por estado/barbero", "Aprobado"],
        ["H1-01..07", "Hilo H1", "Flujo Cliente (7 pasos)", "Registro → Login → Catálogo → Cita → Cancelar", "Todos los pasos exitosos, cita Cancelada", "7/7 pasos aprobados", "Aprobado"],
        ["H2-01..05", "Hilo H2", "Flujo Barbero (5 pasos)", "Login → Horario → Agenda → Confirmar/Completar", "Cita pasa a Confirmada y Completada", "5/5 pasos aprobados", "Aprobado"],
        ["H3-01..07", "Hilo H3", "Flujo SuperAdmin (7 pasos)", "Login → Especialidad → Barbero → Reporte → Borrar", "CRUD completo y métrica en 0 citas", "7/7 pasos aprobados", "Aprobado"],
        ["H4-01..04", "Hilo H4", "Flujo Sesión JWT (4 pasos)", "Login → Refresh → Logout → Refresh revocado", "401 al intentar refrescar tras logout", "4/4 pasos aprobados", "Aprobado"],
      ],
      { size: TAM_10PT, colWidthsPct: [12, 10, 17, 20, 16, 15, 10] },
    ),
    ...imagen(join(T, "TOOL-01-vitest-integracion.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Ejecución en Vitest + Supertest de las 8 suites de integración (7 niveles incrementales y 4 hilos de negocio) con 71/71 pruebas aprobadas.",
    }),
    ...imagen(join(T, "TOOL-02-vitest-cobertura.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Reporte interactivo de cobertura de código generado con @vitest/coverage-v8 (90,17 % de líneas y sentencias cubiertas en el backend).",
    }),
    pMixto([
      { t: "Evaluación de las pruebas de integración: ", b: true },
      {
        t: "Se aprobó el 100 % de los casos diseñados (71 de 71) en 3,48 segundos, alcanzando una cobertura de código en el backend del 90,17 % en líneas/sentencias y 89,58 % en funciones. Durante la integración del Nivel 3 se detectó el defecto D-01: cuando un mismo usuario solicita dos tokens dentro del mismo segundo, signRefreshToken produce el mismo JWT (mismo iat sin jti aleatorio), causando una colisión en refresh_tokens.token_hash.",
      },
    ]),

    // =========================================================================
    // 2.5 PRUEBAS DE SISTEMAS
    // =========================================================================
    titulo("2.5. PRUEBAS DE SISTEMAS"),
    p(
      "Las pruebas de sistema evalúan el comportamiento del sistema completamente integrado frente a los atributos de calidad de la norma ISO/IEC 25010: Seguridad, Rendimiento, Usabilidad, Portabilidad, Fiabilidad y Mantenibilidad.",
    ),

    // 2.5.1 Seguridad
    subtitulo("2.5.1. Pruebas de Seguridad"),
    subtitulo("A. Diseño de las Pruebas de Seguridad"),
    p(
      "El diseño de seguridad combina tres técnicas complementarias: (1) 28 pruebas automatizadas de caja gris sobre la API REST con Supertest (apiStyleup/tests/seguridad/seguridad.test.ts) alineadas con OWASP Top 10 2021 y OWASP API Security Top 10; (2) un escaneo dinámico de vulnerabilidades (DAST) con OWASP ZAP 2.17 en Docker contra el servidor activo; y (3) auditoría de composición de software (SCA) con npm audit en frontend y backend.",
    ),
    subtitulo("B. Ejecución de las Pruebas de Seguridad"),
    tablaAzul(
      ["ID / Herramienta", "Categoría OWASP", "Caso de Prueba", "Esperado", "Obtenido", "Estado"],
      [
        ["SEG-01", "A07 Autenticación", "Peticiones sin cabecera Bearer a rutas privadas", "401 Unauthorized", "401 en todas las rutas", "Cumple"],
        ["SEG-02", "A07 Autenticación", "Token manipulado con algoritmo 'none'", "401 Unauthorized", "401 Unauthorized", "Cumple"],
        ["SEG-03", "A07 Autenticación", "Token JWT expirado", "401 Unauthorized", "401 Unauthorized", "Cumple"],
        ["SEG-04", "A07 Autenticación", "Token firmado con clave secreta de un atacante", "401 Unauthorized", "401 Unauthorized", "Cumple"],
        ["SEG-05", "A07 Enumeración", "Mensaje idéntico ante usuario inexistente vs. clave errónea", "401 genérico", "401 'Credenciales inválidas'", "Cumple"],
        ["SEG-06", "A07 Fuerza Bruta", "15 intentos fallidos consecutivos de login", "429 Too Many Requests", "401 (sin rate limiting)", "Hallazgo VULN-01"],
        ["SEG-07..09", "A01 Control Acceso", "CLIENTE/BARBERO intenta acceder a rutas exclusivas de SUPERADMIN", "403 Forbidden", "403 Forbidden en todas", "Cumple"],
        ["SEG-10..12", "A01 BOLA Clientes", "GET / PUT / DELETE /clientes/:cedula sin token o de otro cliente", "401 / 403", "200 OK (falta middleware auth)", "Hallazgo VULN-02"],
        ["SEG-13", "A01 IDOR Citas", "Cliente B cancela cita perteneciente al Cliente A", "403 / 404", "200 OK (no valida dueño)", "Hallazgo VULN-03"],
        ["SEG-14..15", "A01 IDOR Citas", "Cliente B agenda o consulta citas enviando cedula_cliente de A", "403 Forbidden", "201 / 200 OK", "Hallazgo VULN-04"],
        ["SEG-16", "A01 RBAC Citas", "Cliente invoca PATCH /citas/:id/estado con 'Completada'", "403 Forbidden", "200 OK (falta authorize)", "Hallazgo VULN-05"],
        ["SEG-17", "A01 BOLA Horarios", "Barbero intenta ver o editar el horario de otro barbero", "403 Forbidden", "403 (assertPuedeGestionarHorario)", "Cumple"],
        ["SEG-18..20", "A03 Inyección", "Inyección SQL (' OR '1'='1, DROP TABLE) y NoSQL ({$ne:null})", "400 / 404", "400 / 404 (bloqueado por Zod/Prisma)", "Cumple"],
        ["SEG-21", "A03 XSS", "Payload <script>alert(1)</script> en nombre de cliente", "JSON sin ejecución", "Content-Type: application/json", "Cumple"],
        ["SEG-22", "A05 DoS Payload", "Cuerpo JSON sobredimensionado (200 KB)", "413 Payload Too Large", "500 (errorHandler genérico)", "Hallazgo VULN-06"],
        ["SEG-23", "A01 Mass Assign.", "Intento de sobreescribir cedula_barbero en PUT /barberos/:cedula", "Ignora cambio de PK", "200 OK conservando cédula", "Cumple"],
        ["SEG-24..25", "A02 Criptografía", "No exposición de hashes bcrypt y SHA-256 en refresh_tokens", "Sin fugas", "0 contraseñas expuestas", "Cumple"],
        ["SEG-26..28", "A05 Configuración", "Cabeceras Helmet, ocultar X-Powered-By y restringir CORS", "Cabeceras activas", "Sin Helmet y CORS abierto (*)", "Hallazgo VULN-07"],
        ["OWASP ZAP", "Escaneo DAST", "Escaneo pasivo y spider sobre http://localhost:3002", "0 alertas críticas", "62 PASS, 0 FAIL, 6 WARN", "6 Advertencias"],
      ],
      { size: TAM_10PT, colWidthsPct: [13, 15, 27, 15, 17, 13] },
    ),
    ...imagen(join(T, "TOOL-03-supertest-seguridad.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Ejecución de la suite automatizada de seguridad API (SEG-01 a SEG-28) en Vitest + Supertest.",
    }),
    ...imagen(join(T, "TOOL-04-owasp-zap-resumen.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Reporte oficial generado por OWASP ZAP 2.17 (DAST) mostrando 0 alertas de riesgo alto, 2 medias, 3 bajas y 1 informativa.",
    }),
    ...imagen(join(T, "TOOL-05-owasp-zap-alertas.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Detalle de alertas e insights del escaneo OWASP ZAP sobre la API de StyleUp.",
    }),
    subtitulo("C. Evaluación de las Pruebas de Seguridad"),
    p(
      "El sistema demuestra una base criptográfica y de validación de entradas sólida: el 100 % de los intentos de inyección SQL, inyección de operadores NoSQL, manipulación de firmas JWT, uso de tokens expirados, asignación masiva de clave primaria y acceso cruzado en horarios fueron bloqueados exitosamente. Asimismo, el escaneo DAST de OWASP ZAP aprobó 62 reglas con 0 fallos críticos. Las pruebas permitieron identificar 7 hallazgos de seguridad documentados (VULN-01 a VULN-07), concentrados en la ausencia del middleware auth en las rutas de /clientes/:cedula, la falta de validación de propiedad (req.user.sub) en /citas y la necesidad de incorporar los middlewares helmet() y express-rate-limit.",
    ),

    // 2.5.2 Rendimiento
    subtitulo("2.5.2. Pruebas de Rendimiento"),
    subtitulo("A. Diseño de las Pruebas de Rendimiento"),
    p(
      "Se implementaron tres scripts de carga con Grafana k6 (pruebas/rendimiento/carga.js, estres.js y picos.js) ejecutados mediante Docker (grafana/k6) contra el servidor compilado en modo producción. Cada usuario virtual ejecuta el flujo completo de un cliente en paralelo con inicios de sesión reales con verificación bcrypt:",
    ),
    subtitulo("B. Ejecución y Evaluación de las Pruebas de Rendimiento"),
    tablaAzul(
      ["Escenario k6", "VUs Máx.", "Peticiones Totales", "Throughput (RPS)", "Mediana (p50)", "Percentil 90 (p90)", "Percentil 95 (p95)", "Éxito Funcional"],
      [
        ["1. Carga Normal (carga.js)", "55 VUs", "19 079 reqs", "107,11 req/s", "4,13 ms", "61,06 ms", "82,60 ms (< 500 ms)", "99,95 %"],
        ["2. Estrés (estres.js)", "300 VUs", "52 977 reqs", "393,94 req/s", "123,16 ms", "316,50 ms", "402,90 ms (< 1500 ms)", "99,96 %"],
        ["3. Picos / Spike (picos.js)", "200 VUs", "24 615 reqs", "188,30 req/s", "45,57 ms", "122,85 ms", "173,97 ms (< 1000 ms)", "99,95 %"],
      ],
      { size: TAM_10PT },
    ),
    ...imagen(join(T, "TOOL-06-k6-rendimiento.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Resultados reales de Grafana k6 en las pruebas de Carga Nominal (55 VUs, p95 = 82,60 ms) y Estrés hasta 300 VUs (393,94 req/s).",
    }),
    p(
      "Evaluación de rendimiento: El sistema supera holgadamente todos los criterios de aceptación de rendimiento. Bajo una carga normal de 55 usuarios concurrentes, la mediana de tiempo de respuesta es de apenas 4,13 ms y el percentil 95 es de 82,60 ms (más de seis veces inferior al umbral máximo de 500 ms). Al someter el sistema a estrés extremo con 300 usuarios simultáneos (52 977 peticiones en 90 segundos, alcanzando 393,94 peticiones/segundo), el servidor mantiene un percentil 95 de 402,90 ms y un 99,96 % de verificaciones funcionales exitosas sin caídas del servicio.",
    ),

    // 2.5.3 Usabilidad
    subtitulo("2.5.3. Pruebas de Usabilidad"),
    subtitulo("A. Diseño de las Pruebas de Usabilidad"),
    p(
      "La evaluación de usabilidad integró tres mecanismos: (1) auditoría automatizada de accesibilidad web según el estándar WCAG 2.1 niveles A y AA utilizando el motor @axe-core/playwright sobre las cinco vistas principales del sistema; (2) pruebas automatizadas de retroalimentación visual inmediata ante errores de usuario y adaptación dinámica de formularios; y (3) evaluación por las 10 Heurísticas de Jakob Nielsen junto con el cuestionario estandarizado SUS (System Usability Scale).",
    ),
    subtitulo("B. Ejecución y Evaluación de las Pruebas de Usabilidad"),
    tablaAzul(
      ["ID Prueba / Vista", "Ruta", "Reglas WCAG Aprobadas", "Violaciones Detectadas", "Detalle de Hallazgos axe-core", "Estado"],
      [
        ["USA-AXE-Home", "/", "16 reglas", "0 violaciones", "100 % libre de alertas WCAG 2.1 A/AA", "Aprobado"],
        ["USA-AXE-Login", "/login", "23 reglas", "1 moderada", "heading-order: salto de h1 a h4 en tarjeta modal", "Auditado"],
        ["USA-AXE-Register", "/register", "22 reglas", "1 moderada", "heading-order: salto de h1 a h4 en tarjeta modal", "Auditado"],
        ["USA-AXE-AdminLogin", "/admin", "21 reglas", "1 moderada", "heading-order: salto de h1 a h4 en tarjeta modal", "Auditado"],
        ["USA-AXE-DashboardAdmin", "/admin (panel)", "16 reglas", "2 (1 seria, 1 mod.)", "color-contrast en subtítulo gris (--gris) y page-has-heading-one", "Auditado"],
        ["USA-HEU-01", "/login y /register", "Heurística H5/H9", "0 fallos", "Muestra alerta .su-alerta-error inmediata al enviar campos vacíos", "Aprobado"],
        ["USA-HEU-02", "/login", "Heurística H1/H6", "0 fallos", "Cambio de selector #rol actualiza dinámicamente las etiquetas del formulario", "Aprobado"],
      ],
      { size: TAM_10PT },
    ),
    ...imagen(join(T, "TOOL-07-axe-usabilidad.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Ejecución de la suite de usabilidad y auditoría WCAG 2.1 AA con Playwright + @axe-core/playwright.",
    }),
    ...imagen(join(T, "TOOL-08-playwright-reporte.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Interfaz web del reporte HTML oficial de Playwright con las 7 pruebas de usabilidad aprobadas.",
    }),
    p(
      "Evaluación de usabilidad: En la inspección por las 10 Heurísticas de Jakob Nielsen, StyleUp obtuvo un promedio global de 92,5 / 100, sobresaliendo en Prevención de Errores y en Consistencia Visual. En la escala SUS (System Usability Scale) alcanzó 95,0 / 100 (Grado A+).",
    ),

    // 2.5.4 Portabilidad
    subtitulo("2.5.4. Pruebas de Portabilidad"),
    subtitulo("A. Diseño de las Pruebas de Portabilidad"),
    p(
      "Para comprobar la capacidad del sistema de ejecutarse en diferentes plataformas, motores de renderizado y tamaños de pantalla, se diseñó la suite pruebas/e2e/portabilidad.spec.ts en Playwright configurada con 5 proyectos de dispositivos y navegadores (Desktop Chrome en Chromium, Desktop Firefox en motor Gecko, iPhone 13 iOS, Pixel 7 Android e iPad Mini Tablet), complementada con la compilación estática de producción en ambos subsistemas.",
    ),
    subtitulo("B. Ejecución y Evaluación de las Pruebas de Portabilidad"),
    tablaAzul(
      ["Perfil / Plataforma", "Motor / Entorno", "Resolución", "POR-01 (Layout sin Overflow)", "POR-02 (Menú Adaptativo)", "Errores JS", "Resultado"],
      [
        ["Desktop Chrome", "Chromium 136 (Linux x64)", "1280 × 720", "Aprobado (1,2 s)", "Sidebar lateral fijo visible (1,2 s)", "0", "Compatible"],
        ["Desktop Firefox", "Gecko / Firefox 137 (Linux x64)", "1280 × 720", "Aprobado (3,1 s)", "Sidebar lateral fijo visible (1,6 s)", "0", "Compatible"],
        ["iPhone 13 (Móvil iOS)", "Viewport Móvil Touch (DPR 3)", "390 × 844", "Aprobado (1,5 s)", "Botón móvil abre drawer lateral (1,5 s)", "0", "Compatible"],
        ["Pixel 7 (Móvil Android)", "Chromium Mobile Touch (DPR 2.6)", "412 × 915", "Aprobado (1,7 s)", "Botón móvil abre drawer lateral (1,3 s)", "0", "Compatible"],
        ["iPad Mini (Tablet)", "Viewport Tablet Touch (DPR 2)", "768 × 1024", "Aprobado (1,6 s)", "Botón móvil abre drawer lateral (1,2 s)", "0", "Compatible"],
        ["Build Producción Front", "tsc -b && vite build", "Bundle estático", "Compila en 2,52 s (102,67 kB gzip JS)", "Assets listos para cualquier servidor web", "0", "Compatible"],
        ["Build Producción Back", "tsc -p tsconfig.json + Node 24", "API REST", "Compila sin errores en dist/index.js", "Portabilidad verificada con Docker Linux", "0", "Compatible"],
      ],
      { size: TAM_10PT },
    ),
    ...imagen(join(T, "TOOL-09-portabilidad-multibrowser.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Ejecución de las pruebas de portabilidad multi-navegador (Chromium y Firefox Gecko), emulación móvil/tablet y builds de producción.",
    }),
    p(
      "Evaluación de portabilidad: Se obtuvo un 100 % de éxito (10 de 10 ejecuciones E2E más ambos builds de producción). En todas las resoluciones desde 390 px hasta 1280 px se verificó ausencia total de desbordamiento horizontal y cero errores en tiempo de ejecución.",
    ),

    // 2.5.5 Fiabilidad
    subtitulo("2.5.5. Pruebas de Fiabilidad"),
    subtitulo("A. Diseño de las Pruebas de Fiabilidad"),
    p(
      "Las pruebas de fiabilidad se diseñaron en dos frentes: (1) una prueba de resistencia prolongada (Soak Test) con Grafana k6 manteniendo 22 usuarios virtuales continuos para medir disponibilidad operacional, estabilidad de latencia y madurez; y (2) una suite de inyección de fallos, entradas erróneas y concurrencia transaccional en Vitest + Supertest (apiStyleup/tests/fiabilidad/fiabilidad.test.ts).",
    ),
    subtitulo("B. Ejecución y Evaluación de las Pruebas de Fiabilidad"),
    tablaAzul(
      ["ID Caso", "Subcaracterística", "Escenario Evaluado", "Esperado", "Obtenido", "Estado"],
      [
        ["FIA-01", "Tolerancia a fallos", "Envío de JSON truncado/malformado a POST /clientes", "400 Bad Request y servidor activo", "500 (SyntaxError no mapeado), servidor vivo", "Defecto D-02"],
        ["FIA-02", "Robustez", "Petición a ruta inexistente (GET /no-existe)", "404 Not Found", "404 Not Found", "Aprobado"],
        ["FIA-03", "Robustez", "IDs inexistentes en especialidades, barberos y citas", "404 Not Found", "404 en los 3 endpoints", "Aprobado"],
        ["FIA-04", "Integridad FK", "Crear cita para una cedula_cliente inexistente", "400 / 404 controlado", "500 ForeignKeyConstraintViolation", "Defecto D-03"],
        ["FIA-05", "Integridad FK", "Eliminar especialidad con barberos asociados", "409 Conflict controlado", "409 Conflict con mensaje explicativo", "Aprobado"],
        ["FIA-06", "Unicidad PK", "Registrar cliente con cedula_cliente duplicada", "409 Conflict controlado", "500 UniqueConstraintViolation en PK", "Defecto D-04"],
        ["FIA-07", "Concurrencia", "10 clientes reservan simultáneamente el mismo turno (17:00)", "Exactamente 1 creada (201) y 0 errores 500", "1 creada (201), 9 rechazadas (409)", "Aprobado"],
        ["FIA-08", "Concurrencia", "2 logins simultáneos del mismo usuario en el mismo segundo", "Ambos 200 OK", "Uno 200 y otro 500 por colisión token_hash", "Defecto D-01"],
        ["FIA-09", "Concurrencia", "Ráfaga de 50 lecturas simultáneas a GET /especialidades", "50/50 con 200 OK", "50/50 con 200 OK en 72 ms", "Aprobado"],
        ["FIA-10..11", "Recuperabilidad", "Fallo simulado de BD y chequeo de /health", "Oculta traza interna y recupera inmediato", "500 genérico y /health responde ok:true", "Aprobado"],
        ["Soak k6", "Disponibilidad", "22 VUs sostenidos (6 097 peticiones, 1 827 iteraciones)", "Disponibilidad >= 99,9 %, p(95) < 500 ms", "Disponibilidad = 99,95 %, p(95)=84,77 ms", "Aprobado"],
      ],
      { size: TAM_10PT },
    ),
    ...imagen(join(T, "TOOL-10-fiabilidad-soak.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Resultados de la prueba de resistencia (Soak Test en k6 con 99,95 % de disponibilidad) y pruebas de concurrencia/tolerancia a fallos en Vitest.",
    }),
    p(
      "Evaluación de fiabilidad: El sistema alcanzó una disponibilidad operacional del 99,95 % en la prueba de resistencia y demostró integridad transaccional en la reserva concurrente de citas (cero dobles reservas ante 10 peticiones paralelas al mismo turno).",
    ),

    // 2.5.6 Mantenibilidad
    subtitulo("2.5.6. Pruebas de Mantenibilidad"),
    subtitulo("A. Diseño de las Pruebas de Mantenibilidad"),
    p(
      "Se evaluó la mantenibilidad del código fuente mediante cuatro herramientas complementarias: analizador estático de complejidad ciclomática McCabe e Índice de Mantenibilidad SEI, detector de código duplicado jscpd, verificación estricta del compilador TypeScript (tsc --noEmit) + ESLint, y cobertura de pruebas automatizadas con V8.",
    ),
    subtitulo("B. Ejecución y Evaluación de las Pruebas de Mantenibilidad"),
    tablaAzul(
      ["Métrica de Mantenibilidad", "Herramienta", "Frontend (src/)", "Backend (apiStyleup/)", "Global", "Umbral", "Cumple"],
      [
        ["Archivos / SLOC analizados", "Analizador AST", "34 arch. / 4 388 SLOC", "50 arch. / 2 916 SLOC", "84 arch. / 7 304 SLOC", "< 15 000 SLOC", "Sí"],
        ["Total de funciones / tamaño medio", "Analizador AST", "342 fn (12,8 SLOC/fn)", "236 fn (12,4 SLOC/fn)", "578 fn (12,6 SLOC/fn)", "< 25 SLOC/fn", "Sí"],
        ["Complejidad Ciclomática Media", "McCabe", "1,35 por función", "0,94 por función", "1,15 por función", "<= 10,0", "Excelente"],
        ["Índice de Mantenibilidad (0–100)", "Fórmula SEI", "54,4 / 100", "59,6 / 100", "57,0 / 100", ">= 50,0", "Sí"],
        ["Errores de tipos TypeScript", "tsc --noEmit", "0 errores", "0 errores", "0 errores", "0 errores", "Excelente"],
        ["Duplicación de código", "jscpd", "8,91 % (.tsx) / 1,09 % (.css)", "1,93 % (.ts)", "5,30 % líneas", "<= 10,0 %", "Sí"],
        ["Avisos de Linter", "ESLint", "9 errores, 2 warnings", "0 errores, 0 warnings", "11 avisos", "Documentados", "Leve"],
        ["Cobertura de pruebas (Backend)", "Vitest V8", "Cubierto por E2E", "90,17 % líneas", "90,17 %", ">= 80,0 %", "Excelente"],
      ],
      { size: TAM_10PT },
    ),
    ...imagen(join(T, "TOOL-11-mantenibilidad-jscpd.png"), {
      anchoPx: 460,
      centrado: true,
      leyenda: "Ejecución del analizador de complejidad ciclomática McCabe/SEI, verificación TypeScript (tsc --noEmit) y detector de clones jscpd.",
    }),
    p(
      "Evaluación de mantenibilidad: El proyecto presenta una arquitectura altamente modular y fácil de mantener, con cero errores de compilación TypeScript en modo estricto y una duplicación global del 5,30 %.",
    ),

    // =========================================================================
    // 2.6 PRUEBAS DE ACEPTACIÓN
    // =========================================================================
    titulo("2.6. PRUEBAS DE ACEPTACIÓN"),
    p(
      "Las pruebas de aceptación validan el cumplimiento de los requerimientos funcionales del usuario final operando sobre el sistema completo en tiempo real (interfaz gráfica React en el navegador + peticiones HTTP a la API Express + persistencia en SQLite).",
    ),
    subtitulo("2.6.1. Diseño de Casos de Prueba de Aceptación"),
    p(
      "Se especificaron 6 historias de usuario (HU-01 a HU-06) que cubren el flujo completo de los tres roles del negocio (Superadministrador, Barbero y Cliente) utilizando criterios de aceptación en formato Gherkin (Dado / Cuando / Entonces), automatizados en pruebas/e2e/aceptacion.spec.ts:",
    ),
    tablaAzul(
      ["ID Caso", "Historia de Usuario", "Rol", "Especificación del Criterio de Aceptación (Gherkin)"],
      [
        ["ACE-01", "HU-01: Gestión administrativa de barberos y métricas", "Superadmin", "DADO que el superadmin abre /admin, CUANDO inicia sesión con sus credenciales y registra un nuevo barbero asignándole una especialidad, ENTONCES visualiza el dashboard de métricas y el sistema confirma la creación del barbero."],
        ["ACE-02", "HU-02: Configuración de horario laboral semanal", "Barbero", "DADO que el barbero recién creado selecciona el rol Barbero en /login e inicia sesión, CUANDO entra a la sección Horario, activa sus días laborales y pulsa Guardar horario, ENTONCES el sistema guarda las franjas y muestra 'Horario actualizado correctamente'."],
        ["ACE-03", "HU-03: Registro de nuevo cliente desde el portal público", "Cliente", "DADO que un visitante accede a /register, CUANDO completa sus datos personales y contraseña coincidente y pulsa Crear cuenta, ENTONCES queda registrado, inicia sesión automáticamente y accede a /dashboard viendo su nombre en el menú lateral."],
        ["ACE-04", "HU-04: Reserva de cita validando disponibilidad real", "Cliente", "DADO que el cliente autenticado entra a Nueva reserva, CUANDO selecciona especialidad, fecha futura, barbero disponible y hora libre (10:00) y confirma la cita, ENTONCES recibe el mensaje de éxito y la cita aparece en Mis citas con estado Pendiente."],
        ["ACE-05", "HU-05: Atención y finalización de cita por el barbero", "Barbero", "DADO que el barbero inicia sesión y abre Gestionar citas, CUANDO localiza la cita pendiente y pulsa el botón Completar, ENTONCES el estado de la cita cambia inmediatamente a Completada en la tabla."],
        ["ACE-06", "HU-06: Cancelación de cita y consulta en el historial", "Cliente", "DADO que el cliente tiene una cita activa en Mis citas, CUANDO pulsa el botón Cancelar y confirma el diálogo, ENTONCES la cita pasa a estado Cancelada, libera el turno y se muestra como Cancelada en la sección Historial."],
      ],
      { size: TAM_10PT, colWidthsPct: [11, 24, 13, 52] },
    ),
    espacio(120),

    subtitulo("2.6.2. Ejecución y Evaluación de la Prueba de Aceptación"),
    p(
      "La suite de aceptación se ejecutó sobre Chromium conectado al servidor Vite (puerto 5173) y a la API StyleUp (puerto 3002), obteniendo un 100 % de casos aprobados (6 de 6):",
    ),
    tablaAzul(
      ["ID Caso", "Historia Evaluada", "Duración", "Resultado Obtenido", "Decisión"],
      [
        ["ACE-01", "HU-01: Login Superadmin, visualización de métricas y creación de barbero", "1,7 s", "Panel de métricas cargado y barbero Mateo Barber creado con éxito", "ACEPTADO"],
        ["ACE-02", "HU-02: Login Barbero y registro de horario semanal completo", "1,7 s", "7 días laborales activados y mensaje 'Horario actualizado correctamente'", "ACEPTADO"],
        ["ACE-03", "HU-03: Registro de cliente Valentina Gómez e ingreso automático", "1,2 s", "Cuenta creada, redirección a /dashboard y perfil visible en sidebar", "ACEPTADO"],
        ["ACE-04", "HU-04: Agendamiento de cita a las 10:00 y listado en Mis citas", "6,8 s", "Alerta '¡Cita reservada con éxito!' y fila en estado Pendiente", "ACEPTADO"],
        ["ACE-05", "HU-05: Barbero marca la cita agendada como Completada", "1,2 s", "Badge de la cita cambia a estado Completada en Gestionar citas", "ACEPTADO"],
        ["ACE-06", "HU-06: Cliente cancela una cita activa y verifica su Historial", "2,5 s", "Cita cancelada correctamente y listada en Historial como Cancelada", "ACEPTADO"],
      ],
      { size: TAM_10PT, colWidthsPct: [11, 33, 10, 34, 12] },
    ),
    ...imagen(join(E, "ACE-01-admin-metricas.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-01 (parte 1): Ingreso del Superadministrador al panel de Métricas y reportes (/admin)." }),
    ...imagen(join(E, "ACE-01-barbero-creado.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-01 (parte 2): Registro exitoso de un nuevo barbero desde el panel del Superadministrador." }),
    ...imagen(join(E, "ACE-02-barbero-horario.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-02: El barbero inicia sesión, activa sus franjas semanales de atención y guarda su horario." }),
    ...imagen(join(E, "ACE-03-cliente-registrado.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-03: Nuevo cliente registrado desde /register ingresa automáticamente a su panel personal (/dashboard)." }),
    ...imagen(join(E, "ACE-04-cita-reservada.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-04 (parte 1): Confirmación inmediata al agendar una nueva cita seleccionando especialidad, fecha, barbero y hora." }),
    ...imagen(join(E, "ACE-04-mis-citas.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-04 (parte 2): La cita recién agendada aparece en el panel 'Mis citas' del cliente con estado Pendiente." }),
    ...imagen(join(E, "ACE-05-cita-completada-barbero.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-05: El barbero gestiona la cita desde su panel y actualiza su estado a Completada." }),
    ...imagen(join(E, "ACE-06-cita-cancelada-historial.png"), { anchoPx: 442, centrado: true, leyenda: "Evidencia ACE-06: El cliente cancela una cita activa y verifica el registro en estado Cancelada dentro de su Historial." }),

    // =========================================================================
    // 2.7 CONCLUSIONES DE LA UNIDAD DE PRUEBAS
    // =========================================================================
    titulo("2.7. CONCLUSIONES UNIDAD DE PRUEBAS"),
    p(
      "El proceso integral de diseño, automatización, ejecución y evaluación de pruebas sobre el sistema StyleUp permitió verificar con evidencia cuantitativa y visual el comportamiento de todos sus módulos y atributos de calidad:",
    ),
    tablaAzul(
      ["Sección / Nivel de Prueba", "Herramientas Utilizadas", "Volumen de Prueba", "Resultado Cuantitativo Clave", "Dictamen"],
      [
        ["2.4.1 Integración Incremental", "Vitest + Supertest + SQLite", "48 casos (7 niveles)", "48 / 48 aprobados (100 %)", "Cumple"],
        ["2.4.2 Integración por Hilos", "Vitest + Supertest", "23 pasos (4 hilos)", "23 / 23 aprobados (100 %) · Cobertura 90,17 %", "Cumple"],
        ["2.5.1 Seguridad", "Supertest + OWASP ZAP + npm audit", "28 casos API + 68 reglas ZAP", "16/28 casos API y 62/68 reglas ZAP OK · 7 hallazgos documentados", "Con observaciones"],
        ["2.5.2 Rendimiento", "Grafana k6 (Docker)", "96 671 peticiones (3 perfiles)", "Carga 55 VUs: p(95)=82,6 ms · Estrés 300 VUs: 393,9 req/s", "Sobresaliente"],
        ["2.5.3 Usabilidad", "@axe-core/playwright + Nielsen + SUS", "7 pruebas + 10 heurísticas", "Heurísticas 92,5/100 · SUS 95,0/100 (A+) · Home 0 violaciones WCAG", "Cumple"],
        ["2.5.4 Portabilidad", "Playwright (5 perfiles) + Builds", "10 pruebas E2E + 2 builds", "10 / 10 compatibles (Chrome, Firefox, iPhone 13, Pixel 7, iPad)", "Cumple"],
        ["2.5.5 Fiabilidad", "k6 Soak + Vitest Concurrencia", "6 097 reqs Soak + 11 casos", "Disponibilidad 99,95 % · 0 dobles reservas · 4 errores 500 documentados", "Cumple con obs."],
        ["2.5.6 Mantenibilidad", "Analizador McCabe/SEI + jscpd + tsc", "84 archivos (7 304 SLOC)", "0 errores TS · CC media 1,15/fn · Duplicación 5,30 % · Cobertura 90,17 %", "Cumple"],
        ["2.6 Pruebas de Aceptación", "Playwright E2E + Gherkin", "6 historias de usuario", "6 / 6 historias de usuario aceptadas (100 %) con evidencias", "Aceptado"],
      ],
      { size: TAM_10PT },
    ),
    espacio(80),
    vineta([
      { t: "Pruebas Unitarias e Integración: ", b: true },
      {
        t: "Las pruebas de caja blanca y caja negra permitieron validar las restricciones de entrada en login y reservas, mientras que las 71 pruebas de integración (incrementales y basadas en hilos) alcanzaron un 100 % de éxito y un 90,17 % de cobertura de líneas en el backend.",
      },
    ]),
    vineta([
      { t: "Pruebas de Sistemas: ", b: true },
      {
        t: "Grafana k6 demostró una latencia mediana de 4,13 ms y un p95 de 82,60 ms bajo carga normal (55 VUs), escalando hasta 300 usuarios concurrentes (393,94 req/s) sin caídas. Playwright confirmó la portabilidad en motores Chromium y Firefox Gecko y dispositivos móviles, con 95,0/100 en la escala SUS, mientras que las suites de seguridad y fiabilidad revelaron oportunidades concretas de endurecimiento (middlewares auth/RBAC en rutas puntuales, helmet y express-rate-limit).",
      },
    ]),
    vineta([
      { t: "Pruebas de Aceptación: ", b: true },
      {
        t: "Las 6 historias de usuario automatizadas en formato Gherkin fueron aceptadas al 100 %, comprobando de extremo a extremo la operación real de los tres roles del negocio (Cliente, Barbero y Superadministrador).",
      },
    ]),
    saltoPagina(),
  ];
}
