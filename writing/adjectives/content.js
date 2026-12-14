/* Describing Studio – 12-stage curriculum & exemplar pools (v4).
   Grounded in autism & SEND pedagogy (Colourful Semantics, Susan Ebbels' Shape Coding,
   Derbyshire Language Scheme / Splingo, MITA, UK KS1/KS2 Appendix 2 & Direct Instruction):
   1. Minimal-pair visual contrast (identical items differing ONLY in the target attribute).
   2. Errorless side-by-side preview keys (pairKey) for every brand-new contrast pair.
   3. Halfway visual-clue fading inside every stage so mastery reflects word recognition.
   4. Reference comparison silhouettes for relative adjectives (big/small/tall/long) in solo mode.
   5. Live picture transform specs (Stage 5 veiled opposites & Stage 9 plain→stronger morphs).
   6. Shape Coding noun links & explicit detective word-role tags (noun vs verb vs helper).
   7. Long-term mastery arc (Stages 10–12, all fluent-gated across days):
      - Stage 10: Comparatives & Superlatives (-er / -est) on stepped 2- and 3-item lineups.
      - Stage 11: Expanded Noun Phrases (Colourful Semantics Adjective + Noun + Where/With?).
      - Stage 12: Independent Scene Describer (word tiles by default + optional typing mode). */
(function () {
  'use strict';

  const article = (w) => (/^[aeiou]/i.test(String(w || '').trim()) ? 'an' : 'a');

  /* =====================================================================
     12 STAGES ON THE HUB LADDER (11 distinct skill names for My Stars)
     ===================================================================== */
  const STAGE_LIST = [
    {
      id: 'colours',
      name: 'Colours',
      skill: 'Colours',
      mode: 'contrast',
      key: ['Describing word'],
      line: 'A describing word tells us what something is like. Look at the colour and tap the matching picture.',
      steps: [
        { choices: 2, help: 0, pool: 'basic', note: '2 pictures, basic colours, colour clue on the word' },
        { choices: 2, help: 0, pool: 'all',   note: '2 pictures, more colours, colour clue on the word' },
        { choices: 2, help: 1, pool: 'all',   note: '2 pictures, plain word (no colour dot)' },
        { choices: 3, help: 1, pool: 'all',   note: '3 pictures, plain word' }
      ]
    },
    {
      id: 'size',
      name: 'Size and pattern',
      skill: 'Size and pattern',
      mode: 'contrast',
      key: ['Describing word'],
      line: 'Describing words also tell us size, shape and pattern: big or small, tall or short, spotty or stripy.',
      steps: [
        { choices: 2, help: 0, pool: 'bigsmall', note: 'big and small, 2 pictures, clue icon' },
        { choices: 2, help: 0, pool: 'more',     note: 'tall/short, long/short, round/square, spotty/stripy, clue icon' },
        { choices: 2, help: 1, pool: 'all',      note: 'all pairs, plain word (no clue icon)' },
        { choices: 3, help: 1, pool: 'mixed3',   note: '3 pictures, plain word' }
      ]
    },
    {
      id: 'states',
      name: 'How things look',
      skill: 'How things look',
      mode: 'contrast',
      key: ['Describing word'],
      line: 'Look closely at how each thing looks right now: wet or dry, full or empty, muddy or clean.',
      steps: [
        { choices: 2, help: 0, pool: 'objects', note: 'full/empty, open/closed, wet/dry, muddy/clean, clue icon' },
        { choices: 2, help: 0, pool: 'all',     note: 'hot/cold, shiny/broken, happy/sleepy too, clue icon' },
        { choices: 2, help: 1, pool: 'all',     note: 'all pairs, plain word (no clue icon)' },
        { choices: 3, help: 1, pool: 'mixed3',  note: '3 pictures, plain word' }
      ]
    },
    {
      id: 'transform',
      name: 'Choose the describing word',
      skill: 'Choosing describing words',
      mode: 'choose',
      noJump: true,
      key: ['What like?'],
      line: 'Now look at the picture and pick the describing word cloud that matches it.',
      steps: [
        { choices: 2, help: 0, note: '2 word clouds, with picture clues' },
        { choices: 3, help: 0, note: '3 word clouds, with picture clues' },
        { choices: 3, help: 1, note: '3 plain word clouds' },
        { choices: 4, help: 2, note: '4 plain word cards' }
      ]
    },
    {
      id: 'opposites',
      name: 'Opposites (adjectives)',
      skill: 'Opposites',
      mode: 'flip',
      noJump: true,
      key: ['Adjective'],
      introTerm: true,
      line: 'Describing words have a school name: ADJECTIVES. Many adjectives come in opposite pairs, like big and small!',
      steps: [
        { choices: 2, help: 0, veil: false, note: '2 adjectives, both pictures shown, clue icons' },
        { choices: 3, help: 0, veil: false, note: '3 adjectives, both pictures shown, clue icons' },
        { choices: 3, help: 1, veil: true,  note: '3 plain clouds — right picture transforms when matched' },
        { choices: 4, help: 2, veil: true,  note: '4 plain cards — right picture transforms when matched' }
      ]
    },
    {
      id: 'upgrade',
      name: 'Adjectives in sentences',
      skill: 'Adjectives in sentences',
      mode: 'slot',
      noJump: true,
      key: ['Who?', 'Adjective', 'What?'],
      line: 'An adjective fits inside a sentence to paint a clearer picture. Drop the right adjective into the cloud.',
      steps: [
        { choices: 3, help: 0, pos: 'before', note: 'before the naming word (a blue kite), clue icon' },
        { choices: 3, help: 0, pos: 'after',  note: 'after “is” (Rex is muddy), clue icon' },
        { choices: 3, help: 1, pos: 'both',   note: 'both places mixed, plain clouds' },
        { choices: 4, help: 2, pos: 'both',   note: 'both places mixed, 4 plain cards' }
      ]
    },
    {
      id: 'two',
      name: 'Two adjectives',
      skill: 'Adjectives in sentences',
      mode: 'two',
      noJump: true,
      key: ['Size', 'Colour'],
      line: 'Sometimes we need TWO adjectives to tell things apart! First spot the matching picture, then put size before colour.',
      steps: [
        { grid: true,  help: 0, note: 'spot the matching picture in a 2×2 grid (size + colour)' },
        { grid: false, extra: 0, help: 0, note: 'Size and Colour boxes labelled, 3 cards' },
        { grid: false, extra: 1, help: 0, note: 'labelled boxes, 4 cards (one extra)' },
        { grid: false, extra: 1, help: 1, note: 'plain cloud boxes, 4 cards' }
      ]
    },
    {
      id: 'detective',
      name: 'Adjective detective',
      skill: 'Spotting adjectives',
      mode: 'detective',
      noJump: true,
      key: ['Spot the adjective'],
      line: 'Read the sentence and look at the picture. Tap the ADJECTIVE — the word that describes what something is like!',
      steps: [
        { count: 1, long: false, help: 0, note: 'short sentence, 1 adjective, clue on' },
        { count: 1, long: false, help: 1, note: 'short sentence, 1 adjective, no clue' },
        { count: 1, long: true,  help: 1, note: 'longer sentence, 1 adjective' },
        { count: 2, long: true,  help: 1, note: 'find BOTH adjectives in the sentence' }
      ]
    },
    {
      id: 'vivid',
      name: 'Stronger adjectives',
      skill: 'Stronger adjectives',
      mode: 'vivid',
      fluent: true,
      key: ['Stronger adjective'],
      line: 'Good writers swap everyday adjectives for stronger ones — watch the picture transform when you pick a stronger word!',
      steps: [
        { choices: 3, help: 0, fixMix: false, note: '3 choices, clue icon — live picture transform' },
        { choices: 4, help: 1, fixMix: false, note: '4 plain cards — live picture transform' },
        { choices: 4, help: 1, fixMix: true,  note: 'stronger adjectives and fixing mismatches' }
      ]
    },
    {
      id: 'compare',
      name: 'Comparing things',
      skill: 'Comparing things',
      mode: 'compare',
      fluent: true,
      noJump: true,
      key: ['-er (2 things)', '-est (3 things)'],
      line: 'When we compare TWO things, add -er (bigger, taller). When we compare THREE things, add -est (biggest, tallest)!',
      steps: [
        { kind: 'er',  choices: 3, help: 0, note: '2 things, -er comparing words, clue icon' },
        { kind: 'est', choices: 3, help: 0, note: '3 things, -est superlatives, clue icon' },
        { kind: 'mix', choices: 3, help: 1, note: 'mixed -er and -est, plain clouds' },
        { kind: 'mix', choices: 4, help: 2, note: '4 plain cards with -er and -est contrast' }
      ]
    },
    {
      id: 'expand',
      name: 'Expanded noun phrases',
      skill: 'Expanded noun phrases',
      mode: 'expand',
      fluent: true,
      noJump: true,
      key: ['Adjective', 'Naming word', 'Where / With?'],
      line: 'Expand a noun phrase by putting adjectives before the naming word and a detail after it — like “the muddy dog under the tree”!',
      steps: [
        { adjCount: 1, extra: 0, help: 0, note: 'adjective + naming word + where/with, coloured boxes' },
        { adjCount: 1, extra: 1, help: 0, note: 'coloured boxes + 1 extra word' },
        { adjCount: 2, extra: 1, help: 1, note: '2 adjectives + naming word + where/with, plain boxes' }
      ]
    },
    {
      id: 'create',
      name: 'Describe the scene',
      skill: 'Independent describing',
      mode: 'create',
      fluent: true,
      noJump: true,
      key: ['Your own sentence'],
      line: 'Now you are the author! Build your own descriptive sentence about the picture using word tiles, or switch to typing anytime.',
      steps: [
        { tier: 1, extra: 0, help: 0, note: 'build a 1-adjective descriptive sentence (tiles or typing)' },
        { tier: 2, extra: 1, help: 0, note: 'build a 2-adjective descriptive sentence (tiles or typing)' },
        { tier: 3, extra: 1, help: 1, note: 'build a full expanded descriptive sentence (tiles or typing)' }
      ]
    }
  ];

  /* =====================================================================
     STAGE 1: COLOURS (Multiple Exemplar Pools)
     ===================================================================== */
  const BASIC_COLOURS = ['red', 'blue', 'yellow', 'green'];
  const ALL_COLOURS = ['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'pink', 'brown'];
  const COLOUR_ITEMS = [
    { id: 'c1-ball',      item: 'ball',      noun: 'ball' },
    { id: 'c1-hat',       item: 'hat',       noun: 'hat' },
    { id: 'c1-umbrella',  item: 'umbrella',  noun: 'umbrella' },
    { id: 'c1-mug',       item: 'mug',       noun: 'mug' },
    { id: 'c1-bucket',    item: 'bucket',    noun: 'bucket' },
    { id: 'c1-book',      item: 'book',      noun: 'book' },
    { id: 'c1-kite',      item: 'kite',      noun: 'kite' },
    { id: 'c1-boot',      item: 'boot',      noun: 'boot' },
    { id: 'c1-car',       item: 'car',       noun: 'car' },
    { id: 'c1-flower',    item: 'flower',    noun: 'flower' },
    { id: 'c1-fish',      item: 'fish',      noun: 'fish' },
    { id: 'c1-butterfly', item: 'butterfly', noun: 'butterfly' },
    { id: 'c1-scarf',     item: 'scarf',     noun: 'scarf' },
    { id: 'c1-cake',      item: 'cake',      noun: 'cake' }
  ];

  /* =====================================================================
     STAGE 2: SIZE, SHAPE & PATTERN (Pure Minimal-Pair Groups)
     Each entry has a unique id and a pairKey for one-time side-by-side preview.
     ===================================================================== */
  const SIZE_GROUPS = [
    // big vs small
    { id: 's2-bs-ball', pairKey: 'size:big-small', group: 'bigsmall', item: 'ball', noun: 'ball', colour: 'red', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },
    { id: 's2-bs-dog',  pairKey: 'size:big-small', group: 'bigsmall', item: 'dog', noun: 'dog', colour: 'brown', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },
    { id: 's2-bs-box',  pairKey: 'size:big-small', group: 'bigsmall', item: 'box', noun: 'box', colour: 'brown', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },
    { id: 's2-bs-cake', pairKey: 'size:big-small', group: 'bigsmall', item: 'cake', noun: 'cake', colour: 'pink', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },
    { id: 's2-bs-fish', pairKey: 'size:big-small', group: 'bigsmall', item: 'fish', noun: 'fish', colour: 'blue', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },
    { id: 's2-bs-cat',  pairKey: 'size:big-small', group: 'bigsmall', item: 'cat', noun: 'cat', colour: 'orange', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },
    { id: 's2-bs-car',  pairKey: 'size:big-small', group: 'bigsmall', item: 'car', noun: 'car', colour: 'green', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },
    { id: 's2-bs-hat',  pairKey: 'size:big-small', group: 'bigsmall', item: 'hat', noun: 'hat', colour: 'purple', variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }] },

    // tall vs short
    { id: 's2-ts-tree',   pairKey: 'size:tall-short', group: 'more', item: 'tree', noun: 'tree', colour: 'green', variants: [{ adj: 'tall', size: 'tall' }, { adj: 'short', size: 'short' }] },
    { id: 's2-ts-house',  pairKey: 'size:tall-short', group: 'more', item: 'house', noun: 'house', colour: 'orange', variants: [{ adj: 'tall', size: 'tall' }, { adj: 'short', size: 'short' }] },
    { id: 's2-ts-flower', pairKey: 'size:tall-short', group: 'more', item: 'flower', noun: 'flower', colour: 'pink', variants: [{ adj: 'tall', size: 'tall' }, { adj: 'short', size: 'short' }] },
    { id: 's2-ts-mug',    pairKey: 'size:tall-short', group: 'more', item: 'mug', noun: 'mug', colour: 'blue', variants: [{ adj: 'tall', size: 'tall' }, { adj: 'short', size: 'short' }] },

    // long vs short
    { id: 's2-ls-pencil', pairKey: 'size:long-short', group: 'more', item: 'pencil', noun: 'pencil', colour: 'yellow', variants: [{ adj: 'long', size: 'long' }, { adj: 'short', size: 'short' }] },
    { id: 's2-ls-scarf',  pairKey: 'size:long-short', group: 'more', item: 'scarf', noun: 'scarf', colour: 'red', variants: [{ adj: 'long', size: 'long' }, { adj: 'short', size: 'short' }] },
    { id: 's2-ls-kite',   pairKey: 'size:long-short', group: 'more', item: 'kite', noun: 'kite', colour: 'blue', variants: [{ adj: 'long', size: 'long' }, { adj: 'short', size: 'short' }] },

    // spotty vs stripy (clean 2-choice contrast — no unintroduced "plain" target!)
    { id: 's2-pt-umb',   pairKey: 'size:spotty-stripy', group: 'more', item: 'umbrella', noun: 'umbrella', colour: 'red', variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }] },
    { id: 's2-pt-hat',   pairKey: 'size:spotty-stripy', group: 'more', item: 'hat', noun: 'hat', colour: 'blue', variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }] },
    { id: 's2-pt-mug',   pairKey: 'size:spotty-stripy', group: 'more', item: 'mug', noun: 'mug', colour: 'green', variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }] },
    { id: 's2-pt-ball',  pairKey: 'size:spotty-stripy', group: 'more', item: 'ball', noun: 'ball', colour: 'purple', variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }] },
    { id: 's2-pt-scarf', pairKey: 'size:spotty-stripy', group: 'more', item: 'scarf', noun: 'scarf', colour: 'orange', variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }] },
    { id: 's2-pt-fish',  pairKey: 'size:spotty-stripy', group: 'more', item: 'fish', noun: 'fish', colour: 'teal', variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }] },

    // round vs square
    { id: 's2-rs-clk1',  pairKey: 'size:round-square', group: 'more', item: 'clock', noun: 'clock', colour: 'blue', variants: [{ adj: 'round', shape: 'round' }, { adj: 'square', shape: 'square' }] },
    { id: 's2-rs-cush1', pairKey: 'size:round-square', group: 'more', item: 'cushion', noun: 'cushion', colour: 'purple', variants: [{ adj: 'round', shape: 'round' }, { adj: 'square', shape: 'square' }] },
    { id: 's2-rs-clk2',  pairKey: 'size:round-square', group: 'more', item: 'clock', noun: 'clock', colour: 'red', variants: [{ adj: 'round', shape: 'round' }, { adj: 'square', shape: 'square' }] },
    { id: 's2-rs-cush2', pairKey: 'size:round-square', group: 'more', item: 'cushion', noun: 'cushion', colour: 'green', variants: [{ adj: 'round', shape: 'round' }, { adj: 'square', shape: 'square' }] }
  ];

  // 3-way contrast triples for Stage 2 Step 4: EVERY option is visually mutually exclusive!
  const SIZE_TRIPLES = [
    { id: 's3-ball',   item: 'ball',     noun: 'ball',     colour: 'blue',   variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }, { adj: 'spotty', pattern: 'spotty' }] },
    { id: 's3-umb',    item: 'umbrella', noun: 'umbrella', colour: 'red',    variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }, { adj: 'small', size: 'small' }] },
    { id: 's3-hat',    item: 'hat',      noun: 'hat',      colour: 'purple', variants: [{ adj: 'spotty', pattern: 'spotty' }, { adj: 'stripy', pattern: 'stripy' }, { adj: 'big', size: 'big' }] },
    { id: 's3-mug',    item: 'mug',      noun: 'mug',      colour: 'green',  variants: [{ adj: 'tall', size: 'tall' }, { adj: 'short', size: 'short' }, { adj: 'spotty', pattern: 'spotty' }] },
    { id: 's3-scarf',  item: 'scarf',    noun: 'scarf',    colour: 'orange', variants: [{ adj: 'long', size: 'long' }, { adj: 'short', size: 'short' }, { adj: 'stripy', pattern: 'stripy' }] },
    { id: 's3-house',  item: 'house',    noun: 'house',    colour: 'orange', variants: [{ adj: 'tall', size: 'tall' }, { adj: 'short', size: 'short' }, { adj: 'spotty', pattern: 'spotty' }] },
    { id: 's3-cake',   item: 'cake',     noun: 'cake',     colour: 'pink',   variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }, { adj: 'stripy', pattern: 'stripy' }] },
    { id: 's3-fish',   item: 'fish',     noun: 'fish',     colour: 'teal',   variants: [{ adj: 'big', size: 'big' }, { adj: 'small', size: 'small' }, { adj: 'stripy', pattern: 'stripy' }] }
  ];

  /* =====================================================================
     STAGE 3: HOW THINGS LOOK (Observable States)
     ===================================================================== */
  const STATE_GROUPS = [
    { id: 'st2-fe-bkt',  pairKey: 'state:full-empty',    group: 'objects', item: 'bucket',   noun: 'bucket',   colour: 'blue',   variants: [{ adj: 'full', state: 'full' }, { adj: 'empty', state: 'empty' }] },
    { id: 'st2-fe-mug',  pairKey: 'state:full-empty',    group: 'objects', item: 'mug',      noun: 'mug',      colour: 'yellow', variants: [{ adj: 'full', state: 'full' }, { adj: 'empty', state: 'empty' }] },
    { id: 'st2-oc-box',  pairKey: 'state:open-closed',   group: 'objects', item: 'box',      noun: 'box',      colour: 'brown',  variants: [{ adj: 'open', state: 'open' }, { adj: 'closed', state: 'closed' }] },
    { id: 'st2-oc-book', pairKey: 'state:open-closed',   group: 'objects', item: 'book',     noun: 'book',     colour: 'green',  variants: [{ adj: 'open', state: 'open' }, { adj: 'closed', state: 'closed' }] },
    { id: 'st2-mc-boot', pairKey: 'state:muddy-clean',   group: 'objects', item: 'boot',     noun: 'boot',     colour: 'yellow', variants: [{ adj: 'muddy', state: 'muddy' }, { adj: 'clean', state: 'clean' }] },
    { id: 'st2-mc-car',  pairKey: 'state:muddy-clean',   group: 'objects', item: 'car',      noun: 'car',      colour: 'red',    variants: [{ adj: 'muddy', state: 'muddy' }, { adj: 'clean', state: 'clean' }] },
    { id: 'st2-wd-umb',  pairKey: 'state:wet-dry',       group: 'objects', item: 'umbrella', noun: 'umbrella', colour: 'blue',   variants: [{ adj: 'wet', state: 'wet' }, { adj: 'dry', state: 'dry' }] },
    { id: 'st2-wd-boot', pairKey: 'state:wet-dry',       group: 'objects', item: 'boot',     noun: 'boot',     colour: 'green',  variants: [{ adj: 'wet', state: 'wet' }, { adj: 'dry', state: 'dry' }] },

    { id: 'st2-hc-mug1', pairKey: 'state:hot-cold',      group: 'extra',   item: 'mug',      noun: 'mug',      colour: 'red',    variants: [{ adj: 'hot', state: 'hot' }, { adj: 'cold', state: 'cold' }] },
    { id: 'st2-hc-mug2', pairKey: 'state:hot-cold',      group: 'extra',   item: 'mug',      noun: 'mug',      colour: 'purple', variants: [{ adj: 'hot', state: 'hot' }, { adj: 'cold', state: 'cold' }] },
    { id: 'st2-sb-car',  pairKey: 'state:shiny-broken',  group: 'extra',   item: 'car',      noun: 'car',      colour: 'blue',   variants: [{ adj: 'shiny', state: 'shiny' }, { adj: 'broken', state: 'broken' }] },
    { id: 'st2-sb-clk',  pairKey: 'state:shiny-broken',  group: 'extra',   item: 'clock',    noun: 'clock',    colour: 'orange', variants: [{ adj: 'shiny', state: 'shiny' }, { adj: 'broken', state: 'broken' }] },
    { id: 'st2-mc-dog',  pairKey: 'state:muddy-clean',   group: 'extra',   item: 'dog',      noun: 'dog',      colour: 'brown',  variants: [{ adj: 'muddy', state: 'muddy' }, { adj: 'clean', state: 'clean' }] },
    { id: 'st2-hs-dog',  pairKey: 'state:happy-sleepy',  group: 'extra',   item: 'dog',      noun: 'dog',      colour: 'brown',  variants: [{ adj: 'happy', state: 'happy' }, { adj: 'sleepy', state: 'sleepy' }] },
    { id: 'st2-hs-cat',  pairKey: 'state:happy-sleepy',  group: 'extra',   item: 'cat',      noun: 'cat',      colour: 'orange', variants: [{ adj: 'happy', state: 'happy' }, { adj: 'sleepy', state: 'sleepy' }] },
    { id: 'st2-wd-dog',  pairKey: 'state:wet-dry',       group: 'extra',   item: 'dog',      noun: 'dog',      colour: 'brown',  variants: [{ adj: 'wet', state: 'wet' }, { adj: 'dry', state: 'dry' }] }
  ];

  // 3-way state triples for Stage 3 Step 4: zero overlapping visual states!
  const STATE_TRIPLES = [
    { id: 'st3-mug',  item: 'mug',      noun: 'mug',      colour: 'red',    variants: [{ adj: 'hot', state: 'hot' }, { adj: 'cold', state: 'cold' }, { adj: 'empty', state: 'empty' }] },
    { id: 'st3-boot', item: 'boot',     noun: 'boot',     colour: 'yellow', variants: [{ adj: 'muddy', state: 'muddy' }, { adj: 'wet', state: 'wet' }, { adj: 'clean', state: 'clean' }] },
    { id: 'st3-car',  item: 'car',      noun: 'car',      colour: 'blue',   variants: [{ adj: 'muddy', state: 'muddy' }, { adj: 'shiny', state: 'shiny' }, { adj: 'broken', state: 'broken' }] },
    { id: 'st3-dog1', item: 'dog',      noun: 'dog',      colour: 'brown',  variants: [{ adj: 'muddy', state: 'muddy' }, { adj: 'wet', state: 'wet' }, { adj: 'sleepy', state: 'sleepy' }] },
    { id: 'st3-cat',  item: 'cat',      noun: 'cat',      colour: 'orange', variants: [{ adj: 'happy', state: 'happy' }, { adj: 'sleepy', state: 'sleepy' }, { adj: 'wet', state: 'wet' }] },
    { id: 'st3-umb',  item: 'umbrella', noun: 'umbrella', colour: 'teal',   variants: [{ adj: 'wet', state: 'wet' }, { adj: 'dry', state: 'dry' }, { adj: 'muddy', state: 'muddy' }] },
    { id: 'st3-dog2', item: 'dog',      noun: 'dog',      colour: 'brown',  variants: [{ adj: 'happy', state: 'happy' }, { adj: 'sleepy', state: 'sleepy' }, { adj: 'muddy', state: 'muddy' }] },
    { id: 'st3-clk',  item: 'clock',    noun: 'clock',    colour: 'teal',   variants: [{ adj: 'shiny', state: 'shiny' }, { adj: 'broken', state: 'broken' }, { adj: 'muddy', state: 'muddy' }] }
  ];

  /* =====================================================================
     STAGE 4: CHOOSE THE DESCRIBING WORD (Expressive Word Pick + Compare Anchor)
     Relative-scale entries include compareSpec (rendered faded beside the target).
     ===================================================================== */
  const CHOOSE_ITEMS = [
    { id: 'ch-red-ball',   spec: { item: 'ball', colour: 'red' },                  noun: 'ball',     adj: 'red',    wrong: ['blue', 'green', 'yellow'] },
    { id: 'ch-blue-hat',   spec: { item: 'hat', colour: 'blue' },                  noun: 'hat',      adj: 'blue',   wrong: ['red', 'orange', 'purple'] },
    { id: 'ch-yel-car',    spec: { item: 'car', colour: 'yellow' },                noun: 'car',      adj: 'yellow', wrong: ['blue', 'red', 'green'] },
    { id: 'ch-grn-frog',   spec: { item: 'frog', colour: 'green' },                noun: 'frog',     adj: 'green',  wrong: ['purple', 'orange', 'pink'] },
    { id: 'ch-pur-kite',   spec: { item: 'kite', colour: 'purple' },               noun: 'kite',     adj: 'purple', wrong: ['yellow', 'green', 'red'] },
    { id: 'ch-spot-umb',   spec: { item: 'umbrella', colour: 'red', pattern: 'spotty' }, noun: 'umbrella', adj: 'spotty', wrong: ['stripy', 'broken', 'empty'] },
    { id: 'ch-str-hat',    spec: { item: 'hat', colour: 'blue', pattern: 'stripy' }, noun: 'hat',    adj: 'stripy', wrong: ['spotty', 'muddy', 'wet'] },
    { id: 'ch-spot-mug',   spec: { item: 'mug', colour: 'green', pattern: 'spotty' }, noun: 'mug',   adj: 'spotty', wrong: ['stripy', 'broken', 'cold'] },
    { id: 'ch-str-scarf',  spec: { item: 'scarf', colour: 'orange', pattern: 'stripy' }, noun: 'scarf', adj: 'stripy', wrong: ['spotty', 'wet', 'muddy'] },
    { id: 'ch-tall-tree',  spec: { item: 'tree', colour: 'green', size: 'tall' },  compareSpec: { item: 'tree', colour: 'green', size: 'short' },   noun: 'tree',     adj: 'tall',   wrong: ['short', 'round', 'empty'] },
    { id: 'ch-long-pen',   spec: { item: 'pencil', colour: 'yellow', size: 'long' }, compareSpec: { item: 'pencil', colour: 'yellow', size: 'short' }, noun: 'pencil', adj: 'long',   wrong: ['short', 'round', 'muddy'] },
    { id: 'ch-rnd-clk',    spec: { item: 'clock', colour: 'blue', shape: 'round' }, noun: 'clock',   adj: 'round',  wrong: ['square', 'wet', 'long'] },
    { id: 'ch-sq-cush',    spec: { item: 'cushion', colour: 'purple', shape: 'square' }, noun: 'cushion', adj: 'square', wrong: ['round', 'tall', 'hot'] },
    { id: 'ch-full-bkt',   spec: { item: 'bucket', colour: 'blue', state: 'full' }, noun: 'bucket',  adj: 'full',   wrong: ['empty', 'broken', 'sleepy'] },
    { id: 'ch-emp-mug',    spec: { item: 'mug', colour: 'yellow', state: 'empty' }, noun: 'mug',     adj: 'empty',  wrong: ['full', 'hot', 'muddy'] },
    { id: 'ch-open-box',   spec: { item: 'box', colour: 'brown', state: 'open' },  noun: 'box',      adj: 'open',   wrong: ['closed', 'wet', 'round'] },
    { id: 'ch-open-book',  spec: { item: 'book', colour: 'green', state: 'open' }, noun: 'book',     adj: 'open',   wrong: ['closed', 'muddy', 'cold'] },
    { id: 'ch-mud-boot',   spec: { item: 'boot', colour: 'yellow', state: 'muddy' }, noun: 'boot',   adj: 'muddy',  wrong: ['clean', 'hot', 'round'] },
    { id: 'ch-wet-umb',    spec: { item: 'umbrella', colour: 'teal', state: 'wet' }, noun: 'umbrella', adj: 'wet',  wrong: ['dry', 'hot', 'square'] },
    { id: 'ch-hot-mug',    spec: { item: 'mug', colour: 'red', state: 'hot' },     noun: 'mug',      adj: 'hot',    wrong: ['cold', 'empty', 'broken'] },
    { id: 'ch-cold-mug',   spec: { item: 'mug', colour: 'blue', state: 'cold' },   noun: 'mug',      adj: 'cold',   wrong: ['hot', 'muddy', 'open'] },
    { id: 'ch-shiny-car',  spec: { item: 'car', colour: 'red', state: 'shiny' },   noun: 'car',      adj: 'shiny',  wrong: ['muddy', 'broken', 'sleepy'] },
    { id: 'ch-brk-clk',    spec: { item: 'clock', colour: 'orange', state: 'broken' }, noun: 'clock', adj: 'broken', wrong: ['shiny', 'hot', 'full'] },
    { id: 'ch-slp-cat',    spec: { item: 'cat', colour: 'orange', state: 'sleepy' }, noun: 'cat',    adj: 'sleepy', wrong: ['happy', 'muddy', 'wet'] },
    { id: 'ch-hap-dog',    spec: { item: 'dog', colour: 'brown', state: 'happy' }, noun: 'dog',      adj: 'happy',  wrong: ['sleepy', 'wet', 'broken'] },
    { id: 'ch-big-ele',    spec: { item: 'elephant', colour: 'grey', size: 'big' }, compareSpec: { item: 'elephant', colour: 'grey', size: 'small' }, noun: 'elephant', adj: 'big',    wrong: ['small', 'spotty', 'hot'] },
    { id: 'ch-sml-mou',    spec: { item: 'mouse', colour: 'grey', size: 'small' }, compareSpec: { item: 'mouse', colour: 'grey', size: 'big' },       noun: 'mouse',    adj: 'small',  wrong: ['big', 'tall', 'wet'] }
  ];

  /* =====================================================================
     STAGE 5: OPPOSITES (Introduces the school term "adjective"!)
     ===================================================================== */
  const OPPOSITES = [
    { id: 'opp-big-ball',   item: 'ball', noun: 'ball', colour: 'red',      a: { adj: 'big', size: 'big' },       b: { adj: 'small', size: 'small' },    wrong: ['tall', 'muddy', 'open'] },
    { id: 'opp-sml-dog',    item: 'dog', noun: 'dog', colour: 'brown',      a: { adj: 'small', size: 'small' },   b: { adj: 'big', size: 'big' },        wrong: ['cold', 'empty', 'round'] },
    { id: 'opp-tall-tree',  item: 'tree', noun: 'tree', colour: 'green',    a: { adj: 'tall', size: 'tall' },     b: { adj: 'short', size: 'short' },    wrong: ['wet', 'full', 'square'] },
    { id: 'opp-sht-house',  item: 'house', noun: 'house', colour: 'orange', a: { adj: 'short', size: 'short' },   b: { adj: 'tall', size: 'tall' },      wrong: ['cold', 'open', 'spotty'] },
    { id: 'opp-full-bkt',   item: 'bucket', noun: 'bucket', colour: 'blue', a: { adj: 'full', state: 'full' },    b: { adj: 'empty', state: 'empty' },   wrong: ['hot', 'small', 'closed'] },
    { id: 'opp-emp-mug',    item: 'mug', noun: 'mug', colour: 'yellow',     a: { adj: 'empty', state: 'empty' },  b: { adj: 'full', state: 'full' },     wrong: ['dry', 'tall', 'broken'] },
    { id: 'opp-open-box',   item: 'box', noun: 'box', colour: 'brown',      a: { adj: 'open', state: 'open' },    b: { adj: 'closed', state: 'closed' }, wrong: ['empty', 'wet', 'short'] },
    { id: 'opp-cls-book',   item: 'book', noun: 'book', colour: 'green',    a: { adj: 'closed', state: 'closed' }, b: { adj: 'open', state: 'open' },    wrong: ['muddy', 'cold', 'big'] },
    { id: 'opp-wet-boot',   item: 'boot', noun: 'boot', colour: 'blue',     a: { adj: 'wet', state: 'wet' },      b: { adj: 'dry', state: 'dry' },       wrong: ['tall', 'full', 'hot'] },
    { id: 'opp-dry-umb',    item: 'umbrella', noun: 'umbrella', colour: 'purple', a: { adj: 'dry', state: 'dry' }, b: { adj: 'wet', state: 'wet' },      wrong: ['open', 'small', 'cold'] },
    { id: 'opp-mud-car',    item: 'car', noun: 'car', colour: 'red',        a: { adj: 'muddy', state: 'muddy' },  b: { adj: 'clean', state: 'clean' },   wrong: ['short', 'hot', 'closed'] },
    { id: 'opp-cln-boot',   item: 'boot', noun: 'boot', colour: 'yellow',   a: { adj: 'clean', state: 'clean' },  b: { adj: 'muddy', state: 'muddy' },   wrong: ['empty', 'round', 'cold'] },
    { id: 'opp-hot-mug',    item: 'mug', noun: 'mug', colour: 'red',        a: { adj: 'hot', state: 'hot' },      b: { adj: 'cold', state: 'cold' },     wrong: ['muddy', 'open', 'small'] },
    { id: 'opp-cld-mug',    item: 'mug', noun: 'mug', colour: 'teal',       a: { adj: 'cold', state: 'cold' },    b: { adj: 'hot', state: 'hot' },       wrong: ['clean', 'big', 'dry'] },
    { id: 'opp-long-pen',   item: 'pencil', noun: 'pencil', colour: 'yellow', a: { adj: 'long', size: 'long' },   b: { adj: 'short', size: 'short' },    wrong: ['full', 'wet', 'square'] },
    { id: 'opp-rnd-clk',    item: 'clock', noun: 'clock', colour: 'blue',   a: { adj: 'round', shape: 'round' },  b: { adj: 'square', shape: 'square' }, wrong: ['tall', 'empty', 'hot'] },
    { id: 'opp-hap-dog',    item: 'dog', noun: 'dog', colour: 'brown',      a: { adj: 'happy', state: 'happy' },  b: { adj: 'sleepy', state: 'sleepy' }, wrong: ['wet', 'small', 'clean'] },
    { id: 'opp-slp-cat',    item: 'cat', noun: 'cat', colour: 'orange',     a: { adj: 'sleepy', state: 'sleepy' }, b: { adj: 'happy', state: 'happy' },  wrong: ['muddy', 'cold', 'open'] }
  ];

  /* =====================================================================
     STAGE 6: ADJECTIVES IN SENTENCES (Shape Coding Cloud + Noun Link!)
     Zero "an" grammar giveaways; every item names its modified noun.
     ===================================================================== */
  const SENTENCE_SLOTS = [
    // Position: BEFORE THE NOUN
    { id: 's-leo-umb',   pos: 'before', who: 'leo',  act: 'wave',  spec: { item: 'umbrella', colour: 'yellow', pattern: 'spotty' }, before: 'Leo has a', after: 'umbrella.', noun: 'umbrella', adj: 'spotty', wrong: ['stripy', 'broken', 'empty'] },
    { id: 's-maya-kite', pos: 'before', who: 'maya', act: 'happy', spec: { item: 'kite', colour: 'purple' },         before: 'Maya is flying a', after: 'kite.', noun: 'kite', adj: 'purple', wrong: ['green', 'yellow', 'brown'] },
    { id: 's-leo-ball',  pos: 'before', who: 'leo',  act: 'jump',  spec: { item: 'ball', colour: 'red', size: 'big' }, before: 'Leo kicked the', after: 'ball.', noun: 'ball', adj: 'red', wrong: ['blue', 'green', 'yellow'] },
    { id: 's-maya-hat',  pos: 'before', who: 'maya', act: 'wave',  spec: { item: 'hat', colour: 'blue', pattern: 'stripy' }, before: 'Maya found a', after: 'hat.', noun: 'hat', adj: 'stripy', wrong: ['spotty', 'muddy', 'broken'] },
    { id: 's-leo-boot',  pos: 'before', who: 'leo',  act: 'idle',  spec: { item: 'boot', colour: 'yellow', state: 'muddy' }, before: 'Leo is holding a', after: 'boot.', noun: 'boot', adj: 'muddy', wrong: ['clean', 'hot', 'round'] },
    { id: 's-maya-mug',  pos: 'before', who: 'maya', act: 'idle',  spec: { item: 'mug', colour: 'red', state: 'hot' }, before: 'Maya made a', after: 'drink.', noun: 'drink', adj: 'hot', wrong: ['cold', 'empty', 'muddy'] },
    { id: 's-ollie-book',pos: 'before', who: 'ollie',act: 'read',  spec: { item: 'book', colour: 'green', state: 'open' }, before: 'Ollie has the', after: 'book.', noun: 'book', adj: 'open', wrong: ['closed', 'wet', 'round'] },
    { id: 's-leo-bkt',   pos: 'before', who: 'leo',  act: 'wave',  spec: { item: 'bucket', colour: 'blue', state: 'full' }, before: 'Leo carried a', after: 'bucket.', noun: 'bucket', adj: 'full', wrong: ['empty', 'broken', 'hot'] },
    { id: 's-maya-flw',  pos: 'before', who: 'maya', act: 'happy', spec: { item: 'flower', colour: 'pink', size: 'tall' }, before: 'Maya grew a', after: 'flower.', noun: 'flower', adj: 'tall', wrong: ['short', 'muddy', 'square'] },
    { id: 's-leo-car',   pos: 'before', who: 'leo',  act: 'happy', spec: { item: 'car', colour: 'blue', state: 'shiny' }, before: 'Leo washed the', after: 'car.', noun: 'car', adj: 'shiny', wrong: ['muddy', 'broken', 'sleepy'] },
    { id: 's-milo-box',  pos: 'before', who: 'milo', act: 'sit',   spec: { item: 'box', colour: 'brown', state: 'open' }, before: 'Milo found the', after: 'box.', noun: 'box', adj: 'open', wrong: ['closed', 'wet', 'cold'] },
    { id: 's-rex-ball',  pos: 'before', who: 'rex',  act: 'wag',   spec: { item: 'ball', colour: 'green', pattern: 'spotty' }, before: 'Rex chased a', after: 'ball.', noun: 'ball', adj: 'spotty', wrong: ['stripy', 'hot', 'broken'] },
    { id: 's-ollie-clk', pos: 'before', who: 'ollie',act: 'idle',  spec: { item: 'clock', colour: 'blue', shape: 'round' }, before: 'Ollie looked at a', after: 'clock.', noun: 'clock', adj: 'round', wrong: ['square', 'wet', 'muddy'] },
    { id: 's-maya-cake', pos: 'before', who: 'maya', act: 'clap',  spec: { item: 'cake', colour: 'pink', size: 'big' }, before: 'Maya baked a', after: 'cake.', noun: 'cake', adj: 'pink', wrong: ['blue', 'green', 'brown'] },

    // Position: AFTER "IS"
    { id: 's-rex-mud',   pos: 'after',  who: 'rex',  act: 'wag',   spec: { item: 'dog', colour: 'brown', state: 'muddy' }, solo: true, before: 'Rex is', after: '.', noun: 'Rex', adj: 'muddy', wrong: ['clean', 'cold', 'round'] },
    { id: 's-rex-wet',   pos: 'after',  who: 'rex',  act: 'shake', spec: { item: 'dog', colour: 'brown', state: 'wet' },   solo: true, before: 'Rex is', after: '.', noun: 'Rex', adj: 'wet', wrong: ['dry', 'hot', 'empty'] },
    { id: 's-milo-slp',  pos: 'after',  who: 'milo', act: 'sleep', spec: { item: 'cat', colour: 'orange', state: 'sleepy' }, solo: true, before: 'Milo is', after: '.', noun: 'Milo', adj: 'sleepy', wrong: ['muddy', 'wet', 'cold'] },
    { id: 's-milo-hap',  pos: 'after',  who: 'milo', act: 'jump',  spec: { item: 'cat', colour: 'orange', state: 'happy' }, solo: true, before: 'Milo is', after: '.', noun: 'Milo', adj: 'happy', wrong: ['sleepy', 'broken', 'wet'] },
    { id: 's-mug-hot',   pos: 'after',  who: null,   act: null,    spec: { item: 'mug', colour: 'red', state: 'hot' },     solo: true, before: 'The drink is', after: '.', noun: 'drink', adj: 'hot', wrong: ['cold', 'empty', 'muddy'] },
    { id: 's-mug-cld',   pos: 'after',  who: null,   act: null,    spec: { item: 'mug', colour: 'blue', state: 'cold' },   solo: true, before: 'The drink is', after: '.', noun: 'drink', adj: 'cold', wrong: ['hot', 'muddy', 'broken'] },
    { id: 's-bkt-emp',   pos: 'after',  who: null,   act: null,    spec: { item: 'bucket', colour: 'green', state: 'empty' }, solo: true, before: 'The bucket is', after: '.', noun: 'bucket', adj: 'empty', wrong: ['full', 'hot', 'muddy'] },
    { id: 's-clk-brk',   pos: 'after',  who: null,   act: null,    spec: { item: 'clock', colour: 'orange', state: 'broken' }, solo: true, before: 'The clock is', after: '.', noun: 'clock', adj: 'broken', wrong: ['shiny', 'wet', 'full'] },
    { id: 's-car-cln',   pos: 'after',  who: null,   act: null,    spec: { item: 'car', colour: 'red', state: 'clean' },   solo: true, before: 'The car is', after: '.', noun: 'car', adj: 'clean', wrong: ['muddy', 'broken', 'sleepy'] },
    { id: 's-cush-sq',   pos: 'after',  who: null,   act: null,    spec: { item: 'cushion', colour: 'purple', shape: 'square' }, solo: true, before: 'The cushion is', after: '.', noun: 'cushion', adj: 'square', wrong: ['round', 'wet', 'empty'] }
  ];

  /* =====================================================================
     STAGE 7: TWO ADJECTIVES TOGETHER (Step 1: 2×2 Grid; Steps 2–4: Build!)
     ===================================================================== */
  const TWO_ADJ = [
    { id: 'tw-ball-br', item: 'ball',   noun: 'ball',   before: 'Leo wants the',   after: 'ball.',  size: 'big',   colour: 'red',    altSize: 'small', altColour: 'blue' },
    { id: 'tw-ball-sg', item: 'ball',   noun: 'ball',   before: 'Maya kicked the', after: 'ball.',  size: 'small', colour: 'green',  altSize: 'big',   altColour: 'yellow' },
    { id: 'tw-hat-bp',  item: 'hat',    noun: 'hat',    before: 'Leo picked the',  after: 'hat.',   size: 'big',   colour: 'purple', altSize: 'small', altColour: 'orange' },
    { id: 'tw-hat-sy',  item: 'hat',    noun: 'hat',    before: 'Ollie likes the', after: 'hat.',   size: 'small', colour: 'yellow', altSize: 'big',   altColour: 'red' },
    { id: 'tw-car-bb',  item: 'car',    noun: 'car',    before: 'Leo drove the',   after: 'car.',   size: 'big',   colour: 'blue',   altSize: 'small', altColour: 'red' },
    { id: 'tw-car-sg',  item: 'car',    noun: 'car',    before: 'Maya saw the',    after: 'car.',   size: 'small', colour: 'green',  altSize: 'big',   altColour: 'purple' },
    { id: 'tw-fish-bo', item: 'fish',   noun: 'fish',   before: 'Milo watched the', after: 'fish.', size: 'big',   colour: 'orange', altSize: 'small', altColour: 'blue' },
    { id: 'tw-fish-sp', item: 'fish',   noun: 'fish',   before: 'Leo spotted the', after: 'fish.',  size: 'small', colour: 'pink',   altSize: 'big',   altColour: 'green' },
    { id: 'tw-cake-bp', item: 'cake',   noun: 'cake',   before: 'Maya baked the',  after: 'cake.',  size: 'big',   colour: 'pink',   altSize: 'small', altColour: 'yellow' },
    { id: 'tw-tree-tg', item: 'tree',   noun: 'tree',   before: 'Ollie sat in the', after: 'tree.', size: 'tall',  colour: 'green',  altSize: 'short', altColour: 'orange' },
    { id: 'tw-mug-tb',  item: 'mug',    noun: 'mug',    before: 'Leo chose the',   after: 'mug.',   size: 'tall',  colour: 'blue',   altSize: 'short', altColour: 'red' },
    { id: 'tw-scarf-lr',item: 'scarf',  noun: 'scarf',  before: 'Maya wore the',   after: 'scarf.', size: 'long',  colour: 'red',    altSize: 'short', altColour: 'green' }
  ];

  /* =====================================================================
     STAGE 8: ADJECTIVE DETECTIVE (Explicit Word-Role Feedback + Shape Link)
     adj = adjective indices; nounAt = modified noun; verbs = doing word indices.
     ===================================================================== */
  const DETECTIVE_ITEMS = [
    // 1 adjective, short
    { id: 'd-red-ball',   long: false, spec: { item: 'ball', colour: 'red' },                  words: ['The', 'red', 'ball', 'bounced.'],         adj: [1], nounAt: 2, verbs: [3] },
    { id: 'd-big-dog',    long: false, spec: { item: 'dog', colour: 'brown', size: 'big' },    words: ['A', 'big', 'dog', 'barked.'],             adj: [1], nounAt: 2, verbs: [3] },
    { id: 'd-hot-mug',    long: false, spec: { item: 'mug', colour: 'red', state: 'hot' },     words: ['The', 'mug', 'is', 'hot.'],               adj: [3], nounAt: 1, verbs: [2] },
    { id: 'd-wet-boot',   long: false, spec: { item: 'boot', colour: 'blue', state: 'wet' },   words: ['The', 'boot', 'is', 'wet.'],              adj: [3], nounAt: 1, verbs: [2] },
    { id: 'd-slp-cat',    long: false, spec: { item: 'cat', colour: 'orange', state: 'sleepy' },words: ['The', 'sleepy', 'cat', 'purred.'],       adj: [1], nounAt: 2, verbs: [3] },
    { id: 'd-tall-tree',  long: false, spec: { item: 'tree', colour: 'green', size: 'tall' },  words: ['A', 'tall', 'tree', 'grew.'],             adj: [1], nounAt: 2, verbs: [3] },
    { id: 'd-full-bkt',   long: false, spec: { item: 'bucket', colour: 'blue', state: 'full' },words: ['The', 'bucket', 'is', 'full.'],           adj: [3], nounAt: 1, verbs: [2] },
    { id: 'd-rnd-clk',    long: false, spec: { item: 'clock', colour: 'blue', shape: 'round' },words: ['A', 'round', 'clock', 'ticked.'],         adj: [1], nounAt: 2, verbs: [3] },
    { id: 'd-blue-fish',  long: false, spec: { item: 'fish', colour: 'blue' },                 words: ['The', 'blue', 'fish', 'swam.'],           adj: [1], nounAt: 2, verbs: [3] },
    { id: 'd-open-box',   long: false, spec: { item: 'box', colour: 'brown', state: 'open' },  words: ['The', 'box', 'is', 'open.'],              adj: [3], nounAt: 1, verbs: [2] },

    // 1 adjective, longer (with Hub cast)
    { id: 'd-l-umb',  long: true, who: 'leo',  spec: { item: 'umbrella', colour: 'yellow', pattern: 'spotty' }, words: ['Leo', 'is', 'holding', 'a', 'spotty', 'umbrella.'], adj: [4], nounAt: 5, verbs: [1, 2] },
    { id: 'd-l-kite', long: true, who: 'maya', spec: { item: 'kite', colour: 'purple' },       words: ['Maya', 'is', 'flying', 'a', 'purple', 'kite.'],     adj: [4], nounAt: 5, verbs: [1, 2] },
    { id: 'd-l-mud',  long: true, who: 'rex',  spec: { item: 'dog', colour: 'brown', state: 'muddy' }, words: ['The', 'muddy', 'dog', 'ran', 'in', 'the', 'park.'], adj: [1], nounAt: 2, verbs: [3] },
    { id: 'd-l-book', long: true, who: 'ollie',spec: { item: 'book', colour: 'green', state: 'open' }, words: ['Ollie', 'is', 'reading', 'the', 'open', 'book.'],   adj: [4], nounAt: 5, verbs: [1, 2] },
    { id: 'd-l-car',  long: true, who: 'leo',  spec: { item: 'car', colour: 'red', state: 'shiny' }, words: ['Leo', 'washed', 'the', 'shiny', 'car', 'today.'],   adj: [3], nounAt: 4, verbs: [1] },
    { id: 'd-l-hat',  long: true, who: 'maya', spec: { item: 'hat', colour: 'blue', pattern: 'stripy' }, words: ['Maya', 'wore', 'a', 'stripy', 'hat', 'outside.'],   adj: [3], nounAt: 4, verbs: [1] },
    { id: 'd-l-cake', long: true, who: 'maya', spec: { item: 'cake', colour: 'pink' },         words: ['Maya', 'made', 'a', 'pink', 'cake', 'for', 'Leo.'], adj: [3], nounAt: 4, verbs: [1] },
    { id: 'd-l-frog', long: true, who: null,   spec: { item: 'frog', colour: 'green' },        words: ['The', 'green', 'frog', 'jumped', 'into', 'the', 'pond.'], adj: [1], nounAt: 2, verbs: [3] },

    // 2 adjectives (Step 4!)
    { id: 'd2-ball',  long: true, who: 'leo',  spec: { item: 'ball', colour: 'red', size: 'big' }, words: ['Leo', 'kicked', 'the', 'big', 'red', 'ball.'],         adj: [3, 4], nounAt: 5, verbs: [1] },
    { id: 'd2-hat',   long: true, who: 'maya', spec: { item: 'hat', colour: 'blue', pattern: 'spotty' }, words: ['Maya', 'found', 'a', 'spotty', 'blue', 'hat.'],   adj: [3, 4], nounAt: 5, verbs: [1] },
    { id: 'd2-tree',  long: true, who: 'ollie',spec: { item: 'tree', colour: 'green', size: 'tall' }, words: ['Ollie', 'sat', 'in', 'a', 'tall', 'green', 'tree.'], adj: [4, 5], nounAt: 6, verbs: [1] },
    { id: 'd2-car',   long: true, who: 'leo',  spec: { item: 'car', colour: 'yellow', state: 'shiny' }, words: ['The', 'shiny', 'yellow', 'car', 'drove', 'past.'],  adj: [1, 2], nounAt: 3, verbs: [4] },
    { id: 'd2-fish',  long: true, who: 'milo', spec: { item: 'fish', colour: 'orange', size: 'small' }, words: ['Milo', 'watched', 'a', 'small', 'orange', 'fish.'], adj: [3, 4], nounAt: 5, verbs: [1] },
    { id: 'd2-boot',  long: true, who: 'leo',  spec: { item: 'boot', colour: 'green', state: 'muddy' }, words: ['Leo', 'cleaned', 'his', 'muddy', 'green', 'boot.'], adj: [3, 4], nounAt: 5, verbs: [1] },
    { id: 'd2-clk',   long: true, who: 'ollie',spec: { item: 'clock', colour: 'blue', shape: 'round' }, words: ['A', 'round', 'blue', 'clock', 'hung', 'on', 'the', 'wall.'], adj: [1, 2], nounAt: 3, verbs: [4] },
    { id: 'd2-mug',   long: true, who: 'maya', spec: { item: 'mug', colour: 'red', state: 'hot' }, words: ['Maya', 'held', 'a', 'hot', 'red', 'mug.'],             adj: [3, 4], nounAt: 5, verbs: [1] }
  ];

  /* =====================================================================
     STAGE 9: STRONGER ADJECTIVES (Live Plain → Vivid Transform!)
     Opens only when fluent (3 different days + 8/10 reviews right).
     ===================================================================== */
  const VIVID_ITEMS = [
    { id: 'v-ele',   noun: 'elephant', plainSpec: { item: 'elephant', colour: 'grey', size: 'big' },       spec: { item: 'elephant', colour: 'grey', size: 'enormous' }, before: 'The elephant is',   plain: 'big',   strong: 'enormous',  after: '.', wrong: ['tiny', 'dry', 'sleepy'],       mismatch: 'tiny' },
    { id: 'v-mouse', noun: 'mouse',    plainSpec: { item: 'mouse', colour: 'grey', size: 'small' },        spec: { item: 'mouse', colour: 'grey', size: 'tiny' },        before: 'The mouse is',      plain: 'small', strong: 'tiny',      after: '.', wrong: ['enormous', 'soaked', 'hot'],   mismatch: 'enormous' },
    { id: 'v-rex',   noun: 'Rex',      plainSpec: { item: 'dog', colour: 'brown', state: 'wet' },          spec: { item: 'dog', colour: 'brown', state: 'soaked' },      before: 'Rex is',            plain: 'wet',   strong: 'soaked',    after: '.', wrong: ['dry', 'freezing', 'tiny'],     mismatch: 'dry' },
    { id: 'v-mug-c', noun: 'drink',    plainSpec: { item: 'mug', colour: 'blue', state: 'cold' },          spec: { item: 'mug', colour: 'blue', state: 'freezing' },     before: 'The drink is',      plain: 'cold',  strong: 'freezing',  after: '.', wrong: ['steaming', 'enormous', 'muddy'], mismatch: 'steaming' },
    { id: 'v-mug-h', noun: 'soup',     plainSpec: { item: 'mug', colour: 'red', state: 'hot' },            spec: { item: 'mug', colour: 'red', state: 'steaming' },      before: 'The soup is',       plain: 'hot',   strong: 'steaming',  after: '.', wrong: ['freezing', 'empty', 'tiny'],   mismatch: 'freezing' },
    { id: 'v-car-s', noun: 'car',      plainSpec: { item: 'car', colour: 'blue', state: 'shiny' },         spec: { item: 'car', colour: 'blue', state: 'sparkling' },    before: 'The car is',        plain: 'shiny', strong: 'sparkling', after: '.', wrong: ['muddy', 'broken', 'sleepy'],   mismatch: 'muddy' },
    { id: 'v-car-f', noun: 'car',      plainSpec: { item: 'car', colour: 'red', state: 'fast' },           spec: { item: 'car', colour: 'red', state: 'speedy' },        before: 'The racing car is', plain: 'fast',  strong: 'speedy',    after: '.', wrong: ['broken', 'sleepy', 'freezing'], mismatch: 'sleepy' },
    { id: 'v-cat-h', noun: 'Milo',     plainSpec: { item: 'cat', colour: 'orange', state: 'happy' },       spec: { item: 'cat', colour: 'orange', state: 'delighted' },  before: 'Milo is',           plain: 'happy', strong: 'delighted', after: '.', wrong: ['sleepy', 'soaked', 'broken'],  mismatch: 'sleepy' },
    { id: 'v-cake',  noun: 'cake',     plainSpec: { item: 'cake', colour: 'pink', size: 'big' },           spec: { item: 'cake', colour: 'pink', size: 'enormous' },     before: 'Maya’s cake is',    plain: 'big',   strong: 'enormous',  after: '.', wrong: ['tiny', 'soaked', 'freezing'],  mismatch: 'tiny' },
    { id: 'v-umb',   noun: 'umbrella', plainSpec: { item: 'umbrella', colour: 'teal', state: 'wet' },      spec: { item: 'umbrella', colour: 'teal', state: 'soaked' },  before: 'Leo’s umbrella is', plain: 'wet',   strong: 'soaked',    after: '.', wrong: ['dry', 'steaming', 'tiny'],     mismatch: 'dry' }
  ];

  /* =====================================================================
     STAGE 10: COMPARATIVES & SUPERLATIVES (-er across 2, -est across 3)
     Uses stepped scaling on a shared baseline or clear graded states.
     ===================================================================== */
  const COMPARE_ITEMS = [
    // -er (2 items)
    {
      id: 'cmp-er-ball', kind: 'er', noun: 'ball', before: 'The red ball is', after: '.', adj: 'bigger',
      wrong: ['biggest', 'smaller', 'taller'],
      items: [
        { label: 'blue ball', target: false, spec: { item: 'ball', colour: 'blue', scale: 0.72, baseline: true, aria: 'smaller blue ball' } },
        { label: 'red ball',  target: true,  spec: { item: 'ball', colour: 'red',  scale: 1.24, baseline: true, aria: 'bigger red ball' } }
      ]
    },
    {
      id: 'cmp-er-tree', kind: 'er', noun: 'tree', before: 'The green tree is', after: '.', adj: 'taller',
      wrong: ['tallest', 'shorter', 'smaller'],
      items: [
        { label: 'orange tree', target: false, spec: { item: 'tree', colour: 'orange', size: 'short', scale: 0.78, baseline: true, aria: 'shorter orange tree' } },
        { label: 'green tree',  target: true,  spec: { item: 'tree', colour: 'green',  size: 'tall',  scale: 1.2,  baseline: true, aria: 'taller green tree' } }
      ]
    },
    {
      id: 'cmp-er-fish', kind: 'er', noun: 'fish', before: 'The pink fish is', after: '.', adj: 'smaller',
      wrong: ['smallest', 'bigger', 'longer'],
      items: [
        { label: 'pink fish', target: true,  spec: { item: 'fish', colour: 'pink', scale: 0.68, baseline: true, aria: 'smaller pink fish' } },
        { label: 'blue fish', target: false, spec: { item: 'fish', colour: 'blue', scale: 1.22, baseline: true, aria: 'bigger blue fish' } }
      ]
    },
    {
      id: 'cmp-er-scarf', kind: 'er', noun: 'scarf', before: 'The yellow scarf is', after: '.', adj: 'longer',
      wrong: ['longest', 'shorter', 'bigger'],
      items: [
        { label: 'purple scarf', target: false, spec: { item: 'scarf', colour: 'purple', size: 'short', scale: 0.78, baseline: true, aria: 'shorter purple scarf' } },
        { label: 'yellow scarf', target: true,  spec: { item: 'scarf', colour: 'yellow', size: 'long',  scale: 1.12, baseline: true, aria: 'longer yellow scarf' } }
      ]
    },
    {
      id: 'cmp-er-house', kind: 'er', noun: 'house', before: 'The blue house is', after: '.', adj: 'shorter',
      wrong: ['shortest', 'taller', 'bigger'],
      items: [
        { label: 'blue house', target: true,  spec: { item: 'house', colour: 'blue', size: 'short', scale: 0.76, baseline: true, aria: 'shorter blue house' } },
        { label: 'red house',  target: false, spec: { item: 'house', colour: 'red',  size: 'tall',  scale: 1.18, baseline: true, aria: 'taller red house' } }
      ]
    },
    {
      id: 'cmp-er-mug', kind: 'er', noun: 'mug', before: 'The red mug is', after: '.', adj: 'hotter',
      wrong: ['hottest', 'colder', 'wetter'],
      items: [
        { label: 'yellow mug', target: false, spec: { item: 'mug', colour: 'yellow', state: 'cold',     aria: 'cold yellow mug' } },
        { label: 'red mug',    target: true,  spec: { item: 'mug', colour: 'red',    state: 'steaming', aria: 'steaming hot red mug' } }
      ]
    },
    {
      id: 'cmp-er-car', kind: 'er', noun: 'car', before: 'The blue car is', after: '.', adj: 'cleaner',
      wrong: ['cleanest', 'hotter', 'smaller'],
      items: [
        { label: 'green car', target: false, spec: { item: 'car', colour: 'green', state: 'muddy',     aria: 'muddy green car' } },
        { label: 'blue car',  target: true,  spec: { item: 'car', colour: 'blue',  state: 'sparkling', aria: 'sparkling clean blue car' } }
      ]
    },

    // -est (3 items)
    {
      id: 'cmp-est-cake', kind: 'est', noun: 'cake', before: 'The purple cake is the', after: '.', adj: 'biggest',
      wrong: ['bigger', 'smallest', 'tallest'],
      items: [
        { label: 'pink cake',   target: false, spec: { item: 'cake', colour: 'pink',   scale: 0.66, baseline: true, aria: 'small pink cake' } },
        { label: 'yellow cake', target: false, spec: { item: 'cake', colour: 'yellow', scale: 0.92, baseline: true, aria: 'medium yellow cake' } },
        { label: 'purple cake', target: true,  spec: { item: 'cake', colour: 'purple', scale: 1.24, baseline: true, aria: 'biggest purple cake' } }
      ]
    },
    {
      id: 'cmp-est-flower', kind: 'est', noun: 'flower', before: 'The pink flower is the', after: '.', adj: 'tallest',
      wrong: ['taller', 'shortest', 'biggest'],
      items: [
        { label: 'yellow flower', target: false, spec: { item: 'flower', colour: 'yellow', size: 'short', scale: 0.72, baseline: true, aria: 'short yellow flower' } },
        { label: 'blue flower',   target: false, spec: { item: 'flower', colour: 'blue',   scale: 0.96,   baseline: true, aria: 'medium blue flower' } },
        { label: 'pink flower',   target: true,  spec: { item: 'flower', colour: 'pink',   size: 'tall',  scale: 1.22, baseline: true, aria: 'tallest pink flower' } }
      ]
    },
    {
      id: 'cmp-est-hat', kind: 'est', noun: 'hat', before: 'The green hat is the', after: '.', adj: 'smallest',
      wrong: ['smaller', 'biggest', 'shortest'],
      items: [
        { label: 'green hat', target: true,  spec: { item: 'hat', colour: 'green', scale: 0.62, baseline: true, aria: 'smallest green hat' } },
        { label: 'blue hat',  target: false, spec: { item: 'hat', colour: 'blue',  scale: 0.92, baseline: true, aria: 'medium blue hat' } },
        { label: 'red hat',   target: false, spec: { item: 'hat', colour: 'red',   scale: 1.22, baseline: true, aria: 'big red hat' } }
      ]
    },
    {
      id: 'cmp-est-pencil', kind: 'est', noun: 'pencil', before: 'The yellow pencil is the', after: '.', adj: 'longest',
      wrong: ['longer', 'shortest', 'tallest'],
      items: [
        { label: 'red pencil',    target: false, spec: { item: 'pencil', colour: 'red',    size: 'short', scale: 0.74, baseline: true, aria: 'short red pencil' } },
        { label: 'blue pencil',   target: false, spec: { item: 'pencil', colour: 'blue',   scale: 0.94,   baseline: true, aria: 'medium blue pencil' } },
        { label: 'yellow pencil', target: true,  spec: { item: 'pencil', colour: 'yellow', size: 'long',  scale: 1.14, baseline: true, aria: 'longest yellow pencil' } }
      ]
    },
    {
      id: 'cmp-est-tree', kind: 'est', noun: 'tree', before: 'The orange tree is the', after: '.', adj: 'shortest',
      wrong: ['shorter', 'tallest', 'smallest'],
      items: [
        { label: 'orange tree', target: true,  spec: { item: 'tree', colour: 'orange', size: 'short', scale: 0.68, baseline: true, aria: 'shortest orange tree' } },
        { label: 'yellow tree', target: false, spec: { item: 'tree', colour: 'yellow', scale: 0.94,   baseline: true, aria: 'medium yellow tree' } },
        { label: 'green tree',  target: false, spec: { item: 'tree', colour: 'green',  size: 'tall',  scale: 1.2,  baseline: true, aria: 'tall green tree' } }
      ]
    },
    {
      id: 'cmp-est-boot', kind: 'est', noun: 'boot', before: 'The blue boot is the', after: '.', adj: 'wettest',
      wrong: ['wetter', 'coldest', 'cleanest'],
      items: [
        { label: 'yellow boot', target: false, spec: { item: 'boot', colour: 'yellow', state: 'dry',    aria: 'dry yellow boot' } },
        { label: 'green boot',  target: false, spec: { item: 'boot', colour: 'green',  state: 'wet',    aria: 'wet green boot' } },
        { label: 'blue boot',   target: true,  spec: { item: 'boot', colour: 'blue',   state: 'soaked', aria: 'soaked wettest blue boot' } }
      ]
    },
    {
      id: 'cmp-est-mug', kind: 'est', noun: 'mug', before: 'The blue mug is the', after: '.', adj: 'coldest',
      wrong: ['colder', 'hottest', 'wettest'],
      items: [
        { label: 'red mug',   target: false, spec: { item: 'mug', colour: 'red',   state: 'hot',      aria: 'hot red mug' } },
        { label: 'green mug', target: false, spec: { item: 'mug', colour: 'green', state: 'cold',     aria: 'cold green mug' } },
        { label: 'blue mug',  target: true,  spec: { item: 'mug', colour: 'blue',  state: 'freezing', aria: 'freezing coldest blue mug' } }
      ]
    }
  ];

  /* =====================================================================
     STAGE 11: EXPANDED NOUN PHRASES (Colourful Semantics: Adj + Noun + Where/With?)
     Uses compositeSvg(scene) to show spatial scenes clearly.
     ===================================================================== */
  const EXPAND_ITEMS = [
    // 1 adjective + noun + prepositional detail (Steps 1 & 2)
    {
      id: 'ex1-dog-tree', adjCount: 1, starter: 'The', noun: 'dog', tail: '.',
      scene: { rel: 'under', subject: { item: 'dog', colour: 'brown', state: 'muddy' }, prop: { item: 'tree', colour: 'green', size: 'tall' }, aria: 'The muddy dog under the tree' },
      parts: [
        { role: 'adj',   label: 'Adjective',     text: 'muddy' },
        { role: 'noun',  label: 'Naming word',   text: 'dog' },
        { role: 'where', label: 'Where / With?', text: 'under the tree' }
      ],
      extra: [{ role: 'adj', text: 'clean' }]
    },
    {
      id: 'ex1-cat-box', adjCount: 1, starter: 'The', noun: 'cat', tail: '.',
      scene: { rel: 'in', subject: { item: 'cat', colour: 'orange', state: 'sleepy' }, prop: { item: 'box', colour: 'brown', state: 'open' }, aria: 'The sleepy cat in the box' },
      parts: [
        { role: 'adj',   label: 'Adjective',     text: 'sleepy' },
        { role: 'noun',  label: 'Naming word',   text: 'cat' },
        { role: 'where', label: 'Where / With?', text: 'in the box' }
      ],
      extra: [{ role: 'adj', text: 'happy' }]
    },
    {
      id: 'ex1-ball-hat', adjCount: 1, starter: 'The', noun: 'ball', tail: '.',
      scene: { rel: 'by', subject: { item: 'ball', colour: 'red', pattern: 'spotty' }, prop: { item: 'hat', colour: 'blue' }, aria: 'The spotty ball by the hat' },
      parts: [
        { role: 'adj',   label: 'Adjective',     text: 'spotty' },
        { role: 'noun',  label: 'Naming word',   text: 'ball' },
        { role: 'where', label: 'Where / With?', text: 'by the hat' }
      ],
      extra: [{ role: 'adj', text: 'stripy' }]
    },
    {
      id: 'ex1-mug-book', adjCount: 1, starter: 'The', noun: 'mug', tail: '.',
      scene: { rel: 'on', subject: { item: 'mug', colour: 'red', state: 'hot' }, prop: { item: 'book', colour: 'green', state: 'closed' }, aria: 'The hot mug on the book' },
      parts: [
        { role: 'adj',   label: 'Adjective',     text: 'hot' },
        { role: 'noun',  label: 'Naming word',   text: 'mug' },
        { role: 'where', label: 'Where / With?', text: 'on the book' }
      ],
      extra: [{ role: 'adj', text: 'cold' }]
    },
    {
      id: 'ex1-frog-bkt', adjCount: 1, starter: 'The', noun: 'frog', tail: '.',
      scene: { rel: 'by', subject: { item: 'frog', colour: 'green' }, prop: { item: 'bucket', colour: 'blue', state: 'full' }, aria: 'The green frog by the bucket' },
      parts: [
        { role: 'adj',   label: 'Adjective',     text: 'green' },
        { role: 'noun',  label: 'Naming word',   text: 'frog' },
        { role: 'where', label: 'Where / With?', text: 'by the bucket' }
      ],
      extra: [{ role: 'adj', text: 'purple' }]
    },
    {
      id: 'ex1-cake-box', adjCount: 1, starter: 'The', noun: 'cake', tail: '.',
      scene: { rel: 'on', subject: { item: 'cake', colour: 'pink', size: 'big' }, prop: { item: 'box', colour: 'brown', state: 'closed' }, aria: 'The big cake on the box' },
      parts: [
        { role: 'adj',   label: 'Adjective',     text: 'big' },
        { role: 'noun',  label: 'Naming word',   text: 'cake' },
        { role: 'where', label: 'Where / With?', text: 'on the box' }
      ],
      extra: [{ role: 'adj', text: 'small' }]
    },

    // 2 adjectives + noun + prepositional detail (Step 3)
    {
      id: 'ex2-dog-tree', adjCount: 2, starter: 'The', noun: 'dog', tail: '.',
      scene: { rel: 'under', subject: { item: 'dog', colour: 'brown', state: 'muddy' }, prop: { item: 'tree', colour: 'green', size: 'tall' }, aria: 'The muddy brown dog under the tree' },
      parts: [
        { role: 'adj',   label: 'How it looks',  text: 'muddy' },
        { role: 'adj',   label: 'Colour',        text: 'brown' },
        { role: 'noun',  label: 'Naming word',   text: 'dog' },
        { role: 'where', label: 'Where / With?', text: 'under the tree' }
      ],
      extra: [{ role: 'adj', text: 'clean' }]
    },
    {
      id: 'ex2-cat-cush', adjCount: 2, starter: 'The', noun: 'cat', tail: '.',
      scene: { rel: 'on', subject: { item: 'cat', colour: 'orange', state: 'sleepy' }, prop: { item: 'cushion', colour: 'purple', shape: 'square' }, aria: 'The sleepy orange cat on the cushion' },
      parts: [
        { role: 'adj',   label: 'How it looks',  text: 'sleepy' },
        { role: 'adj',   label: 'Colour',        text: 'orange' },
        { role: 'noun',  label: 'Naming word',   text: 'cat' },
        { role: 'where', label: 'Where / With?', text: 'on the cushion' }
      ],
      extra: [{ role: 'adj', text: 'wet' }]
    },
    {
      id: 'ex2-car-house', adjCount: 2, starter: 'The', noun: 'car', tail: '.',
      scene: { rel: 'by', subject: { item: 'car', colour: 'red', state: 'shiny' }, prop: { item: 'house', colour: 'orange', size: 'tall' }, aria: 'The shiny red car by the house' },
      parts: [
        { role: 'adj',   label: 'How it looks',  text: 'shiny' },
        { role: 'adj',   label: 'Colour',        text: 'red' },
        { role: 'noun',  label: 'Naming word',   text: 'car' },
        { role: 'where', label: 'Where / With?', text: 'by the house' }
      ],
      extra: [{ role: 'adj', text: 'muddy' }]
    },
    {
      id: 'ex2-boot-umb', adjCount: 2, starter: 'The', noun: 'boot', tail: '.',
      scene: { rel: 'under', subject: { item: 'boot', colour: 'yellow', state: 'wet' }, prop: { item: 'umbrella', colour: 'blue', pattern: 'spotty' }, aria: 'The wet yellow boot under the umbrella' },
      parts: [
        { role: 'adj',   label: 'How it looks',  text: 'wet' },
        { role: 'adj',   label: 'Colour',        text: 'yellow' },
        { role: 'noun',  label: 'Naming word',   text: 'boot' },
        { role: 'where', label: 'Where / With?', text: 'under the umbrella' }
      ],
      extra: [{ role: 'adj', text: 'dry' }]
    },
    {
      id: 'ex2-flw-bkt', adjCount: 2, starter: 'The', noun: 'flower', tail: '.',
      scene: { rel: 'in', subject: { item: 'flower', colour: 'pink', size: 'tall' }, prop: { item: 'bucket', colour: 'green' }, aria: 'The tall pink flower in the bucket' },
      parts: [
        { role: 'adj',   label: 'Size',          text: 'tall' },
        { role: 'adj',   label: 'Colour',        text: 'pink' },
        { role: 'noun',  label: 'Naming word',   text: 'flower' },
        { role: 'where', label: 'Where / With?', text: 'in the bucket' }
      ],
      extra: [{ role: 'adj', text: 'short' }]
    },
    {
      id: 'ex2-ball-tree', adjCount: 2, starter: 'The', noun: 'ball', tail: '.',
      scene: { rel: 'under', subject: { item: 'ball', colour: 'blue', size: 'small' }, prop: { item: 'tree', colour: 'green' }, aria: 'The small blue ball under the tree' },
      parts: [
        { role: 'adj',   label: 'Size',          text: 'small' },
        { role: 'adj',   label: 'Colour',        text: 'blue' },
        { role: 'noun',  label: 'Naming word',   text: 'ball' },
        { role: 'where', label: 'Where / With?', text: 'under the tree' }
      ],
      extra: [{ role: 'adj', text: 'big' }]
    }
  ];

  /* =====================================================================
     STAGE 12: INDEPENDENT SCENE DESCRIBER (Capstone: Tiles OR Typing!)
     Tier 1: 1-adjective sentence | Tier 2: 2-adjective sentence | Tier 3: Expanded scene sentence.
     ===================================================================== */
  const CREATE_ITEMS = [
    // Tier 1: Clear 1-adjective descriptive sentences
    {
      id: 'cr1-dog-mud', tier: 1, needAdj: 1, needPlace: false, noun: 'dog',
      spec: { item: 'dog', colour: 'brown', state: 'muddy', aria: 'A muddy brown dog' },
      tokens: ['The', 'dog', 'is', 'muddy.'],
      distractors: ['clean.'],
      nouns: ['dog', 'puppy', 'rex', 'hound'],
      adjGroups: [['muddy', 'dirty', 'messy'], ['brown'], ['happy']],
      peekWords: ['The', 'dog', 'muddy', 'brown'],
      example: 'The dog is muddy.'
    },
    {
      id: 'cr1-mug-hot', tier: 1, needAdj: 1, needPlace: false, noun: 'mug',
      spec: { item: 'mug', colour: 'red', state: 'steaming', aria: 'A steaming hot red mug' },
      tokens: ['The', 'mug', 'is', 'steaming.'],
      distractors: ['freezing.'],
      nouns: ['mug', 'cup', 'drink', 'tea', 'soup', 'cocoa'],
      adjGroups: [['hot', 'steaming', 'warm'], ['red']],
      peekWords: ['The', 'mug', 'steaming', 'hot', 'red'],
      example: 'The mug is steaming.'
    },
    {
      id: 'cr1-umb-spot', tier: 1, needAdj: 1, needPlace: false, noun: 'umbrella',
      who: 'leo', act: 'wave',
      spec: { item: 'umbrella', colour: 'yellow', pattern: 'spotty', aria: 'Leo with a spotty yellow umbrella' },
      tokens: ['Leo', 'has a', 'spotty', 'umbrella.'],
      distractors: ['stripy'],
      nouns: ['umbrella', 'brolly'],
      adjGroups: [['spotty', 'spotted', 'dotted'], ['yellow']],
      peekWords: ['Leo', 'spotty', 'yellow', 'umbrella'],
      example: 'Leo has a spotty umbrella.'
    },
    {
      id: 'cr1-bkt-full', tier: 1, needAdj: 1, needPlace: false, noun: 'bucket',
      spec: { item: 'bucket', colour: 'blue', state: 'full', aria: 'A full blue bucket' },
      tokens: ['The', 'bucket', 'is', 'full.'],
      distractors: ['empty.'],
      nouns: ['bucket', 'pail'],
      adjGroups: [['full', 'overflowing', 'filled'], ['blue'], ['wet']],
      peekWords: ['The', 'bucket', 'full', 'blue'],
      example: 'The bucket is full.'
    },
    {
      id: 'cr1-cat-slp', tier: 1, needAdj: 1, needPlace: false, noun: 'cat',
      spec: { item: 'cat', colour: 'orange', state: 'sleepy', aria: 'A sleepy orange cat' },
      tokens: ['The', 'cat', 'is', 'sleepy.'],
      distractors: ['wet.'],
      nouns: ['cat', 'kitten', 'milo'],
      adjGroups: [['sleepy', 'tired', 'asleep', 'sleeping'], ['orange', 'ginger']],
      peekWords: ['The', 'cat', 'sleepy', 'orange'],
      example: 'The cat is sleepy.'
    },

    // Tier 2: 2-adjective descriptive sentences
    {
      id: 'cr2-ball-br', tier: 2, needAdj: 2, needPlace: false, noun: 'ball',
      who: 'leo', act: 'jump',
      spec: { item: 'ball', colour: 'red', size: 'big', aria: 'Leo with a big red ball' },
      tokens: ['Leo', 'kicked the', 'big', 'red', 'ball.'],
      distractors: ['small'],
      nouns: ['ball', 'football'],
      adjGroups: [['big', 'large', 'huge', 'enormous', 'giant'], ['red'], ['round']],
      peekWords: ['Leo', 'big', 'red', 'ball'],
      example: 'Leo kicked the big red ball.'
    },
    {
      id: 'cr2-car-sb', tier: 2, needAdj: 2, needPlace: false, noun: 'car',
      who: 'maya', act: 'happy',
      spec: { item: 'car', colour: 'blue', state: 'sparkling', aria: 'Maya with a sparkling blue car' },
      tokens: ['Maya', 'washed the', 'sparkling', 'blue', 'car.'],
      distractors: ['muddy'],
      nouns: ['car', 'vehicle'],
      adjGroups: [['shiny', 'sparkling', 'clean', 'bright'], ['blue']],
      peekWords: ['Maya', 'sparkling', 'shiny', 'blue', 'car'],
      example: 'Maya washed the sparkling blue car.'
    },
    {
      id: 'cr2-hat-sp', tier: 2, needAdj: 2, needPlace: false, noun: 'hat',
      who: 'ollie', act: 'wave',
      spec: { item: 'hat', colour: 'purple', pattern: 'stripy', aria: 'Ollie with a stripy purple hat' },
      tokens: ['Ollie', 'found a', 'stripy', 'purple', 'hat.'],
      distractors: ['spotty'],
      nouns: ['hat', 'cap'],
      adjGroups: [['stripy', 'striped'], ['purple']],
      peekWords: ['Ollie', 'stripy', 'purple', 'hat'],
      example: 'Ollie found a stripy purple hat.'
    },
    {
      id: 'cr2-ele-eg', tier: 2, needAdj: 2, needPlace: false, noun: 'elephant',
      spec: { item: 'elephant', colour: 'grey', size: 'enormous', aria: 'An enormous grey elephant' },
      tokens: ['I see an', 'enormous', 'grey', 'elephant.'],
      distractors: ['tiny'],
      nouns: ['elephant'],
      adjGroups: [['big', 'large', 'enormous', 'huge', 'giant'], ['grey', 'gray']],
      peekWords: ['enormous', 'big', 'grey', 'elephant'],
      example: 'I see an enormous grey elephant.'
    },
    {
      id: 'cr2-cake-bp', tier: 2, needAdj: 2, needPlace: false, noun: 'cake',
      who: 'maya', act: 'clap',
      spec: { item: 'cake', colour: 'pink', size: 'enormous', aria: 'Maya with an enormous pink cake' },
      tokens: ['Maya', 'baked an', 'enormous', 'pink', 'cake.'],
      distractors: ['tiny'],
      nouns: ['cake'],
      adjGroups: [['big', 'large', 'enormous', 'huge'], ['pink']],
      peekWords: ['Maya', 'enormous', 'big', 'pink', 'cake'],
      example: 'Maya baked an enormous pink cake.'
    },

    // Tier 3: Full expanded descriptive sentences from composite scenes
    {
      id: 'cr3-dog-tree', tier: 3, needAdj: 2, needPlace: true, noun: 'dog',
      scene: { rel: 'under', subject: { item: 'dog', colour: 'brown', state: 'muddy' }, prop: { item: 'tree', colour: 'green', size: 'tall' }, aria: 'A muddy brown dog under a tall green tree' },
      tokens: ['The', 'muddy', 'brown', 'dog', 'sat', 'under the tree.'],
      distractors: ['clean'],
      nouns: ['dog', 'puppy', 'rex'],
      adjGroups: [['muddy', 'dirty', 'messy'], ['brown'], ['tall', 'big', 'green']],
      placeWords: ['under', 'tree', 'beneath', 'below', 'by', 'near'],
      peekWords: ['muddy', 'brown', 'dog', 'under', 'tall', 'tree'],
      example: 'The muddy brown dog sat under the tree.'
    },
    {
      id: 'cr3-cat-box', tier: 3, needAdj: 2, needPlace: true, noun: 'cat',
      scene: { rel: 'in', subject: { item: 'cat', colour: 'orange', state: 'sleepy' }, prop: { item: 'box', colour: 'brown', state: 'open' }, aria: 'A sleepy orange cat in an open brown box' },
      tokens: ['The', 'sleepy', 'orange', 'cat', 'napped', 'in the open box.'],
      distractors: ['closed'],
      nouns: ['cat', 'kitten', 'milo'],
      adjGroups: [['sleepy', 'tired', 'sleeping'], ['orange', 'ginger'], ['open', 'brown']],
      placeWords: ['in', 'inside', 'box'],
      peekWords: ['sleepy', 'orange', 'cat', 'in', 'open', 'box'],
      example: 'The sleepy orange cat napped in the open box.'
    },
    {
      id: 'cr3-car-house', tier: 3, needAdj: 2, needPlace: true, noun: 'car',
      scene: { rel: 'by', subject: { item: 'car', colour: 'red', state: 'sparkling' }, prop: { item: 'house', colour: 'orange', size: 'tall' }, aria: 'A sparkling red car by a tall orange house' },
      tokens: ['The', 'sparkling', 'red', 'car', 'stopped', 'by the tall house.'],
      distractors: ['muddy'],
      nouns: ['car', 'vehicle'],
      adjGroups: [['shiny', 'sparkling', 'clean', 'bright'], ['red'], ['tall', 'orange']],
      placeWords: ['by', 'near', 'beside', 'next', 'house', 'home'],
      peekWords: ['sparkling', 'shiny', 'red', 'car', 'by', 'tall', 'house'],
      example: 'The sparkling red car stopped by the tall house.'
    },
    {
      id: 'cr3-frog-bkt', tier: 3, needAdj: 2, needPlace: true, noun: 'frog',
      scene: { rel: 'by', subject: { item: 'frog', colour: 'green', size: 'small' }, prop: { item: 'bucket', colour: 'blue', state: 'full' }, aria: 'A small green frog by a full blue bucket' },
      tokens: ['The', 'small', 'green', 'frog', 'hopped', 'by the full bucket.'],
      distractors: ['empty'],
      nouns: ['frog', 'toad'],
      adjGroups: [['small', 'little', 'tiny'], ['green'], ['full', 'blue']],
      placeWords: ['by', 'near', 'beside', 'next', 'bucket'],
      peekWords: ['small', 'green', 'frog', 'by', 'full', 'bucket'],
      example: 'The small green frog hopped by the full bucket.'
    },
    {
      id: 'cr3-boot-umb', tier: 3, needAdj: 2, needPlace: true, noun: 'boot',
      scene: { rel: 'under', subject: { item: 'boot', colour: 'yellow', state: 'wet' }, prop: { item: 'umbrella', colour: 'blue', pattern: 'spotty' }, aria: 'A wet yellow boot under a spotty blue umbrella' },
      tokens: ['The', 'wet', 'yellow', 'boot', 'sat', 'under the umbrella.'],
      distractors: ['dry'],
      nouns: ['boot', 'welly', 'shoe'],
      adjGroups: [['wet', 'soaked', 'rainy'], ['yellow'], ['spotty', 'blue']],
      placeWords: ['under', 'beneath', 'below', 'umbrella', 'brolly'],
      peekWords: ['wet', 'yellow', 'boot', 'under', 'spotty', 'umbrella'],
      example: 'The wet yellow boot sat under the umbrella.'
    }
  ];

  const REAL_LIFE_PROMPTS = [
    'Look around the room: can you spot something round?',
    'Can you find something soft near you and tell a grown-up?',
    'Pick one thing you can see and say two adjectives for it!',
    'Can you spot something shiny and something dull nearby?',
    'Look out of the window: what is one adjective for the sky today?',
    'Can you find two things and say which one is taller or bigger?',
    'Pick something in the room and describe where it is, like “the blue mug on the table”!'
  ];

  window.DS_CONTENT = {
    article,
    STAGE_LIST,
    BASIC_COLOURS,
    ALL_COLOURS,
    COLOUR_ITEMS,
    SIZE_GROUPS,
    SIZE_TRIPLES,
    STATE_GROUPS,
    STATE_TRIPLES,
    CHOOSE_ITEMS,
    OPPOSITES,
    SENTENCE_SLOTS,
    TWO_ADJ,
    DETECTIVE_ITEMS,
    VIVID_ITEMS,
    COMPARE_ITEMS,
    EXPAND_ITEMS,
    CREATE_ITEMS,
    REAL_LIFE_PROMPTS
  };
})();
