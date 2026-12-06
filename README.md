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

## The routine

The page never scrolls. A scroll, swipe, arrow key or the ↑/↓ buttons perform **one move** on a single GSAP timeline, and every move ends on a resting pose. Each act opens the same way: a card is drawn from the fan, turns over to show the act's title, then flies past you into the act. The small fan in the corner is the table of contents; click any card to cut to that act. Links like `#triumph` open an act directly.

| Act | Trick | Project |
|---|---|---|
| I | Oil and Water | BotHunterX |
| II | Triumph (Dai Vernon) | AILO Data Maturity Assessment |
| III | The Spelling Trick | Context-aware spell checker (live demo) |
| IV | Ribbon spread and turnover | Coursework |
| V | The Deal | Experience and side projects |
| VI | Color Change | About |
| VII | The Force | Contact and résumé |

`?read` (the "Read as a page" link) shows the same content as an ordinary scrolling page, and `prefers-reduced-motion` starts there automatically. See [TRICKS.md](TRICKS.md) for why each trick was chosen and what else was considered.

## Updating the résumé

Replace `assets/Joshua_Refstrup_Alvear_Resume.pdf` with the new PDF, keeping the same filename.

## Deploying

The site is plain static files, so it runs on GitHub Pages, Netlify or Vercel as is. Note that `jrefstrupalvear.github.io` currently serves the Workflow Field Guide's crawler rules, so put the portfolio in its own repo (for example `portfolio`, served at `/portfolio/`) or move those rules first.
