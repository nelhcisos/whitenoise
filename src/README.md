# Sources of the game

`index.html` is built from these files. The master's chapter (scrolls, boards, engine) and the
days (end of shift, the ride home) are spliced in by `build_master.py`:

    python3 src/build_master.py <folder with the master/ and days/ files flattened> index.html

The rest of the game (title, clinic, barin, home screen) is edited directly in `index.html`.
`art/` holds the scripts that drew the pixel sprites and icons. `tests/` holds the Playwright
checks: `e2e.js` plays the whole game, `hometest.js` checks the home screen.

The books retold from lectures (bracket positioning, «Элайнеры с нуля», «Элайнеры от А до Я») are not built into
the game: they live in `lectures/` (see `lectures/README.md` for how to bring one back). Build from a folder with
`src/master/*` and `src/days/*` only.

The game is now only the book «Кондилография» (`M_BOOK_ONLY`, `M_BOOK_UI` in `master/master_engine.js`):
`master/book_ui.js` and `master/book_css.css` draw the book that flies in the air, lands in the hands and opens on
its contents; the chapters of the paper book are bookmarks of their own colour, each holds its sections (the old
scrolls, sorted by page). Wrong answers wait in the chapter's drill; each chapter has a test of 20 random questions;
a matching task of six pairs is optional and earns a meme. `master/master_content3.js` holds the sections written
from the pages that were missing (19–30, 41–43, 60, 64, 75, 81–105, 123–199); their figures are cut by
`art/figs5.py` (list in `art/figs5_spec.py`) onto one sheet per chapter, `assets/master/fig/bk_*.webp`.
`tests/booktest.js` plays the whole path. The older tests (home screen, cards, the clinic) test parts now hidden.
