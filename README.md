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

[ekjphd.com/English/auto](https://ekjphd.com/English/auto/) plays the same screens on its own and loops, with no presenter, as an open book. The left page holds the title screen; the camera pans across to the right page, where each screen pans in slightly from its own direction, adds any books or cards one every 3 seconds, holds 4 seconds, then turns on the spine. After the last screen the camera pans back to the title. Press F once for fullscreen. Space or the Pause button pauses and resumes. It skips the Questions screen.

## Files

- `index.html`: the 14 screens
- `deck.js`: navigation, section tabs, reveals, QR codes, and auto mode
- `auto/index.html`: loads `index.html` in auto mode, so screens are edited in one place
- `style.css`: the look, using the colors and fonts of the English at UCF site
- `assets/`: images and the favicon
- `SOURCES.md`: the source of every fact and image, by screen

## Publishing

The site is static HTML, CSS, and JavaScript with no build step. GitHub Pages serves it from `main`, `/ (root)`. QR codes come from the qrcodejs library on cdnjs.
