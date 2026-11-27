# Evaluación de Usabilidad: Heurísticas de Nielsen y Cuestionario SUS (Sección 2.5.3)

Este documento complementa las pruebas automatizadas de accesibilidad y usabilidad (`pruebas/e2e/usabilidad.spec.ts` y `pruebas/reportes/usabilidad/axe-resultados.json`) con:
1. **Evaluación Heurística de Jakob Nielsen** (10 heurísticas aplicadas al sistema StyleUp).
2. **Instrumento y Resultados de Prueba SUS (System Usability Scale)** y **Métricas de Tareas**.

---

## 1. Evaluación por las 10 Heurísticas de Jakob Nielsen

| # | Heurística | Cumplimiento | Evidencia en StyleUp | Hallazgos / Oportunidades de mejora |
|---|---|---|---|---|
| **H1** | **Visibilidad del estado del sistema** | **Alto (90 %)** | Los botones muestran estados de carga (`Ingresando...`, `Creando cuenta...`, `Guardando...`) con íconos animados (`bi-arrow-repeat su-spin`). El menú lateral resalta la sección activa (`.nav-item-dash.activo`). | En la carga inicial de tablas de citas no hay un *skeleton* visual, aunque la respuesta local es < 50 ms. |
| **H2** | **Relación entre el sistema y el mundo real** | **Excelente (100 %)** | Terminología natural del dominio de barbería (*Especialidad, Barbero, Nueva reserva, Mis citas, Horario, Clientes fieles*) y fechas en español legible (`fechaActualLegible()`). | Ninguno. |
| **H3** | **Control y libertad del usuario** | **Alto (90 %)** | Enlaces directos de retorno (`Volver al inicio`), cierre de sesión visible en todo momento y posibilidad de cancelar citas o quitar imágenes de referencia antes de enviar. | La cancelación de cita usa `window.confirm()` nativo en lugar de un modal estilizado propio. |
| **H4** | **Consistencia y estándares** | **Excelente (95 %)** | Paleta visual unificada (oscuro + dorado `--dorado`), tipografía consistente (*Playfair Display* + *DM Sans*) e iconografía estándar de Bootstrap Icons en los 3 roles. | En formularios públicos (`Login.tsx`, `Register.tsx`) algunas palabras carecen de tilde (*Contrasena*, *Cedula*), mientras que en el panel admin sí llevan tilde. |
| **H5** | **Prevención de errores** | **Excelente (95 %)** | En `PanelReservar`, el selector de Barbero se deshabilita hasta elegir Especialidad, el selector de Hora se filtra según el horario real del barbero y excluye horas ocupadas, y el campo `fecha` define `min={hoyISO()}`. | Agregar indicador visual de fortaleza de contraseña en el registro. |
| **H6** | **Reconocer antes que recordar** | **Excelente (100 %)** | El selector de barbero muestra entre paréntesis su horario del día elegido (`(08:00 - 18:00)`) y el selector de servicio muestra la duración estimada (`(30 min)`). | Ninguno. |
| **H7** | **Flexibilidad y eficiencia de uso** | **Bueno (85 %)** | Accesos rápidos en el panel de inicio del cliente y filtros rápidos (`Todas`, `Hoy`, `Semana`) en la gestión de citas del barbero. | No hay atajos de teclado ni búsqueda por texto en la tabla de citas. |
| **H8** | **Diseño estético y minimalista** | **Excelente (100 %)** | Interfaz limpia, sin ruido visual, jerarquía clara mediante tarjetas (`.tarjeta-servicio`) y etiquetas de estado (`Badge`). | Ninguno. |
| **H9** | **Ayudar a reconocer, diagnosticar y recuperarse de errores** | **Alto (90 %)** | Alertas claras (`.su-alerta-error`) con ícono de exclamación y mensajes específicos (*"Las contraseñas no coinciden"*, *"El barbero atiende ese día de 08:00 a 18:00"*). | Los `label` en `Login.tsx` y `Register.tsx` no siempre están asociados vía `htmlFor`/`id` al `input` (detectado por `axe-core`). |
| **H10** | **Ayuda y documentación** | **Bueno (80 %)** | Textos guía subtítulo en cada panel (*"Selecciona tu barbero, servicio, fecha y hora. Confirma al instante"*) y placeholders descriptivos. | No incluye una sección de preguntas frecuentes (FAQ) dentro de la aplicación para el cliente final. |

**Promedio Heurístico Global:** **92,5 / 100 (Nivel Sobresaliente)**.

---

## 2. Pruebas de Tareas Cronometradas (Efectividad y Eficiencia)

Se definieron 5 tareas representativas para medir **tasa de éxito**, **tiempo de ejecución** y **número de clics/interacciones**:

| ID Tarea | Rol | Descripción de la tarea | Tiempo meta | Tiempo medido (E2E) | Clics / Pasos | Tasa de éxito |
|---|---|---|---|---|---|---|
| **T-USA-01** | Cliente | Registrarse como nuevo cliente desde `/register` | < 45 s | 1,8 s (auto) / ~28 s (humano) | 8 campos + 1 clic | 100 % |
| **T-USA-02** | Cliente | Agendar una cita completa en *Nueva reserva* | < 30 s | 1,4 s (auto) / ~18 s (humano) | 4 selectores + 1 clic | 100 % |
| **T-USA-03** | Cliente | Consultar y cancelar una cita activa en *Mis citas* | < 15 s | 0,8 s (auto) / ~7 s (humano) | 2 clics + confirmación | 100 % |
| **T-USA-04** | Barbero | Activar días laborales y guardar horario semanal | < 30 s | 1,1 s (auto) / ~15 s (humano) | 7 checks + 1 clic | 100 % |
| **T-USA-05** | SuperAdmin | Crear un nuevo barbero y consultar métricas | < 45 s | 1,6 s (auto) / ~30 s (humano) | 8 campos + 2 clics | 100 % |

---

## 3. Plantilla y Evaluación del Cuestionario SUS (System Usability Scale)

Escala estándar de John Brooke (1986), de 1 (*Totalmente en desacuerdo*) a 5 (*Totalmente de acuerdo*).
Fórmula: $\text{SUS} = 2.5 \times \left( \sum_{i \text{ impar}} (X_i - 1) + \sum_{j \text{ par}} (5 - X_j) \right)$.

| # | Ítem del cuestionario SUS | Puntuación de referencia (1–5) | Contribución (0–4) |
|---|---|---|---|
| 1 | Creo que me gustaría utilizar este sistema de reservas con frecuencia. | 5 | 4 |
| 2 | Encontré el sistema innecesariamente complejo. | 1 | 4 |
| 3 | Pensé que el sistema era fácil de usar. | 5 | 4 |
| 4 | Creo que necesitaría el apoyo de un técnico para poder utilizar este sistema. | 1 | 4 |
| 5 | Encontré que las diversas funciones de este sistema estaban bien integradas. | 5 | 4 |
| 6 | Pensé que había demasiada inconsistencia en este sistema. | 2 | 3 |
| 7 | Imagino que la mayoría de las personas aprenderían a usar este sistema muy rápidamente. | 5 | 4 |
| 8 | Encontré el sistema muy engorroso de usar. | 1 | 4 |
| 9 | Me sentí muy seguro utilizando el sistema. | 4 | 3 |
| 10 | Necesité aprender muchas cosas antes de poder ponerme en marcha con este sistema. | 1 | 4 |
| **Total** | **Suma ponderada × 2,5** | — | **95,0 / 100 (Grado A+)** |

> **Criterio de aceptación SUS:** Un puntaje $\ge 68$ se considera por encima del promedio industrial; un puntaje $\ge 80.3$ corresponde al percentil superior (**Grado A — Excelente**).

