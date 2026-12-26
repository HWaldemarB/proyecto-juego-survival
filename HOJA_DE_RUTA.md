# Hoja de Ruta — Atlas Mundial RPG

Documento vivo de organización. Actualizado al estado real del código (**v0.55.1+**, diciembre 2026).

**Totem jugable:** `atlas_completo.html`

**Fuente modular:** `index.html` + `css/styles.css` + módulos JavaScript en la raíz (`main.js` como entrada)
**Flujo:** cambios en módulos → sincronizar al totem para probar.

---

## 1. Estado actual (qué ya anda)

### Mundo y exploración
- Atlas procedural + sector local estilo Tibia
- Relieve / acantilados, pasos de montaña, canteras, bocaminas, minas de altura
- Equipo de escalada, balsa, abrigo contra frío
- Rutas marítimas reales (Capitán Mareo), barco anclado, caravanas
- Clima, ciclo día/noche, zoom de sector más legible (default ~1.55)

### Pueblos, facciones y economía
- Puerto Alba, Senda Silvana / Lórien, Forja Alta, Krag-Mor
- NPCs comerciales, banco, templo, reputación y diplomacia
- Recursos regionales (hierro, especias, perlas) y circuito de crafteo ampliado
- Misiones (campaña + contratos), jefe Grommash

### Combate y magia (reciente)
- Target soft (~3.5 casillas), autoataque, toggle **🔗 Seguir**
- Movimiento manual (joystick/WASD) cancela autoataque (no te arrastra al huir)
- Vara (druida) / Báculo (mago): ataque básico **siempre a distancia** (2✨)
- **Chispa Arcana** es hechizo real (no toggle de modo)
- Skills de arma = habilidades aprendidas con el arma equipada
- Barras de vida/maná con números; regeneración de maná + algunos consumibles
- **IA de fauna por especie** (2026-12-25): cada hostil tiene radio de detección con línea de vista, aggro persistente con memoria de tu última posición y vuelta a su territorio. Lobo en manada (aúlla y suma lobos cercanos, ve más de noche), serpiente en emboscada (quieta hasta 1,9 cd, muerde y se recoge), jabalí territorial (entra al radio o si lo herís, embiste recto y persiste), yacaré anfibio (lento en tierra, rápido en agua, herido se repliega al agua), orcos en campamento (guerrero llama a los suyos, chamán mantiene distancia y cura, Grommash aguanta y embiste). Fauna pasiva con huida propia (ciervo en zigzag, cangrejo se esconde, garza vuela). Avisos: «!» rojo pulsante + texto flotante + registro + postura; la fogata y los pueblos seguros los calman.

### Calidad de vida
- Recolección en tile actual + adyacentes
- HUD radial, barra de hechizos, guardado localStorage
- Oficios separados: Recolección, Tala, Minería y Pesca; los puntos de pesca se agotan y regeneran. La acción contextual permite pescar desde la costa de los pueblos.
- **Oficio Textil** (2026-12-25): plantas silvestres de algodón y lino en bosques templados, praderas, sabana, costa y humedales (también alrededor de Lórien y Puerto Alba); nodos de 3 usos que se agotan y regeneran. Cadena algodón/lino → fibra (hilado) → tela (tejido) → vestiduras livianas de mago (túnica y capucha con +1 ✨ poder mágico cada una; pantalón y botas). Sylva, en el Herbario de Lórien, enseña las 8 recetas pagando. Categoría propia «🧵 Textil» en el Crafteo y oficio nuevo en el HUD.
- **Oficio Curtiembre** (2026-12-25): pieles de lobo, jabalí (80 %) y yacaré (85 %, rinde 2 cueros) más corteza de tanino que cae al talar árboles con hacha (40 % base, +5 % por nivel de Tala, tope 60 %). Cadena piel cruda + corteza → cuero curtido → cuero endurecido → armadura mediana de arquero: coleto (+4 🛡️, +1 🏹 arquería), capucha reforzada (+2 🛡️, +1 🏹), grebas (+3 🛡️) y botas (+2 🛡️); el bono de arquería solo aplica con arco y llega a +2. Faelar, en la Arquería de Lórien, enseña las 8 recetas pagando (108 💰 en total). Categoría propia «🥾 Curtiembre» en el Crafteo y oficio nuevo en el HUD.
- **Oficio Herrería pesada** (2026-12-26): fundición en el Crafteo: 2 🪨 mineral de hierro → 1 🔩 lingote de hierro (con suerte sale 1 de más, hasta 45 % según nivel de Herrería) y 1 ⛓️ hierro enano + 1 🔩 lingote → 1 ⚙️ acero enano. Armadura pesada de tanque: coraza de placas (+7 🛡️, pesa 5 ⚖️; 2 acero + 1 lingote + 2 cuero curtido + 2 tela de algodón), yelmo de placas (+4 🛡️, 2 ⚖️; 1 acero + 1 cuero + 1 tela), grebas de placas (+3 🛡️, 3 ⚖️; 1 acero + 1 lingote + 1 cuero + 1 tela) y escudo de placas (+3 🛡️, 5 ⚖️; 1 acero + 1 lingote + 1 cuero): set completo 17 🛡️ (contra 11 de cuero y 6 de textil). El peso se nota: cada punto de ⚖️ equipado resta 1 % a la cadencia de paso (tope 15 %; el set pesado da −15 %) y se muestra en el panel de Personaje. Brokk, en la Gran Forja Enana de Forja Alta (subterráneo), enseña las 6 recetas pagando (110 💰 en total). Categoría propia «⚒️ Herrería» en el Crafteo.

---

## 2. Bugs / detalles conocidos

| Prioridad | Ítem | Notas |
|---|---|---|
| Hecho | Casa/Herrería de Garen sin puerta | Grid de Puerto Alba: pared sur del armory sin `D` → corregido |
| Baja | Hablar con NPCs “a través de la pared” | El radio de interacción no exige línea de entrada; aceptable por ahora |
| Hecho | README alineado con v0.55.1+ | Describe las dos versiones y la estructura modular del repositorio |
| Baja | `FREE_EXPLORATION_MODE = true` | Energía real opcional; definir cuándo es default |
| Hecho | Joystick “trabado” al caminar y entrar a casas | 2026-12-25: toque corto = un paso, mantener = avance continuo con demora inicial, asistencia para doblar esquinas; caravanas y fauna usan posición fraccionaria. |
| Hecho | IA de monstruos irregular | 2026-12-25: IA por especie en `fauna.js` (detección con línea de vista, aggro con memoria, vuelta a casa, avisos «!» + texto + registro). Tabla de valores en `FAUNA_AI`. |
| Hecho | Movimiento atado al input del jugador | 2026-12-25: la simulación corre aunque el jugador esté quieto; convoyes y fauna avanzan por píxel. |
| Hecho | Caravanas atravesaban casas y copas | 2026-12-25: `stepLocalConvoy` consulta `isConvoyTileBlocked` (terreno + muros, props, casas y muelle del pueblo; los barcos no entran al pueblo; en Lórien el manto de copas es pared fuera de la rejilla del pueblo, y las calles de adentro siguen transitables); al chocar rodea con tirada libre y memoria reciente, media vuelta si no hay lateral, y nace en tile libre (`findFreeTileNear`). |

---

## 3. Próximas prioridades (orden sugerido)

### A — Pulido de pueblos y usabilidad (rápido, alto impacto)
1. ~~Revisar puertas Puerto Alba~~ — Garen corregido; resto OK. Otras ciudades con puertas en edificios principales.
2. ~~Feedback de combate más claro~~ — destello al golpear/recibir daño + números más legibles (2026-12-20).
3. ~~Sangre y cadáveres temporales~~ — charco al golpear + cuerpo al matar (~4s / ~18s). Color por especie (orco más oscuro, serpiente verdosa; slimes verdes cuando existan). Cadáver del jugador al morir: pendiente (el respawn cambia de sector).
4. ~~Actualizar `README.md` al estado real~~ — alineado con v0.55.1+ (2026-12-21).
5. Más adelante: mejorar “carpitas”/puestos del crecimiento urbano (aspecto más de pueblo).

### B — Combate / magia (seguir afinando sin inflar contenido)
1. ~~Estancia de combate~~ — Ofensivo / Medio / Defensivo (botón junto al radial). Afecta daño y defensa; con escudo el defensivo rinde más (2026-12-20).
2. Balance de costos de maná del básico vs hechizos.
3. Más claridad en tooltips de arma (“ataque básico: Proyectil Arcano 2✨”).

### C — Progresión y oficios (cuando quieras más “juego largo”)
1. ~~Separar oficios~~ — Recolección para plantas/objetos sueltos, Tala para árboles y pesca con nodos limitados (2026-12-21).
2. **Pesca — balance:** confirmar la probabilidad actual de pescado crudo (parece garantizada; verificar), diseñar intentos fallidos y evaluar basura como resultado de reserva solo si fallan las tiradas de todas las especies disponibles.
3. **Pesca — ampliar contenido:** agregar más fauna pescable y distintas cañas con mecánicas propias.
4. **Pesca — punto de oficio:** puesto en el muelle (Tomás / Casa del Pescador).
5. ~~**Textil / sastrería — ruta de magos:** recolectar algodón y lino, procesarlos como fibra/tela y confeccionar túnicas y armaduras ligeras.~~ Hecho 2026-12-25 (oficio Textil completo; ver Estado actual).
6. ~~**Curtiembre — ruta de arqueros:** usar cuero como base de armadura mediana, con refuerzos textiles o metálicos.~~ Hecho 2026-12-25 (oficio Curtiembre completo; ver Estado actual).
7. ~~**Herrería — ruta de tanques:** usar metal para armaduras pesadas centradas en defensa, con correas de cuero y acolchado.~~ Hecho 2026-12-26 (oficio Herrería completo; ver Estado actual).

### D — Estética e identidad visual (para la próxima etapa visual)
1. Buscar una sensación nostálgica old-school: mundo cenital por tiles y pixel art legible.
2. Mantener identidad propia en paleta, siluetas, mapas, criaturas, nombres e interfaz.
3. Usar Tibia solo como referencia de época y sensación; no reutilizar ni copiar sus sprites, mapas o pantallas reconocibles.

### E — Contenido e historia (más adelante)
1. Capítulos 5+ de campaña, nuevos jefes de región.
2. Eventos en rutas (emboscadas a caravanas, defensa de asentamientos).
3. Micro-mazmorras más jugables dentro de minas/bocaminas.

### F — Fluidez y comportamiento (pedido del usuario, 2026-12-25)
1. ~~**Joystick:** revisar por qué anda trabado al caminar y entrar a casas.~~ Hecho 2026-12-25.
2. ~~**IA de monstruos:** agresión y ataque consistentes, y comportamientos distintos por especie.~~ Hecho 2026-12-25 (por especie: lobo, serpiente, jabalí, yacaré, orcos; pasivos huyen distinto).
3. ~~**Movimiento continuo:** caravanas, monstruos y fauna deben moverse solos aunque el jugador esté quieto.~~ Hecho 2026-12-25.
4. **Techos enanos con impronta propia** (Forja Alta): propuesta de techo tipo caverna/losa de piedra, a la altura de las copas élficas. El techo orco de Krag-Mor (fortaleza de madera) queda para después.
5. **Caballo de la caravana en 4 direcciones** (hoy solo de costado, espejado); evaluar lo mismo para el barco si se mueve en más de un rumbo.
6. **Lórien camuflada en el bosque** (idea del usuario, 2026-12-25): hoy el pueblo cae en un claro con calles verdes y tierra, sin un solo árbol alrededor. Rodearla de bosque y que los árboles crezcan de tamaño a medida que se acercan al pueblo, hasta confundirse con las copas de las casas, para que entrar a Lórien sea caminar bosque adentro y de golpe estar entre las casas.

---

## 4. Qué NO es prioridad ahora
- Reescribir el motor modular vs monolito (el dual-workflow alcanza).
- Copiar UI de Tibia al pie de la letra (mantener estilo propio).
- Añadir muchos hechizos nuevos sin necesidad (el set actual alcanza para mago/druida básico).

---

## 5. Idea de sesión siguiente
Elegir **una** de estas y cerrarla completa (módulos + totem):

1. **Pulido Puerto Alba** — puertas, entradas, que se sienta bien caminar el pueblo.
2. **Feedback de combate** — legibilidad en pelea (números, mensajes, target).
3. **Estancia de escudo** — ofensivo / medio / defensivo.
4. **Oficios** — ampliar progresión y contenido más adelante (la separación base ya está hecha).
5. **Estética e identidad visual** — definir la dirección old-school propia del mundo, los tiles y el pixel art.

Cuando vuelvas, decime cuál preferís y arrancamos por ahí.
