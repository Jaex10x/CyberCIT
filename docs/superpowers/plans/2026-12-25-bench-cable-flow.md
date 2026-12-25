# Bench Cable Flow Implementation Plan

**Goal:** Data visibly travels along the cables of the network bench, and stops in red at a cable of the wrong type.

**Architecture:** `sim.js` says which cables a ping takes and where it stops. `packet.js` turns that into legs and works out the position at any moment, without a browser. `BenchCanvas.jsx` draws the box in the SVG that lies on both the 3D and the flat bench, so there is one animation instead of two.

**Spec:** docs/superpowers/specs/2026-12-25-bench-cable-flow-design.md

## Global Constraints

- Site text stays English. No new dependencies. No change to tasks, goals, saved exercises or the server.
- With reduced motion nothing moves.

## Review Focus

- Wrong cable behind a switch: the box crosses the good cable first (Task 1 test).
- A cable unplugged while data is in it: the box disappears, no crash (checked in the browser).
- A failed ping after plugging a cable must not replay the test signal (parents own one `packet` state).

### Task 1: Where data goes and stops

**Files:** `src/lib/net/sim.js`, `src/components/packet.js`, `tests/bench.test.js`

- [ ] `ping().cables` entries are `{ id, from, reply?, stop? }`: `reply` on the way back, `stop` on the wrong cable, which is always last.
- [ ] `packetOf(net, result)` → `{ key, cables: [{ id, reverse, text, stop }] }` or null, with text `PING` or `REPLY`.
- [ ] `testOf(net, cableId)` → the same shape, text `TEST`: there and back, or one leg with `stop`.
- [ ] `momentOf(cables, ms)` → `{ id, at, back, text, stopped }` or null. `LEG_MS` 900, `STOP_MS` 1600.

### Task 2: Drawing it

**Files:** `src/components/BenchCanvas.jsx`, `benchScene.js`, `bench.css`, `Workbench.jsx`, `src/pages/Home.jsx`

- [ ] `BenchCanvas` calls `onPlug(testOf(...))` after a cable is plugged in; both parents pass `setPacket`.
- [ ] One SVG `Packet`: a labelled box and a bright stretch of cable behind it. Remove the 3D box and `send`.
- [ ] Check in a browser: right cable, wrong cable, ping, reply, flat drawing, reduced motion.
