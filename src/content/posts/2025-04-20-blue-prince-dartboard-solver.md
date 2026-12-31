---
title: Blue Prince dartboard solver
description: Click the colored segments you see in the Billiard Room and it works out the answer, one step at a time.
updated: 2026-12-31
tags: [project]
featured: true
image: ../../assets/projects/blue-prince-dartboard-puzzle-solver.png
imageAlt: The solver's dartboard next to a list of what each color means
links:
  - label: Try it
    url: https://www.adamrb.com/blue-prince-dartboard-puzzle-solver/
  - label: Code on GitHub
    url: https://github.com/adamrb/blue-prince-dartboard-puzzle-solver
  - label: Reddit post
    url: https://www.reddit.com/r/BluePrince/comments/1k3vfa9/i_made_an_interactive_solver_for_the_billiards/
---

[Blue Prince](https://store.steampowered.com/app/1569580/Blue_Prince/) is a puzzle game where you explore a mansion by choosing which room goes behind each door, and the layout resets every day. One of the rooms is the Billiard Room, which has a math puzzle on its dartboard. Solving it opens a compartment behind the board with keys in it.

I really enjoyed the dartboard puzzles at first, but as they got harder and I had to start writing out steps, it stopped being fun. I built this solver and [posted it on r/BluePrince](https://www.reddit.com/r/BluePrince/comments/1k3vfa9/i_made_an_interactive_solver_for_the_billiards/).

The rest of this explains the puzzle's rules, including the symbols that show up later in the game, so skip it if you'd rather work them out yourself.

## How the puzzle works

Some of the segments on the board are colored. The color is the operation and the number on that part of the board is the value.

| Color | Operation |
| --- | --- |
| Blue | Add |
| Yellow | Subtract |
| Pink | Multiply |
| Purple | Divide |

You start at the ring closest to the bullseye and work out, and finish each ring before going to the next one. The normal order of operations doesn't apply. The answer is always a whole number from 1 to 20, and you press that number on the board. Each puzzle is a few boards in a row.

After you've solved about a dozen, symbols start showing up in the bullseye. Each one is also colored, and it applies to the running total after every ring that has that color in it. When there's one symbol inside another, you do the inner one first.

| Bullseye symbol | What it does |
| --- | --- |
| Square | Squares the total |
| Diamond | Reverses its digits, so 12 becomes 21 |
| Wavy lines | Rounds it to the nearest 1, 10 or 100, depending on how many there are |

If only the middle third of a segment is colored, you use a third of its number. Later on there's another ring outside the numbers, and a symbol there only changes the number it's next to.

| Outer ring symbol | What it does |
| --- | --- |
| X | Skips the number |
| Slash | Halves it |
| Dots | Multiplies it by the number of dots |
| Diamond | Reverses its digits |

## An example

![The solver with blue on 5 and 2, yellow on 19, purple on 6 and a blue square in the bullseye, next to the steps and a result of 5](../../assets/projects/blue-prince/example.png)

The inner ring has blue on 5 and 2, which adds up to 7. The square in the bullseye is blue, so that gets squared to 49. The next ring has yellow on 19, which leaves 30, and purple on 6 divides that down to 5. You can [open this one in the solver](https://www.adamrb.com/blue-prince-dartboard-puzzle-solver/?s=5:i:a,2:i:a,19:t:s,6:m:d&b=c:b,ia:sq).

## How the solver works

You click the segments and symbols to match what's on your screen, and it shows the math for each ring and the number to press. The whole board is stored in the page's address, so you can share a puzzle with a link. It keeps a history of the puzzles you've entered in your browser's local storage.

It's written in React and TypeScript, the board is an SVG and it runs entirely in the browser on GitHub Pages. It does the math with [fraction.js](https://github.com/rawify/Fraction.js), so dividing by three doesn't leave rounding errors in the answer.

I hadn't seen all of the later symbols when I made it, so I got those rules from online guides and fixed the ones people reported on Reddit and [GitHub](https://github.com/adamrb/blue-prince-dartboard-puzzle-solver/issues). It only takes one symbol per number in the outer ring, and the game can show two. The code is MIT licensed, and the [Blue Prince Wiki](https://blue-prince.fandom.com/wiki/Billiard_Room_Puzzle) has more on the puzzle.
