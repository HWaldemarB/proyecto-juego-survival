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
- **Monstruos nivelados por zona** (2026-12-26, `zones.js`): cada asentamiento tiene 3 anillos de nivel (Campiña 0–40 tiles, Campos 40–85, Frontera 85+) y las tierras salvajes (>300 km de todo pueblo) 3 escalones. Bandas: Puerto Alba 1–3 / 4–6 / 7–9, Vado del Sauce 2–4 / 5–6 / 7–8, Lórien 6–8 / 9–11 / 12–14, Forja Alta 11–13 / 14–16 / 17–19, Colmillo Gris 14–16 / 17–18 / 19–20, Krag-Mor 18–20 / 21–23 / 24–26, Pico de Hierro y Yunque Oscuro 12–14 / 15–16 / 17–18, tierras salvajes 8–10 / 11–13 / 14–16; tope Nv.30. El nivel de cada bicho sale de su tile dentro del rango. Escalado: vida +16 %/nivel, ataque +14 %/nivel, XP +50 %/nivel. Orcos de Krag-Mor fijos: guerrero Nv.20, chamán Nv.22, Grommash Nv.26 (475 vida, 54 ataque, 1215 XP). Los campamentos orcos salvajes ya no nacen en la campiña de ningún pueblo: sólo en Campos/Frontera (en Puerto Alba, Nv.7–9). Fauna de farmeo propia por zona (lobos y jabalíes, cabras en la montaña) que se mezcla en la campiña/campos de cada pueblo, y fauna en los pases de montaña de Forja Alta (elevación ≤0,64). El nombre muestra el nivel («Lobo gris Nv.3») en la píldora de objetivo, el toast, la etiqueta sobre el bicho y el registro; píldora de zona arriba a la izquierda («⚓ Campiña de Puerto Alba · Nv.1–3») que se pone roja con «⚠️ Peligro» y avisa con toast + registro al entrar a una zona de nivel mucho mayor (enfriamiento 60 s), y se pone verde en zona tranquila.
- **Ataque y defensa** (2026-12-26): ataque sin arma 5 + (nivel−1) (antes 5 + 2×nivel) y el bono del arma crece ×(1 + 0,15×(nivel−1)); XP para subir ×1,35 por nivel (antes ×1,5). Defensa por mitigación: daño recibido × def/(def+15) (cuero 11 → −42 %, placas con escudo 17 → −53 %, tope práctica ~67 % a 30). El panel de Personaje muestra el porcentaje. Guardados viejos compatibles (bichos sin nivel toman Nv.1, `xpToNext` viejo se respeta).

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

### A — Balance de combate y progresión (hecho 2026-12-26)
Nivelación por zonas, fauna de farmeo cerca de cada pueblo, ataque sin arma y defensa: ver «Monstruos nivelados por zona» y «Ataque y defensa» en Estado actual. Pendiente para más adelante: sumar fauna de farmeo propia a las tierras salvajes (hoy manda el bioma) y revisar el costo de la magia a nivel alto.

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

### F — Próxima pasada visual (guía Pixelblog 65 de Slynyrd, Game Boy Color; idea del usuario, 2026-12-26)
1. **Techo en dos capas:** separar la fila de arriba de los techos en su propia capa para que los sprites (y los árboles) pasen por detrás y dé sensación de profundidad en Puerto Alba, Lórien y Forja Alta.
2. **Ciclo de caminata de 3 fotogramas por dirección** (uno repetido, ~200 ms por fotograma), que sirve para caminar, correr y quedar quieto; alternativa más liviana para NPCs y bichos.
3. **Árboles como objeto entero superpuesto** para variar el bosque de Lórien, y **variantes de pasto** para que no se note la repetición del tile.

### G — Contenido e historia (más adelante)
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
Ya quedó la nivelación por zonas. Seguimos por **capacidad y peso** (sistema tipo Tibia), después **más transporte y monturas**, y **base propia con trasplante de plantas**.

Cuando vuelvas, decime por cuál arrancamos.
