# Lesson Overview and Questions Implementation Plan

**Goal:** Every lesson says how long it takes, what you learn and what to read first, and every networking lesson ends with 5 questions.

**Architecture:** `src/lib/reading.js` calculates from the notes. `src/data/overviews.js` holds goals and "read first" by lesson id. `LessonPage.jsx` draws both in its header. The questions use the existing `quiz` helper of `blocks.js`.

**Spec:** docs/superpowers/specs/2026-12-30-lesson-overview-and-questions-design.md

## Global Constraints

- Site text stays English. No new dependencies. Saved progress does not change.
- `overviews.js` is imported only by the lesson page, so the home page does not get larger.

## Review Focus

- A lesson with no "read first" (browser).
- "1 question", not "1 questions" (unit test).
- Long goals and links on a phone (browser).
- Two questions or two options with the same text would share a React key (test).
- "Read first" that leads in a circle (test).

### Task 1: Reading time

**Files:** `src/lib/reading.js`, `tests/reading.test.js`, `src/data/networkingLessons.js`

- [x] `readingMinutes(notes)` → whole minutes, rounded up, at 160 words a minute. Quiz and practice blocks do not count.
- [x] `lessonLength(notes)` → "9 min read, then 5 questions", or "9 min read" without a quiz.
- [x] Remove `minutes` from `networkingLessons.js`.

### Task 2: Overviews

**Files:** `src/data/overviews.js`, `tests/content.test.js`

- [x] `OVERVIEWS[lessonId]` → `{ goals: string[], before: lessonId[] }` for all 54 lessons.

### Task 3: Questions

**Files:** `src/data/notes/networking/1.js` to `15.js`, `tests/content.test.js`

- [x] Append `quiz(...)` with 5 questions to each.
- [x] Rename the open questions of 4, 5 and 6 to "Practice questions".

### Task 4: The page

**Files:** `src/pages/LessonPage.jsx`, `src/pages/lesson.css`, `README.md`

- [x] Show length, goals and "read first" under the summary.
- [x] Check a long and a short lesson in a browser, on a wide screen and on a phone.
