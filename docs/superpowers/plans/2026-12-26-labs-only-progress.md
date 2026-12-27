# Labs-Only Progress Implementation Plan

**Goal:** Only labs, bench tasks and rack tasks count as progress. Reading is a bookmark.

**Architecture:** `tracks.js` gets three small functions that say what counts, and every page uses them instead of counting by itself. `itemsOf`, which mixed lessons and labs, goes away. Saved data and the server do not change.

**Spec:** docs/superpowers/specs/2026-12-26-labs-only-progress-design.md

## Global Constraints

- Site text stays English. No new dependencies. Nothing saved is deleted or renamed.
- `tracks.js` must not import `labs.js`: the home page loads it, and the labs are large.

## Review Focus

- Topics without labs: no count, no division by zero (Task 1 test, browser).
- Saved ids that are not labs, such as `linux-1` or `mine-12`, never count (Task 1 test).
- One lab reads "1 lab", not "1 labs" (browser).
- Someone who only read lessons still sees that their place is kept when signing up (browser).
- The "Reading only" row on a narrow screen (browser).

### Task 1: What counts

**Files:** `src/data/tracks.js`, `tests/progress.test.js`

- [x] `labIdsOf(track)` → ids in the order of the topic page: bench, rack, then Linux labs.
- [x] `labCount(done, tracks = TRACKS)` → `{ all, finished }`, where `done` is a Set of ids.
- [x] `nextLabId(track, done)` → the first unfinished id, or `null`.
- [x] Remove `itemsOf`.

### Task 2: The pages

**Files:** `PatchPanel.jsx`, `AccountPage.jsx`, `account.css`, `TopicsPage.jsx`, `TopicPage.jsx`, `AuthPage.jsx`, `site.css`

- [x] Texts as in the table of the spec.
- [x] Read lessons on the All topics page get `is-read`, an outlined light, instead of `is-done`.
- [x] Check in a browser with nothing, only lessons, some labs, and everything finished.
