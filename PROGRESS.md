# Progress Tracker (Living Document)

**Last Updated:** 2026-08-10 | **Status:** COMPLETE — deployed, tested locally + remotely

---

## Phase Summary

| Phase | Status | Notes |
|-------|--------|-------|
| 1. Foundation | ✅ DONE | Directory structure, HTML, CSS, ES6 entry point |
| 2. Core Engine | ✅ DONE | 60fps game loop, 5-state machine, dt normalization |
| 3. Visual Layers | ✅ DONE | Sky + clouds, 3-layer parallax backgrounds, scrolling ground |
| 4. Gameplay | ✅ DONE | Bird physics, procedural pipes, AABB collision |
| 5. UI & Audio | ✅ DONE | Menu, score display, high scores, procedural SFX |
| 6. Polish & Launch | ✅ DONE | Mobile touch, responsive scaling, server + tunnel + unified launcher |

---

## Bug Fixes Applied

| # | Issue | Root Cause | Fix |
|---|-------|-----------|-----|
| 2 | Input lag/dropped flaps | `click` events have ~300ms delay; keydown auto-repeat | `pointerdown` + `!e.repeat` guard |
| 3 | Trees cluster at left edge | `_wrapElements` cascaded — wrapped element became next anchor | Pre-compute right-most anchor before any wrapping |
| 5 | Bottom pipes lack caps | Height ignored `GROUND_H`; cap drawn underground | Clamp height to ground; cap at pipe top (gap edge) |
| 6 | Bushes unrecognizable | Dark single ellipses, muddy gradients | Multi-blob clusters, bright 3D green gradients |
| BG | Background scrolls on Game Over | Unconditional `background.update()` / `sky.update()` | State-gated: only PLAYING + MENU |

---

## Testing Results

| Test | Result | Platform |
|------|--------|----------|
| Desktop browser play | ✅ Pass | Chrome, Windows |
| Mobile browser (LAN) | ✅ Pass | Phone, same Wi-Fi |
| Mobile touch controls | ✅ Pass | pointerdown on touch-flap zone |
| Public access (tunnel) | ✅ Pass | localtunnel |
| Remote friend access | ⚠️ 503 on tunnel drop | Both server + tunnel windows must stay open |
| All assets load (HTTP 200) | ✅ Pass | 14 JS modules + CSS + HTML |
| High score persistence | ✅ Pass | localStorage |
| Audio on user gesture | ✅ Pass | Web Audio API, init on Start |

---

## Open TODOs
- None — game is complete, tested, and publicly accessible.

---

## Server & Network

| Component | Details |
|-----------|---------|
| HTTP Server | Python `http.server`, port **37841**, bound `0.0.0.0` |
| Unified Launcher | `LAUNCH.bat` — starts server + tunnel together (single double-click) |
| Fallback Launchers | `start_server.bat`, `start_tunnel.bat` (individual) |
| Tunnel | localtunnel (`npm i -g localtunnel`), random public URL per session |
| Firewall | Windows rule "FlappyBird Server" TCP/37841 inbound allow |
| LAN IP | `192.168.1.101` |
| Tailscale IP | `100.67.200.25` |

---

## Known Constraints
- Fixed internal resolution: 432×769 (CSS-scaled to viewport)
- Audio requires user gesture (browser autoplay policy — initialized on "Start Game" click)
- High scores persist in localStorage (cleared on browser data wipe)
- localtunnel URL is random and changes on each restart
- Server window and tunnel window must both stay open for remote access
- `LAUNCH.bat` requires Python 3 and `localtunnel` (`npm i -g localtunnel`) installed

---

## Launcher Notes
- `LAUNCH.bat` does `cd /d "%~dp0"` then spawns child cmd windows that inherit the working directory
- Child windows inherit cwd — no nested path commands needed (avoids space-in-path quoting bugs)
- 4-second `ping` delay between server start and tunnel start ensures server is ready

---

## File Inventory (19 files)
```
index.html                            — main HTML, canvas, viewport meta
css/main.css                          — responsive styling, mobile breakpoints
js/main.js                            — entry point (imports Game, calls start)
js/game/Game.js                       — game loop, state machine, input, rendering orchestration
js/game/Bird.js                       — bird rendering, physics, wing animation
js/game/Pipe.js                       — procedural pipe spawning, 2.5D rendering
js/game/Ground.js                     — scrolling ground, bush clusters
js/game/Background.js                 — 3-layer parallax (mountains, hills, trees)
js/game/Sky.js                        — sky gradient, procedural clouds
js/game/Collision.js                  — AABB collision detection
js/audio/SFX.js                       — procedural sound effects (Web Audio API)
js/ui/Menu.js                         — title screen, button rendering + hit testing
js/ui/Score.js                        — in-game score overlay
js/ui/HighScores.js                   — persistent high score management
js/utils/Renderer.js                  — canvas utility helpers
server.py                             — Python HTTP server script
LAUNCH.bat                            — unified launcher (server + tunnel)
start_server.bat                      — server-only launcher (fallback)
start_tunnel.bat                      — tunnel-only launcher (fallback)
PROJECT_PLAN.md                       — full project plan, architecture, decisions
PROGRESS.md                           — this file
```
