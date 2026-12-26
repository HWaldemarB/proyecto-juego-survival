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

### Estética y mundo visual (hecho 2026-12-24/25)
- Terreno, pisos de pueblos, montañas y cumbres nevadas con relieve natural (sin efecto ladrillo)
- Árboles y vegetación nuevos (roble, haya fría, abedul, pino, pino nevado, palmera, acacia, arbustos)
- Techos con volumen: tejas y caballete en humanos, copa viva en Lórien, roca viva con musgo en Forja Alta
- Barco mercante y caravanas rediseñados; caballo de tiro y barco en 4 direcciones
- Personajes, monstruos, fauna y NPC en pixel art 32×32 con 4 direcciones y ciclo de caminata; NPCs de mostrador caminan 1–2 casillas y te miran al hablar
- Lórien camuflada en el bosque: árboles que crecen hacia el pueblo hasta fundirse con las copas (`lorienForest.js`)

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

### A — Balance de combate y progresión (pedido del usuario, 2026-12-26)
1. **Nivelar monstruos por zona:** hoy todos tienen más o menos el mismo poder; se puede matar orcos (incluido Grommash) sin arma y sin curarse. Definir bandas de nivel por región (ej. Puerto Alba y alrededores 1–20, Lórien 15–30, Krag-Mor 25–40, Forja Alta 35–50, o mezcladas) y escalar vida, ataque y XP de cada especie según su banda. Que el arma y la armadura importen de verdad.
2. **Zonas de farmeo cercanas:** que cada ciudad tenga fauna y campamentos de su nivel alrededor, para no cruzar el mundo entero para subir.
3. **Revisar ataque del jugador sin arma** (5 + 2 por nivel) y la defensa, que con 0 de armadura casi no se nota.

### B — Capacidad y peso (idea del usuario, 2026-12-26)
1. **Sistema de capacidad tipo Tibia:** cada ítem pesa y la mochila tiene un límite de carga; pasarse no deja llevar más. Las armaduras pesadas pesan más y los tanques tendrían más capacidad. El peso de la armadura ya resta velocidad (tope 15 %); evaluar si la carga total también afecta el paso o solo limita.
2. **Más piezas de herrería pesada** (el usuario quiere seguir armando piezas): definir qué más entra en el set o en armas.

### C — Transporte, monturas y recorrido del mapa (idea del usuario, 2026-12-26)
1. **Monturas** (el usuario quiere que quede anotado): caballos u otros animales que se puedan domar o comprar y cabalgar para viajar más rápido; con sprite propio y cuatro direcciones.
2. El mapa es enorme; las caravanas y los barcos ya existen. Pensar otras formas de viaje rápido: rutas de carreta entre ciudades, barcos con horarios, o piedras de teletransporte entre templos ya visitados.
3. Que viajar largo sea una decisión (costo, tiempo, riesgos) y no una caminata tediosa.

### D — Base propia, cultivo y trasplante (ideas del usuario, 2026-12-26)
1. **Construir tu base** (estilo Frostborn): con ciertos materiales poder levantar una forja, un telar, un baúl o cobertizo en el mundo, y guardar cosas ahí. Definir cómo se elige el lugar, cómo se construye y cómo se vuelve a ella desde lejos (enlazarla con el transporte de la sección C).
2. **Cultivo y trasplante de plantas:** juntar semillas o plantas silvestres y poder trasplantarlas cerca de la base para armar tu propio bosque, huerto de algodón/lino o de hierbas de alquimia. Definir qué plantas se pueden trasplantar, cómo crecen y cuánto tardan.
3. Baúles y almacenamiento con capacidad (se relaciona con la sección B).

### E — Progresión y oficios (pendiente)
1. **Pesca — balance:** confirmar la probabilidad actual de pescado crudo (parece garantizada; verificar), diseñar intentos fallidos y evaluar basura como resultado de reserva solo si fallan las tiradas de todas las especies disponibles.
2. **Pesca — ampliar contenido:** agregar más fauna pescable y distintas cañas con mecánicas propias.
3. **Pesca — punto de oficio:** puesto en el muelle (Tomás / Casa del Pescador).

### F — Contenido e historia (más adelante)
1. Capítulos 5+ de campaña, nuevos jefes de región.
2. Eventos en rutas (emboscadas a caravanas, defensa de asentamientos).
3. Micro-mazmorras más jugables dentro de minas/bocaminas.
4. Techo orco de Krag-Mor (fortaleza de madera): queda para después.

---

## 4. Qué NO es prioridad ahora
- Reescribir el motor modular vs monolito (el dual-workflow alcanza).
- Copiar UI de Tibia al pie de la letra (mantener estilo propio).
- Añadir muchos hechizos nuevos sin necesidad (el set actual alcanza para mago/druida básico).

---

## 5. Idea de sesión siguiente
Arrancamos por **nivelar los monstruos por zona** (bandas de nivel y zonas de farmeo cerca de cada ciudad). Después, **capacidad y peso**, **más transporte y monturas**, y **base propia con trasplante de plantas**.

Cuando vuelvas, decime por cuál arrancamos.
