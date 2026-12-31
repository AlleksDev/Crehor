# Auditoría de UI

Revisión del frontend tal como estaba en el commit `48d2165` y qué se hizo con cada hallazgo.
Puntaje según la escala técnica de Impeccable (0 a 4 por área).

| Área | Antes | Hallazgo principal |
|---|---|---|
| Accesibilidad | 1 | Diálogos sin foco ni Escape, botones de icono sin nombre, texto ámbar y verde de bajo contraste |
| Rendimiento | 2 | Kit de Font Awesome bloqueante y cuatro familias de Google Fonts |
| Temas | 1 | Variables a medias, color fijo repetido en casi todos los componentes, sin modo oscuro |
| Responsividad | 2 | Tablas cortadas y tablero ilegible en 390 px ("E", "D" en lugar del nombre de la materia) |
| Coherencia | 1 | El mismo banner azul en cada vista, etiquetas en mayúsculas, tarjetas idénticas, texto de relleno |
| **Total** | **7/20** | |

## Resuelto

**Bloqueaba o engañaba**
- El login mostraba texto de relleno ("tralalero…") a cualquiera que entrara.
- Profesores mostraba seis docentes inventados si la lista estaba vacía; el panel inventaba grados. Ahora hay estados vacíos.
- "Horas asignadas" y "Materias asignadas" siempre decían "-", y todos salían "Activo". Ahora se calculan de los horarios guardados.
- Grupos sin fecha mostraban "12 de Enero, 2026". Ahora dice "Sin fecha".
- El texto prometía generación "automatizada" e "inteligente". La app no genera horarios; los textos ahora dicen lo que hace.
- El segundo intento fallido de login sin servidor dejaba el botón en "Verificando…" para siempre.
- Al modificar un horario, volver a colocar una hora recién quitada marcaba choque contra el propio grupo.
- Tras un fallo de red la app se quedaba en modo local. Ahora reintenta el servidor al volver al acceso.
- Elegir primero al docente y luego la materia borraba al docente.
- La vista del docente era una tabla sin estilo.

**Gráficas**
- Especialidades usaba una escala fija de 5 (6 docentes se veían igual que 5). Ahora la escala sale de los datos.
- El porcentaje por grado ocultaba cuántos grupos había. Ahora cada recuadro es un grupo y lleva a su horario.
- Nuevas: ocupación por día y hora, y horas por docente separadas por materia.
- Paleta de materias revisada para daltonismo entre colores vecinos. Queda en la banda que exige apoyo adicional, por eso el nombre siempre acompaña al color.

## Pendiente (fuera del alcance visual)
- **API:** `POST /users` asigna `teacherId = 16` a todo registro que no sea docente, es decir, cualquiera que cree una cuenta queda como coordinación.
- **Rutas:** `/panel`, `/grupos` y las demás abren sin sesión; no hay guardas.
- **Respaldo local:** cualquier error del servidor, incluida una contraseña incorrecta, activa el modo local, y lo guardado ahí no se sincroniza después.
- Hay componentes sin uso: `header`, `grupo-card`, `profesor-line`, `container-profesores`, `vista-visualizar-materias`, `vista-visualizar-profesores`.
