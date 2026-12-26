/* My Body – chapter 1: the outside of my body (ch-outside.js). 15 stages, Reception to Year 2.
   What each stage teaches, shows and asks is Kas's lesson plan (wave 1, agreed 21 Dec 2026); its scene is in scenes.js.
   Moving on is the hub's shared ladder (kit/ladder.js, RULES.md §4). Stage ids never change: the saved
   progress and kit/curriculum.js ("science/human-body/outside.html") use them.

   Each step lists the puzzles it can give; the app takes them in turn. A puzzle is
     { k: kind, pool: [part ids], n: how many to choose from (0 = the whole picture), views: [...] }
   Kinds: tap (tap the part), name (a part glows: pick its word), sense (tap the part you smell with), scene
   (something happens: tap the part that tells you), label (put the words on the picture), missing (which word is
   missing), wrong (which label is wrong), side (left and right, always seen from behind, the same way round as him).
   A rebuilt lesson writes its questions out (goes) and has its own ones for another day (another).
   At most 6 things to pick or drag at once: a whole body is labelled in two rounds.
   Autism first (the plan): point before name, name before labelling a whole picture; parts that are alike
   or close together are mixed only late; left and right come late and can be skipped by the ladder. */
(function () {
  'use strict';

  const BIG = ['head', 'arm', 'hand', 'leg', 'foot', 'tummy'];
  const FACE = ['eye', 'nose', 'mouth', 'ear'];
  const MORE = ['neck', 'shoulder', 'elbow', 'knee', 'chest'];
  // the first body to label, in two rounds of 5 and 6 (far enough apart to tap)
  const ROUND_A = ['head', 'shoulder', 'elbow', 'tummy', 'knee'];
  const ROUND_B = ['neck', 'chest', 'arm', 'hand', 'leg', 'foot'];
  const LABEL1 = ['head', 'neck', 'shoulder', 'arm', 'elbow', 'hand', 'chest', 'tummy', 'leg', 'knee', 'foot'];
  const HAND = ['finger', 'thumb', 'nail', 'knuckle', 'wrist'];
  const PALM = ['finger', 'thumb', 'palm', 'wrist'];
  const FOOT = ['toe', 'toenail', 'heel', 'ankle', 'sole'];
  const FACE2 = ['chin', 'cheek', 'forehead', 'eyebrow', 'eyelash', 'lips'];
  const BACKV = ['head', 'neck', 'shoulder', 'back', 'elbow', 'bottom', 'knee', 'calf', 'heel', 'hand', 'arm', 'leg'];
  const EVERY = ['hip', 'thigh', 'shin', 'ankle', 'wrist'];
  const PAIRS = ['hand', 'foot', 'arm', 'leg', 'knee', 'elbow', 'shoulder'];

  /* The rebuilt lessons (plan/, 26 Dec 2026) write each question out: { id: the right part, with: the wrong ones, ask, clue,
     do: what the person does when he is right (BodyPerson.MOVES), then: what the person says }. */
  const DO = {
    arm: { ask: 'Lift my arm.', clue: 'My arms are at my sides.', do: 'lift', then: 'My arm goes up!' },
    head: { ask: 'Move my head.', clue: 'My head is at the top.', do: 'tip', then: 'My head moves.' },
    foot: { ask: 'Stamp my foot.', clue: 'My feet are at the bottom.', do: 'stamp', then: 'Stamp! My foot.' },
    tummy: { ask: 'Pat my tummy.', clue: 'My tummy is in the middle.', do: 'pat', then: 'Pat, pat. My tummy.' },
    hand: { ask: 'Wave my hand.', clue: 'My hands are at the ends of my arms.', do: 'wave', then: 'Hello! My hand waves.' },
    leg: { ask: 'Move my leg.', clue: 'My legs go down to my feet.', do: 'kick', then: 'My leg moves.' },
  };
  const go = (id, ...wrong) => ({ id, with: wrong, ...DO[id] });
  const BIG1 = [go('arm', 'leg'), go('head', 'foot'), go('foot', 'hand')];
  const BIG2 = [go('tummy', 'head', 'leg'), go('hand', 'foot', 'head'), go('leg', 'arm', 'tummy')];

  const STAGES = [
    { id: 'big', name: 'Big parts', short: 'Big parts', band: 'eyfs', skill: 'Body parts',
      line: 'My big parts: head, arms, hands, legs, feet and tummy.',
      steps: [
        { note: '2 parts glow, far apart', mix: [{ k: 'tap', goes: BIG1, views: ['me'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', goes: BIG2, views: ['me'] }] },
        { note: 'The whole body, nothing glows', mix: [{ k: 'tap', goes: BIG1.concat(BIG2), n: 0, views: ['me'] }] },
      ],
      // another day: the same questions on the child (when the lesson comes back as a review)
      another: [{ k: 'tap', goes: BIG1.concat(BIG2), views: ['kid'] }] },
    { id: 'face', name: 'My face', short: 'My face', band: 'eyfs', skill: 'Parts of the face', same: true,
      line: 'My face has eyes, a nose, a mouth and ears.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', pool: FACE, n: 2, views: ['face'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: FACE, n: 3, views: ['face'] }] },
        { note: 'The whole face', mix: [{ k: 'tap', pool: FACE, n: 0, views: ['face'] }] },
      ] },
    { id: 'name', name: 'What is it called?', short: 'Names', band: 'eyfs', skill: 'Naming body parts',
      line: 'A part glows. Pick its name.',
      steps: [
        { note: '2 names, read after a pause', mix: [{ k: 'name', pool: BIG, n: 2, views: ['front'] }, { k: 'name', pool: FACE, n: 2, views: ['face'] }] },
        { note: '3 names', mix: [{ k: 'name', pool: BIG, n: 3, views: ['front'] }, { k: 'name', pool: FACE, n: 3, views: ['face'] }] },
        { note: '3 names, parts close together', mix: [{ k: 'name', pool: BIG, n: 3, near: true, views: ['front'] }, { k: 'name', pool: FACE, n: 3, views: ['face'] }] },
      ] },
    { id: 'more', name: 'More parts', short: 'More parts', band: 'y1', skill: 'Body parts', same: true,
      line: 'More of me: neck, shoulders, elbows, knees and chest.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: MORE, n: 2, far: true, views: ['front'] }] },
        { note: 'Tap it from 3; name it from 2', mix: [{ k: 'tap', pool: MORE.concat(BIG), n: 3, views: ['front'] }, { k: 'name', pool: MORE, n: 2, views: ['front'] }] },
        { note: 'The whole body; name it from 3', mix: [{ k: 'tap', pool: MORE.concat(BIG), n: 0, views: ['front'] }, { k: 'name', pool: MORE, n: 3, views: ['front'] }] },
      ] },
    { id: 'senses', name: 'My senses', short: 'Senses', band: 'y1', skill: 'Senses', same: true,
      line: 'I see with my eyes. I hear with my ears. I smell with my nose. I taste with my tongue. I feel with my skin.',
      steps: [
        { note: 'Tap it on the face, 2 parts glow', mix: [{ k: 'sense', n: 2 }] },
        { note: '3 parts glow', mix: [{ k: 'sense', n: 3 }] },
        { note: 'The whole face', mix: [{ k: 'sense', n: 0 }] },
      ] },
    { id: 'label', name: 'Label the body', short: 'Labels', band: 'y1', skill: 'Labelling the body',
      line: 'Put the names on the picture, like a science book.',
      steps: [
        { note: '2 labels, with faint guides', mix: [{ k: 'label', pool: LABEL1, n: 2, guide: true, views: ['front'] }] },
        { note: '4 labels', mix: [{ k: 'label', pool: LABEL1, n: 4, views: ['front'] }] },
        { note: 'Two rounds of 5 and 6, then shorter checks', mix: [{ k: 'label', pool: ROUND_B, n: 6, views: ['front'] }, { k: 'label', pool: ROUND_A, n: 5, views: ['front'] }] },
      ] },
    // (the id 'handsfeet' is from when the hand and the foot were one stage: ids never change)
    { id: 'handsfeet', name: 'My hands', short: 'My hands', band: 'y1', skill: 'Parts of the hand', same: true,
      line: 'My hand has fingers, a thumb, nails and knuckles. It has a wrist and a palm.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: HAND, n: 2, far: true, views: ['hand'] }, { k: 'tap', pool: PALM, n: 2, far: true, views: ['palm'] }] },
        { note: 'Tap it from 3; name it from 2', mix: [{ k: 'tap', pool: HAND, n: 3, views: ['hand'] }, { k: 'tap', pool: PALM, n: 3, views: ['palm'] }, { k: 'name', pool: HAND, n: 2, views: ['hand'] }] },
        { note: 'Label 3; name it from 3', mix: [{ k: 'label', pool: HAND, n: 3, views: ['hand'] }, { k: 'name', pool: PALM, n: 3, views: ['palm'] }, { k: 'tap', pool: HAND, n: 0, views: ['hand'] }] },
      ] },
    { id: 'feet', name: 'My feet', short: 'My feet', band: 'y1', skill: 'Parts of the foot', same: true,
      line: 'My foot has toes, toenails, a heel, an ankle and a sole.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: FOOT, n: 2, far: true, views: ['foot'] }] },
        { note: 'Tap it from 3; name it from 2', mix: [{ k: 'tap', pool: FOOT, n: 3, views: ['foot'] }, { k: 'name', pool: FOOT, n: 2, views: ['foot'] }] },
        { note: 'Label 3; name it from 3', mix: [{ k: 'label', pool: FOOT, n: 3, views: ['foot'] }, { k: 'name', pool: FOOT, n: 3, views: ['foot'] }] },
      ] },
    { id: 'facesmall', name: 'The whole face', short: 'The whole face', band: 'y2', skill: 'Parts of the face', same: true,
      line: 'Smaller parts of my face: chin, cheeks, forehead, eyebrows, eyelashes and lips.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: FACE2, n: 2, far: true, views: ['face'] }] },
        { note: 'Tap it from 3; name it from 3', mix: [{ k: 'tap', pool: FACE2.concat(FACE), n: 3, views: ['face'] }, { k: 'name', pool: FACE2, n: 3, views: ['face'] }] },
        { note: 'Label 4', mix: [{ k: 'label', pool: FACE2.concat(FACE), n: 4, views: ['face'] }, { k: 'name', pool: FACE2.concat(FACE), n: 3, views: ['face'] }] },
      ] },
    { id: 'back', name: 'Front and back', short: 'Front and back', band: 'y2', skill: 'Body parts', same: true,
      line: 'Me from behind: my back, bottom, calves and heels.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: BACKV, n: 2, far: true, views: ['back'] }] },
        { note: 'Tap it from 3; name it from 3', mix: [{ k: 'tap', pool: BACKV, n: 3, views: ['back'] }, { k: 'name', pool: BACKV, n: 3, views: ['back'] }] },
        { note: 'Label 4', mix: [{ k: 'label', pool: BACKV, n: 4, views: ['back'] }, { k: 'tap', pool: BACKV, n: 0, views: ['back'] }] },
      ] },
    { id: 'every', name: 'Every part', short: 'Every part', band: 'y2', skill: 'Labelling the body', same: true,
      line: 'My hips, thighs, shins, ankles and wrists.',
      steps: [
        { note: 'Tap it from 3', mix: [{ k: 'tap', pool: EVERY.concat(MORE), n: 3, views: ['front'] }] },
        { note: 'Name it from 3', mix: [{ k: 'name', pool: EVERY.concat(MORE), n: 3, views: ['front'] }, { k: 'tap', pool: EVERY.concat(MORE, BIG), n: 0, views: ['front'] }] },
        { note: 'Label 6', mix: [{ k: 'label', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }] },
        { note: 'The whole body, in two rounds, front and back', mix: [{ k: 'label', pool: EVERY.concat(['head', 'shoulder']), n: 6, views: ['front'] }, { k: 'label', pool: ROUND_B, n: 6, views: ['front'] }, { k: 'label', pool: BACKV, n: 5, views: ['back'] }] },
      ] },
    { id: 'sides', name: 'Left and right', short: 'Left and right', band: 'y2', skill: 'Left and right', fluent: true, sidetrackable: true, gateNeed: 9,
      line: 'My own left and right. You see me from behind, so my left is on your left.',
      steps: [
        { note: 'Hands and feet', mix: [{ k: 'side', pool: ['hand', 'foot'], views: ['back'] }] },
        { note: 'Any pair', mix: [{ k: 'side', pool: PAIRS, views: ['back'] }] },
      ] },
    { id: 'scenes', name: 'Which sense?', short: 'Which sense?', band: 'y2', skill: 'Senses', same: true,
      line: 'Something happens. Which part of me tells me?',
      steps: [
        { note: 'Tap it on the face, 3 parts glow', mix: [{ k: 'scene', n: 3 }] },
        { note: 'The whole face', mix: [{ k: 'scene', n: 0 }] },
      ] },
    { id: 'missing', name: 'What is missing?', short: 'What\u2019s missing?', band: 'y2', skill: 'Finding what is missing', fluent: true,
      line: 'One name is missing. Which word goes there?',
      steps: [
        { note: '1 gap in 4 labels', mix: [{ k: 'missing', pool: LABEL1, n: 4, views: ['front'] }, { k: 'missing', pool: FACE.concat(['chin']), n: 4, views: ['face'] }] },
        { note: '1 gap in 6 labels, every picture', mix: [{ k: 'missing', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }, { k: 'missing', pool: HAND, n: 4, views: ['hand'] }, { k: 'missing', pool: BACKV, n: 5, views: ['back'] }, { k: 'missing', pool: FACE2.concat(FACE), n: 6, views: ['face'] }] },
      ] },
    { id: 'wrong', name: 'Spot the wrong label', short: 'Wrong label', band: 'y2', skill: 'Spotting the wrong one', fluent: true,
      line: 'One name is wrong. Can you find it?',
      steps: [
        { note: 'Big parts, 4 labels', mix: [{ k: 'wrong', pool: LABEL1, n: 4, views: ['front'] }, { k: 'wrong', pool: FACE.concat(['chin']), n: 4, views: ['face'] }] },
        { note: 'Small parts, 6 labels', mix: [{ k: 'wrong', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }, { k: 'wrong', pool: FOOT, n: 4, views: ['foot'] }, { k: 'wrong', pool: FACE2.concat(FACE), n: 5, views: ['face'] }] },
      ] },
  ];

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.outside = {
    id: 'outside', title: 'The outside of my body', short: 'Outside', emoji: '🧍', STAGES,
    words: { item: 'question', items: 'questions', expert: 'Body expert', expertLine: 'You know every part on the outside of the body.' },
  };
})();
