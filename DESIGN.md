# Diseño de Crehor

**Idea.** El tablero semanal es la identidad. La ficha de color que se coloca en una hora aparece en el armado, en las miniaturas, en las gráficas y en la portada. Lo demás se mantiene callado.

## Color
Todos los valores viven en `src/styles.css`. Los componentes solo usan variables.

| Uso | Claro | Oscuro |
|---|---|---|
| Fondo / panel | `#edf2fb` / `#ffffff` | `#0b1a47` / `#13235a` |
| Tinta / secundaria | `#0a1b4d` / `#4c5b86` | `#eef3ff` / `#adbbe4` |
| Acción principal | azul `#042b81` | amarillo `#f5b800` |
| Selección y sección actual | amarillo `#f5b800` | amarillo `#f5b800` |
| Portada | amarillo `#f5b800` | azul `#042b81` |

- **Materias (`--c0` a `--c7`)**: el color sale del id (`ColorMateriaService`), no de la posición. De la novena en adelante el tono se repite con trama. El nombre siempre va junto al color.
- **Magnitud (`--k1` a `--k4`)**: un solo azul de menos a más. No usar colores de materia para cantidades.
- **Estados**: siempre con icono y texto.

## Tipografía
Alojada en `public/fonts`. **Gabarito** para títulos (diseñada para una plataforma educativa) y **Atkinson Hyperlegible Next** para todo lo demás (distingue bien letras y cifras parecidas).

## Reglas
- Radios: ficha 5, control 8, panel 12.
- Los títulos dicen el estado cuando se puede ("Faltan los horarios de 2 grupos"), sin etiquetas en mayúsculas encima.
- El tablero (`app-tablero`) responde a su contenedor: en menos de 560 px muestra un día a la vez.
- Las tablas usan `tabla--fichas` y `data-t` para leerse en móvil.
- Los diálogos usan `appDialogo` (foco, Escape, clic fuera).
- Las tablas y filas responden al ancho de su contenedor, no al de la pantalla.
- Navegación: riel completo desde 1101 px, compacto de 861 a 1100, barra inferior en móvil.
- Agregar (`btn--agregar`): botón con texto en escritorio, flotante abajo a la derecha en móvil.
- Al imprimir siempre sale en claro.

## Movimiento
Curvas en `styles.css`: `--ease-out` (entra y sale), `--ease-in-out` (se mueve en pantalla), `--ease-drawer` (hoja inferior).

| Qué | Cómo |
|---|---|
| Presionar un control | `scale(.97)`, 160 ms |
| Diálogo | escala .96 a 1 en 250 ms; sale en 200 ms. En teléfono es una hoja que sube en 360 ms |
| Aviso | entra en 250 ms y sale por el mismo lado en 200 ms |
| Día elegido en el tablero | un solo indicador que viaja, 220 ms |
| Ficha colocada | escala .95 a 1, 160 ms. Quitar es inmediato |
| Hora ocupada | sacudida de 4 px, 240 ms |
| Tema | fundido de 200 ms |
| Panel, primera visita | el mapa se enciende en diagonal y las barras crecen |
| Contenido de una sección | cada elemento entra 45 ms después del anterior (`appEntrada`), solo al cargar |
| Tablero de consulta y portada | las fichas caen en su lugar (`[entrada]="true"`) |
| Portada al bajar | cada figura hace lo que dice su texto (`appRevela` y las clases `a-sube`, `a-izq`, `a-der`) |

Sin animar a propósito: búsqueda, filtros y datos al recargar. Con movimiento reducido se quitan desplazamientos y escalas, y quedan los fundidos. Los estados `:hover` solo existen con puntero real.

## Carga
`app-esqueleto` tiene una estructura por tipo de pantalla. En modo local los datos son inmediatos, así que `CargaService` da 480 ms la primera vez que se abre cada sección; con servidor no agrega espera.
