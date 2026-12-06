# Design: close-up card magic

**World:** a magician's close-up mat under one spotlight, an original deck with a custom red/blue back (lattice field, nested-diamond medallion), and ivory card stock. The page performs one routine: fan → draw → deal → color change → force.

## Tokens (`styles.css :root`)
- Mat `#10201c` (felt noise overlay), raised mat `#152a25`, hairlines `rgba(236,232,222,.12)`
- Chalk text `#ece8de`, secondary `#a9bab2`
- Card stock `#f4f0e6`, ink `#17171b`, ink secondary `#55545c`
- Back red `#b81f2d` (also the contact section ground), back blue `#1e3c9e`, focus gold `#d8b768`

## Type
- Display: Anybody (variable width; 118–125% for headings, 70–92% for card indices and card text)
- Body: Schibsted Grotesk
- Mono: JetBrains Mono, only for data (dates, counters, code, the spell-checker input)

## Components
- `.pcard`: 5:7 card using container-query units; `.pcard__inner` takes the rotateY flip (180 = face down), and the wrapper takes deal/fan transforms, so the two motions never write the same property.
- Suits are drawn SVG symbols (`#s-spade`, `#s-heart`, `#s-diamond`, `#s-club`), never glyphs.

## Motion
- The page never scrolls in show mode. One master GSAP timeline holds the whole routine, with a label at every resting pose (a "stop"). Wheel, touch and keys call `go(index)`, which plays `tweenTo(label)`, so one gesture is one move. Trackpad inertia is absorbed: a burst of wheel events counts once.
- Act grammar: draw from the fan or dock, turn over to the title card, fly past the camera (scale ×7, fade), and the act fades up behind it.
- Long jumps (dock clicks, End) are cuts: a 0.2 s blink, seek to the stop before the target, then play only the last move.
- Eases: expo.out for arrivals, power3.inOut for flips, power2.in for exits.
- Read mode (`?read`, or `prefers-reduced-motion`): no timeline; every caption is visible and project cards sit in a CSS grid.
