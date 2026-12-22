# Chess game review

Pulls the latest 20 games of Lichess user `whereisvlad`, analyzes every move with Stockfish (in the browser), and a coach comments on each move.

- Engine: Stockfish.js 10 (GPL, see `sf/COPYING-stockfish.txt`)
- Rules: chess.js 1.0.0 (BSD-2)
- Static site: open `index.html` or serve with GitHub Pages.

## Openings trainer

`openings.html` teaches 12 openings in three levels, for both colors: lessons, a bot that plays popular replies, puzzles and a "what if" lookup.

- `library.js`: 11 openings and their puzzles, checked with Stockfish 19. `london.js` holds the London. Add another by copying one block and adding it to `LIBRARY`.
- `openings.js`: the trainer. Popular replies come from the Lichess opening explorer after signing in with Lichess (no password or permissions are shared with the site).
- `core.js`: chess engine, voice and helpers shared by both pages.
