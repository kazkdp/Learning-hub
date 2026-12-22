# Calculator Studio

Teaches a child to use a calculator. Every sum he presses is acted out with dots, so the answer is never just a number that appears.

| File | What it holds |
|---|---|
| `calc.js` | The calculator itself (`CalcLogic`): what each key does. No page code. |
| `stages.js` | The lesson plan: 28 stages, the puzzle maker (`make`) and Ollie's demo puzzle (`demo`) for each. |
| `dots.js` | The moving dots, coins, tens and groups, drawn on one canvas. |
| `art.js` | The four calculator colours, the shop pictures, the thermometer and the penny line. |
| `game.js` | Joins them up: showing, pressing, help, the demo, the free calculator. |
| `look.css` | How it looks. |

## The order of the lessons

1. **Meeting the keys:** find the key, count and press, C, +, −.
2. **What the keys mean:** act out a story, two-digit numbers, big sums, rub out a slip, pressing = again and again, ×, ÷.
3. **Thinking with it:** which key, a broken key, about how many, can that be right, checking backwards.
4. **Everyday use:** the dot, money, shopping, left-overs, in your head or on the calculator.
5. **Further on:** below zero, the order of a sum, brackets, squares and roots, rounding to the penny, percent.

## Good to know

- The calculator works out sums in the order they are pressed, as a simple one does. Only the bracket stages work out × and ÷ first.
- The demo is one function, `playDemo` in `game.js`, so a new hub-wide demo can replace it.
- The voice is the browser's British voice for every line. When the lines are recorded, take `preferAudio: false` out of `say` in `game.js`.
- `window.calculatorGame.play('percent', 0)` opens any stage and step for testing.
