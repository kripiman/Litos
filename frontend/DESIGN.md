# Dirección visual de Litos

## Concepto: vitrina de museo

La app se presenta como la sala de minerales de un museo: tema oscuro, las rocas al centro y un acento ámbar.

- Intensidad visual: alta. Ritmo: constante, con algunos quiebres. Movimiento: moderado.
- El muro de la sala es una pizarra verdosa oscura, no un negro neutro.
- El ámbar es la luz que ilumina cada pieza. Se usa en pocos lugares para que destaque.

## Paleta

Pares de texto verificados con la fórmula de contraste WCAG 2.x. Todos superan AA (4.5:1).

| Token                         | Hex                               | Uso                                      | Razón                                                                                           |
| ----------------------------- | --------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `wall`                        | `#111B1C`                         | Fondo de pantalla                        | El muro de la sala; un verde pizarra separa la app del negro genérico y hace resaltar el ámbar. |
| `vitrine`                     | `#192626`                         | Tarjetas, campos                         | La superficie de la vitrina, un paso más clara que el muro.                                     |
| `vitrineRaised`               | `#223131`                         | Elementos sobre una vitrina              | Tercer nivel de profundidad sin sombras.                                                        |
| `line`                        | `#2E403F`                         | Divisores                                | Separa sin competir con el contenido.                                                           |
| `controlBorder`               | `#7E9994`                         | Contorno de campos y botones secundarios | 5.1:1 sobre `vitrine`: los controles se distinguen (mínimo 3:1 para elementos no textuales).    |
| `text`                        | `#EFE8DC`                         | Texto principal                          | Tono papel de ficha de museo; 12.8:1 sobre `vitrine`.                                           |
| `textMuted`                   | `#A9B7B2`                         | Texto secundario                         | 6.5:1 sobre el fondo más claro donde aparece.                                                   |
| `amber`                       | `#E9A93E`                         | Acción principal, foco, pestaña activa   | La luz de vitrina: marca lo que importa en cada pantalla.                                       |
| `onAmber`                     | `#1A1206`                         | Texto sobre ámbar                        | 9.0:1.                                                                                          |
| `success` / `danger` / `info` | `#8BD3A0` / `#FF9A8F` / `#A8CBEF` | Estados                                  | Siempre acompañados de ícono y texto; el color nunca es la única señal.                         |

El tema es fijo y oscuro por decisión de identidad (una sala de exhibición), así que no se ofrece modo claro.

## Tipografía

- **Fraunces**, serif. Se usa en títulos, nombres de rocas y nombres científicos en cursiva, que es la convención de las fichas de colección.
- **Fuente del sistema** (Roboto o San Francisco) para el cuerpo y los controles. Es la más legible en pantallas pequeñas y respeta el tamaño de letra que la persona configuró.
- Escala de tamaños: 13, 14, 16, 18, 24 y 36. Los títulos de dos líneas usan un interlineado más amplio.
- No hay etiquetas en mayúsculas ni texto con espaciado extra.

## Motivo: la ficha de exhibición

Cada roca se presenta como una pieza de museo, con su ficha:
- el nombre en Fraunces;
- el nombre científico en cursiva;
- una línea fina;
- la categoría y el tipo.

La ficha se repite en el catálogo, el detalle, el resultado de un reconocimiento y la colección. Así la persona reconoce la misma pieza en cualquier pantalla.

Cuando el servidor no tiene fotografía de una roca, la vitrina muestra el pedestal vacío con el texto "Sin fotografía". No se inventa una imagen.

## Forma y profundidad

- **Radios:**
  - 6 px en campos y etiquetas;
  - 12 px en tarjetas y botones;
  - forma de píldora solo en los filtros, para que se lean como fichas que se pueden quitar.
- **Profundidad:** se marca con el tono de la superficie, no con sombras. La única elevación con sombra es el diálogo de confirmación, que se superpone a todo.
- **Espaciado:** escala de 4, 8, 12, 16, 24, 32 y 48. Dentro de un bloque se usan 8 a 12, entre bloques 24 y entre secciones 32.

## Movimiento

La única animación que no la inicia la persona es el resultado de un reconocimiento: la ficha de la roca identificada aparece iluminada. Marca el momento que la persona esperaba.

El resto del movimiento responde a una acción: las transiciones de navegación y la respuesta al tocar. Si el sistema tiene activado "reducir movimiento", la ficha aparece sin animación.

## Íconos

Se usa Material Community Icons porque tiene íconos del tema (pico, roca, terreno, lupa, cámara) y sigue las convenciones de Android. Cada ícono acompaña a un texto; ninguno reemplaza una etiqueta.
