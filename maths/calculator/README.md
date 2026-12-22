# Calculator Studio

Teaches a child to use a calculator and to check what it says (version 2, Kas's plan, 22 Dec 2026). It teaches the tool, not the maths: every sum is acted out, so nobody needs to know their times tables first.

`calculator.html` is the front page: the chapters. 🔒 Kas, 22 Dec 2026: no free calculator, and no choosing a calculator: it is always the green one. (The two in "The 2 + 3 × 4 test" and in the % demo are pictures of two different machines.) `calculator.html?ch=keys` is a chapter. Each chapter has its own ladder, its own line in the Parent Report and its own saved record (`maths/calculator/keys.html`), and they open in any order.

| Chapter | Stages |
|---|---|
| `keys` Keys & Screen | find, count, clear, rub, digits |
| `sums` Basic Sums & Sense | add, take, times, share, fix, about, slip, back, head, broken |
| `money` Money & Real Life | point, money, shop, round, left |
| `power` Power Keys (`optional` in `kit/curriculum.js`: hidden until a grown-up shows it) | zero, order, brackets, squares, percent |

| File | What it does |
|---|---|
| `kit/keypad.js`, `kit/keypad.css`, `kit/calc.js` | The calculator: keys, screen, the line showing the sum, and what each key does. Shared with other apps, so a change here reaches them. |
| `puzzles.js`, `ch-*.js` | The puzzles, one file per chapter. |
| `dots.js`, `scenes.js` | The pictures: counters, and paper cut-outs (door, bus, till, cars, number line). |
| `words.js` | What Ollie says. The screen shows the whole instruction; out loud it is short. |
| `studio.js`, `home.js`, `game.js` | What both pages share, the front page, and a chapter. |
| `look.css` | The page's look. |

## Rules

- 🔒 Kas: no tap guard on the calculator's keys, ever. `kit/guard.js` is only for the answer cards.
- 🔒 Kas: `kit/keypad.js` knows nothing about lessons, the ladder or stars.
- Wrong keys stay out in the first three stages. After that they go in, and `⌫` puts them right; a slip he fixes himself costs nothing.
- The calculator works from left to right, as a simple one does. Only `mode: 'phone'` does × and ÷ first.
- Blue is the first number and orange is the second, everywhere.
- To test: `calculatorGame.play('shop', 0)` on a chapter page opens any stage and step (steps count from 0).
