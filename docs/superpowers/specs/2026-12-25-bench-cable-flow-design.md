# Data that flows through the bench cables

## Why

Students choose a straight-through or a crossover cable on the network bench, but they
barely see what the choice does. Data only moves during a ping, as a small box that
crosses a cable in 0.38 s. With the wrong cable nothing moves at all.

## Goal

The bench itself shows data travelling along a cable, and where it stops when the cable
is the wrong type.

## Behavior

| When | What the student sees |
| --- | --- |
| A cable is plugged in, right type | A box labelled TEST runs to the other end and back, without any IP address |
| A cable is plugged in, wrong type | The signal runs to the other end, turns red and stops there |
| A ping works | A larger, slower box labelled PING on the way there, REPLY on the way back |
| A ping meets a wrong cable | The box runs through the cables before it, then to the end of the wrong one, turns red and stops |

- The 3D drawing and the flat SVG drawing (no WebGL) behave the same.
- With reduced motion nothing moves, as before. The link lights and texts still tell it.
- The home page bench uses the same drawing, so it gets the same animation.

## Not included

- A close-up of the wires inside the cable (option B).
- Changes to tasks, goals, saved exercises or the server.

## Approaches

- **A. On the cable, on the bench. Chosen by the user.** Simple, and the direction is clear.
  Both cable types look alike apart from their color.
- **B. A close-up of the wires.** Shows why the types differ, but needs a click.
- **C. Both.** The most work.
