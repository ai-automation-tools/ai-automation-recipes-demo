# Hedgeshift

> Run a hedge maze to the exit while the walls you memorised flip under you.

**Date**: 2026-12-02
**Genre**: maze
**Status**: Playable build

## Concept

A garden maze that will not hold still. Every few seconds a handful of hedges flash and then grow or vanish, so the route you planned a moment ago may not exist. You carry a lantern, the clock is short, and from level 3 something purple is walking toward you.

## How to play

Reach the glowing exit before the timer runs out. Arrow keys or WASD move you: hold to run, release to stop at the next junction. A turn you press early is buffered and taken at the first opening. On a phone, swipe anywhere or use the on-screen pad. Pressing the opposite direction mid-corridor turns you around. You lose when the clock hits zero or the Warden touches you. R, Enter, Space or a tap restarts instantly; P or Esc pauses.

## Core mechanics

- Telegraphed shifting: magenta hedges are about to grow, gold ones are about to open. They flash for about 1.5 seconds, then flip. Walls next to you or a Warden never move, and a closing wall is only allowed if every cell stays reachable.
- Gems sit mostly in dead ends. Each is worth 10 points times a chain multiplier (up to x5 if the next gem comes within 4 seconds) and adds 1 second to the clock.
- The Warden (level 3+) walks the shortest path to you at 3.4 cells/s, rising to 5.2. You move at 6.5, so it never catches a straight run, only a hesitation.
- Fog (level 5+) shows a lantern-radius of about 4 cells. Cells you have seen stay dimly drawn; the exit glows through the dark.

## Progression & scoring

Each level is a bigger maze: 9x9, 11x11, and so on up to 19x19. The pressure changes kind as it grows. Levels 1-2 are clock plus shifting (first flip after 9 s, then every 8.2 s, 7.4 s, ... down to a floor of 4 s, with 2-8 hedges per flip). Level 3 adds one Warden, level 5 adds fog, level 8 adds a second Warden. The time limit is 10 s plus twice the shortest route's travel time. Reaching the exit scores 50 x level plus 5 per second left. Gems score on top, so a detour into a dead end is a gamble against the clock and the next flip.

## Look & feel

A dusk garden drawn on canvas: deep green floor, thick emerald hedges with mint highlights, a cream lantern for the player, cyan crystals, a white-gold exit beacon, a violet ghost Warden. Magenta and gold are reserved for warnings. Sound is WebAudio: a ticking blip during a shift warning, a low thud when walls flip, a rising chirp for each gem in a chain, a two-note chime at the exit. Screen shake and particle bursts mark flips and catches.

## What makes it fun

- You can see the change coming and still have to decide. Do you commit to the corridor that is about to close, or take the long way round?
- Gem chains reward the dead-end detour exactly when the shift timer makes it dangerous.
- The Warden is slower than you, so a death is always a hesitation or a bad turn, never bad luck.
- Each level changes the kind of pressure, not just its size: shifting, then a hunter, then fog.
