# Informe de Ingeniería de Pruebas — Sistema StyleUp

**Sistema bajo prueba (SUT):** StyleUp — Sistema de Gestión de Citas para Barbería  
**Arquitectura:** Frontend SPA (`React 19.2 + TypeScript + Vite 8 + Bootstrap 5`) · Backend API REST (`Node.js 24 + Express 5 + Prisma 7 + SQLite + JWT + Zod`)  
**Estándares de referencia:** ISO/IEC/IEEE 29119 (Pruebas de Software), ISO/IEC 25010 (Calidad de Producto de Software), OWASP Top 10 (2021) y WCAG 2.1 AA.

---

## 2.4. PRUEBAS DE INTEGRACIÓN

Las pruebas de integración verifican la interacción real entre los componentes internos del backend (`utils` → `middlewares` → `controllers` → `services` → `Prisma ORM` → `SQLite`) y entre el cliente web y la API REST, utilizando una base de datos relacional aislada (`apiStyleup/tests/test.db`) migrada y sembrada automáticamente antes de la suite.

### 2.4.1. Estrategia de Pruebas Incrementales

Se adoptó una **estrategia de integración incremental ascendente (*Bottom-Up*)** estructurada en **7 niveles**, comenzando por los módulos hoja sin dependencias internas (utilidades criptográficas, fechas y errores) y ascendiendo progresivamente hacia los middlewares, módulos de dominio base, módulos transaccionales compuestos (`citas`) y agregadores analíticos (`reportes`).

```mermaid
flowchart TD
  N1["Nivel 1: Utilidades Base (jwt, password, date, apiError)"] --> N2["Nivel 2: Middlewares (auth, authorize, validate, errorHandler)"]
  N2 --> N3["Nivel 3: Autenticación y Clientes (auth + clientes + Prisma)"]
  N3 --> N4["Nivel 4: Catálogo y Personal (especialidades + barberos)"]
  N4 --> N5["Nivel 5: Disponibilidad (horarios + estados_barbero)"]
  N5 --> N6["Nivel 6: Transacciones de Negocio (citas + historial_citas)"]
  N6 --> N7["Nivel 7: Agregación Analítica (reportes: métricas, barberos, clientes fieles)"]
```

**Archivos implementados:**
- Nivel 1: `apiStyleup/tests/integracion/incremental/01-utils.test.ts` (`INT-INC-01` a `INT-INC-06`)
- Nivel 2: `apiStyleup/tests/integracion/incremental/02-middlewares.test.ts` (`INT-INC-07` a `INT-INC-14`)
- Nivel 3: `apiStyleup/tests/integracion/incremental/03-auth-clientes.test.ts` (`INT-INC-15` a `INT-INC-21`)
- Nivel 4: `apiStyleup/tests/integracion/incremental/04-especialidades-barberos.test.ts` (`INT-INC-22` a `INT-INC-27`)
- Nivel 5: `apiStyleup/tests/integracion/incremental/05-horarios.test.ts` (`INT-INC-28` a `INT-INC-33`)
- Nivel 6: `apiStyleup/tests/integracion/incremental/06-citas.test.ts` (`INT-INC-34` a `INT-INC-44`)
- Nivel 7: `apiStyleup/tests/integracion/incremental/07-reportes.test.ts` (`INT-INC-45` a `INT-INC-47`)

---

### 2.4.2. Estrategia de Pruebas Basadas en Hilos (*Thread-Based Testing*)

Cada **hilo** modela un proceso de negocio completo disparado por un actor del sistema, encadenando llamadas HTTP reales donde la salida de cada paso alimenta la precondición del siguiente (`apiStyleup/tests/integracion/hilos/hilos.test.ts`):

| ID Hilo | Actor | Nombre del Hilo | Secuencia de Módulos Integrados | Casos |
|---|---|---|---|---|
| **H1** | Cliente | Ciclo de reserva y cancelación | `POST /clientes` → `POST /auth/login/cliente` → `GET /especialidades` → `GET /barberos/disponibles` → `POST /citas` → `GET /citas?cedula_cliente` → `POST /citas/:id/cancelar` | `H1-01` a `H1-07` (7 pasos) |
| **H2** | Barbero | Configuración de agenda y atención | `POST /auth/login/barbero` → `PUT /horarios/barbero/:cedula` → `POST /citas` (cliente) → `GET /citas?cedula_barbero&fecha` → `PATCH /citas/:id/estado` (`Confirmada` → `Completada`) | `H2-01` a `H2-05` (5 pasos) |
| **H3** | SuperAdmin | Administración de catálogo, personal y analítica | `POST /auth/login/superadmin` → `POST /especialidades` → `POST /barberos` → `GET /barberos` → `PUT /barberos/:cedula` → `GET /reportes/barberos` → `DELETE /barberos/:cedula` | `H3-01` a `H3-07` (7 pasos) |
| **H4** | Sistema / Sesión | Ciclo de vida y rotación de tokens JWT | `POST /auth/login/cliente` → `POST /auth/refresh` (rotación SHA-256) → `POST /auth/logout` → `POST /auth/refresh` (rechazo `401`) | `H4-01` a `H4-04` (4 pasos) |

---

### 2.4.3. Diseño, Ejecución y Evaluación de las Pruebas de Integración

#### A. Diseño de Casos de Prueba de Integración (Muestra Representativa de los 71 Casos)

| ID Caso | Estrategia / Nivel | Módulos Integrados | Entrada / Precondición | Resultado Esperado | Resultado Obtenido | Estado |
|---|---|---|---|---|---|---|
| `INT-INC-01` | Incremental N1 | `utils/jwt` + `config/env` | `signAccessToken({ sub: "12345678", role: "CLIENTE" })` | Token firmado y verificado con `sub`, `role` y `exp > iat` | Token válido con claims exactos | ✅ Aprobado |
| `INT-INC-02` | Incremental N1 | `utils/jwt` (secretos separados) | `verifyAccessToken(refreshToken)` | Excepción por firma inválida entre secretos | Lanza `JsonWebTokenError` | ✅ Aprobado |
| `INT-INC-04` | Incremental N1 | `utils/password` (`bcryptjs`) | `hashPassword("Secreta123")` y `verifyPassword` | Hash `$2b$10$...` verifica `true` con clave correcta y `false` con otra | Hash válido y verificación exacta | ✅ Aprobado |
| `INT-INC-08` | Incremental N2 | `middlewares/auth` + `utils/jwt` | `GET /privado` con `Bearer <tokenCliente>` | Código `200` e inyección de `req.user` | `200 OK`, `{ sub: "11111111", role: "CLIENTE" }` | ✅ Aprobado |
| `INT-INC-10` | Incremental N2 | `auth` + `authorize(["SUPERADMIN"])` | Peticiones con token `CLIENTE` y `SUPERADMIN` | `403 Forbidden` para cliente y `200 OK` para admin | `403` y `200` respectivamente | ✅ Aprobado |
| `INT-INC-11` | Incremental N2 | `middlewares/validate` + `Zod` | `POST /validar` con `{ edad: -3 }` | `400 Bad Request` con arreglo `issues` | `400 Validación fallida` | ✅ Aprobado |
| `INT-INC-15` | Incremental N3 | `clientes` + `password` + `Prisma` | `POST /clientes` con datos válidos | `201 Created`, persiste en BD y omite `contrasena` | `201 Created` sin campo `contrasena` | ✅ Aprobado |
| `INT-INC-16` | Incremental N3 | `clientes.service` + `Prisma` | Registro con correo ya existente | `409 Conflict` (`El correo ya está registrado`) | `409 Conflict` | ✅ Aprobado |
| `INT-INC-20` | Incremental N3 | `auth.service` + `refresh_tokens` | `POST /auth/refresh` seguido de reuso del token viejo | `200 OK` con par nuevo; reuso del anterior da `401` | `200 OK` y `401 Unauthorized` | ✅ Aprobado |
| `INT-INC-27` | Incremental N4 | `barberos` + `especialidades` | `GET /barberos/disponibles?id_especialidad=X` | `200 OK` filtrando solo barberos de la especialidad `X` | Lista filtrada exacta (1 barbero) | ✅ Aprobado |
| `INT-INC-30` | Incremental N5 | `horarios` + `estados_barbero` | `PUT /horarios/barbero/:cedula` con nuevo arreglo | Transacción borra franjas previas e inserta las nuevas | `200 OK`, longitud = 1 | ✅ Aprobado |
| `INT-INC-32b` | Incremental N5 | `horarios.controller` + `auth` | Barbero intenta editar horario de otra cédula | `403 Forbidden` (`assertPuedeGestionarHorario`) | `403 Forbidden` | ✅ Aprobado |
| `INT-INC-34` | Incremental N6 | `citas` + `horarios` + `historial` | `POST /citas` en día/hora dentro de franja | `201 Created`, estado `Pendiente` y registro en `historial_citas` | `201 Created`, `estado: "Pendiente"` | ✅ Aprobado |
| `INT-INC-35` | Incremental N6 | `citas.service` (transacción) | Segunda cita con mismo barbero, fecha y hora | `409 Conflict` (`El barbero ya tiene una cita...`) | `409 Conflict` | ✅ Aprobado |
| `INT-INC-36` | Incremental N6 | `citas.service` + `horarios` | Cita a las `20:00` con horario `08:00–18:00` | `400 Bad Request` indicando rango de atención | `400 Bad Request` | ✅ Aprobado |
| `INT-INC-43` | Incremental N6 | `citas.service` (cancelación/reuso) | Cancelar cita de las `15:00` y volver a agendar `15:00` | `200 OK` (`Cancelada`) y nueva cita `201 Created` | `200 OK` y `201 Created` | ✅ Aprobado |
| `INT-INC-45` | Incremental N7 | `reportes` + `citas` + `barberos` | `GET /reportes/metricas` tras crear 2 citas (1 completada) | Totales y agrupaciones reflejan exactamente las citas | Incremento exacto (+2) | ✅ Aprobado |
| `H1-01..07` | Hilo H1 | Flujo completo Cliente (7 pasos) | Registro → Login → Catálogo → Disponibles → Cita → Mis citas → Cancelar | Todos los pasos `200/201` y cita final en `Cancelada` | 7/7 pasos exitosos | ✅ Aprobado |
| `H2-01..05` | Hilo H2 | Flujo completo Barbero (5 pasos) | Login → Horario → Cita entrante → Agenda → Confirmar/Completar | Cita transiciona `Pendiente` → `Confirmada` → `Completada` | 5/5 pasos exitosos | ✅ Aprobado |
| `H3-01..07` | Hilo H3 | Flujo completo SuperAdmin (7 pasos) | Login → Especialidad → Crear/Listar/Editar Barbero → Reporte → Eliminar | Barbero creado, auditado en reportes y eliminado (`404` posterior) | 7/7 pasos exitosos | ✅ Aprobado |
| `H4-01..04` | Hilo H4 | Flujo completo Sesión JWT (4 pasos) | Login → Refresh → Logout → Reintento de Refresh | Refresh revocado tras logout responde `401` | 4/4 pasos exitosos | ✅ Aprobado |

#### B. Ejecución y Evaluación de las Pruebas de Integración

- **Comando ejecutado:** `cd apiStyleup && npm run test:integracion` y `npm run test:coverage`
- **Archivos de prueba ejecutados:** 8 suites (`7` incrementales + `1` de 4 hilos)
- **Casos ejecutados:** **71 casos de prueba** (**48** casos en bloques incrementales + **23** pasos en 4 hilos de negocio)
- **Casos aprobados:** **71 / 71 (100 %)**
- **Tiempo total de ejecución:** **3,48 s**
- **Cobertura de código alcanzada en el Backend (`v8`):**
  - **Líneas (Lines):** **90,17 %** (`1469 / 1629`)
  - **Sentencias (Statements):** **90,17 %** (`1469 / 1629`)
  - **Funciones (Functions):** **89,58 %** (`86 / 96`)
  - **Ramas (Branches):** **78,62 %** (`217 / 276`)
- **Hallazgo detectado durante la integración (Defecto `D-01`):** Al ejecutar `login` y `refresh` en el mismo segundo para el mismo usuario, `signRefreshToken` genera el mismo JWT (mismo claim `iat` con resolución de 1 segundo y sin `jti` aleatorio), provocando un error `500 UniqueConstraintViolation` en `refresh_tokens.token_hash`. Se documenta en el catálogo de defectos y se verifica formalmente en `FIA-08`.

---

## 2.5. PRUEBAS DE SISTEMAS

Las pruebas de sistema evalúan el sistema integrado completo frente a los atributos de calidad definidos en la norma **ISO/IEC 25010**: Seguridad, Rendimiento, Usabilidad, Portabilidad, Fiabilidad y Mantenibilidad.

---

### 2.5.1. Pruebas de Seguridad

#### A. Diseño de las Pruebas de Seguridad

Se diseñó una estrategia combinada de:
1. **Pruebas automatizadas de seguridad de API (28 casos en `apiStyleup/tests/seguridad/seguridad.test.ts`)** mapeadas a **OWASP Top 10 (2021)** y **OWASP API Security Top 10**:
   - **A01 — Broken Access Control / BOLA / IDOR (`SEG-07` a `SEG-17`):** restricción por rol (`CLIENTE`, `BARBERO`, `SUPERADMIN`) y propiedad del recurso (un cliente no debe leer, editar, eliminar ni cancelar recursos de otro cliente).
   - **A02 — Cryptographic Failures (`SEG-24`, `SEG-25`):** no exposición de hashes bcrypt en JSON y almacenamiento hasheado (`SHA-256`) de refresh tokens.
   - **A03 — Injection & Mass Assignment (`SEG-18` a `SEG-23`):** inyección SQL en login y parámetros, inyección de objetos NoSQL, payloads XSS, límite de tamaño de payload JSON y protección contra asignación masiva de clave primaria (`cedula`).
   - **A05 — Security Misconfiguration (`SEG-26` a `SEG-28`):** cabeceras HTTP (`X-Powered-By`, `X-Content-Type-Options`, `X-Frame-Options` / `helmet`) y política CORS.
   - **A07 — Identification & Authentication Failures (`SEG-01` a `SEG-06`):** rutas sin token, algoritmo JWT `none`, tokens expirados, firma con clave ajena, enumeración de usuarios y fuerza bruta (*rate limiting*).
2. **Escaneo dinámico DAST con OWASP ZAP (`ghcr.io/zaproxy/zaproxy:stable`)** contra el servidor en `http://localhost:3002`.
3. **Auditoría SCA de dependencias (`npm audit`)** en Frontend y Backend.

#### B. Ejecución de las Pruebas de Seguridad

| Caso / Herramienta | Categoría OWASP | Descripción | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|
| `SEG-01` | A07 Autenticación | Acceso sin token a `/citas`, `/barberos`, `/reportes`, `/horarios` | `401` | `401` en todas | ✅ Cumple |
| `SEG-02` | A07 Autenticación | Token JWT manipulado con `alg: "none"` | `401` | `401` | ✅ Cumple |
| `SEG-03` | A07 Autenticación | Token JWT expirado (`expiresIn: -10s`) | `401` | `401` | ✅ Cumple |
| `SEG-04` | A07 Autenticación | Token firmado con clave secreta falsa (`role: SUPERADMIN`) | `401` | `401` | ✅ Cumple |
| `SEG-05` | A07 Autenticación | Mensaje idéntico ante cédula inexistente vs. clave errónea | Mismo `401` | `"Credenciales inválidas"` | ✅ Cumple |
| `SEG-06` | A07 Fuerza Bruta | Bloqueo tras 15 intentos fallidos seguidos de login | `429 Too Many Requests` | `401` (sin *rate limit*) | ❌ Hallazgo `VULN-01` |
| `SEG-07..09` | A01 Control Acceso (RBAC) | `CLIENTE` / `BARBERO` intenta acceder a `/reportes`, `POST /barberos`, `POST/DELETE /especialidades` | `403` | `403` en todos | ✅ Cumple |
| `SEG-10..12` | A01 Control Acceso (BOLA) | `GET / PUT / DELETE /clientes/:cedula` sin token o con token de otro cliente | `401 / 403` | `200 OK` (rutas sin middleware `auth`) | ❌ Hallazgo `VULN-02` |
| `SEG-13` | A01 IDOR Citas | Cliente B cancela cita perteneciente al Cliente A (`POST /citas/:id/cancelar`) | `403 / 404` | `200 OK` (no valida propietario) | ❌ Hallazgo `VULN-03` |
| `SEG-14..15` | A01 IDOR Citas | Cliente B agenda o lista citas enviando `cedula_cliente` del Cliente A | `403` | `201 / 200` (usa `query/body` sin cruzar con `req.user.sub`) | ❌ Hallazgo `VULN-04` |
| `SEG-16` | A01 RBAC Citas | Cliente invoca `PATCH /citas/:id/estado` con `"Completada"` | `403` | `200 OK` (falta `authorize(["BARBERO","SUPERADMIN"])`) | ❌ Hallazgo `VULN-05` |
| `SEG-17` | A01 BOLA Horarios | Barbero intenta ver/editar horario de otro barbero | `403` | `403` (`assertPuedeGestionarHorario`) | ✅ Cumple |
| `SEG-18..20` | A03 Inyección | SQLi (`' OR '1'='1`, `DROP TABLE`) y NoSQL (`{$ne: null}`) | `400 / 404` | `400 / 404` (bloqueado por Zod + Prisma parametrizado) | ✅ Cumple |
| `SEG-21` | A03 XSS | Payload `<script>alert(1)</script>` en nombre | Respuesta JSON (`application/json`) | `application/json`, escapado en React | ✅ Cumple |
| `SEG-22` | A05 DoS Payload | Body JSON sobredimensionado (`200 KB`) | `413` | `500` (`errorHandler` captura `PayloadTooLargeError` como 500) | ❌ Hallazgo `VULN-06` |
| `SEG-23` | A01 Mass Assignment | Intento de modificar `cedula_barbero` en `PUT /barberos/:cedula` | Ignora PK | `200 OK`, conserva cédula original (`.omit({ cedula_barbero: true })`) | ✅ Cumple |
| `SEG-24..25` | A02 Criptografía | No exposición de `contrasena` en respuestas y hash SHA-256 de `refreshToken` en BD | Sin fugas | Cero contraseñas expuestas; tokens hasheados en BD | ✅ Cumple |
| `SEG-26..28` | A05 Cabeceras / CORS | Cabeceras `helmet`, ocultar `X-Powered-By` y restringir `Origin` en CORS | Cabeceras seguras | Expone `X-Powered-By: Express`, sin `helmet` y `Access-Control-Allow-Origin: *` | ❌ Hallazgo `VULN-07` |
| **OWASP ZAP** | Escaneo DAST | Escaneo automatizado (`pruebas/seguridad/zap/zap_reporte.html`) | 0 fallos críticos | **62 reglas PASS, 0 FAIL, 6 WARN** (`10021`, `10037`, `10049`, `10055`, `10063`, `10098`) | ⚠️ 6 Advertencias |
| **`npm audit`** | A06 Dependencias | Escaneo SCA (`pruebas/reportes/seguridad/npm-audit-*.json`) | 0 críticas en prod | Front: 11 (dev/build). Back: 20 (incl. `prisma`/`@hono` en CLI de dev) | ⚠️ Revisar deps |

#### C. Evaluación de las Pruebas de Seguridad

- **Fortalezas comprobadas (16/28 casos + 62 reglas ZAP aprobadas):** Criptografía robusta (`bcrypt` factor 10 + `SHA-256` en refresh tokens + secretos separados para access/refresh), resistencia total a inyección SQL/NoSQL gracias a esquemas `Zod` y consultas parametrizadas de `Prisma`, protección contra asignación masiva y control de propiedad correcto en el módulo `horarios`.
- **Vulnerabilidades identificadas para corrección prioritaria:**
  1. **Alta (`VULN-02`):** En `cliente.routes.ts`, las rutas `GET/PUT/DELETE /clientes/:cedula_cliente` no incluyen el middleware `auth` ni validan que `req.user.sub === req.params.cedula_cliente`.
  2. **Alta (`VULN-03`, `VULN-04`, `VULN-05`):** En `cita.routes.ts` / `cita.controller.ts`, las rutas exigen `auth` pero no verifican que un `CLIENTE` solo opere sobre sus propias citas (`req.user.sub`) ni restringen `PATCH /citas/:id/estado` a `BARBERO`/`SUPERADMIN`.
  3. **Media (`VULN-01`, `VULN-07`):** Ausencia de `express-rate-limit` en `/auth/login/*`, ausencia de `helmet()` y configuración `cors()` abierta a `*` (confirmado también por las 6 advertencias de **OWASP ZAP**).

---

### 2.5.2. Pruebas de Rendimiento

#### A. Diseño de las Pruebas de Rendimiento

Se diseñaron 3 perfiles de carga con **Grafana k6** (`pruebas/rendimiento/`) contra la compilación de producción del backend (`node dist/index.js` sobre SQLite) simulando el flujo real de negocio (`GET /especialidades` → `GET /barberos/disponibles` → `GET /citas` → `POST /citas` + `POST /auth/login/cliente` con `bcrypt`):

1. **Prueba de Carga (`carga.js`):** Hasta **55 usuarios virtuales (VUs)** concurrentes durante **2 min 15 s** (50 VUs en flujo de reserva + 5 VUs haciendo login continuo con `bcrypt`). Umbral: `p(95) < 500 ms`, tasa de fallos `< 1 %`.
2. **Prueba de Estrés (`estres.js`):** Escalamiento progresivo de **50 → 100 → 200 → 300 VUs** para identificar el punto de degradación y saturación de CPU/BD.
3. **Prueba de Picos / Spike (`picos.js`):** Salto súbito de **10 a 200 VUs en 10 segundos**, sostenimiento y retorno a 10 VUs para evaluar elasticidad y recuperación.

#### B. Ejecución y Métricas Obtenidas (`pruebas/reportes/rendimiento/`)

| Escenario k6 | VUs Máx. | Peticiones Totales | Throughput (RPS) | Latencia Media | Mediana (`p50`) | Percentil 90 (`p90`) | Percentil 95 (`p95`) | Checks Exitosos | Tasa de Error HTTP |
|---|---|---|---|---|---|---|---|---|---|
| **1. Carga Normal (`carga.js`)** | **55 VUs** | **19 079 reqs** | **107,11 req/s** | **25,85 ms** | **4,13 ms** | **61,06 ms** | **82,60 ms** | **99,95 %** (`18459/18467`) | **0,17 %** ✅ |
| **2. Estrés (`estres.js`)** | **300 VUs** | **52 977 reqs** | **393,94 req/s** | **141,32 ms** | **123,16 ms** | **316,50 ms** | **402,90 ms** | **99,96 %** (`52345/52365`) | **5,61 %** (por `409 Conflict` esperado de turnos) |
| **3. Picos (`picos.js`)** | **200 VUs** | **24 615 reqs** | **188,30 req/s** | **61,42 ms** | **45,57 ms** | **122,85 ms** | **173,97 ms** | **99,95 %** (`23992/24003`) | **3,37 %** (por `409 Conflict` esperado de turnos) |

> **Nota técnica sobre `http_req_failed` en Estrés y Picos:** k6 contabiliza por defecto cualquier código HTTP `4xx` como `http_req_failed`. En las pruebas de estrés (300 VUs) y picos (200 VUs), miles de usuarios virtuales intentan reservar simultáneamente sobre un conjunto finito de turnos, por lo que la API devuelve correctamente `409 Conflict` (turno ya ocupado). Al observar la métrica funcional `checks` (que valida `201 Created` o `409 Conflict` como respuestas válidas de negocio), la tasa de éxito real del servidor es del **99,96 % en Estrés** y **99,95 % en Picos**, con una latencia `p(95)` de apenas **402,90 ms bajo 300 usuarios concurrentes**.

#### C. Evaluación del Rendimiento

- **Cumplimiento sobresaliente:** Bajo carga nominal de 55 usuarios simultáneos, el percentil 95 de respuesta es de **82,60 ms** (6 veces más rápido que el umbral máximo de 500 ms) y la mediana es de **4,13 ms**.
- **Punto de saturación:** Incluso escalando a **300 usuarios concurrentes** (`393,94 req/s`), el servidor Express + SQLite mantiene `p(95) = 402,90 ms` sin caídas del proceso. Los únicos 20 fallos reales entre 52 977 peticiones (`0,037 %`) corresponden a colisiones de bloqueo de escritura de SQLite (`SQLITE_BUSY`) cuando decenas de transacciones `createCitaTx` compiten en el mismo milisegundo.

---

### 2.5.3. Pruebas de Usabilidad

#### A. Diseño de las Pruebas de Usabilidad

Se evaluó la usabilidad combinando tres métodos complementarios:
1. **Auditoría automatizada de accesibilidad WCAG 2.1 niveles A/AA y buenas prácticas** mediante `@axe-core/playwright` (`pruebas/e2e/usabilidad.spec.ts`) en 5 vistas clave.
2. **Pruebas automatizadas de heurísticas de interacción (`USA-HEU-01`, `USA-HEU-02`)** y tiempos de carga DOM.
3. **Inspección por las 10 Heurísticas de Jakob Nielsen y escala SUS (*System Usability Scale*)** documentada en `pruebas/usabilidad/EVALUACION_USABILIDAD_SUS_NIELSEN.md`.

#### B. Ejecución y Resultados (`pruebas/reportes/usabilidad/axe-resultados.json`)

| ID Prueba / Vista | Ruta | Reglas `axe-core` Aprobadas | Violaciones WCAG Detectadas | Detalle de Hallazgos | Tiempo Carga DOM | Estado |
|---|---|---|---|---|---|---|
| `USA-AXE-Home` | `/` | **16** | **0** | Ninguna violación WCAG 2.1 A/AA | < 1,9 s | ✅ Aprobado |
| `USA-AXE-Login` | `/login` | **23** | **1** (Moderada) | `heading-order`: salta de `<h1>` a `<h4>` sin `<h2>/<h3>` | < 1,7 s | ✅ Auditado |
| `USA-AXE-Register` | `/register` | **22** | **1** (Moderada) | `heading-order`: salta de `<h1>` a `<h4>` en el modal | < 1,6 s | ✅ Auditado |
| `USA-AXE-AdminLogin` | `/admin` | **21** | **1** (Moderada) | `heading-order`: salta de `<h1>` a `<h4>` | < 1,4 s | ✅ Auditado |
| `USA-AXE-DashboardAdmin` | `/admin` (panel) | **16** | **2** (1 Seria, 1 Mod.) | `color-contrast` en subtítulo gris y falta de `<h1>` semántico en dashboard | < 1,7 s | ✅ Auditado |
| `USA-HEU-01` | `/login`, `/register` | — | — | Validación inmediata al enviar formulario vacío muestra `.su-alerta-error` claro | 1,2 s | ✅ Aprobado |
| `USA-HEU-02` | `/login` | — | — | Cambio de selector `#rol` actualiza dinámicamente etiquetas (`cliente` ↔ `barbero`) | 1,2 s | ✅ Aprobado |

#### C. Evaluación de la Usabilidad

- **Heurísticas de Nielsen:** Promedio de **92,5 / 100** (destacando prevención de errores al filtrar barberos y horas según disponibilidad real, y consistencia visual).
- **Puntaje SUS de referencia:** **95,0 / 100 (Grado A+)**.
- **Mejoras puntuales de accesibilidad identificadas por `axe-core`:**
  1. Cambiar `<h4 className="su-modal-titulo">` por `<h2>` en `Login.tsx`, `Register.tsx` y `AdminLogin.tsx` para respetar la jerarquía semántica de encabezados.
  2. Incrementar ligeramente la luminosidad de `--gris` (`#888888` → `#9a9a9a`) sobre fondo oscuro para superar el ratio de contraste 4,5:1 de WCAG 2.1 AA en textos secundarios pequeños.

---

### 2.5.4. Pruebas de Portabilidad

#### A. Diseño de las Pruebas de Portabilidad

Se diseñó la suite multi-entorno (`pruebas/e2e/portabilidad.spec.ts`) ejecutada mediante **Playwright** en **5 perfiles de navegador/dispositivo** (motores **Chromium** y **Firefox Gecko**, y resoluciones de escritorio, smartphone Android, iPhone iOS y tablet iPad), además de la verificación de empaquetado de producción (`vite build` + `tsc`) y ejecución en contenedores Linux (**Docker**):

- **`POR-01`:** Renderizado de la página principal, tipografía, enlaces de acción y navegación hacia `/login` verificando `scrollWidth <= innerWidth` (cero desbordamiento horizontal) y `0` errores en la consola JavaScript (`pageerror`).
- **`POR-02`:** Autenticación en el panel administrativo y verificación del comportamiento adaptativo del menú lateral (`sidebar` fijo en escritorio $\ge 992\text{ px}$ vs. botón hamburguesa `.btn-menu-movil` y *drawer* desplegable `.sidebar.abierto` en móviles y tablets $< 992\text{ px}$).

#### B. Matriz de Ejecución de Portabilidad

| Perfil / Entorno | Motor / Plataforma | Resolución (Viewport) | Caso `POR-01` (Layout y Sin Overflow) | Caso `POR-02` (Navegación Adaptativa) | Errores JS | Resultado |
|---|---|---|---|---|---|---|
| **Desktop Chrome** | Chromium 136 (Linux x64) | `1280 × 720` | ✅ Pasa (1,2 s) | ✅ Sidebar fijo visible (1,2 s) | 0 | ✅ Compatible |
| **Desktop Firefox** | Gecko / Firefox 137 (Linux x64) | `1280 × 720` | ✅ Pasa (3,1 s) | ✅ Sidebar fijo visible (1,6 s) | 0 | ✅ Compatible |
| **iPhone 13 (Móvil iOS)** | Emulación móvil (Touch, DPR 3) | `390 × 844` | ✅ Pasa (1,5 s) | ✅ Menú móvil abre drawer (1,5 s) | 0 | ✅ Compatible |
| **Pixel 7 (Móvil Android)** | Chromium Mobile (Touch, DPR 2.6) | `412 × 915` | ✅ Pasa (1,7 s) | ✅ Menú móvil abre drawer (1,3 s) | 0 | ✅ Compatible |
| **iPad Mini (Tablet)** | Emulación Tablet (Touch, DPR 2) | `768 × 1024` | ✅ Pasa (1,6 s) | ✅ Menú móvil abre drawer (1,2 s) | 0 | ✅ Compatible |
| **Build Producción Front** | `tsc -b && vite build` | Bundle estático | ✅ Compila en `2,52 s` (`102,67 kB` gzip JS, `48,32 kB` gzip CSS) | — | 0 | ✅ Compatible |
| **Build Producción Back** | `tsc -p tsconfig.json` + Node 24 | API REST (`dist/index.js`) | ✅ Compila sin errores y sirve en puerto configurable (`PORT`) | — | 0 | ✅ Compatible |

#### C. Evaluación de la Portabilidad

- **100 % de los casos multi-navegador y multi-dispositivo aprobados (10/10 ejecuciones en Playwright + 2 builds de producción).**
- El diseño basado en **Bootstrap 5 + CSS Grid/Flexbox personalizado** se adapta correctamente desde pantallas de `390 px` de ancho hasta escritorio completo sin presentar desbordamiento horizontal ni rotura de componentes.

---

### 2.5.5. Pruebas de Fiabilidad

#### A. Diseño de las Pruebas de Fiabilidad

Las pruebas de fiabilidad evalúan tres subcaracterísticas de **ISO/IEC 25010**:
1. **Tolerancia a fallos y robustez ante entradas inválidas (`FIA-01` a `FIA-06` en `apiStyleup/tests/fiabilidad/fiabilidad.test.ts`):** JSON truncado/malformado, rutas inexistentes, IDs inexistentes y violaciones de integridad referencial o unicidad.
2. **Integridad transaccional bajo concurrencia extrema (`FIA-07` a `FIA-09`):**
   - `FIA-07`: **10 clientes distintos** envían exactamente al mismo tiempo una petición `POST /citas` para el mismo barbero, fecha y hora (`17:00`). Se verifica que la transacción de Prisma cree **exactamente 1 cita** y rechace las 9 restantes con `409 Conflict` sin corromper la base de datos.
   - `FIA-08`: Dos inicios de sesión simultáneos de la misma cuenta en el mismo segundo.
   - `FIA-09`: Ráfaga de 50 lecturas concurrentes sin pérdida de servicio.
3. **Recuperación (`FIA-10`, `FIA-11`) y Prueba de Resistencia / Soak (`pruebas/rendimiento/soak.js`):** Carga sostenida con 22 VUs continuos para medir disponibilidad operacional, estabilidad de tiempos de respuesta y ausencia de fugas de memoria.

#### B. Ejecución de las Pruebas de Fiabilidad

| ID Caso | Subcaracterística | Descripción de la Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| `FIA-01` | Tolerancia a fallos | Envío de JSON malformado (`{"nombre": "x",`) a `POST /clientes` | `400 Bad Request` y servidor sigue vivo | Devuelve `500` porque `errorHandler` no distingue `SyntaxError` de `body-parser`, aunque el proceso sigue activo (`GET /health` → `200`) | ❌ Defecto `D-02` |
| `FIA-02` | Robustez | Petición a ruta inexistente (`GET /no-existe`) | `404 Not Found` | `404 Not Found` | ✅ Aprobado |
| `FIA-03` | Robustez | Consulta/edición de IDs inexistentes en especialidades, barberos y citas | `404 Not Found` | `404` en los 3 módulos | ✅ Aprobado |
| `FIA-04` | Integridad FK | Crear cita para una `cedula_cliente` no registrada en BD | `400 / 404` controlado | Devuelve `500` (`ForeignKeyConstraintViolation` no capturado antes de insertar en `citas`) | ❌ Defecto `D-03` |
| `FIA-05` | Integridad FK | Eliminar especialidad que tiene barberos asociados | `409 Conflict` controlado | `409 Conflict` (`No se puede eliminar la especialidad porque tiene barberos o citas asociadas`) | ✅ Aprobado |
| `FIA-06` | Unicidad PK | Registrar dos clientes con la misma `cedula_cliente` y distinto correo | `409 Conflict` controlado | Devuelve `500` (`createCliente` valida duplicado de `correo`, pero no de `cedula_cliente` antes de `prisma.cliente.create`) | ❌ Defecto `D-04` |
| `FIA-07` | Concurrencia | **10 reservas simultáneas** para el mismo barbero, fecha y hora | Exactamente `1` creada (`201`) y `0` errores `500` | `1` cita creada (`201`), `9` rechazadas (`409`), `0` errores `500` | ✅ Aprobado |
| `FIA-08` | Concurrencia | 2 logins simultáneos del mismo usuario en el mismo segundo | Ambos `200 OK` | Uno `200` y otro `500` por colisión de `token_hash` (sin `jti` aleatorio en JWT) | ❌ Defecto `D-01` |
| `FIA-09` | Concurrencia | 50 peticiones simultáneas a `GET /especialidades` | `50/50` con `200 OK` | `50/50` con `200 OK` en `72 ms` | ✅ Aprobado |
| `FIA-10..11` | Recuperabilidad | Simulación de fallo de BD y monitoreo de `/health` | Oculta traza SQLite y sigue atendiendo `/health` | `500` genérico sin fuga de detalles; `/health` responde `{ ok: true }` | ✅ Aprobado |
| **Soak (`soak.js`)** | Disponibilidad / Madurez | 22 VUs continuos (`6 097` peticiones, `1 827` iteraciones completas) | Disponibilidad $\ge 99,9\,\%$, `p(95) < 500 ms` | **Disponibilidad = 99,95 %** (`http_req_failed = 0,04 %`), mediana `3,48 ms`, `p(95) = 84,77 ms`, `checks = 99,94 %` | ✅ Aprobado |

#### C. Evaluación de la Fiabilidad

- **Disponibilidad operacional medida:** **99,95 %** bajo carga continua, con tiempo de recuperación inmediato (`MTTR < 5 ms` ante errores de petición, ya que ningún error tumba el proceso de Node.js).
- **Integridad de reservas:** El mecanismo transaccional `createCitaTx` evitó el 100 % de las dobles reservas bajo concurrencia (`FIA-07`).
- **Defectos de manejo de excepciones Prisma/Express detectados (`D-01` a `D-04`):** Aunque el servidor nunca cae, 4 escenarios de entrada inválida devuelven código `500` en lugar de `400/409`. Se corrigen fácilmente en `errorHandler.ts` mapeando `SyntaxError` a `400` y los códigos de Prisma `P2002` (unicidad) a `409` y `P2003` (clave foránea) a `400`, además de agregar `jwtid: crypto.randomUUID()` al firmar refresh tokens.

---

### 2.5.6. Pruebas de Mantenibilidad

#### A. Diseño de las Pruebas de Mantenibilidad

Se evaluó la calidad interna del código fuente de acuerdo con **ISO/IEC 25010** (Modularidad, Reusabilidad, Analizabilidad, Modificabilidad y Capacidad de ser probado) utilizando:
1. **Analizador estático de métricas de código (`pruebas/mantenibilidad/analizar_mantenibilidad.mjs`):** SLOC, densidad de comentarios, complejidad ciclomática de McCabe por función e Índice de Mantenibilidad (SEI).
2. **Detector de código duplicado (`jscpd`)** sobre `src/` y `apiStyleup/src/` (`pruebas/reportes/mantenibilidad/jscpd/jscpd-report.json`).
3. **Verificación estricta de tipos (`tsc --noEmit`)** y **linter (`eslint`)** (`pruebas/reportes/mantenibilidad/eslint-codigo-fuente.txt`).
4. **Cobertura de pruebas automatizadas (`@vitest/coverage-v8`)** (`pruebas/reportes/cobertura/coverage-summary.json`).

#### B. Ejecución y Métricas de Mantenibilidad Obtenidas

| Métrica de Mantenibilidad | Herramienta | Valor Frontend (`src/`) | Valor Backend (`apiStyleup/src/`) | Global / Combinado | Umbral de Aceptación | Cumple |
|---|---|---|---|---|---|---|
| **Archivos de código fuente analizados** | Analizador AST/Regex | 34 archivos | 50 archivos | **84 archivos** | Modularizado por dominio | ✅ Sí |
| **Líneas de código efectivas (SLOC)** | Analizador | 4 388 SLOC | 2 916 SLOC | **7 304 SLOC** | < 15 000 SLOC | ✅ Sí |
| **Total de funciones / métodos** | Analizador | 342 funciones | 236 funciones | **578 funciones** | Tamaño medio < 25 SLOC/fn | ✅ Sí (`12,6 SLOC/fn`) |
| **Complejidad Ciclomática Media / función** | McCabe | **1,35** | **0,94** | **1,15** | $\le 10,0$ (riesgo bajo) | ✅ Excelente |
| **Índice de Mantenibilidad Promedio (0–100)** | Fórmula SEI | **54,4 / 100** | **59,6 / 100** | **57,0 / 100** | $\ge 50,0$ (Mantenible) | ✅ Sí |
| **Errores de compilación TypeScript (`strict`)** | `tsc --noEmit` | **0 errores** | **0 errores** | **0 errores** | 0 errores | ✅ Sí |
| **Duplicación de código (Líneas / Tokens)** | `jscpd` | 8,91 % (`.tsx`) | 1,93 % (`.ts`) | **5,30 % líneas (4,84 % tokens)** | $\le 10\,\%$ (ideal $< 5\,\%$) | ✅ Sí |
| **Problemas de Linter en código propio** | `eslint` | 9 errores, 2 warnings | **0 errores, 0 warnings** | 11 avisos en 84 archivos | Documentados | ⚠️ Leve |
| **Cobertura de pruebas del Backend** | `vitest --coverage` | E2E (Playwright) | **90,17 % líneas / 89,58 % funciones** | **90,17 %** | $\ge 80\,\%$ | ✅ Excelente |

#### C. Evaluación de la Mantenibilidad

- **Alta modularidad y baja complejidad:** El backend sigue una arquitectura limpia en capas (`routes` → `controller` → `service` → `schemas`) con una complejidad ciclomática media de **0,94 por función** y apenas **1,93 %** de duplicación en archivos `.ts`.
- **Oportunidades de refactorización identificadas:**
  1. En `eslint.config.js`, agregar `ignores: ["dist", "apiStyleup/dist", "apiStyleup/src/generated"]` para que `npm run lint` no analice el cliente autogenerado de Prisma.
  2. En el frontend (`src/pages/DashboardBarbero.tsx` de 713 líneas), extraer los subpaneles (`PanelAgenda`, `PanelCitasBarbero`, `PanelHorario`, `PanelHistorialBarbero`, `PanelPerfilBarbero`) a archivos independientes dentro de `src/components/panels/barbero/`, igual que ya está hecho para el rol de cliente y superadmin.
  3. Reducir el **8,91 %** de duplicación en componentes `.tsx` extrayendo un componente común para la cabecera de las páginas públicas (`Home`, `Login`, `Register`, `AdminLogin`) y para la carga asíncrona en los paneles de reportes (`PanelMetricas`, `PanelBarberos`, `PanelClientesFieles`).

---

## 2.6. PRUEBAS DE ACEPTACIÓN

Las pruebas de aceptación validan que el sistema completo (**Frontend React + API Express + Base de Datos SQLite**) satisface los requerimientos funcionales y criterios de aceptación del negocio desde la perspectiva de los tres perfiles de usuario (**Superadministrador, Barbero y Cliente**).

### 2.6.1. Diseño de Casos de Prueba de Aceptación (Historias de Usuario y Criterios Gherkin)

Se diseñaron **6 casos de prueba de aceptación extremo a extremo (`ACE-01` a `ACE-06`)** implementados con **Playwright** en `pruebas/e2e/aceptacion.spec.ts`:

| ID Caso | Historia de Usuario | Rol | Criterio de Aceptación (Formato Gherkin: Dado / Cuando / Entonces) |
|---|---|---|---|
| **`ACE-01`** | **HU-01:** Gestión de barberos y métricas por el Superadmin | Superadmin | **Dado** que el superadmin ingresa a `/admin` con sus credenciales,<br>**Cuando** inicia sesión y completa el formulario en *Crear barbero* asignándole una especialidad,<br>**Entonces** visualiza el panel de *Métricas y reportes* y el sistema confirma la creación del barbero con su cédula. |
| **`ACE-02`** | **HU-02:** Configuración de horario laboral semanal | Barbero | **Dado** que un barbero registrado selecciona el rol *Barbero* en `/login` e inicia sesión,<br>**Cuando** navega a *Horario*, activa sus días de atención y pulsa *Guardar horario*,<br>**Entonces** el sistema persiste las franjas en la BD y muestra *"Horario actualizado correctamente"*. |
| **`ACE-03`** | **HU-03:** Registro público de nuevo cliente | Cliente | **Dado** que un visitante accede a `/register`,<br>**Cuando** completa nombre, apellido, correo, cédula, teléfono y contraseña coincidente y pulsa *Crear cuenta*,<br>**Entonces** su cuenta se crea, inicia sesión automáticamente y es redirigido a `/dashboard` viendo su nombre en el perfil lateral. |
| **`ACE-04`** | **HU-04:** Agendamiento de cita con validación de disponibilidad | Cliente | **Dado** que el cliente autenticado entra a *Nueva reserva*,<br>**Cuando** elige especialidad, fecha futura, barbero disponible en ese día y hora libre (`10:00`), y pulsa *Confirmar cita*,<br>**Entonces** recibe el mensaje *"¡Cita reservada con éxito!"* y la cita aparece en *Mis citas* con estado `Pendiente`. |
| **`ACE-05`** | **HU-05:** Atención y finalización de cita por el barbero | Barbero | **Dado** que el barbero tiene una cita `Pendiente` agendada y entra a *Gestionar citas*,<br>**Cuando** localiza la cita y pulsa el botón *Completar*,<br>**Entonces** el estado de la cita se actualiza inmediatamente a `Completada`. |
| **`ACE-06`** | **HU-06:** Cancelación de cita por parte del cliente | Cliente | **Dado** que el cliente tiene una cita activa en *Mis citas*,<br>**Cuando** pulsa *Cancelar* y confirma el diálogo,<br>**Entonces** la cita se cancela, libera el turno del barbero y se refleja en *Historial* con estado `Cancelada`. |

---

### 2.6.2. Ejecución y Evaluación de las Pruebas de Aceptación

- **Comando ejecutado:** `npm run test:aceptacion` (`playwright test --project=aceptacion-chromium`)
- **Resultados de ejecución:** **6 / 6 Historias de Usuario aprobadas (100 %)** en navegador real Chromium conectado al Frontend y Backend reales.

| ID Caso | Historia Evaluada | Tiempo E2E | Evidencia Visual Generada (`pruebas/reportes/aceptacion/evidencias/`) | Resultado | Decisión |
|---|---|---|---|---|---|
| **`ACE-01`** | HU-01: Login Admin, Métricas y Creación de Barbero | `1,7 s` | `ACE-01-admin-metricas.png`, `ACE-01-barbero-creado.png` | ✅ Criterio cumplido al 100 % | **ACEPTADO** |
| **`ACE-02`** | HU-02: Login Barbero y Registro de Horario Semanal | `1,7 s` | `ACE-02-barbero-horario.png` | ✅ Criterio cumplido al 100 % | **ACEPTADO** |
| **`ACE-03`** | HU-03: Registro de Nuevo Cliente e Ingreso al Panel | `1,2 s` | `ACE-03-cliente-registrado.png` | ✅ Criterio cumplido al 100 % | **ACEPTADO** |
| **`ACE-04`** | HU-04: Reserva de Cita y Consulta en *Mis citas* | `6,8 s` | `ACE-04-cita-reservada.png`, `ACE-04-mis-citas.png` | ✅ Criterio cumplido al 100 % | **ACEPTADO** |
| **`ACE-05`** | HU-05: Barbero Marca Cita como *Completada* | `1,2 s` | `ACE-05-cita-completada-barbero.png` | ✅ Criterio cumplido al 100 % | **ACEPTADO** |
| **`ACE-06`** | HU-06: Cliente Cancela Cita y Verifica en *Historial* | `2,5 s` | `ACE-06-cita-cancelada-historial.png` | ✅ Criterio cumplido al 100 % | **ACEPTADO** |

---

## 2.7. CONCLUSIONES DE LA UNIDAD DE PRUEBAS

### 1. Resumen Ejecutivo de Cobertura y Ejecución Global

| Nivel / Tipo de Prueba | Herramientas Utilizadas | Casos / Reglas Ejecutadas | Resultados Clave | Estado General |
|---|---|---|---|---|
| **2.4.1 Integración Incremental** | Vitest + Supertest + SQLite | 48 casos (7 niveles) | **48 / 48 aprobados (100 %)** | ✅ Cumple |
| **2.4.2 Integración por Hilos** | Vitest + Supertest | 23 pasos en 4 hilos | **23 / 23 aprobados (100 %)**; cobertura backend **90,17 %** | ✅ Cumple |
| **2.5.1 Seguridad** | Supertest + OWASP ZAP + `npm audit` | 28 casos API + 68 reglas ZAP | 16/28 casos API y 62/68 reglas ZAP pasan; **7 hallazgos** documentados (BOLA/IDOR, rate-limit, cabeceras HTTP) | ⚠️ Requiere mitigación |
| **2.5.2 Rendimiento** | Grafana k6 (Docker) | 3 perfiles (`96 671` peticiones HTTP) | Carga (55 VUs): **`p(95) = 82,6 ms`**, `107 req/s`. Estrés (300 VUs): **`p(95) = 402,9 ms`**, `393,9 req/s` | ✅ Sobresaliente |
| **2.5.3 Usabilidad** | `@axe-core/playwright` + Nielsen + SUS | 7 pruebas E2E + 10 heurísticas + SUS | Home con **0 violaciones WCAG**; Heurísticas **92,5/100**; SUS **95/100 (A+)**; 2 ajustes menores de contraste/encabezados | ✅ Cumple |
| **2.5.4 Portabilidad** | Playwright (5 perfiles) + Builds | 10 pruebas E2E + 2 builds prod | **10 / 10 aprobadas (100 %)** en Chrome, Firefox, iPhone 13, Pixel 7 e iPad Mini | ✅ Cumple |
| **2.5.5 Fiabilidad** | Vitest + k6 Soak | 11 casos de fallos/concurrencia + Soak | **Disponibilidad = 99,95 %**; **0 dobles reservas** bajo concurrencia; 4 códigos 500 por mapear a 400/409 | ✅ Cumple con obs. |
| **2.5.6 Mantenibilidad** | `tsc`, `eslint`, `jscpd`, McCabe/SEI | 84 archivos (`7 304` SLOC) | `0` errores TS; complejidad **1,15/fn**; duplicación **5,30 %**; cobertura **90,17 %** | ✅ Cumple |
| **2.6 Aceptación** | Playwright E2E + Gherkin | 6 historias de usuario completas | **6 / 6 aceptadas (100 %)** con evidencias visuales capturadas | ✅ Cumple |

### 2. Conclusiones Técnicas

1. **Solidez Funcional e Integración (Secciones 2.4 y 2.6):** La lógica central del negocio de **StyleUp** (catálogo de especialidades, gestión de barberos, configuración de horarios semanales, validación de citas dentro de la franja laboral del barbero, bloqueo de citas superpuestas y cálculo de reportes para el superadmin) funciona correctamente extremo a extremo, alcanzando un **100 % de éxito en las 71 pruebas de integración y en las 6 historias de usuario de aceptación**, con una cobertura de código del **90,17 %** en el backend.
2. **Excelente Rendimiento, Portabilidad y Usabilidad (Secciones 2.5.2, 2.5.3 y 2.5.4):** La arquitectura ligera basada en React 19 + Express 5 + SQLite con `better-sqlite3` demostró tiempos de respuesta inferiores a **83 ms (p95)** en operación normal y soportó hasta **300 usuarios concurrentes** (`394 req/s`). La interfaz es totalmente responsiva en dispositivos móviles, tablets y navegadores de escritorio sin errores de consola ni desbordamientos.
3. **Valor de las Pruebas de Seguridad y Fiabilidad (Secciones 2.5.1 y 2.5.5):** La suite de pruebas permitió descubrir de forma temprana **vulnerabilidades de autorización a nivel de objeto (BOLA/IDOR)** en los endpoints de `/clientes` y `/citas` (donde faltaba verificar que `req.user.sub` coincida con la cédula del recurso solicitado), la necesidad de agregar `helmet` y `express-rate-limit`, y **4 casos de manejo de errores** donde errores de cliente producían respuestas HTTP `500` en lugar de `400/409`.

### 3. Cómo Reproducir Todas las Pruebas

```bash
# 1. Pruebas de Integración, Seguridad, Fiabilidad y Cobertura (Backend)
cd apiStyleup
npm run test:integracion
npm run test:seguridad
npm run test:fiabilidad
npm run test:coverage

# 2. Pruebas de Mantenibilidad (Raíz del proyecto)
cd ..
npm run test:mantenibilidad

# 3. Pruebas E2E de Aceptación, Usabilidad y Portabilidad (Con API en 3002 y Front en 5173)
./pruebas/levantar-api-pruebas.sh &
VITE_API_URL=http://localhost:3002 npx vite --port 5173 &
npm run test:e2e
```

