/* Time Studio – 15-stage UK KS1/KS2 & Autism/SEND telling-the-time curriculum (v2).
   Research-backed visual-first clock pedagogy:
   - Concrete Zero-Start (Stages 1–2): One-hand hour clock FIRST so a learner who knows
     numbers 1–12 succeeds immediately before a second hand ever appears.
   - Hands-on play throughout: direct-drag clock hands with live window-sky reactions
     and Ollie's Day routine missions (Stages 2, 6, 12, 13, 14).
   - Dedicated Two-Lap 12h ↔ 24h bridge (Stage 14): Dual-ring 1–12 / 13–23 dial +
     "After lunch, add 12" concrete visual rule that fades to real-world 24h clocks.
   - Preserves all 12 original stage IDs verbatim so existing saves stay 100% intact.
   - 9 plain-English skill names for My Stars (within Learning Hub's 3–12 guideline). */
(function () {
  'use strict';

  const STAGE_LIST = [
    {
      id: 'one-hand-tap',
      name: 'Meet the hour hand',
      skill: 'Hour hand',
      mode: 'one-hand-pick',
      key: ['Short hand = hour', 'Look where it points'],
      line: 'This clock has just ONE short hand — the hour hand. Tap the clock pointing to the number!',
      steps: [
        { choices: 2, help: 0, hours: [1, 2, 3, 4, 5, 6], note: '2 one-hand clocks, hours 1–6, warm number halo' },
        { choices: 2, help: 0, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], note: '2 one-hand clocks, all hours 1–12, warm halo' },
        { choices: 2, help: 1, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], note: '2 plain one-hand clocks (no halo)' },
        { choices: 3, help: 1, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], note: '3 plain one-hand clocks' }
      ]
    },
    {
      id: 'one-hand-set',
      name: 'Turn the hour hand',
      skill: 'Hour hand',
      mode: 'one-hand-set',
      noJump: true,
      key: ['Drag or tap to turn', 'Watch the sky change!'],
      line: 'Now turn the short hour hand yourself! Drag it round the clock or tap the arrows.',
      steps: [
        { help: 0, hours: [1, 2, 3, 4, 5, 6], ghost: true, note: 'turn 1-hand clock (hours 1–6) with faint target guide' },
        { help: 0, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ghost: true, note: 'turn 1-hand clock (all hours) with faint guide' },
        { help: 0, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ghost: false, note: 'turn 1-hand clock with warm hour colour' },
        { help: 1, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ghost: false, note: 'turn plain 1-hand clock independently' }
      ]
    },
    {
      id: 'oclock-pick',
      name: 'Meet o’clock',
      skill: 'O’clock',
      mode: 'pick-clock',
      noJump: true,
      previewKey: 'one-to-two',
      key: ['Short hand = hour', 'Long hand at 12 = o’clock'],
      line: 'Now the long minute hand joins in! When the long hand points straight up to 12, it is o’clock.',
      steps: [
        { choices: 2, help: 0, hours: [1, 2, 3, 4, 5, 6], note: '2 clocks, hours 1–6, colour-coded hands' },
        { choices: 2, help: 0, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], note: '2 clocks, all hours, colour-coded hands' },
        { choices: 2, help: 1, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], note: '2 plain clocks (no colour clues)' },
        { choices: 3, help: 1, hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], note: '3 plain clocks' }
      ]
    },
    {
      id: 'oclock-read',
      name: 'Read o’clock',
      skill: 'O’clock',
      mode: 'read',
      noJump: true,
      key: ['Look at the short hand'],
      line: 'Look at the clock face and pick the time that matches it.',
      steps: [
        { choices: 2, help: 0, mins: [0], note: '2 choices, colour-coded hands' },
        { choices: 3, help: 0, mins: [0], note: '3 choices, colour-coded hands' },
        { choices: 3, help: 1, mins: [0], note: '3 choices, plain clock' },
        { choices: 4, help: 2, mins: [0], note: '4 plain choices, plain clock' }
      ]
    },
    {
      id: 'half-past',
      name: 'Half past',
      skill: 'Half past',
      mode: 'read',
      noJump: true,
      previewKey: 'oclock-vs-half',
      key: ['Long hand at 6 = half past'],
      line: 'When the long hand goes halfway round to 6, it is HALF PAST the hour!',
      steps: [
        { subMode: 'pick-clock', choices: 2, help: 0, mins: [30], note: '2 clocks, half-circle shading on' },
        { subMode: 'read', choices: 3, help: 0, mins: [30], note: '3 choices, half-circle shading on' },
        { subMode: 'read', choices: 3, help: 1, mins: [30], note: '3 choices, plain clock' },
        { subMode: 'read', choices: 4, help: 2, mins: [0, 30], note: '4 plain choices, o’clock and half past mixed' }
      ]
    },
    {
      id: 'set-basic',
      name: 'Help Ollie: set the clock',
      skill: 'Setting the clock',
      mode: 'set',
      noJump: true,
      key: ['Drag the hands', 'Help Ollie through his day'],
      line: 'Help Ollie and his friends through their day! Drag the clock hands or tap the arrows to set the time.',
      steps: [
        { help: 0, mins: [0],     stepMin: 60, ghost: true,  mission: true, note: 'set o’clock for Ollie’s day with faint target guide' },
        { help: 1, mins: [0],     stepMin: 60, ghost: false, mission: true, note: 'set o’clock for Ollie’s day on a plain clock' },
        { help: 0, mins: [30],    stepMin: 30, ghost: false, mission: true, note: 'set half past for Ollie’s day (30-min steps)' },
        { help: 1, mins: [0, 30], stepMin: 30, ghost: false, mission: true, note: 'set o’clock and half past on a plain clock' }
      ]
    },
    {
      id: 'quarter-past',
      name: 'Quarter past',
      skill: 'Quarter past and to',
      mode: 'read',
      noJump: true,
      previewKey: 'quarter-past',
      key: ['Long hand at 3 = quarter past'],
      line: 'When the long hand points to 3, a quarter of the hour has gone — QUARTER PAST!',
      steps: [
        { subMode: 'pick-clock', choices: 2, help: 0, mins: [15], note: '2 clocks, quarter-slice shading on' },
        { subMode: 'read', choices: 3, help: 0, mins: [15], note: '3 choices, quarter-slice shading on' },
        { subMode: 'read', choices: 3, help: 1, mins: [15], note: '3 choices, plain clock' },
        { subMode: 'read', choices: 4, help: 2, mins: [0, 15, 30], note: '4 plain choices, o’clock, quarter past & half past' }
      ]
    },
    {
      id: 'quarter-to',
      name: 'Quarter to',
      skill: 'Quarter past and to',
      mode: 'read',
      noJump: true,
      previewKey: 'quarter-past-vs-to',
      key: ['Long hand at 9 = quarter to the NEXT hour'],
      line: 'When the long hand points to 9, there is one quarter left until the NEXT hour — QUARTER TO!',
      steps: [
        { subMode: 'pick-clock', choices: 2, help: 0, mins: [45], note: '2 clocks, amber slice pointing to the next hour' },
        { subMode: 'read', choices: 3, help: 0, mins: [45], note: '3 choices, next-hour ring clue on' },
        { subMode: 'read', choices: 3, help: 1, mins: [45], note: '3 choices, plain clock' },
        { subMode: 'read', choices: 4, help: 2, mins: [15, 30, 45], note: '4 plain choices, quarter past, half past & quarter to' }
      ]
    },
    {
      id: 'five-past',
      name: 'Minutes past (in 5s)',
      skill: 'Minutes in 5s',
      mode: 'read',
      noJump: true,
      previewKey: 'five-past',
      key: ['Count in 5s from 12'],
      line: 'Each big number is 5 minutes! Count in 5s from 12 to read minutes PAST the hour.',
      steps: [
        { choices: 3, help: 0, mins: [5, 10, 20],     ring: 'five-past', note: '5, 10, 20 past with outer 5-minute ring' },
        { choices: 3, help: 0, mins: [5, 10, 20, 25], ring: 'five-past', note: '5 to 25 past with outer 5-minute ring' },
        { choices: 3, help: 1, mins: [5, 10, 20, 25], ring: 'none',      note: 'minutes past on a plain clock' },
        { choices: 4, help: 2, mins: [5, 10, 15, 20, 25, 30], ring: 'none', note: '4 plain choices, all past-the-hour times' }
      ]
    },
    {
      id: 'five-to',
      name: 'Minutes to the hour',
      skill: 'Minutes in 5s',
      mode: 'read',
      noJump: true,
      previewKey: 'five-to',
      key: ['Count 5s left to 12'],
      line: 'Past the 6, count the 5-minute jumps LEFT until 12 — that tells you how many minutes TO the next hour!',
      steps: [
        { choices: 3, help: 0, mins: [35, 40, 50, 55], ring: 'five-to', note: '25, 20, 10, 5 to with remaining-minutes ring' },
        { choices: 3, help: 0, mins: [5, 10, 20, 25, 35, 40, 50, 55], ring: 'five-all', note: 'mixed past and to with ring clue' },
        { choices: 3, help: 1, mins: [5, 10, 20, 25, 35, 40, 50, 55], ring: 'none', note: 'mixed past and to on a plain clock' },
        { choices: 4, help: 2, mins: [5, 10, 15, 20, 25, 35, 40, 45, 50, 55], ring: 'none', note: '4 plain choices, any 5-minute time' }
      ]
    },
    {
      id: 'digital',
      name: 'Analogue and digital',
      skill: 'Digital time',
      mode: 'digital',
      fluent: true,
      noJump: true,
      key: ['Hours : Minutes'],
      line: 'Digital clocks show the hour first, then two dots, then the minutes — like 3:15 for quarter past 3!',
      steps: [
        { dir: 'to-dig',   choices: 3, help: 0, mins: [0, 30], note: 'clock to digital (:00 and :30), colour-matched' },
        { dir: 'to-dig',   choices: 3, help: 0, mins: [15, 45], note: 'clock to digital (:15 and :45), colour-matched' },
        { dir: 'to-dig',   choices: 3, help: 1, mins: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], note: 'clock to digital (5-minute times), plain' },
        { dir: 'to-clock', choices: 3, help: 2, mins: [0, 15, 20, 30, 40, 45, 50], note: 'digital to clock face, plain' }
      ]
    },
    {
      id: 'set-five',
      name: 'Set any 5-minute time',
      skill: 'Setting the clock',
      mode: 'set',
      fluent: true,
      noJump: true,
      key: ['Set quarters & 5-minute times'],
      line: 'Drag the hands to set any quarter or 5-minute time — from words, routines, or digital clocks!',
      steps: [
        { help: 0, mins: [15, 45], stepMin: 15, promptKind: 'words', mission: true, note: 'set quarter past & quarter to (15-min steps)' },
        { help: 0, mins: [5, 10, 20, 25, 35, 40, 50, 55], stepMin: 5, promptKind: 'words', mission: false, note: 'set 5-minute times from words, ring clue on' },
        { help: 1, mins: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], stepMin: 5, promptKind: 'digital', mission: false, note: 'set 5-minute times from digital, plain clock' }
      ]
    },
    {
      id: 'day-routine',
      name: 'Morning (am) & afternoon (pm)',
      skill: 'Day and 24-hour time',
      mode: 'routine',
      fluent: true,
      noJump: true,
      previewKey: 'am-vs-pm',
      key: ['Lap 1 = morning (am)', 'Lap 2 = afternoon & evening (pm)'],
      line: 'The hour hand goes round the clock TWICE every day! Morning is am, and afternoon or evening is pm.',
      steps: [
        { ask: 'ampm',    choices: 2, help: 0, note: 'choose am or pm for Ollie & friends’ storybook day' },
        { ask: 'digital', choices: 3, help: 0, note: 'match the scene and clock to the right am/pm digital time' },
        { ask: 'set-ampm', choices: 2, help: 1, note: 'set the clock AND pick am or pm for the daily scene' }
      ]
    },
    {
      id: 'two-lap-24h',
      name: 'Two laps: 12-hour to 24-hour',
      skill: 'Day and 24-hour time',
      mode: 'two-lap',
      fluent: true,
      noJump: true,
      previewKey: 'two-lap-intro',
      key: ['Lap 1: 01 to 12 (am)', 'Lap 2: 13 to 23 & 00 (+12 after lunch)'],
      line: 'A 24-hour clock keeps counting on Lap 2 after lunch! 1 pm becomes 13:00 — just add 12.',
      steps: [
        { ask: 'set-lap2',       help: 0, ring24: true,  formula: true,  note: 'hands-on Two-Lap dial: switch to Lap 2 & drag to match a 24-hour time' },
        { ask: 'to-24-guided',   choices: 3, help: 0, ring24: true,  formula: true,  note: 'match afternoon & evening scenes to 24-hour digital with Dual-Ring & +12 bridge' },
        { ask: 'convert-bridge', choices: 3, help: 1, ring24: false, formula: true,  note: 'convert morning, midday, afternoon & midnight times to 24-hour (+12 cue only)' },
        { ask: 'h24-plain',      choices: 4, help: 2, ring24: false, formula: false, note: 'plain real-world 24-hour digital ↔ 12-hour & daily scenes (no scaffolds)' }
      ]
    },
    {
      id: 'elapsed',
      name: 'How long & what time next?',
      skill: 'Time problems',
      mode: 'elapsed',
      fluent: true,
      noJump: true,
      key: ['Start time', '+ Jump', 'Finish time'],
      line: 'Use the clock to work out what time something finishes, or how long an activity took!',
      steps: [
        { ask: 'after',    choices: 3, help: 0, note: 'find the finish time (30 mins or 1 hour later), sweep clue on' },
        { ask: 'duration', choices: 3, help: 0, note: 'how long did it take? (compare start & finish clocks)' },
        { ask: 'mix',      choices: 4, help: 1, note: 'mixed real-life finish-time & duration problems, plain clocks' }
      ]
    }
  ];

  /* =====================================================================
     ERRORLESS FIRST-CONTACT SIDE-BY-SIDE PREVIEWS
     ===================================================================== */
  const PREVIEWS = {
    'one-to-two': {
      left:  { h: 3, m: 0, label: 'Short hand at 3', opts: { oneHand: true, haloHour: 3 }, say: 'You already know the short hour hand pointing at 3.' },
      right: { h: 3, m: 0, label: '3 o’clock',       opts: { haloHour: 3 }, say: 'Now the long minute hand points up to 12. Together they say 3 o’clock!' }
    },
    'oclock-vs-half': {
      left:  { h: 3, m: 0,  label: '3 o’clock',     opts: { sector: 'none', haloHour: 3 }, say: 'Look: the long hand points up to 12. That is 3 o’clock.' },
      right: { h: 3, m: 30, label: 'half past 3',   opts: { sector: 'half', haloHour: 3 }, say: 'Now the long hand goes halfway down to 6. That is half past 3.' }
    },
    'quarter-past': {
      left:  { h: 5, m: 0,  label: '5 o’clock',      opts: { sector: 'none', haloHour: 5 },  say: 'Here is 5 o’clock, with the long hand at 12.' },
      right: { h: 5, m: 15, label: 'quarter past 5', opts: { sector: 'qpast', haloHour: 5 }, say: 'A quarter turn to 3 makes quarter past 5.' }
    },
    'quarter-past-vs-to': {
      left:  { h: 4, m: 15, label: 'quarter past 4', opts: { sector: 'qpast', haloHour: 4 }, say: 'At 3, it is quarter past 4.' },
      right: { h: 4, m: 45, label: 'quarter to 5',   opts: { sector: 'qto', nextArrow: true }, say: 'At 9, there is one quarter left until 5 — quarter to 5!' }
    },
    'five-past': {
      left:  { h: 2, m: 5,  label: '5 past 2',  opts: { sector: 'past', ring: 'five-past' }, say: 'One big jump from 12 to 1 is 5 minutes — 5 past 2.' },
      right: { h: 2, m: 10, label: '10 past 2', opts: { sector: 'past', ring: 'five-past' }, say: 'Two jumps: 5, 10 — 10 past 2!' }
    },
    'five-to': {
      left:  { h: 6, m: 50, label: '10 to 7', opts: { sector: 'to', ring: 'five-to', nextArrow: true }, say: 'At 10, two jumps are left to 12 — 10 to 7.' },
      right: { h: 6, m: 55, label: '5 to 7',  opts: { sector: 'to', ring: 'five-to', nextArrow: true }, say: 'At 11, just 5 minutes are left — 5 to 7!' }
    },
    'am-vs-pm': {
      left:  { h: 8, m: 0, h24: 8,  period: 'morning', label: '8:00 am · Morning',   opts: { haloHour: 8 }, say: '8 o’clock in the morning is 8 A M — bright sunshine and breakfast!' },
      right: { h: 8, m: 0, h24: 20, period: 'night',   label: '8:00 pm · Bedtime',   opts: { haloHour: 8 }, say: '8 o’clock at night is 8 P M — moon and stars for bedtime!' }
    },
    'two-lap-intro': {
      left:  { h: 3, m: 0, h24: 3,  period: 'morning',   label: 'Lap 1 · 3 am = 03:00', opts: { ring: 'lap2', lap: 1, haloHour: 3 }, say: 'On Lap 1 before lunch, the numbers stay 1 to 12.' },
      right: { h: 3, m: 0, h24: 15, period: 'afternoon', label: 'Lap 2 · 3 pm = 15:00 (+12)', opts: { ring: 'lap2', lap: 2, haloHour: 3 }, say: 'On Lap 2 after lunch, keep counting past 12! 3 plus 12 is 15 — 15:00!' }
    }
  };

  /* =====================================================================
     STORYBOOK DAILY ROUTINES & OLLIE'S DAY MISSIONS
     Each item links to a baked Nano Banana WebP scene (with instant SVG fallback).
     ===================================================================== */
  const ROUTINE_ITEMS = [
    { id: 'rt-wake',    imgKey: 'scene:wake',          who: 'leo',   act: 'wave',  period: 'morning',   icon: '🌅', short: 'Wake up',         title: 'Leo wakes up for the morning.',       h: 7,  m: 0,  ampm: 'am', h24: 7  },
    { id: 'rt-bkfast',  imgKey: 'scene:breakfast',     who: 'maya',  act: 'happy', period: 'morning',   icon: '🥣', short: 'Breakfast',       title: 'Maya eats breakfast before school.',  h: 7,  m: 30, ampm: 'am', h24: 7  },
    { id: 'rt-walk',    imgKey: 'scene:walk',          who: 'rex',   act: 'wag',   period: 'morning',   icon: '🐾', short: 'Morning walk',    title: 'Rex goes for his morning walk.',      h: 8,  m: 15, ampm: 'am', h24: 8  },
    { id: 'rt-school',  imgKey: 'scene:school',        who: 'leo',   act: 'wave',  period: 'morning',   icon: '🏫', short: 'School starts',   title: 'School starts in the morning.',       h: 9,  m: 0,  ampm: 'am', h24: 9  },
    { id: 'rt-break',   imgKey: 'scene:break',         who: 'maya',  act: 'jump',  period: 'morning',   icon: '🍎', short: 'Morning break',   title: 'Morning break time at school.',       h: 10, m: 30, ampm: 'am', h24: 10 },
    { id: 'rt-read',    imgKey: 'scene:morning-story', who: 'ollie', act: 'read',  period: 'morning',   icon: '📖', short: 'Morning story',   title: 'Ollie reads a morning story.',        h: 11, m: 15, ampm: 'am', h24: 11 },
    { id: 'rt-lunch',   imgKey: 'scene:lunch',         who: 'leo',   act: 'happy', period: 'midday',    icon: '🥪', short: 'Lunchtime',       title: 'Lunchtime in the middle of the day.', h: 12, m: 0,  ampm: 'pm', h24: 12 },
    { id: 'rt-lunch2',  imgKey: 'scene:lunch',         who: 'maya',  act: 'happy', period: 'midday',    icon: '🥪', short: 'Lunch play',      title: 'Lunchtime play at half past 12.',     h: 12, m: 30, ampm: 'pm', h24: 12 },
    { id: 'rt-music',   imgKey: 'scene:afternoon-club',who: 'ollie', act: 'happy', period: 'afternoon', icon: '🎵', short: 'Afternoon music', title: 'Ollie plays afternoon music.',        h: 1,  m: 0,  ampm: 'pm', h24: 13 },
    { id: 'rt-art',     imgKey: 'scene:painting',      who: 'maya',  act: 'clap',  period: 'afternoon', icon: '🎨', short: 'Painting',        title: 'Afternoon painting lesson.',          h: 2,  m: 0,  ampm: 'pm', h24: 14 },
    { id: 'rt-home',    imgKey: 'scene:hometime',      who: 'leo',   act: 'jump',  period: 'afternoon', icon: '🎒', short: 'Home time',       title: 'Home time after school!',             h: 3,  m: 15, ampm: 'pm', h24: 15 },
    { id: 'rt-snack',   imgKey: 'scene:hometime',      who: 'maya',  act: 'happy', period: 'afternoon', icon: '🍓', short: 'After-school snack', title: 'Maya has an afternoon snack.',     h: 3,  m: 30, ampm: 'pm', h24: 15 },
    { id: 'rt-park',    imgKey: 'scene:park',          who: 'rex',   act: 'wag',   period: 'afternoon', icon: '⚽', short: 'Park play',       title: 'Rex plays in the park after school.', h: 4,  m: 0,  ampm: 'pm', h24: 16 },
    { id: 'rt-tea',     imgKey: 'scene:dinner',        who: 'maya',  act: 'happy', period: 'evening',   icon: '🍝', short: 'Dinner time',     title: 'Dinner time in the early evening.',   h: 5,  m: 30, ampm: 'pm', h24: 17 },
    { id: 'rt-bath',    imgKey: 'scene:bath',          who: 'leo',   act: 'wave',  period: 'evening',   icon: '🛁', short: 'Warm bath',       title: 'Warm bath before bedtime.',           h: 6,  m: 45, ampm: 'pm', h24: 18 },
    { id: 'rt-story',   imgKey: 'scene:bedtime-story', who: 'ollie', act: 'read',  period: 'evening',   icon: '📚', short: 'Bedtime story',   title: 'Cosy bedtime story with Ollie.',      h: 7,  m: 30, ampm: 'pm', h24: 19 },
    { id: 'rt-bed',     imgKey: 'scene:bedtime',       who: 'milo',  act: 'sleep', period: 'night',     icon: '🌙', short: 'Bedtime',         title: 'Milo curls up for bedtime.',          h: 8,  m: 0,  ampm: 'pm', h24: 20 },
    { id: 'rt-stars',   imgKey: 'scene:stars',         who: 'ollie', act: 'idle',  period: 'night',     icon: '⭐', short: 'Stargazing',      title: 'Ollie watches the stars at night.',   h: 9,  m: 30, ampm: 'pm', h24: 21 },
    { id: 'rt-late',    imgKey: 'scene:stars',         who: 'milo',  act: 'sleep', period: 'night',     icon: '🌌', short: 'Quiet night',     title: 'Everyone is snug asleep at night.',   h: 10, m: 0,  ampm: 'pm', h24: 22 },
    { id: 'rt-midn',    imgKey: 'scene:midnight',      who: 'ollie', act: 'idle',  period: 'night',     icon: '🦉', short: 'Midnight',        title: 'Midnight! A brand-new day begins.',   h: 12, m: 0,  ampm: 'am', h24: 0  }
  ];

  /* Ollie's Day mission templates for Stage 6 (set-basic) and Stage 12 (set-five) */
  const SET_MISSIONS = [
    { h: 7,  m: 0,  h24: 7,  period: 'morning',   imgKey: 'scene:wake',          who: 'leo',   short: 'Help Leo wake up at 7 o’clock!' },
    { h: 8,  m: 0,  h24: 8,  period: 'morning',   imgKey: 'scene:breakfast',     who: 'maya',  short: 'Time for Maya’s breakfast at 8 o’clock!' },
    { h: 9,  m: 0,  h24: 9,  period: 'morning',   imgKey: 'scene:school',        who: 'leo',   short: 'Ring the school bell at 9 o’clock!' },
    { h: 12, m: 0,  h24: 12, period: 'midday',    imgKey: 'scene:lunch',         who: 'leo',   short: 'Set lunchtime for 12 o’clock!' },
    { h: 2,  m: 0,  h24: 14, period: 'afternoon', imgKey: 'scene:painting',      who: 'maya',  short: 'Start painting class at 2 o’clock!' },
    { h: 4,  m: 0,  h24: 16, period: 'afternoon', imgKey: 'scene:park',          who: 'rex',   short: 'Take Rex to the park at 4 o’clock!' },
    { h: 6,  m: 0,  h24: 18, period: 'evening',   imgKey: 'scene:dinner',        who: 'maya',  short: 'Serve dinner at 6 o’clock!' },
    { h: 8,  m: 0,  h24: 20, period: 'night',     imgKey: 'scene:bedtime',       who: 'milo',  short: 'Tuck Milo into bed at 8 o’clock!' },
    { h: 7,  m: 30, h24: 7,  period: 'morning',   imgKey: 'scene:breakfast',     who: 'maya',  short: 'Breakfast is at half past 7!' },
    { h: 10, m: 30, h24: 10, period: 'morning',   imgKey: 'scene:break',         who: 'maya',  short: 'Morning break is at half past 10!' },
    { h: 12, m: 30, h24: 12, period: 'midday',    imgKey: 'scene:lunch',         who: 'leo',   short: 'Lunchtime play is at half past 12!' },
    { h: 3,  m: 30, h24: 15, period: 'afternoon', imgKey: 'scene:hometime',      who: 'leo',   short: 'Home time is at half past 3!' },
    { h: 5,  m: 30, h24: 17, period: 'evening',   imgKey: 'scene:dinner',        who: 'maya',  short: 'Dinner is at half past 5!' },
    { h: 7,  m: 30, h24: 19, period: 'evening',   imgKey: 'scene:bedtime-story', who: 'ollie', short: 'Ollie’s bedtime story is at half past 7!' },
    { h: 8,  m: 15, h24: 8,  period: 'morning',   imgKey: 'scene:walk',          who: 'rex',   short: 'Rex’s walk starts at quarter past 8!' },
    { h: 11, m: 15, h24: 11, period: 'morning',   imgKey: 'scene:morning-story', who: 'ollie', short: 'Story circle starts at quarter past 11!' },
    { h: 3,  m: 15, h24: 15, period: 'afternoon', imgKey: 'scene:hometime',      who: 'leo',   short: 'School finishes at quarter past 3!' },
    { h: 6,  m: 45, h24: 18, period: 'evening',   imgKey: 'scene:bath',          who: 'leo',   short: 'Warm bath time is quarter to 7!' },
    { h: 7,  m: 45, h24: 19, period: 'evening',   imgKey: 'scene:bedtime-story', who: 'ollie', short: 'Pyjamas on at quarter to 8!' }
  ];

  /* =====================================================================
     STAGE 15: REAL-LIFE ELAPSED TIME & FINISH-TIME PROBLEMS
     ===================================================================== */
  const ELAPSED_ITEMS = [
    { id: 'el-a1', ask: 'after', title: 'Leo starts reading at 4:00. He reads for 30 minutes.',          h1: 4, m1: 0,  jump: 30, h2: 4, m2: 30, who: 'leo',   imgKey: 'scene:morning-story' },
    { id: 'el-a2', ask: 'after', title: 'Painting starts at 2:00 and lasts 1 hour.',                     h1: 2, m1: 0,  jump: 60, h2: 3, m2: 0,  who: 'maya',  imgKey: 'scene:painting' },
    { id: 'el-a3', ask: 'after', title: 'Maya bakes muffins at 3:30. They take 30 minutes.',             h1: 3, m1: 30, jump: 30, h2: 4, m2: 0,  who: 'maya',  imgKey: 'scene:dinner' },
    { id: 'el-a4', ask: 'after', title: 'Rex’s walk starts at 8:15 and lasts 30 minutes.',               h1: 8, m1: 15, jump: 30, h2: 8, m2: 45, who: 'rex',   imgKey: 'scene:walk' },
    { id: 'el-a5', ask: 'after', title: 'Football starts at 10:00 and lasts 1 hour.',                    h1: 10, m1: 0, jump: 60, h2: 11, m2: 0, who: 'leo',   imgKey: 'scene:park' },
    { id: 'el-a6', ask: 'after', title: 'The bus leaves at 1:15. The ride takes 15 minutes.',            h1: 1, m1: 15, jump: 15, h2: 1, m2: 30, who: 'ollie', imgKey: 'scene:hometime' },
    { id: 'el-a7', ask: 'after', title: 'Music club starts at 5:30 and lasts 1 hour.',                   h1: 5, m1: 30, jump: 60, h2: 6, m2: 30, who: 'maya',  imgKey: 'scene:afternoon-club' },
    { id: 'el-a8', ask: 'after', title: 'Story club starts at 3:45 and lasts 30 minutes.',               h1: 3, m1: 45, jump: 30, h2: 4, m2: 15, who: 'leo',   imgKey: 'scene:bedtime-story' },

    { id: 'el-d1', ask: 'duration', title: 'Leo started drawing at 2:00 and finished at 2:30.',          h1: 2, m1: 0,  jump: 30, h2: 2, m2: 30, wrongDurs: [15, 45, 60], imgKey: 'scene:painting' },
    { id: 'el-d2', ask: 'duration', title: 'The bus left at 9:00 and arrived at 9:45.',                  h1: 9, m1: 0,  jump: 45, h2: 9, m2: 45, wrongDurs: [15, 30, 60], imgKey: 'scene:school' },
    { id: 'el-d3', ask: 'duration', title: 'Maya read from 7:15 to 7:30.',                               h1: 7, m1: 15, jump: 15, h2: 7, m2: 30, wrongDurs: [30, 45, 60], imgKey: 'scene:bedtime-story' },
    { id: 'el-d4', ask: 'duration', title: 'Park play ran from 4:00 to 5:00.',                           h1: 4, m1: 0,  jump: 60, h2: 5, m2: 0,  wrongDurs: [15, 30, 45], imgKey: 'scene:park' },
    { id: 'el-d5', ask: 'duration', title: 'The train left at 11:30 and arrived at 12:00.',              h1: 11, m1: 30, jump: 30, h2: 12, m2: 0, wrongDurs: [15, 45, 60], imgKey: 'scene:lunch' },
    { id: 'el-d6', ask: 'duration', title: 'Ollie’s music lasted from 3:10 to 3:30.',                    h1: 3, m1: 10, jump: 20, h2: 3, m2: 30, wrongDurs: [10, 30, 40], imgKey: 'scene:afternoon-club' },
    { id: 'el-d7', ask: 'duration', title: 'Milo napped from 1:15 to 2:00.',                             h1: 1, m1: 15, jump: 45, h2: 2, m2: 0,  wrongDurs: [15, 30, 60], imgKey: 'scene:bedtime' },
    { id: 'el-d8', ask: 'duration', title: 'Dinner cooked from 6:05 to 6:30.',                           h1: 6, m1: 5,  jump: 25, h2: 6, m2: 30, wrongDurs: [15, 20, 35], imgKey: 'scene:dinner' }
  ];

  const REAL_LIFE_PROMPTS = [
    'Look at a real clock near you — which number is the short hour hand pointing to?',
    'Ask a grown-up what time dinner or your next break is today!',
    'Spot a digital clock in the kitchen or on a screen — is it morning (am) or afternoon/evening (pm)?',
    'Try the +12 trick on a real afternoon time: what is 3 pm on a 24-hour clock? (15:00!)',
    'Count in 5s around a clock with a grown-up: 5, 10, 15, 20, 25, 30!'
  ];

  window.TS_CONTENT = {
    STAGE_LIST,
    PREVIEWS,
    ROUTINE_ITEMS,
    SET_MISSIONS,
    ELAPSED_ITEMS,
    REAL_LIFE_PROMPTS
  };
})();
