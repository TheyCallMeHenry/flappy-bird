# Flappy Bird Clone - Project Plan

## Overview
A complete Flappy Bird clone built with vanilla HTML5 Canvas, CSS, and ES6 JavaScript modules. All assets procedurally generated with 2.5D/3D visual quality. Zero external assets required.

## Architecture
- **Canvas-based rendering** at 60fps via `requestAnimationFrame`
- **ES6 modules** for full modularity
- **Web Audio API** for procedural SFX (no audio files)
- **localStorage** for high score persistence
- **Responsive design** with mobile touch support and `pointerdown` events

## Phase Plan

### Phase 1: Foundation ✅
- [x] Project directory structure (css/, js/game/, js/audio/, js/ui/, js/utils/)
- [x] Project plan & living progress tracker
- [x] `index.html` with canvas, viewport meta, touch-action defaults
- [x] `css/main.css` with responsive scaling (aspect-ratio container, mobile breakpoints)
- [x] `js/main.js` entry point (imports Game class, calls start())

### Phase 2: Core Engine ✅
- [x] `js/utils/Renderer.js` — Canvas utility helpers (round rects, gradients, shadows)
- [x] `js/game/Game.js` — Game loop (dt-capped at 50ms), 5-state machine (MENU/PLAYING/GAMEOVER/HIGHSCORES/QUIT), input binding

### Phase 3: Visual Layers ✅
- [x] `js/game/Sky.js` — 4-stop vertical gradient + 12 procedural volumetric clouds (multi-puff, radial gradients, parallax drift)
- [x] `js/game/Background.js` — 3 parallax layers: snow-capped mountains → green hills → pine/oak forests (independent scroll speeds: 0.15/0.35/0.55)
- [x] `js/game/Ground.js` — Scrolling dirt with grass strip, motion stripes, detail dots, multi-blob bush clusters

### Phase 4: Gameplay ✅
- [x] `js/game/Bird.js` — 3D-shaded bird (radial gradient body, animated wings, eye with pupil/shine, beak), smooth rotation physics (lerp-based, max 90° nose-down, -30° nose-up)
- [x] `js/game/Pipe.js` — Procedural 2.5D pipes (6-stop horizontal gradient body, rounded caps with overhang, highlight stripe), gap-based spawning
- [x] `js/game/Collision.js` — AABB hitbox detection (bird vs pipes, ground, ceiling)

### Phase 5: UI & Audio ✅
- [x] `js/audio/SFX.js` — Procedural sounds: flap (freq sweep 600→900Hz), score (880+1100Hz chime), hit (sawtooth 200→80Hz), die (3-note descending)
- [x] `js/ui/Menu.js` — Title screen with bobbing logo, 3 buttons (Start/Scores/Quit), hit flash effect
- [x] `js/ui/Score.js` — Large centered score display with outline + shadow
- [x] `js/ui/HighScores.js` — Top-10 persistent scores via localStorage

### Phase 6: Polish & Launch ✅
- [x] Mobile touch controls (`pointerdown` on canvas + dedicated touch-flap zone)
- [x] Responsive CSS scaling (max-width 432px, aspect-ratio, mobile breakpoints)
- [x] Integration testing (browser + mobile + remote friend)
- [x] Localhost server (Python `http.server`, port 37841)
- [x] Windows Firewall rule for external access
- [x] Public tunnel via localtunnel
- [x] Unified launcher (`LAUNCH.bat`)

## Bug Fixes Log

| # | Issue | Root Cause | Fix Applied |
|---|-------|-----------|-------------|
| 2 | Input lag/dropped flaps | `click` events have ~300ms browser delay; keydown auto-repeat fires repeatedly | Replaced with `pointerdown` (instant); added `!e.repeat` guard |
| 3 | Trees cluster at left edge | `_wrapElements` iterated front-to-back; each wrapped element became the anchor for the next, cascading all elements right | Pre-compute right-most anchor position before any element wraps |
| 5 | Bottom pipes lack visible caps | Pipe height calculated as `GAME_H - gapY - gapSize` (ignoring `GROUND_H`), drawing past ground; cap positioned at pipe bottom (underground) | Clamp height to `GAME_H - GROUND_H - bottomPipeY`; cap positioned at pipe top (gap edge) |
| 6 | Bushes unrecognizable | Single dark ellipses with muddy radial gradients didn't read as vegetation | Replaced with 2-4 blob clusters per bush, bright 3D green gradients (base G=160) |
| BG | Background scrolls during Game Over | `background.update()` and `sky.update()` called unconditionally every frame | Wrapped in state check: only update during PLAYING and MENU states |

## Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Single canvas | Performance, no DOM overhead, consistent rendering |
| Web Audio API | Zero external audio files, fully self-contained |
| localStorage | Simple persistence, no backend needed |
| Fixed 432×769 internal + CSS scaling | Consistent gameplay physics across all devices |
| State machine in Game.js | Clean transitions, no spaghetti if/else |
| `pointerdown` over `click` | Eliminates 300ms mobile tap delay |
| `dt * 60` frame normalization | Frame-rate independent physics |
| dt capped at 50ms | Prevents physics explosion on tab-switch |

## Deployment

| Component | Details |
|-----------|---------|
| HTTP Server | Python `http.server`, port **37841**, bound `0.0.0.0` |
| Unified Launcher | `LAUNCH.bat` — starts server + tunnel atomically (single double-click) |
| Fallback Launchers | `start_server.bat` (server only), `start_tunnel.bat` (tunnel only) |
| Tunnel | localtunnel (`npm i -g localtunnel`), random public URL per session |
| Firewall | Windows rule "FlappyBird Server" — TCP/37841 inbound allow |
| LAN IP | `192.168.1.101` |
| Tailscale IP | `100.67.200.25` |

### Launcher Troubleshooting

| Issue | Root Cause | Resolution |
|-------|-----------|------------|
| "filename syntax incorrect" | `%~dp0` and nested `cd /d` with quoted paths containing spaces broke inside `start "Title" cmd /k "..."` | Simplified: parent batch `cd /d "%~dp0"` first, child commands inherit working directory — no nested path needed |
| 503 from tunnel (remote friend) | Either server or tunnel process terminated | Both must stay open; `LAUNCH.bat` ensures atomic startup |
