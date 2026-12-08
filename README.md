# Wild River (G0169)

**Genre:** Survival  
**Difficulty:** Easy  
**Core Mechanic:** Cross a river system while currents continuously change.

## How to Play

Open `index.html` directly in any modern browser (no build tools or server required).

### Controls
- **Move / Steer:** `WASD` or `Arrow Keys` (or on-screen touch controls on mobile)
- **Power Stroke Boost:** `Space` or `Shift` (short burst against strong currents/eddies)
- **Quick Restart:** `R`
- **Pause:** `P` or `Esc`
- **Mute / Unmute Sound:** `M`

## 5-Level Progression

1. **Gentle Bend** — Low-hazard warm-up sector with oscillating river currents and stationary rocks.
2. **Shifting Shoals** — Introduces sliding sandbars, pulsing stone floodgates, drifting logs, and a 45s countdown.
3. **Twin Forks** — Split river channels, pulsing gates, and swirling whirlpool eddies (50s countdown).
4. **Logjam Rapids** — Five fast current bands with timber logs that reverse direction with the live current (55s countdown).
5. **Grand Confluence** — Full river system finale combining surging cross-currents, shifting shoals, twin whirlpools, and drifting logs (65s countdown).

## Project Files
- `index.html` — Single-screen layout, HUD, and overlays
- `styles.css` — Responsive HUD, river-themed UI, and modals
- `js/audio.js` — Procedural Web Audio sound effects
- `js/levels.js` — Five-level data configuration
- `js/sprites.js` — 2D HTML5 Canvas sprite and particle renderer
- `js/game.js` — Physics, continuous current simulation, collisions, and HUD state loop
