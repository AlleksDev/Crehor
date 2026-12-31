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
- El tablero (`app-tablero`) responde a su contenedor: en menos de 600 px muestra un día a la vez.
- Las tablas usan `tabla--fichas` y `data-t` para leerse en móvil.
- Los diálogos usan `appDialogo` (foco, Escape, clic fuera).
- Movimiento: una sola entrada, la de las fichas en la portada. El resto solo confirma acciones.
- Al imprimir siempre sale en claro.
