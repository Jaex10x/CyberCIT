# Subnet Drill Breakdown Implementation Plan

**Goal:** After a wrong answer, the subnet drill explains the right one in three steps with simple 3D cubes.

**Architecture:** `subnet.js` works out all numbers and sentences, without a browser. `subnetScene.js` draws one step at one moment. `SubnetBreakdown.jsx` shows the step text and loads the scene only when it opens. `SubnetDrill.jsx` decides when it opens.

**Spec:** docs/superpowers/specs/2026-12-26-subnet-drill-breakdown-design.md

## Global Constraints

- Site text stays English. No new dependencies. Prefixes are /22 to /30.
- With reduced motion nothing moves. Without WebGL the text still explains everything.

## Review Focus

- /24 has no partly filled octet (Task 1 test).
- A blank or badly written answer must not open the breakdown (Task 1 test, browser).
- A mask that is not a real mask, such as 255.255.255.200 (Task 1 test).
- /22 draws 1,024 cubes (browser).
- The narrow card beside the lesson (browser).

### Task 1: Numbers and sentences

**Files:** `src/lib/subnet.js`, `tests/subnet.test.js`

- [ ] `gradeMask` and `gradeHosts` add `wrong: true` to a well written wrong answer.
- [ ] `octetsOf(prefix)` → four `{ bits, value, places }`.
- [ ] `explain(prefix, { mask, hosts })` → three `{ title, text, yours? }`.

### Task 2: The scene, the breakdown and the drill

**Files:** `src/components/subnetScene.js`, `SubnetBreakdown.jsx`, `SubnetDrill.jsx`, `src/site.css`

- [ ] `createSubnetScene(canvas, { font })` → `{ show(step, prefix, wrong, move), resize(), dispose() }`.
- [ ] Check in a browser: both ways to open it, each step, /22, /24, /30, reduced motion, no WebGL, narrow.
