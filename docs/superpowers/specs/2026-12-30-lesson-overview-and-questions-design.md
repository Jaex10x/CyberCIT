# Lesson overviews and networking questions

## Why

A lesson page starts with its title and goes straight into the text. People who learn on their
own cannot see how long it takes, what they get out of it, or whether they need to read
something else first. The 15 networking lessons, where beginners are told to start, are also the
only ones without questions that check themselves.

## Behavior

**Top of every lesson**

- How long it takes: "9 min read, then 5 questions".
- "After this lesson you can", with 2 or 3 things to be able to do.
- "Read first", with links to one or two lessons. A lesson that needs nothing says so.

**End of every networking lesson**

- "Check yourself" with 5 multiple-choice questions that say why the right answer is right, like
  in the other topics.
- Lessons 4, 5 and 6 already have open questions with hidden answers. They stay, under the name
  "Practice questions", before "Check yourself".

**Not changed**

- Only labs count as progress. Answers are not saved.
- "Read first" is advice. No lesson is locked.
- No changes to the server.

## Approaches

- **Reading time: calculated from the notes. Chosen.** The networking lessons had numbers typed in
  by hand that no page showed, and the other 39 lessons had none. A calculated time stays right
  when a lesson changes. The typed numbers go away.
- **Goals and "read first": one file, `src/data/overviews.js`. Chosen.** The alternative was to put
  them in the notes, which are written in two different formats across 26 files. In one file it is
  easy to compare lessons and to see the order of learning.
- **Questions: in the notes of each lesson. Chosen,** because the other topics do it that way.

## Tests

- Every lesson has an overview with 2 or 3 goals, and there are no overviews without a lesson.
- "Read first" only names lessons that exist, and never leads in a circle.
- Every lesson ends with "Check yourself". Networking lessons have 5 questions, and the right
  answer is not always in the same place.
- Reading time ignores ids, file names and questions, and is never 0.
