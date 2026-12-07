# The routine: which trick for which project

The site plays like a close-up routine instead of a scrolling page. A scroll, swipe or arrow key performs **one move**. The page itself never slides. Each act starts the same way: you pick a card (or let the magician force the next one), it flies to the center and turns over to show the act's title, then it keeps flying *past* you and you land inside the act.

## How a scroll works (options weighed)

| Idea | Verdict |
|---|---|
| **Each gesture = one move; the stage never scrolls** (step through labelled beats of one GSAP timeline) | **Chosen.** A move always plays at its designed speed and lands on a resting pose, so nothing ever stops half-dealt. Trackpad inertia is absorbed into the move rather than scrolling past it. |
| Pinned sections with a scrubbed timeline (the current `main` build) | Rejected for this branch. It still feels like scrolling: stop halfway and you leave a card mid-air. |
| Scrub plus snap-to-label | Rejected. The snap fights trackpad inertia and the animation rubber-bands. |
| Horizontal "deal across the table" | Rejected. Sideways reading of long copy is slow, and it fights vertical trackpad habits. |
| Card-to-camera zoom between acts ("pick a card, it flies to you and flips") | **Chosen** as the transition between acts. The same grammar every time, so the visitor learns the routine. |
| A persistent mini fan as navigation | **Chosen.** The dock in the corner is the table of contents. Performed acts lie face up, and clicking any card cuts to it. |

## Trick per project (candidates and verdicts)

| Project | Candidates | Chosen and why |
|---|---|---|
| **AILO Data Maturity Assessment** | Triumph, Ambitious Card, Four Ace Assembly | **Dai Vernon's Triumph.** A deck shuffled face up into face down rights itself except the spectator's card. That *is* the survey: mixed known and unknown answers go in, and the engine (thresholds that cut the ladder short, then a stable ascending sort) leaves exactly one card reversed, the primary recommendation. The "inevitability" is literal: given the answers, no other card could come up. |
| **BotHunterX** | Out of This World, Oil and Water, Sandwich (honeypot), Three-Card Monte | **Out of This World** (Paul Curry). The adversaries are shown face up, mixed in face down, then dealt into two piles. In the trick the spectator sorts at random and magic gets it right; BotHunterX sorts on purpose and validates as it goes. The reveal shows legitimate hosts on one side and adversaries on the other, and the adversaries are eliminated. The Sandwich is a better fit for the honeypot alone, so it stays in reserve for when the honeypot ships. Monte is about the magician cheating, which is the wrong message for security work. |
| **Context-aware spell checker** | The Spelling Trick, Out of This World, Card at Any Number | **The Spelling Trick.** Spelling a card's name one card per letter is a trie walk. Two candidates are left (woman / women), and context ("not a ___") picks the card. |
| **Coursework** (six courses taken so far) | Ribbon spread turnover, Cascade | **Ribbon spread and turnover.** One flourish shows the courses underneath the work. Transposition (two cards trade places at the exchange rate) would suit Wells Fargo FX, and it is the next act to add once that project has a demo. |
| **Experience** | The Deal, Four Kings production | **The Deal.** Four kings dealt face up. Plain, fast and readable. |
| **About** | Color change, Ambitious Card | **Color change.** Each move turns the card over, changes its back from red to blue, and changes the language (Hello, Hola, Bonjour, Hej). |
| **Contact** | The Force, Card to Pocket | **The Force.** Every card in the spread is the résumé. |

## Accessibility

- **Read as a page** (in the nav) plays nothing and lays every act out as an ordinary scrolling page.
- `prefers-reduced-motion` starts in that mode automatically.
- Keyboard: arrow keys, Page Up/Down, Space, Home and End. Every dock card is a button.
