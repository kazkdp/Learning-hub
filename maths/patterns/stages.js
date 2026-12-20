/* Patterns – the 16 stages (stages.js), agreed with Kas on 20 Dec 2026.

   Moving on is the hub's shared ladder (kit/ladder.js, RULES.md §4). The stages follow the
   school order of the ideas, and every stage mixes the worlds, so the same idea comes on a
   train, a necklace and tiles (Kas: patterns are not only trains).

   Each step lists the puzzles it can give, as 'kind level': the kind (worlds.js KINDS) and
   that kind's level number in worlds.js (1 = its first, simplest level). The game takes them
   in turn. Stage ids never change: saved progress and kit/curriculum.js use them.

   Left out on purpose (kept in worlds.js for a later "Sequences and Rules" game for older
   learners): growRule, nth, oddOne, matrixLatin, matrixTwo, analogy, twoThings, twoStep,
   special, numNext 14-17, gridShape 4 and growFar 5. */
(function () {
  'use strict';
  const PW = window.PWorlds;

  const STAGES = [
    { id: 'copy', name: 'Copy the pattern', short: 'Copy it', w: 0, band: 'eyfs', skill: 'Copying patterns',
      line: 'Make your train look the same.',
      steps: [
        { note: 'Two colours, with faint guides', mix: ['copy 1'] },
        { note: 'Two colours, no guides', mix: ['copy 2'] },
        { note: 'Colours or shapes', mix: ['copy 3'] },
      ] },
    { id: 'next', name: 'What comes next?', short: 'What next?', w: 1, band: 'eyfs', skill: 'What comes next',
      line: 'Find what comes next, on a train and on a necklace.',
      steps: [
        { note: 'Two colours, 2 answers', mix: ['next 1', 'ringNext 1'] },
        { note: 'Colours or shapes, 3 answers', mix: ['next 2', 'next 3', 'ringNext 2'] },
        { note: 'More pictures', mix: ['next 4', 'ringNext 3'] },
      ] },
    { id: 'carry', name: 'Carry on the pattern', short: 'Carry on', w: 0, band: 'eyfs', skill: 'Carrying on patterns',
      line: 'Make the pattern keep going.',
      steps: [
        { note: 'Two pieces', mix: ['carry 1', 'ringFinish 1'] },
        { note: 'More pictures, bigger necklaces', mix: ['carry 2', 'ringFinish 2'] },
      ] },
    { id: 'three', name: 'Bits of three', short: 'Bits of three', w: 1, band: 'y1', skill: 'Bits of three', same: true,
      line: 'Now the bit that repeats is three long: red, red, blue.',
      steps: [
        { note: 'A A B and A B B, 2 answers', mix: ['next 5', 'ringNext 4', 'copy 4'] },
        { note: '3 answers, carry it on', mix: ['next 6', 'ringNext 5', 'carry 3', 'ringFinish 3'] },
        { note: 'Three different pieces (A B C)', mix: ['next 7', 'next 8', 'ringNext 6', 'carry 4', 'carry 5', 'copy 5', 'ringFinish 4'] },
        { note: 'Any of these, more pictures', mix: ['next 9', 'next 10', 'ringNext 7', 'carry 6', 'ringFinish 5'] },
      ] },
    { id: 'size', name: 'Small and big', short: 'Small and big', w: 6, band: 'y1', skill: 'Size patterns',
      line: 'Patterns in size: small, big, small, big.',
      steps: [
        { note: '3 towers; small, big', mix: ['order 1', 'size 1'] },
        { note: '4 towers; bits of three', mix: ['order 2', 'size 2'] },
        { note: '5 towers; a middle size', mix: ['order 3', 'size 3'] },
        { note: 'Tallest first; any of these', mix: ['order 4', 'size 4'] },
      ] },
    { id: 'tiles', name: 'Across and down', short: 'Across and down', w: 2, band: 'y1', skill: 'Tile patterns',
      line: 'Patterns on tiles go across and down.',
      steps: [
        { note: 'Stripes going across', mix: ['tileRow 1', 'tileFinish 1'] },
        { note: 'Stripes going down', mix: ['tileRow 2', 'tileRow 3', 'tileFinish 2'] },
        { note: 'Three colours, chessboards, slanting stripes', mix: ['tileRow 4', 'tileRow 5', 'tileFinish 3', 'tileFinish 4', 'tileFinish 5'] },
        { note: 'Blocks of tiles, turned tiles', mix: ['tileRow 6', 'tileRow 7', 'tileRow 8', 'tileFinish 6', 'tileFinish 7', 'tileFinish 8'] },
      ] },
    { id: 'long', name: 'Bits of four and five', short: 'Longer bits', w: 0, band: 'y2', skill: 'Longer patterns', same: true,
      line: 'Longer bits now, and the train can stop half-way through a bit.',
      steps: [
        { note: 'A A B B', mix: ['next 12', 'next 13', 'ringNext 8', 'carry 7'] },
        { note: 'Stopping half-way; three pieces in four', mix: ['next 11', 'next 14', 'next 15', 'ringNext 9', 'carry 8', 'ringFinish 6', 'ringFinish 7'] },
        { note: 'Four different pieces, an extra piece', mix: ['next 16', 'next 17', 'next 18', 'ringNext 10', 'ringNext 11', 'carry 9', 'carry 10', 'ringFinish 8'] },
        { note: 'Long runs and bits of five', mix: ['next 19', 'next 20', 'next 21', 'next 22', 'next 23', 'ringNext 12', 'ringNext 13', 'carry 11', 'carry 12', 'ringFinish 9', 'ringFinish 10'] },
      ] },
    { id: 'count', name: 'Counting patterns', short: 'Counting', w: 4, band: 'y2', skill: 'Counting patterns',
      line: 'Numbers make patterns too: counting in 2s, 5s and 10s.',
      steps: [
        { note: 'Counting on in 1s', mix: ['numNext 1', 'numNext 2', 'numNext 3'] },
        { note: 'Counting in 2s and 10s', mix: ['numNext 4', 'numNext 5', 'numNext 6', 'numNext 7', 'gridNext 1', 'gridNext 2'] },
        { note: 'Counting in 5s; which counting pattern', mix: ['numNext 8', 'numNext 9', 'numNext 10', 'gridNext 3', 'gridNext 4', 'gridShape 1', 'gridShape 2'] },
        { note: 'Counting back; 3s and 4s', mix: ['numNext 11', 'numNext 12', 'numNext 13', 'gridNext 5', 'gridShape 3'] },
      ] },
    { id: 'grow', name: 'Growing patterns', short: 'Growing', w: 3, band: 'y2', skill: 'Growing patterns',
      line: 'Some patterns grow by the same amount every step.',
      steps: [
        { note: 'Towers that grow by 1', mix: ['grow 1', 'grow 2'] },
        { note: 'Grow by 2 and 3; build the next step', mix: ['grow 3', 'grow 4', 'growBuild 1', 'growBuild 2'] },
        { note: 'Walls and L shapes; what is added', mix: ['grow 5', 'grow 6', 'growBuild 3', 'growBuild 4', 'growAdd 1', 'growAdd 2'] },
        { note: 'Crosses, staircases and squares', mix: ['grow 7', 'grow 8', 'grow 9', 'growBuild 5', 'growBuild 6', 'growAdd 3', 'growAdd 4'] },
      ] },
    { id: 'turns', name: 'Turns and flips', short: 'Turns and flips', w: 6, band: 'y2', skill: 'Turns and flips',
      line: 'A pattern can turn round, or flip over.',
      steps: [
        { note: 'Quarter turns', mix: ['turnNext 1', 'turnNext 2'] },
        { note: 'The other way too; flips', mix: ['turnNext 3', 'turnNext 4', 'flipNext 1', 'flipNext 2'] },
        { note: 'Eighth turns; flips and turns together', mix: ['turnNext 5', 'turnNext 6', 'flipNext 3', 'flipNext 4'] },
      ] },
    { id: 'mirror', name: 'Mirror pictures', short: 'Mirrors', w: 6, band: 'y2', skill: 'Mirror pictures',
      line: 'One side is the mirror picture of the other.',
      steps: [
        { note: 'Small pictures, mirror going down', mix: ['mirrorWhich 1', 'mirrorFinish 1'] },
        { note: 'Bigger pictures, mirror going across', mix: ['mirrorWhich 2', 'mirrorWhich 3', 'mirrorFinish 2'] },
        { note: 'Either mirror; where is the mirror line', mix: ['mirrorWhich 4', 'mirrorFinish 3', 'mirrorLine 1', 'mirrorLine 2'] },
        { note: 'Two mirrors at once, and all of these', mix: ['mirrorFinish 4', 'mirrorLine 3', 'mirrorWhich 4', 'mirrorFinish 3', 'mirrorLine 2'] },
      ] },
    { id: 'missing', name: 'What is missing?', short: 'What’s missing?', w: 7, band: 'y2', skill: 'Finding what is missing', fluent: true,
      line: 'Something is missing from the middle. What goes in the gap?',
      steps: [
        { note: 'One gap on a train or necklace', mix: ['missing 1', 'ringMissing 1'] },
        { note: 'Tiles too, and more than one gap', mix: ['missing 2', 'missing 3', 'ringMissing 2', 'tileMissing 1', 'gaps 1'] },
        { note: 'Every world', mix: ['missing 4', 'ringMissing 3', 'tileMissing 2', 'tileGaps 1', 'gaps 2', 'growMissing 1', 'numMissing 1', 'turnMissing 1'] },
        { note: 'Harder gaps, every world', mix: ['missing 5', 'missing 6', 'ringMissing 4', 'ringMissing 5', 'tileMissing 3', 'tileMissing 4', 'tileMissing 5', 'tileGaps 2', 'tileGaps 3', 'gaps 3', 'gaps 4', 'gaps 5', 'growMissing 2', 'growMissing 3', 'numMissing 2', 'numMissing 3', 'numMissing 4', 'turnMissing 2', 'turnMissing 3'] },
      ] },
    { id: 'wrong', name: 'Spot the wrong one', short: 'Wrong one', w: 7, band: 'y2', skill: 'Spotting the wrong one', fluent: true,
      line: 'One piece breaks the pattern. Can you find it?',
      steps: [
        { note: 'Trains and necklaces', mix: ['fix 1', 'ringFix 1'] },
        { note: 'Tiles too', mix: ['fix 2', 'ringFix 2', 'tileFix 1'] },
        { note: 'Numbers too', mix: ['fix 3', 'ringFix 3', 'tileFix 2', 'numFix 1'] },
        { note: 'Harder ones', mix: ['fix 4', 'tileFix 3', 'numFix 2', 'numFix 3'] },
      ] },
    { id: 'repeat', name: 'Which bit repeats?', short: 'Which bit repeats?', w: 7, band: 'y2', skill: 'Finding the bit that repeats', fluent: true,
      line: 'Find the bit that repeats, and where it starts again.',
      steps: [
        { note: 'Where it starts again; is it a pattern', mix: ['unit 1', 'bit 1', 'is 1'] },
        { note: 'Necklaces that join up; the same pattern in other things', mix: ['unit 2', 'bit 2', 'is 2', 'ringJoin 1', 'same 1'] },
        { note: 'Tile blocks, pattern letters, make the same pattern', mix: ['unit 3', 'bit 3', 'is 3', 'ringJoin 2', 'tileMotif 1', 'letters 1', 'same 2', 'make 1'] },
        { note: 'Make your own pattern', mix: ['ringJoin 3', 'tileMotif 2', 'tileMotif 3', 'letters 2', 'letters 3', 'same 3', 'make 2', 'make 3', 'own 1', 'own 2'] },
      ] },
    { id: 'far', name: 'Far along the pattern', short: 'Far along', w: 3, band: 'y3', skill: 'Far along a pattern', fluent: true,
      line: 'What will the 10th carriage be? How many blocks in step 5?',
      steps: [
        { note: 'Carriage 10 or 12; step 5; small necklaces', mix: ['far 1', 'growCount 1', 'ringCount 1'] },
        { note: 'Carriage 12 to 20; the table', mix: ['far 2', 'growCount 2', 'growCount 3', 'ringCount 2', 'ringCount 3', 'growTable 1'] },
        { note: 'Carriage 20 or 30; step 10', mix: ['far 3', 'growCount 4', 'ringCount 4', 'ringCount 5', 'growTable 2', 'growFar 1', 'growFar 2'] },
        { note: 'Carriage 50 or 100; step 20', mix: ['far 4', 'growCount 5', 'ringCount 6', 'growTable 3', 'growFar 3', 'growFar 4'] },
      ] },
    { id: 'machine', name: 'Number machines', short: 'Machines', w: 5, band: 'y3', skill: 'Number machines', fluent: true,
      line: 'A number goes in, the machine follows its rule, and a number comes out.',
      steps: [
        { note: 'Adding small numbers', mix: ['machineOut 1', 'machineOut 2'] },
        { note: 'Taking away; use the rule; what the machine does', mix: ['machineOut 3', 'machineOut 4', 'ruleUse 1', 'machineRule 1'] },
        { note: 'Times and divide; what went in', mix: ['machineOut 5', 'ruleUse 2', 'ruleUse 3', 'machineRule 2', 'machineRule 3', 'machineIn 1'] },
        { note: 'Find the rule', mix: ['machineRule 4', 'ruleFind 1', 'ruleFind 2', 'ruleFind 3', 'machineIn 2', 'machineIn 3'] },
      ] },
  ];

  /* ---------- turn 'kind level' into a puzzle's settings ---------- */
  const firstBlock = {};
  PW.WORLDS.forEach(W => W.blocks.forEach(b => { if (!b.harder && !firstBlock[b.k]) firstBlock[b.k] = b; }));
  function entry(ref) {
    const [k, n] = ref.split(' '), b = firstBlock[k], sub = b && b.subs[(+n || 1) - 1];
    if (!sub) throw new Error('Patterns stages: no level "' + ref + '"');
    return { k, n: +n || 1, p: Object.assign({}, PW.KINDS[k].base, sub.p), say: sub.say, ref };
  }
  STAGES.forEach(s => s.steps.forEach(st => { st.items = st.mix.map(entry); }));

  window.PStages = { STAGES, entry };
})();
