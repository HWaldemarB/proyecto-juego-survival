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
- Monturas v1: caballo zaino del establo de Puerto Alba y caballo salvaje / camello capturados (ver «Monturas v1»). El establo de Ramón (Caballeriza El Herradero) está en tierra firme al oeste de Puerto Alba, con un corral decorativo al lado (cerco de madera, piso de tierra con paja, comedero y tres caballos: zaino, tordo y alazán)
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
- **Niveles fijos por especie y fauna repartida por región** (2026-12-26, `zones.js` + `fauna.js`; reemplaza al escalado por anillo): cada especie tiene un poder fijo (vida, ataque, XP): el mismo bicho es siempre igual esté donde esté, como en Tibia. Lo que cambia entre regiones es QUÉ especies aparecen. Niveles: garza, cangrejo y cardumen Nv.1; serpiente, lobo flaco, ciervo y pingüino Nv.2; jabalí Nv.3; yacaré y camello Nv.4; cabra y lobo gris Nv.5; araña gigante Nv.7; lobo negro Nv.10; oso pardo Nv.12; escorpión gigante Nv.13; orco explorador Nv.15; orco guerrero Nv.20; chamán orco Nv.22; Grommash Nv.26. Cada asentamiento tiene 3 anillos (Campiña 0–40 tiles, Campos 40–85, Frontera 85+) y las tierras salvajes (>300 km de todo pueblo) 3 escalones, cada uno con su lista de especies: Puerto Alba (Nv.1–3 → 2–5 → 3–7), Vado del Sauce (1–3 → 2–5 → 3–10), Lórien (2–7 → 5–10 → 7–12), Forja Alta (5–7 → 7–12 → 12–15), Krag-Mor (10–15 → 10–15 → 12–20) y tierras salvajes (2–7 → 5–13 → 10–20). La campiña de Puerto Alba sólo tiene garza, ciervo, serpiente, lobo flaco y jabalí (nada de orcos ni bichos de nivel alto); los campamentos orcos sólo nacen en zonas orcas o salvajes, nunca cerca de pueblos humanos/élficos/enanos. La píldora de zona muestra el rango real de especies del lugar («⚓ Campiña de Puerto Alba · Nv.1–3»), se pone roja con «⚠️ Peligro» cuando el piso de la zona supera tu nivel en 2 o el techo en 6, y verde si el techo queda 3 niveles por debajo. El nivel visible («Lobo negro Nv.10») sigue en la etiqueta sobre el bicho, la píldora de objetivo, el toast y el registro.
- **Criaturas nuevas** (2026-12-26): **lobo flaco** (Nv.2; flaco, caza solo, botín colmillo/carne/piel de lobo 35 %), **araña gigante** (Nv.7; emboscada quieta y arremetida muy rápida, seda de araña 80 %), **lobo negro** (Nv.10; manada de 7 tiles, más rápido y más detector de noche, 2 pieles de lobo y 2 colmillos), **oso pardo** (Nv.12; territorial, embiste 2 casillas, piel de oso 90 % y 3 carnes), **escorpión gigante** (Nv.13; emboscada en la arena, aguijón de escorpión 85 %), **orco explorador** (Nv.15; patrulla 4 tiles alrededor de su puesto y llama a la partida, hacha orca 12 %). Sprites 32×32 pixel art propios en las 4 direcciones, con zancada alternada en el perfil (oso, araña, escorpión) y recolor de lobo para lobo flaco y lobo negro. Botín nuevo: piel de oso, seda de araña y aguijón de escorpión (se venden a Faelar, Sylva y Lyra); Faelar enseña además **Curtir Piel de Oso** (1 piel de oso + 2 cortezas → 2 cueros endurecidos, 12 💰).
- **Ataque y defensa** (2026-12-26): ataque sin arma 5 + (nivel−1) (antes 5 + 2×nivel) y el bono del arma crece ×(1 + 0,15×(nivel−1)); XP para subir ×1,35 por nivel (antes ×1,5). Defensa por mitigación: daño recibido × def/(def+15) (cuero 11 → −42 %, placas con escudo 17 → −53 %, tope práctica ~67 % a 30). El panel de Personaje muestra el porcentaje. Guardados viejos compatibles (bichos sin nivel toman Nv.1, `xpToNext` viejo se respeta).
- **Envenenamiento** (hecho 2026-12-26, `poison.js`): la serpiente, la araña gigante y el escorpión gigante envenenan al golpear, cada uno con su nivel de veneno: **serpiente** (suave) 1 ❤️ cada 2 s durante 8 s, 50 % por mordisco; **araña gigante** (medio) 3 ❤️ cada 1,5 s durante 9 s, 75 %, y −12 % de velocidad de paso; **escorpión gigante** (fuerte) 5 ❤️ cada 1,5 s durante 12 s, 100 %, y −2 🛡️ de defensa. Un solo veneno activo: el más fuerte manda, el del mismo rango solo renueva la duración (no se acumula) y el más débil no pisa a uno más fuerte. Se ve en el HUD con una píldora verde «🧪 Veneno de escorpión · 9 s · -2 🛡️» (la barra de vida se tiñe del color del veneno), números flotantes verdes `-5 🧪`, aviso en el registro y la línea de Personaje. **Antídoto** 💊 (alquimia: 2 hongo + 2 junco + 1 bayas; receta que enseña Lyra por 8 💰; también lo venden Lyra y Sylva a 12 💰) corta cualquier veneno al instante. **Toxina de escorpión** 🧴 (1 aguijón + 1 hongo + 1 bayas; receta de Lyra 14 💰, venta 18 💰) baña el arma 60 s: cada golpe envenena a la criatura 3 ❤️ cada 2 s durante 8 s (se renueva; los ticks se ven en verde sobre el bicho y si el veneno la mata, da XP, oro y botín). La fogata **calma** el veneno (no hace daño mientras estás parado en ella, pero la duración sigue corriendo) y no lo cura; el pueblo seguro tampoco lo cura; al caer y despertar en el templo sí se cura. Guardados viejos compatibles (el veneno no se guarda).

- **Fauna y pueblo seguro** (hecho 2026-12-26, `fauna.js` + `main.js`): al morir se limpia toda la fauna (`resetFauna()`) antes de reaparecer, así el templo queda sin los bichos que te mataron y no te vuelven a atacar al salir. La fauna salvaje no nace ni camina dentro del casco urbano: se excluye la huella del pueblo (el rectángulo del plano, incluidos los huecos internos entre manzanas) al sembrar, y un bicho de afuera no puede pisar un tile del pueblo. Si alguno queda adentro, el pueblo lo expulsa: huye por las calles siguiendo el camino más corto a la salida (BFS), con aviso «😱 ¡La echan del pueblo!» y registro; si lo atacás adentro, recibe el golpe y sigue huyendo hasta salir. Los hostiles propios de Krag-Mor (pueblo orco, no seguro) siguen igual.

### Zonas exclusivas de nivel alto (hecho 2026-12-26, `endgame.js` + `fauna.js` + `spriteArt.js` + `localRenderer.js` + `main.js`)
- **Montaña de Dragones** (lat 33.0, lon 86.0, «Confines del Mundo», radio 26 tiles; se llega 10 tiles al sur): escalón después de Krag-Mor, Nv.32–42. Tres especies con sprites propios en 4 direcciones y caminata (lienzo 50/66/82 px, o sea 48×48, 64×64 y 80×80 de dibujo): Dragón de escarpa (Nv.32), Dragón de cumbres (Nv.36) y **Vaelthar, el Dragón Anciano** (Nv.42, jefe, más grande y con diseño propio). IA propia (`FAUNA_AI`: `fly`, `roar`, `breath`, `enrage`): vuelan sobre la roca de montaña, rugen, lanzan un hechizo de área de 3×3 casillas con **aviso previo en el piso** (llamarada 1.15 s, bola de fuego 1.25 s, aliento del anciano 1.35 s) que se esquiva saliendo de las casillas marcadas, y se enfurecen a baja vida (más daño y más velocidad). Botín: escama de dragón, escama anciana, garra de dragón y carne; Vaelthar suelta +120 oro.
- **Laberinto de Minotauros** (lat −18.0, lon −74.0, Desierto Árido, radio 18 tiles; se entra por el porche sur): laberinto determinista de 27×23 tiles con pasillos, encrucijadas, muros de piedra, linternas y cámara del trono al norte. 9 Minotauros (Nv.30) que embisten 3 casillas por el pasillo y persisten 12 s, y el **Rey Minotauro** (Nv.38, jefe) en la cámara. Orientación: el minimapa dibuja el laberinto y sus marcas (entrada, altar, jefe), más sendas de basalto y linternas en las encrucijadas. Recompensa única en el **Altar del Toro** (✋ Acción): +400 oro, +800 XP, Hacha del Laberinto (arma +14), Reliquia del Minotauro y 3 Pociones de Vida. Minotauros bípedos (torso humano, taparrabo, cabeza de toro con cuernos, pezuñas) con sprites propios en 4 direcciones y caminata: Minotauro en lienzo 34 px (32×32 de dibujo) y Rey Minotauro en lienzo 42 px (40×40), con corona y capa.
- **Modo de prueba inmune**: Personaje → 🧪 Pruebas → «Modo inmune (no recibís daño)», o URL `?testMode=1` / `?testMode=0`. Vive en su propia clave de localStorage (`atlas_mundo_rpg_testmode_v1`) y no toca el guardado. Con el modo activo: insignia «🛡️ MODO INMUNE» arriba, píldora de zona con «🛡️ Inmune», los golpes cuerpo a cuerpo, el veneno y los hechizos de área no restan vida (igual se ven en el registro y en textos flotantes) y se habilitan «Viajar a Montaña de Dragones», «Viajar a Laberinto de Minotauros» y «Volver al templo». Las zonas están aisladas: su fauna no sale de la zona ni se mezcla con la fauna normal, y la fauna normal no nace dentro del laberinto.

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
- Oficios separados: Recolección, Tala, Minería y Pesca; los puntos de pesca se agotan (3 intentos) y regeneran a las 6 h de juego. La acción contextual permite pescar desde la costa de los pueblos, el muelle y la orilla silvestre.
- **Oficio Textil** (2026-12-25): plantas silvestres de algodón y lino en bosques templados, praderas, sabana, costa y humedales (también alrededor de Lórien y Puerto Alba); nodos de 3 usos que se agotan y regeneran. Cadena algodón/lino → fibra (hilado) → tela (tejido) → vestiduras livianas de mago (túnica y capucha con +1 ✨ poder mágico cada una; pantalón y botas). Sylva, en el Herbario de Lórien, enseña las 8 recetas pagando. Categoría propia «🧵 Textil» en el Crafteo y oficio nuevo en el HUD.
- **Oficio Curtiembre** (2026-12-25): pieles de lobo, jabalí (80 %) y yacaré (85 %, rinde 2 cueros) más corteza de tanino que cae al talar árboles con hacha (40 % base, +5 % por nivel de Tala, tope 60 %). Cadena piel cruda + corteza → cuero curtido → cuero endurecido → armadura mediana de arquero: coleto (+4 🛡️, +1 🏹 arquería), capucha reforzada (+2 🛡️, +1 🏹), grebas (+3 🛡️) y botas (+2 🛡️); el bono de arquería solo aplica con arco y llega a +2. Faelar, en la Arquería de Lórien, enseña las 8 recetas pagando (108 💰 en total). Categoría propia «🥾 Curtiembre» en el Crafteo y oficio nuevo en el HUD.
- **Oficio Herrería pesada** (2026-12-26): fundición en el Crafteo: 2 🪨 mineral de hierro → 1 🔩 lingote de hierro (con suerte sale 1 de más, hasta 45 % según nivel de Herrería) y 1 ⛓️ hierro enano + 1 🔩 lingote → 1 ⚙️ acero enano. Armadura pesada de tanque: coraza de placas (+7 🛡️, pesa 5 ⚖️; 2 acero + 1 lingote + 2 cuero curtido + 2 tela de algodón), yelmo de placas (+4 🛡️, 2 ⚖️; 1 acero + 1 cuero + 1 tela), grebas de placas (+3 🛡️, 3 ⚖️; 1 acero + 1 lingote + 1 cuero + 1 tela) y escudo de placas (+3 🛡️, 5 ⚖️; 1 acero + 1 lingote + 1 cuero): set completo 17 🛡️ (contra 11 de cuero y 6 de textil). El peso se nota: cada punto de ⚖️ equipado resta 1 % a la cadencia de paso (tope 15 %; el set pesado da −15 %) y se muestra en el panel de Personaje. Brokk, en la Gran Forja Enana de Forja Alta (subterráneo), enseña las 6 recetas pagando (110 💰 en total). Categoría propia «⚒️ Herrería» en el Crafteo.

- **Pesca rehecha** (2026-12-26, `fishing.js` + `inventory.js` + `main.js`): cada intento es una tirada. Seis aguas (costa, mar abierto, río, lago, ciénaga, banquisa) con 16 especies propias y 4 rarezas (Común, Poco común, Raro, Épico). Primero se tira si pica: si falla (28 % con caña simple, menos con mejores cañas, cebos y nivel de Pesca) sale «No picó nada» o, 55 % de las veces, basura (alga, botella vieja, bota vieja, lata oxidada, anillo perdido). El nivel de Pesca (hasta +120 %) y las cañas/cebos multiplican el peso de las especies no comunes. Perla del Coral ocasional en costa, mar y ciénaga. 16 recetas de cocina de pescado (una por especie, + pescado asado y guiso marinero), todas en la categoría «🎣 Pesca» del Crafteo y conocidas de entrada salvo el guiso y el cebo élfico. Tres cañas: Caña de Pescar (base), Caña Reforzada (−10 % fallos, ×1.35 raros, 10 % doble) y Caña de Fibra Élfica (alcance 2 casillas, −18 % fallos, ×1.8 raros, 18 % doble), fabricables con Tala/Textil o compradas a Tomás; se cambia desde la mochila. Dos cebos consumibles: lombriz y hierbas élficas. Tomás, en el muelle de Puerto Alba, vende cañas, cebos y balsa, compra toda la pesca y la basura, y enseña 4 recetas (guiso marinero, cebo élfico, caña reforzada, caña de fibra élfica). El HUD muestra qué salió, la rareza, la caña y el cebo usados y los intentos que quedan en el punto (botón ✋/🎣 + aviso + registro).
- **Monturas v1** (2026-12-27, `mounts.js` nuevo + `fauna.js` + `towns.js` + `spriteArt.js` + `localRenderer.js` + `inventory.js` + `main.js`): establo en Puerto Alba con **Ramón el caballerizo** (NPC de mostrador con sprite pixel art propio, delantal, sombrero y farol), que vende el **Caballo zaino** (120 oro, velocidad ×1.61, el más confiable) y guarda, llama o mejora la montura activa. Dos criaturas salvajes capturables: **Caballo salvaje** (Nv.3, nueva, pradera y campos cerca de Puerto Alba; vida 30, pasivo) y **Camello errante** (ya existía). Se les baja la vida por debajo del 35 % y aparece el botón 🪢: Lazo de Cuero para el caballo salvaje (45 % base + 35 % según la vida que le falta: 71 % con la criatura al 25 %) y Cebo de Grano para el camello (50 % + 30 %), tope 95 %; si falla, la criatura se zafa, recupera ~30 % de vida y huye. Con el señuelo hace falta una Montura de Cuero en la mochila para ensillarla. Velocidades: zaino ×1.61, caballo salvaje ×1.72, camello ×1.52. Cinco ítems y recetas nuevas, todas conocidas de entrada y repetibles: Lazo de Cuero (Curtiembre: 2 cuero curtido + 1 fibra de lino), Cebo de Grano (Cocina: 2 bayas + 1 junco), Montura de Cuero (Curtiembre: 3 cuero curtido + 1 cuero endurecido), Manta de Montar (Textil: 3 tela de algodón + 1 tela de lino) y Herraduras de Hierro (Herrería: 2 lingotes de hierro). Las mejoras se instalan en Ramón y son multiplicativas: herraduras −8 %, manta −4 % (zaino con ambas ×1.83). La montura activa se ve en una píldora del HUD («🐎 Caballo zaino · Vel. ×1.61 · tocá para desmontar» o «🏠 Caballo zaino en caballeriza · tocá para llamar») y el jinete se dibuja encima en las cuatro direcciones. No se puede cabalgar en cuevas ni subterráneos, en el laberinto de minotauros, en la fortaleza orca, dentro de edificios ni sobre paredes o puertas; si viajás en barco, caravana o viaje endgame, o morís, la montura vuelve sola a la caballeriza. Botones de prueba en Personaje → 🧪 Pruebas: «🎒 Darme señuelos y montura de cuero» y «🐎 Atraer caballo salvaje agotado».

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
| Hecho | Fauna hostil en el templo al reaparecer y bichos dentro de Puerto Alba | 2026-12-26: `resetFauna()` en `handlePlayerDeath` (los chunks de fauna se cacheaban por origen relativo y quedaban montados sobre el templo); sembrado sin tiles del pueblo, guard en `canFaunaStep`, expulsión de la fauna que quedó adentro. |

---

## 3. Próximas prioridades (orden sugerido)

### A — Balance de combate y progresión (hecho 2026-12-26)
Cada especie tiene nivel fijo (el mismo bicho es siempre igual) y la dificultad sube por qué criaturas aparecen en cada región: Puerto Alba arranca con lobo flaco, serpiente y jabalí; Lórien suma araña gigante y lobo negro; Forja Alta suma oso pardo y escorpión; Krag-Mor es el escalón más alto con orcos (explorador Nv.15, guerrero Nv.20, chamán Nv.22, Grommash Nv.26). Fauna de farmeo acorde al nivel de cada pueblo en su campiña, ataque sin arma y defensa por mitigación: ver «Niveles fijos por especie y fauna repartida por región», «Criaturas nuevas» y «Ataque y defensa» en Estado actual. Pendiente para más adelante: más criaturas para llenar los escalones intermedios (por ejemplo algo Nv.8–9 y Nv.16–18), fauna propia de los biomas lejanos y revisar el costo de la magia a nivel alto.

### B — Capacidad y peso (idea del usuario, 2026-12-26)
1. **Sistema de capacidad tipo Tibia:** cada ítem pesa y la mochila tiene un límite de carga; pasarse no deja llevar más. Las armaduras pesadas pesan más y los tanques tendrían más capacidad. El peso de la armadura ya resta velocidad (tope 15 %); evaluar si la carga total también afecta el paso o solo limita.
2. **Más piezas de herrería pesada** (el usuario quiere seguir armando piezas): definir qué más entra en el set o en armas.

### C — Transporte, monturas y recorrido del mapa (monturas v1 y establo con corral hechos 2026-12-27)
**Hecho — Monturas v1** (ver «Monturas v1» en Estado actual): caballo comprado en el establo de Puerto Alba (Ramón el caballerizo), dos criaturas salvajes capturables con señuelo (caballo salvaje y camello errante), señuelos y piezas fabricables con los oficios (lazo y montura de cuero con Curtiembre, cebo de grano con Cocina, manta con Textil, herraduras con Herrería), cabalgar bastante más rápido con su indicador de velocidad, guardar y llamar la montura en la caballeriza, bloqueo en cuevas, subterráneos, laberinto, fortaleza orca y edificios, y la montura vuelve sola al establo al viajar o morir.
**Hecho — Establo reubicado y corral decorativo** (2026-12-27, `towns.js` + `spriteArt.js` + `localRenderer.js`): el establo de Ramón dejó la orilla del agua y pasó al oeste de Puerto Alba, sobre tierra firme e integrado al pueblo (edificio de piedra con techo como los demás, puerta al sur y mostrador adentro). La disposición final, de norte a sur, es: establo (filas 21..24 del plano, interior con mostrador y puerta en la fila 24), yarda de dos filas delante (25..26) con Ramón al este en (5,25) y el cobertizo, y el corral de 5×5 al sur (lx 2..6, ly 27..31) con cerco de madera, portón abierto en el norte (4,27), piso de tierra con paja, comedero y tres caballos decorativos (zaino, tordo y alazán) que cada tanto mueven la cabeza. Al oeste corre un callejón de una fila que conecta la plaza con la yarda. Los caballos del corral son decorativos, no bloquean el paso ni tocan colisiones, caravanas ni el guardado.
**Hecho — Puerta del establo y puesto de Ramón** (2026-12-27, `towns.js`): la puerta se veía bloqueada porque Ramón estaba en (3,25) y tapaba el paso de la yarda al callejón, y al chocar con él salía «Ramón (Caballerizo) atiende aquí» justo en la entrada. Ahora Ramón está en (5,25), al este de la yarda (camina lx 3..6), y la puerta, el interior y el mostrador son transitables: el mensaje solo aparece si te parás sobre Ramón. Probado con BFS del layout y caminando con el joystick.
**Hecho — Montar después de comprar** (2026-12-27, `main.js` + `mounts.js`): el diálogo de Ramón muestra el botón «🐎 Montar a … ahora» cuando la montura está afuera del establo; al tocarlo te subís al instante (cierra el diálogo, actualiza la píldora 🐎 y el registro). Los mensajes al comprar y al llamar la montura dicen explícitamente que toques ese botón o la píldora 🐎 de arriba.
**Hecho — Crecimiento de Puerto Alba compatible con establo y corral** (2026-12-27, `towns.js`): el crecimiento a tier 2 (Plaza del Mercado) y tier 3 (Capitanía del Puerto) ahora pasa por un chequeo `canGrow(x0,y0,w,h)` que solo construye si todo el bloque está libre de edificios, props y caminos existentes. La Capitanía quedó al sur de la bahía (lx 9..13, ly 20..23), lejos del establo, la yarda, el corral y el callejón oeste. Probado forzando tier 2 y tier 3 y con +30 días reales (día 61 → Puerto Comercial, día 121 → Gran Ciudad Portuaria): corral, establo y pasos intactos, todo alcanzable a pie.
**Queda pendiente:**
1. Más criaturas montables para los escalones que faltan: lobo grande o negro en el bosque de Lórien, cabra de montaña en Forja Alta, jabalí o yacaré como monturas lentas o de carga.
2. Cría y establo propio: potrillos que crezcan y se entrenen, caballeriza con varias monturas guardadas para elegir cuál sacar.
3. Monturas únicas de nivel alto (por ejemplo un dragón joven domado en la zona de Vaelthar) con vuelo que ignore el terreno, y una montura de agua para ríos y mares.
4. Herrar de verdad: herraduras instaladas por Garen en Puerto Alba o Brokk en Forja Alta en vez de desde Ramón, con costo y tiempo.
5. Estado de la montura: pienso, energía o estamina al galope y descanso en la caballeriza.
6. El mapa es enorme; las caravanas y los barcos ya existen. Pensar otras formas de viaje rápido: rutas de carreta entre ciudades, barcos con horarios, o piedras de teletransporte entre templos ya visitados.
7. Que viajar largo sea una decisión (costo, tiempo, riesgos) y no una caminata tediosa.
8. **Doma compleja estilo Tibia para monturas importantes** (idea del usuario, 2026-12-27): para las monturas que valen la pena (lobo negro, cabra de montaña, jabalí, y sobre todo las únicas de nivel alto) se puede pasar de un señuelo genérico a una doma más exigente, como en Tibia: un ítem específico por criatura (lazo, cebo o arnés propios de cada especie), varios intentos antes de lograrlo, más dificultad y quizás un estado temporal de la criatura (cansada, enfurecida). Por ahora el sistema simple con señuelos y un solo intento alcanza y gusta; la doma compleja queda como evolución para cuando haya más monturas.
### D — Base propia, cultivo y trasplante (ideas del usuario, 2026-12-26)
1. **Construir tu base** (estilo Frostborn): con ciertos materiales poder levantar una forja, un telar, un baúl o cobertizo en el mundo, y guardar cosas ahí. Definir cómo se elige el lugar, cómo se construye y cómo se vuelve a ella desde lejos (enlazarla con el transporte de la sección C).
2. **Cultivo y trasplante de plantas:** juntar semillas o plantas silvestres y poder trasplantarlas cerca de la base para armar tu propio bosque, huerto de algodón/lino o de hierbas de alquimia. Definir qué plantas se pueden trasplantar, cómo crecen y cuánto tardan.
3. Baúles y almacenamiento con capacidad (se relaciona con la sección B).
4. **Trofeos y objetos decorativos** (idea del usuario, 2026-12-26): botines tipo trofeo al estilo de las cabezas de jefe de Tibia, como la Reliquia del Minotauro. Cosas para mirar y colgar en la base: cabeza de dragón, cuernos, trofeos de jefes, y que se puedan exponer en la casa o base propia.

### E — Progresión y oficios (pesca rehecha 2026-12-26)
1. **Pesca — balance (hecho 2026-12-26, `fishing.js`):** ya no sale pescado garantizado. Cada intento tira primero si pica; si fallan todas las especies sale «No picó nada» o basura (botella, bota vieja, alga, lata, anillo) como resultado de reserva. El nivel de Pesca mejora las chances de raras y épicas. Valores y tabla de especies en `_notas_pesca.md` (fuera del repo) y en el propio `fishing.js`.
2. **Pesca — ampliar contenido (hecho 2026-12-26):** 16 especies repartidas en costa, mar abierto, río, lago, ciénaga y banquisa; 3 cañas con mecánica propia (fallos, raros, doble, alcance 2) y 2 cebos; 18 recetas en la categoría 🎣 Pesca.
3. **Pesca — punto de oficio (hecho 2026-12-26):** Tomás, en el muelle de Puerto Alba, vende cañas, cebos y balsa, compra pesca y hallazgos y enseña recetas de pesca y cocina.
4. **Pendiente para más adelante:** puestos de pesca en otros pueblos (Lórien, Forja Alta), encargos o colección de especies, y peces propios de aguas raras del interior.

### F — Próxima pasada visual (guía Pixelblog 65 de Slynyrd, Game Boy Color; idea del usuario, 2026-12-26)
1. **Techo en dos capas:** separar la fila de arriba de los techos en su propia capa para que los sprites (y los árboles) pasen por detrás y dé sensación de profundidad en Puerto Alba, Lórien y Forja Alta.
2. **Ciclo de caminata de 3 fotogramas por dirección** (uno repetido, ~200 ms por fotograma), que sirve para caminar, correr y quedar quieto; alternativa más liviana para NPCs y bichos.
3. **Árboles como objeto entero superpuesto** para variar el bosque de Lórien, y **variantes de pasto** para que no se note la repetición del tile.

### G — Contenido e historia (más adelante)
1. Capítulos 5+ de campaña, nuevos jefes de región.
2. Eventos en rutas (emboscadas a caravanas, defensa de asentamientos).
3. Micro-mazmorras más jugables dentro de minas/bocaminas.
4. Techo orco de Krag-Mor (fortaleza de madera): queda para después.

### H — Zonas exclusivas de nivel alto (hecho 2026-12-26)
1. **Montaña de dragones — HECHO.** Zona aislada en Cumbres Nevadas / Confines del Mundo (lat 33.0, lon 86.0; radio 26 tiles; se llega 10 tiles al sur de la cima). Nv.32–42, escalón después de Krag-Mor: Dragón de escarpa (Nv.32, lienzo 50 px), Dragón de cumbres (Nv.36, lienzo 66 px) y Vaelthar, el Dragón Anciano (Nv.42, jefe, lienzo 82 px, diseño propio más grande y amenazante), todos con alas desplegadas, cuello y cola largos, en 4 direcciones con ciclo de caminata (aplicado 2026-12-26 según la lámina `propuesta-endgame.html`); IA propia en `FAUNA_AI` (vuelan sobre la roca, rugen, hechizo de área 3×3 con aviso previo en el piso para esquivar, se enfurecen a baja vida); botín de escamas, garra y carne.
2. **Laberinto de minotauros — HECHO.** Laberinto real de 27×23 tiles (pasillos, encrucijadas, muros) en el Desierto Árido (lat −18.0, lon −74.0), aislado del resto. 9 Minotauros Nv.30 que embisten y persisten + Rey Minotauro Nv.38 en la cámara del trono. Orientación: minimapa con el laberinto y marcas, sendas de basalto y linternas en las encrucijadas. Recompensa única en el Altar del Toro (+400 oro, +800 XP, Hacha del Laberinto, Reliquia del Minotauro, 3 Pociones de Vida). Minotauros bípedos rediseñados (2026-12-26): torso musculoso, taparrabo, cabeza de toro con cuernos y pezuñas, lienzo 34 px; Rey Minotauro en lienzo 42 px con corona y capa; 4 direcciones con ciclo de caminata.
3. **Modo de prueba inmune — HECHO.** Personaje → 🧪 Pruebas → «Modo inmune (no recibís daño)», o `?testMode=1` / `?testMode=0`; clave aparte (`atlas_mundo_rpg_testmode_v1`), no afecta partidas normales. Con el modo activo no dañan ni los golpes, ni el veneno, ni los hechizos de área; insignia «🛡️ MODO INMUNE», viaje rápido a las dos zonas y «Volver al templo».

**Pendiente / ideas para más adelante:**
- Cuevas o interiores reales en la Montaña de Dragones (hoy es una cima abierta) y algún dragón más chico (cría de escarpa Nv.28–30) como paso previo.
- Recompensa propia de la Montaña de Dragones (botín único de Vaelthar y/o una receta que use escama anciana).
- Laberinto: segundo nivel o trampas (fosos, flechas), y pistas en el piso más explícitas si hicieran falta.
- Que el modo de prueba permita visitar también otros bichos de nivel alto (p. ej. Krag-Mor) si se pide.
- Equipo endgame para un personaje legítimo Nv.30+ (hoy el único botín de arma es el Hacha del Laberinto).

---

## 4. Qué NO es prioridad ahora
- Reescribir el motor modular vs monolito (el dual-workflow alcanza).
- Copiar UI de Tibia al pie de la letra (mantener estilo propio).
- Añadir muchos hechizos nuevos sin necesidad (el set actual alcanza para mago/druida básico).

---

## 5. Idea de sesión siguiente
Ya quedaron la nivelación por zonas, el envenenamiento y las **zonas exclusivas de nivel alto** (sección H: Montaña de Dragones, Laberinto de Minotauros y modo de prueba inmune). Seguimos por **capacidad y peso** (sistema tipo Tibia), después **más transporte y monturas**, y **base propia con trasplante de plantas**.

Cuando vuelvas, decime por cuál arrancamos.
