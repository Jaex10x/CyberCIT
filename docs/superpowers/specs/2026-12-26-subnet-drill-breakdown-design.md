# A breakdown of the right answer in the subnet drill

## Why

A wrong answer in the subnet drill only gives a one-line hint. The right answer never
appears, and neither does the way to get it, so a student who is stuck can only skip.

## Behavior

| When | What the student sees |
| --- | --- |
| Answer is blank or badly written | The message only, as before. It does not count as a wrong answer |
| First wrong answer | The hint, and a "Show me how" button. They can try again or open the breakdown |
| Second wrong answer to the same problem | The breakdown opens by itself |
| The breakdown is open | The right answers are shown, the fields are locked, and "Next one" goes on |

The breakdown has three steps, with the words and method of the lesson (networking-5):

1. **Count the bits.** 32 cubes, one row of 8 for each octet. Network bits rise and turn blue.
2. **Turn the bits into the mask.** The place values of the partly filled row are added up. An
   octet the student got wrong shows their number in red.
3. **Count the addresses.** The host bits double a block of cubes: 2, 4, 8 and so on. The first
   (network) and last (broadcast) are lifted out, which leaves the usable addresses.

It opens at step 3 if only the addresses were wrong. A problem with an open breakdown does
not count towards "in a row". It works the same beside the subnetting lesson.

With reduced motion each step shows its end state. Without WebGL the text of each step stays.

## Not included

- New kinds of questions, saved scores, changes to the server.

## Approaches

- **When to show it.** At the first wrong answer (A), or a hint first and the breakdown after the
  second (B). The user asked for both, so the button gives A and the second miss gives B.
- **three.js. Chosen.** The bench and the rack already load it, and it gives real shadows.
- **CSS 3D.** Lighter, but up to 1,024 cubes with shadows would be slow and look flat.
