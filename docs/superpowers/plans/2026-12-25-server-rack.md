# Server rack: implementation plan

**Spec:** docs/superpowers/specs/2026-12-25-server-rack-design.md

## Global constraints

- Site text stays English. No new dependencies. No change to the server.
- Task ids match `[a-z0-9-]{1,60}` and are new, because progress is stored by id.

## Review focus

- A device dropped over another one or above U12: refused, with the reason.
- Taking out the UPS: every device loses power, the links go dark.
- A ping through a switch without power: the reason is the power, not a missing cable.
- A damaged or old rack in localStorage: the page starts with an empty rack.
- Moving a mounted device keeps its cables.

## Tasks

- [ ] 1. `src/lib/rack.js` + `tests/rack.test.js`: `newRack`, `place`, `takeOut`, `plug`,
      `powerOn`, `isPowered`, `liveNet`, `runOnRack`, `isRack`.
- [ ] 2. `src/data/rackTasks.js`: five tasks, each solved in the tests, none solved at the start.
- [ ] 3. `src/components/rackSpace.js`: where everything is, shared by the 3D and the SVG.
- [ ] 4. `src/components/rackScene.js` (3D) and `RackCanvas.jsx` (SVG, clicks, keyboard).
- [ ] 5. `src/components/RackBench.jsx`, `src/pages/RackPage.jsx`, route, menu, topic lists, lesson link, README.
- [ ] 6. Browser checks: drag, tap, keyboard, back, power, patch, ping, flat drawing, phone width.
