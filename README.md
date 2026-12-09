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

[ekjphd.com/English/auto](https://ekjphd.com/English/auto/) plays the same screens on its own and loops, with no presenter, as an open book with two screens to a spread. The camera moves over the book, never inside a page: the title on the first left page and screen 2 on the right, then 3 and 4, and so on. The camera shows one page at a time. It pans from each left page to its right page; from a right page, the page turns over on the spine and the camera follows it to the next left page. On each page the screen pans in slightly, adds any books or cards one every 3 seconds, and holds 4 seconds. After the last page the book fades and opens again at the title. Press F once for fullscreen. Space or the Pause button pauses and resumes. It skips the Questions screen.

## Files

- `index.html`: the 14 screens
- `deck.js`: navigation, section tabs, reveals, QR codes, and auto mode
- `auto/index.html`: loads `index.html` in auto mode, so screens are edited in one place
- `style.css`: the look, using the colors and fonts of the English at UCF site
- `assets/`: images and the favicon
- `SOURCES.md`: the source of every fact and image, by screen

## Publishing

The site is static HTML, CSS, and JavaScript with no build step. GitHub Pages serves it from `main`, `/ (root)`. QR codes come from the qrcodejs library on cdnjs.
