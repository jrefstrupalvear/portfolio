# Portfolio: Joshua Refstrup Alvear

A hand-built, static portfolio themed around close-up card magic. No build step.

## Run it locally

The spell-checker demo loads `assets/lexicon.json`, so serve the folder over HTTP rather than opening the file directly:

```bash
cd ~/portfolio && python3 -m http.server 5173
```

Then open http://localhost:5173.

## Files

- `index.html`: all content (projects, experience, about, contact)
- `styles.css`: the design system (tokens at the top)
- `main.js`: every card move, plus the three live demos
- `assets/Joshua_Refstrup_Alvear_Resume.pdf`: the résumé behind every download link (copied from `~/jobs/Resume_Joshua_Refstrup_Alvear_MOST-RECENT.pdf`)
- `assets/lexicon.json`: 3,222 words and their bigram counts from the Pride and Prejudice text in `~/DSA Final Project`

## The tricks

| Section | Move |
|---|---|
| Hero | The deck rises and spreads into a fan. Click a card to flip it to a skill. Scrolling squares the deck, the name vanishes, and the top card is drawn and turned over. |
| Selected work | Each project card is dealt in from the side face-down and flips as it reaches the middle of the screen. Its face is a working demo. |
| The rest of the deck | Hovering a row turns over its mini card; clicking it opens the row. |
| Experience | Cards are dealt from the top of the spread and turned face up. |
| About | One card cycles Hello / Hola / Bonjour / Hej, and its back changes from red to blue between turns. |
| Contact | "Pick a card." Every card is the Jack of Hearts, your résumé. |

All motion respects `prefers-reduced-motion`.

## Updating the résumé

Replace `assets/Joshua_Refstrup_Alvear_Resume.pdf` with the new PDF, keeping the same filename.

## Deploying

The site is plain static files, so it runs on GitHub Pages, Netlify or Vercel as is. Note that `jrefstrupalvear.github.io` currently serves the Workflow Field Guide's crawler rules, so put the portfolio in its own repo (for example `portfolio`, served at `/portfolio/`) or move those rules first.
