/* Calculator Studio – chapter 1: Keys & Screen (ch-keys.js). Only the machine: finding keys, clearing, fixing a slip and
   typing longer numbers. No sums. The first three stages keep a wrong key out; from "Fix one slip" on it goes in, because
   seeing a slip and rubbing it out is what he is learning. How the puzzles are written: puzzles.js. */
(function (root) {
  'use strict';
  const { R, pick, D, one } = root.CalcPuzzles;
  const STAGE_LIST = [
    { id: 'find', name: 'Find the key', skill: 'Finding the keys', line: 'Look at the number. Press the same key.', pad: '0123456789',
      steps: [{ note: 'keys 1 to 5' }, { note: 'keys 0 to 9' }, { note: 'numbers drawn the way an old calculator draws them' }] },
    { id: 'count', name: 'Count and press', skill: 'Counting', line: 'Count the dots. Press that number.', pad: '0123456789',
      steps: [{ note: '1 to 5 dots' }, { note: '1 to 9 dots in rows' }, { note: '3 to 9 dots, spread out' }] },
    { id: 'clear', name: 'Clear the screen', skill: 'Clearing the screen', line: 'C makes the screen empty again.', pad: '0123456789C',
      steps: [{ note: 'press a number, then C, with the next key glowing' }, { note: 'no glow' }, { note: 'clear an old number, then press a new one' }] },
    { id: 'rub', name: 'Fix one slip', skill: 'Fixing a slip', line: '⌫ rubs out only the last number. You don’t need to start again.', pad: '0123456789C⌫', noJump: true, sidetrackable: true,
      steps: [{ note: 'the last digit of a two-digit number' }, { note: 'the last digit of a three-digit number' }] },
    { id: 'digits', name: 'Bigger numbers', skill: 'Typing longer numbers', line: 'Start on the left. Press one number, then the next.', pad: '0123456789C⌫', noJump: true,
      steps: [{ note: 'door numbers, like 28' }, { note: 'bus numbers, like 275' }, { note: 'a number he hears and sees on a card' }] }
  ];

  const MAKE = {
    find(s) {
      const n = s === 0 ? R(1, 5) : R(0, 9);
      return one('f' + n, { t: 'keys', keys: [String(n)], caps: [String(n)], big: true, old: s === 2, ask: 'Find this key. Press it.', say: 'Find the ' + n + '. Press it.', tip: 'Look for the same key.' }, { pad: s === 0 ? D('12345') : D('0123456789') });
    },
    count(s) {
      const n = s === 0 ? R(1, 5) : s === 1 ? R(2, 9) : R(3, 9);
      return one('c' + n, { t: 'keys', keys: [String(n)], ask: 'How many dots?', tip: 'Count the dots one at a time.', countTip: true }, { look: { show: n, spread: s === 2 } });
    },
    clear(s) {
      const n = R(1, 9); let m = R(1, 9); if (m === n) m = n % 9 + 1;
      if (s < 2) return one('k' + n, { t: 'keys', keys: [String(n), 'C'], caps: [String(n), 'C'], glow: s === 0, ask: s === 0 ? 'Press the glowing key.' : 'Press the number. Then clear it.', say: 'Press ' + n + '. Then press C to clear it.', tip: 'Look for the same key.' });
      return one('k' + n + m, { t: 'keys', keys: ['C', String(m)], caps: ['C', String(m)], ask: 'Clear the old number. Then press ' + m + '.', tip: 'C clears the screen.' }, { pre: [String(n)] });
    },
    rub(s) {
      const head = s === 0 ? D(R(1, 9)) : D(R(11, 99)), y = R(0, 9); let x = R(1, 9); if (x === y) x = y % 9 + 1;
      const want = head.join('') + y;
      return one('r' + want + x, { t: 'type', keys: D(want), ask: 'Make the screen say ' + want + '.', say: 'The last number is a slip. Rub it out, and make ' + want + '.', tip: 'Only the last number is wrong. ⌫ rubs it out.' }, { pre: head.concat(String(x)), noClear: true, scene: { type: 'card', n: want } });
    },
    digits(s) {
      const n = s === 0 ? R(11, 99) : s === 1 ? R(101, 499) : R(20, 99);
      const more = [{ ask: 'Press the number on the door.' }, { ask: 'Press the number of the bus.' }, { ask: 'Listen. Then press the number.', say: 'Press ' + n + '.' }][s];
      return one('d' + n, Object.assign({ t: 'type', keys: D(n), tip: 'Start on the left. One number at a time.' }, more), { scene: { type: ['door', 'bus', 'card'][s], n: n } });
    }
  };
  root.CalcPuzzles.chapters.keys = { STAGE_LIST: STAGE_LIST, make: MAKE, title: 'Keys & Screen' };
})(typeof window !== 'undefined' ? window : globalThis);
