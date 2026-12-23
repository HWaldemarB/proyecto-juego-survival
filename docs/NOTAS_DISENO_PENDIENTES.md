# Notas de Diseño y Mejoras Futuras — Atlas Mundial RPG

## Propuesta registrada (10/12/2026) — Subdivisión de Herramientas y Oficios
- La separación base entre **Recolección**, **Tala**, **Minería** y **Pesca** quedó implementada en v0.55; las reglas actuales están resumidas abajo.
- **Ideas futuras**: puesto de pesca en el muelle / Casa del Pescador de Puerto Alba y cultivos como **algodón o lino** para habilitar **Textil / Sastrería**.

## Estado implementado (21/12/2026)
- **Recolección** gana experiencia al juntar bayas, hongos, juncos, especias, ramitas y piedras sueltas; su nivel puede dar materiales extra.
- **Tala** gana experiencia al obtener madera de árboles con hacha. Recoger ramitas de un árbol sin hacha cuenta como Recolección.
- **Pesca** conserva la caña, el pescado y sus bonificaciones, pero cada tile de agua da 3 intentos; al agotarse, regenera tras 360 minutos de juego. El botón contextual usa 🎣 en el agua e informa si falta caña o el punto está agotado.
- La progresión antigua de `trades.gathering` se conserva como Recolección y solo se copia a Tala/Minería si esas disciplinas aún no existían en la partida.

## Pendiente
- Puesto de pesca en el muelle y contenido Textil / Sastrería quedan para una etapa posterior.
