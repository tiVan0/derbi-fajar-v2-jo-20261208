# Derbi Fajar v2 — Fajar United vs Samudra FC

[![best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/TiVan0/derbi-fajar-v2-jo-20261208/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/TiVan0/derbi-fajar-v2-jo-20261208/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

Entry for [Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600) — a complete 5v5 soccer match at dawn, played in a desktop browser from static files. Fajar United (amber) hosts Samudra FC (blue) in a 2 × 75-second match with a real clock, halves and a full-time whistle.

## How it plays

- **Move:** WASD or arrow keys — you control the teammate nearest the ball, switching automatically on turnovers.
- **Pass (J):** a pass to the best lane in your running direction. **Through-ball (mouse click):** pass toward the point you click, to lead a runner.
- **Shoot (hold K):** a charged shot — the longer you hold, the harder and higher it rises. **Sprint (Shift):** drains stamina; a tired player runs slower and shoots weaker.
- **Pressing, support runs, diving keeper:** the two nearest opponents press your carrier, your teammates make runs into space, and the keeper holds the line and dives at driven shots.
- **Set pieces (new in v2):** throw-ins, corners and goal kicks — the ball leaving the pitch stops play for a real restart, with the taker walking to the spot and a banner naming it. Play it early with J or a click, or it goes by itself.
- **Three difficulties (new in v2):** Santai / Standar / Derbi on the start screen — the away team's press speed, steal rate and keeper reactions change for real.
- **Full-time statistics (new in v2):** shots, completed passes, possession, corners and throw-ins on the full-time screen.
- **Commentator (new in v2):** a one-line ticker calls kick-off, chances, set pieces and goals.
- **Help overlay (H, new in v2):** controls plus the full feature list, readable in a screenshot.
- **The crowd reacts:** on every goal the stands jump, confetti falls and a GOOOL! banner fills the screen, with a synthesized cheer. Whistle, kick and cheer sounds are all synthesized in code (WebAudio, no audio files).

## Measured (builder, 8 Dec 2026)

- Full match plays end to end in live Chrome (CDP, real keyboard events): menu → pick difficulty → kickoff → play → set piece → goal → halftime → full time with statistics.
- Move: controlled #4 moved 559→584 in a 700 ms KeyD hold, clock 0.10→0.68. Pass: J counted passes.home = 1, ball loose at speed 340. Shot: charged K (600 ms) from kickoff counted shots.home = 1, ball loose at speed 727 (power 540 + charge×560).
- Set pieces, all live: throw-in triggered by a ball forced over the touchline (phase setpiece, throw-in/away, throwIns.away = 1, J plays it early — ball loose at speed 435); goal-kick (goal-kick/home, ball placed at 160,360, J plays it — ball loose at speed 670, loft 2.19); corner (corner/away, ball at 90,92). A ball forced over the goal line inside the mouth correctly counted as a goal, not a set piece.
- Difficulties, live: key 3 → DERBI (aiSpeed 1.18, press 1.28, steal 1.45, gk 1.2); key 1 → SANTAI (0.82 / 0.8 / 0.55 / 0.85). Help overlay (H) and commentator ticker verified by screenshot.
- Halftime reached at clock 75, full time at clock 150 (clock forced to the boundary, transition observed).
- Screenshots are real renders of this code (headless Chrome, `?scene=` states): open play, corner set piece, goal celebration, full-time screen with statistics — all four viewed by the builder.
- `main.ts` runs twice and writes byte-identical output; dossier 653,076 bytes, text 71,817 bytes (cap 163,840), 17 source files, 4 images (95–118 KB each, cap 256 KiB).
- Fixed 1/60 s timestep, so a slow machine runs the match slower instead of breaking it.
