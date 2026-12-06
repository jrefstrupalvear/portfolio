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
- Lenis smooth scroll driving GSAP ScrollTrigger. Eases: expo.out for arrivals, power3.inOut for flips.
- Scrubbed: the hero draw and the feature deals. Played once on enter: the experience deal and the force.
- Reduced motion: no pin or scrub, cards rest face up, and the force still works without animation.
