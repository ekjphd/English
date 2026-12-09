# English at UCF

A 15-minute presentation for high school students exploring the English B.A. at the University of Central Florida, published at [ekjphd.com/English](https://ekjphd.com/English/).

## Presenting

Open the site in a browser.

- Space, right arrow, or click: next
- Left arrow: back
- F: fullscreen
- The tabs at the top jump to each section.

Some screens reveal books one at a time; each press of next adds the next one.

## Table display (auto-playing)

[ekjphd.com/English/auto](https://ekjphd.com/English/auto/) plays the same screens on its own and loops, with no presenter, as an open book. The title is on the left page and screen 2 on the right. The camera starts on the title and pans slowly across the spine once; after that it stays on the right page, and each later screen is revealed by turning the page. The camera moves over the book, never inside a page: on each page it drifts in slightly from its own direction, then any books or cards appear one every 3 seconds, and the page holds 4 seconds. After the last screen the book fades and opens again at the title. Press F once for fullscreen. Space or the Pause button pauses and resumes. It skips the Questions screen.

## Files

- `index.html`: the 14 screens
- `deck.js`: navigation, section tabs, reveals, QR codes, and auto mode
- `auto/index.html`: loads `index.html` in auto mode, so screens are edited in one place
- `style.css`: the look, using the colors and fonts of the English at UCF site
- `assets/`: images and the favicon
- `SOURCES.md`: the source of every fact and image, by screen

## Publishing

The site is static HTML, CSS, and JavaScript with no build step. GitHub Pages serves it from `main`, `/ (root)`. QR codes come from the qrcodejs library on cdnjs.
