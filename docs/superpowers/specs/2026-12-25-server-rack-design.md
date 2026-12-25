# A 3D server rack to practice on

## Why

The lesson on rack management explains rack units, where heavy equipment goes and how
cables run, but nobody can try it: a real rack is expensive and locked away. The network
bench has cables and addresses, but its devices stand on a table.

## Goal

A page, "Server rack", where students mount equipment, give it power, patch it, set
addresses and ping, in one 3D rack.

## Behavior

- A 12U rack. On the left stands the equipment that is not mounted yet: patch panel 1U,
  switches 1U, routers 1U, servers 2U, UPS 3U.
- Drag equipment into the rack, or choose it and then a unit (touch, keyboard). It
  snaps to whole units. When it does not fit, a text says why.
- Front: network ports. Ports 1 to 4 of the patch panel lead to PC1 to PC4 in the offices.
- The network equipment looks like classic Cisco equipment (teal, without a logo). A switch has 24 ports in two rows and two Gigabit uplinks; those of the network bench keep 8.
- Drag next to the equipment to rotate the rack, scroll or pinch to zoom, right-drag or two fingers to move the picture. Everything can be used at an angle, until a side is seen almost from its edge.
- "Turn the rack around" shows the back: power inlets and the outlets of the UPS.
- A link light is green only when both devices have power. A patch panel needs none.
- IP settings and the command prompt are those of the network bench. When a ping fails
  because something has no power, the explanation says so.
- Taking equipment out unplugs it.
- Five tasks: heavy equipment first, fill a rack, power and patching, bring a server
  online, find the faults. Plus free practice, kept in the browser.
- Without WebGL the same page is drawn flat. With reduced motion nothing slides or turns.

## Not included

Fans and airflow, cable types (the ports here detect them), own rack exercises, server changes.

## Approaches

- **A. Mounting only.** Small, but little practice.
- **B. Mounting and patching.**
- **C. Mounting, power, patching, addresses and ping. Chosen by the user ("all of them").**
  The most work, but it reuses the network simulator.

The view is one-point perspective: the front of the rack stays a plain rectangle, so a
transparent SVG can take the clicks and the keyboard, as on the bench.
