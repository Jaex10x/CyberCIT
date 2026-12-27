# Only labs count as progress

## Why

CyberCIT is for people who learn on their own. Today a lesson counts as finished when someone
clicks "Mark as read" or "Next lesson", so progress shows clicking, not skill. Labs, bench tasks
and rack tasks check the work themselves. Only those should count.

## Behavior

"Lab" means a Linux lab, a network bench task or a server rack task.

| Where | Today | After |
| --- | --- | --- |
| Home, patch panel | Lessons and labs: "4 of 27 done" | Labs only: "1 of 12 labs done" |
| Account, a topic's cable | Grows with lessons and labs | Grows with labs only |
| Account, total | "9 of 78 lessons and labs finished" | "3 of 24 labs finished" |
| All topics, under the search | "9 of 54 lessons read" | "3 of 24 labs finished" |
| All topics, a lesson that was read | Same light as a finished lab | A quieter mark, and "(read)" for screen readers |
| Topic page, above Practice | No count | "1 of 3 labs finished" |
| Topic page, every lesson read | "You have read every lesson here." | A button to the next unfinished lab. The old text only when there is none |
| Sign up and log in | "The 9 things you finished come with you" | Counts labs. With lessons only: "Your place in the lessons comes with you" |

- **Reading stays as a bookmark.** "Mark as read" and "Continue with lesson 3" work as before.
- **Quizzes stay optional.** They are not saved and do not count.
- **Topics without labs** ("Governance, risk and law", "Mobile, IoT and industry") say "Reading
  only" on the account page instead of showing a cable, and are left out of the total. The home
  page keeps showing their number of lessons, as it does for any topic nobody has started.
- **Nothing is deleted.** Numbers go down for people who read a lot, but their read marks and
  finished labs are kept.
- **Own exercises** keep their "Solved" mark and do not count, as before.

## Not included

- Saved quiz scores, a review page, certificates, locked lessons.
- Changes to the server or to the saved data. Read marks and labs already have different ids.
- New labs for the two topics without any. That is the next piece of work.

## Approaches

- **A. A quiz finishes the lesson.** Quick, but people can click until they are right, and the 15
  networking lessons have no questions.
- **B. A quiz plus a review of missed questions.** Helps memory most, but needs about 75 new
  questions and new saved data.
- **C. Labs only. Chosen by the user.** The best proof of skill, and it uses checks that already
  exist. The cost: two topics have nothing to finish until they get labs.

## Tests

- What counts for a topic: only labs, bench tasks and rack tasks, never a lesson.
- Topics without labs give no count and no division by zero.
- The next unfinished lab of a topic, and none when all are finished.
