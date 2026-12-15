/* Time Studio – 12-stage UK KS1/KS2 & SEND telling-the-time curriculum (v1).
   Same visual-contrast & fluency-first architecture as Describing Studio:
   - 8 plain-English skill names for My Stars (cleanly inside Learning Hub's 3–8 guideline).
   - Halfway visual-scaffold fading inside every stage (colour-coded hands, pastel sectors &
     5-minute outer rings fade out to a real plain classroom clock).
   - Errorless side-by-side preview keys (previewKey) on brand-new clock concepts.
   - Safe noJump boundaries across cognitive shifts & fluent:true multi-day gates on Stages 9–12. */
(function () {
  'use strict';

  const STAGE_LIST = [
    {
      id: 'oclock-pick',
      name: 'O’clock: tap the clock',
      skill: 'O’clock',
      mode: 'pick-clock',
      key: ['Short hand = hour', 'Long hand at 12 = o’clock'],
      line: 'The short hand points to the hour. When the long hand points up to 12, it is o’clock!',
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
      line: 'Now look at the clock and pick the time that matches it.',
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
      name: 'Set the clock',
      skill: 'Setting the clock',
      mode: 'set',
      noJump: true,
      key: ['Move the hands'],
      line: 'Now it is your turn to move the hands! Tap the buttons or tap the clock face to set the time.',
      steps: [
        { help: 0, mins: [0],  stepMin: 60, ghost: true,  note: 'set o’clock with faint target guide' },
        { help: 1, mins: [0],  stepMin: 60, ghost: false, note: 'set o’clock on a plain clock' },
        { help: 0, mins: [30], stepMin: 30, ghost: false, note: 'set half past (30-minute steps, colour clue)' },
        { help: 1, mins: [0, 30], stepMin: 30, ghost: false, note: 'set o’clock and half past, plain clock' }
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
      line: 'Set the clock to any quarter or 5-minute time — in words or digital!',
      steps: [
        { help: 0, mins: [15, 45], stepMin: 15, promptKind: 'words', note: 'set quarter past & quarter to (15-min steps)' },
        { help: 0, mins: [5, 10, 20, 25, 35, 40, 50, 55], stepMin: 5, promptKind: 'words', note: 'set 5-minute times from words, ring clue on' },
        { help: 1, mins: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], stepMin: 5, promptKind: 'digital', note: 'set 5-minute times from digital, plain clock' }
      ]
    },
    {
      id: 'day-routine',
      name: 'AM, PM & daily routines',
      skill: 'Day and routines',
      mode: 'routine',
      fluent: true,
      noJump: true,
      key: ['am = morning', 'pm = afternoon & evening'],
      line: 'Every clock time happens twice a day! Morning times are am, and afternoon or evening times are pm.',
      steps: [
        { ask: 'ampm',    choices: 2, help: 0, note: 'choose am or pm for a daily routine' },
        { ask: 'digital', choices: 3, help: 0, note: 'match the scene and clock to the right am/pm time' },
        { ask: 'h24',     choices: 3, help: 1, note: 'match everyday afternoon routines to 24-hour digital clocks' }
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
    'oclock-vs-half': {
      left:  { h: 3, m: 0,  label: '3 o’clock',     opts: { sector: 'none', haloHour: 3 }, say: 'Look: the long hand points up to 12. That is 3 o’clock.' },
      right: { h: 3, m: 30, label: 'half past 3',   opts: { sector: 'half', haloHour: 3 }, say: 'Now the long hand goes halfway down to 6. That is half past 3.' }
    },
    'quarter-past': {
      left:  { h: 5, m: 0,  label: '5 o’clock',     opts: { sector: 'none', haloHour: 5 },  say: 'Here is 5 o’clock, with the long hand at 12.' },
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
    }
  };

  /* =====================================================================
     STAGE 11: AM / PM & UK DAILY ROUTINES (Hub Cast + Calm Sky Backdrops)
     ===================================================================== */
  const ROUTINE_ITEMS = [
    { id: 'rt-wake',    who: 'leo',   act: 'wave',  period: 'morning',   icon: '🌅', title: 'Leo wakes up for the day.',         h: 7,  m: 0,  ampm: 'am', h24: 7  },
    { id: 'rt-bkfast',  who: 'maya',  act: 'happy', period: 'morning',   icon: '🥣', title: 'Maya eats breakfast before school.', h: 7,  m: 30, ampm: 'am', h24: 7  },
    { id: 'rt-walk',    who: 'rex',   act: 'wag',   period: 'morning',   icon: '🐾', title: 'Rex goes for his morning walk.',     h: 8,  m: 15, ampm: 'am', h24: 8  },
    { id: 'rt-school',  who: 'leo',   act: 'wave',  period: 'morning',   icon: '🏫', title: 'School starts in the morning.',      h: 9,  m: 0,  ampm: 'am', h24: 9  },
    { id: 'rt-break',   who: 'maya',  act: 'jump',  period: 'morning',   icon: '🍎', title: 'Morning break time at school.',      h: 10, m: 30, ampm: 'am', h24: 10 },
    { id: 'rt-read',    who: 'ollie', act: 'read',  period: 'morning',   icon: '📖', title: 'Ollie reads a morning story.',       h: 11, m: 15, ampm: 'am', h24: 11 },
    { id: 'rt-lunch',   who: 'leo',   act: 'happy', period: 'midday',    icon: '🥪', title: 'Lunchtime in the middle of the day.', h: 12, m: 30, ampm: 'pm', h24: 12 },
    { id: 'rt-art',     who: 'maya',  act: 'clap',  period: 'afternoon', icon: '🎨', title: 'Afternoon painting lesson.',         h: 2,  m: 0,  ampm: 'pm', h24: 14 },
    { id: 'rt-home',    who: 'leo',   act: 'jump',  period: 'afternoon', icon: '🎒', title: 'Home time after school!',            h: 3,  m: 15, ampm: 'pm', h24: 15 },
    { id: 'rt-park',    who: 'rex',   act: 'wag',   period: 'afternoon', icon: '⚽', title: 'Rex plays in the park after school.', h: 4,  m: 0,  ampm: 'pm', h24: 16 },
    { id: 'rt-tea',     who: 'maya',  act: 'happy', period: 'evening',   icon: '🍝', title: 'Dinner time in the early evening.',  h: 5,  m: 30, ampm: 'pm', h24: 17 },
    { id: 'rt-bath',    who: 'leo',   act: 'wave',  period: 'evening',   icon: '🛁', title: 'Warm bath before bedtime.',          h: 6,  m: 45, ampm: 'pm', h24: 18 },
    { id: 'rt-story',   who: 'ollie', act: 'read',  period: 'evening',   icon: '📚', title: 'Bedtime story with Ollie.',          h: 7,  m: 30, ampm: 'pm', h24: 19 },
    { id: 'rt-bed',     who: 'milo',  act: 'sleep', period: 'night',     icon: '🌙', title: 'Milo curls up for bedtime.',         h: 8,  m: 0,  ampm: 'pm', h24: 20 },
    { id: 'rt-stars',   who: 'ollie', act: 'idle',  period: 'night',     icon: '⭐', title: 'Ollie watches the stars at night.',  h: 9,  m: 30, ampm: 'pm', h24: 21 }
  ];

  /* =====================================================================
     STAGE 12: REAL-LIFE ELAPSED TIME & FINISH-TIME PROBLEMS
     ===================================================================== */
  const ELAPSED_ITEMS = [
    // Step 1 & Mix: "What time will it finish?" (start + jumpMins -> end)
    { id: 'el-a1', ask: 'after', title: 'Leo starts reading at 4:00. He reads for 30 minutes.',          h1: 4, m1: 0,  jump: 30, h2: 4, m2: 30, who: 'leo' },
    { id: 'el-a2', ask: 'after', title: 'The film starts at 2:00 and lasts 1 hour.',                      h1: 2, m1: 0,  jump: 60, h2: 3, m2: 0,  who: 'maya' },
    { id: 'el-a3', ask: 'after', title: 'Maya bakes muffins at 3:30. They take 30 minutes.',              h1: 3, m1: 30, jump: 30, h2: 4, m2: 0,  who: 'maya' },
    { id: 'el-a4', ask: 'after', title: 'Rex’s walk starts at 8:15 and lasts 30 minutes.',                h1: 8, m1: 15, jump: 30, h2: 8, m2: 45, who: 'rex' },
    { id: 'el-a5', ask: 'after', title: 'Football starts at 10:00 and lasts 1 hour.',                     h1: 10, m1: 0, jump: 60, h2: 11, m2: 0, who: 'leo' },
    { id: 'el-a6', ask: 'after', title: 'The bus leaves at 1:15. The ride takes 15 minutes.',             h1: 1, m1: 15, jump: 15, h2: 1, m2: 30, who: 'ollie' },
    { id: 'el-a7', ask: 'after', title: 'Swimming starts at 5:30 and lasts 1 hour.',                      h1: 5, m1: 30, jump: 60, h2: 6, m2: 30, who: 'maya' },
    { id: 'el-a8', ask: 'after', title: 'Music club starts at 3:45 and lasts 30 minutes.',                h1: 3, m1: 45, jump: 30, h2: 4, m2: 15, who: 'leo' },

    // Step 2 & Mix: "How long did it take?" (compare start clock & finish clock)
    { id: 'el-d1', ask: 'duration', title: 'Leo started drawing at 2:00 and finished at 2:30.',           h1: 2, m1: 0,  jump: 30, h2: 2, m2: 30, wrongDurs: [15, 45, 60] },
    { id: 'el-d2', ask: 'duration', title: 'The bus left at 9:00 and arrived at 9:45.',                   h1: 9, m1: 0,  jump: 45, h2: 9, m2: 45, wrongDurs: [15, 30, 60] },
    { id: 'el-d3', ask: 'duration', title: 'Maya read from 7:15 to 7:30.',                                h1: 7, m1: 15, jump: 15, h2: 7, m2: 30, wrongDurs: [30, 45, 60] },
    { id: 'el-d4', ask: 'duration', title: 'Park play ran from 4:00 to 5:00.',                            h1: 4, m1: 0,  jump: 60, h2: 5, m2: 0,  wrongDurs: [15, 30, 45] },
    { id: 'el-d5', ask: 'duration', title: 'The train left at 11:30 and arrived at 12:00.',               h1: 11, m1: 30, jump: 30, h2: 12, m2: 0, wrongDurs: [15, 45, 60] },
    { id: 'el-d6', ask: 'duration', title: 'Ollie’s game lasted from 3:10 to 3:30.',                      h1: 3, m1: 10, jump: 20, h2: 3, m2: 30, wrongDurs: [10, 30, 40] },
    { id: 'el-d7', ask: 'duration', title: 'Milo napped from 1:15 to 2:00.',                              h1: 1, m1: 15, jump: 45, h2: 2, m2: 0,  wrongDurs: [15, 30, 60] },
    { id: 'el-d8', ask: 'duration', title: 'The cake baked from 6:05 to 6:30.',                           h1: 6, m1: 5,  jump: 25, h2: 6, m2: 30, wrongDurs: [15, 20, 35] }
  ];

  const REAL_LIFE_PROMPTS = [
    'Look at a real clock near you — what number is the short hour hand closest to?',
    'Ask a grown-up what time dinner or your next break is today!',
    'Can you spot a digital clock in the kitchen or on a screen and read it aloud?',
    'Count in 5s around a clock with a grown-up: 5, 10, 15, 20, 25, 30!',
    'Is it morning (am) or afternoon/evening (pm) right now?'
  ];

  window.TS_CONTENT = {
    STAGE_LIST,
    PREVIEWS,
    ROUTINE_ITEMS,
    ELAPSED_ITEMS,
    REAL_LIFE_PROMPTS
  };
})();
