# Atlas Mundial RPG

RPG personal de exploración con un atlas procedural y sectores locales, combate, inventario, misiones, pueblos, facciones, comercio, clima y navegación. El estado documentado del proyecto es **v0.55.1+**.

Los oficios distinguen **Recolección** (plantas y objetos sueltos), **Tala** (madera con hacha), **Minería** y **Pesca**. Cada tile acuático ofrece tres intentos y regenera luego de seis horas de juego. El botón contextual permite pescar desde la costa, incluso dentro de pueblos.

## Versiones jugables

- **`index.html`**: entrada de la versión modular. Usa `css/styles.css` y módulos JavaScript ES ubicados en la raíz; `main.js` es el punto de entrada.
- **`atlas_completo.html`**: versión consolidada del atlas, con la interfaz y el código reunidos en un solo archivo.

## Ejecutar la versión modular

Desde la carpeta del proyecto, levantá un servidor estático:

```bash
python3 -m http.server 8000
```

Luego abrí [http://localhost:8000/index.html](http://localhost:8000/index.html). Servir el proyecto por HTTP permite cargar correctamente los módulos JavaScript del navegador. El archivo consolidado también está disponible en [http://localhost:8000/atlas_completo.html](http://localhost:8000/atlas_completo.html).

## Estructura

- `main.js`: inicia la aplicación modular y conecta sus sistemas.
- `atlasRenderer.js`, `localRenderer.js`, `spriteArt.js`: renderizado del atlas y los sectores.
- `worldGen.js`, `biomes.js`, `elevation.js`, `hydrology.js`, `climate.js`, `weather.js`, `fauna.js`, `resources.js`: generación y simulación del mundo.
- `player.js`, `inventory.js`, `quests.js`, `factions.js`, `towns.js`, `economy.js`, `regionalTrade.js`, `caravans.js`, `seaRoutes.js`: sistemas de juego.
- `css/styles.css`: estilos de la versión modular.
- `atlas_completo.html`: versión consolidada.
- `HOJA_DE_RUTA.md` y `docs/NOTAS_DISENO_PENDIENTES.md`: planificación y notas de diseño.

La partida se guarda en el almacenamiento local del navegador.
