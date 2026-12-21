/* My Body – chapter 1: the outside of my body (ch-outside.js). 14 stages, Reception to Year 2.
   Moving on is the hub's shared ladder (kit/ladder.js, RULES.md §4). Stage ids never change: the saved
   progress and kit/curriculum.js ("science/human-body/outside.html") use them.

   Each step lists the puzzles it can give; the app takes them in turn. A puzzle is
     { k: kind, pool: [part ids], n: how many to choose from (0 = the whole picture), views: [...] }
   Kinds: tap (tap the part), name (a part glows: pick its word), sense (which part for this sense),
   senseWord (what does this part help you do), scene (which sense for this), label (put the words on the
   picture), missing (which word is missing), wrong (which label is wrong), side (left and right).
   Autism first (the plan): point before name, name before labelling a whole picture; parts that are alike
   or close together are mixed only late; left and right come late and can be skipped by the ladder. */
(function () {
  'use strict';

  const BIG = ['head', 'arm', 'hand', 'leg', 'foot', 'tummy'];
  const FACE = ['eye', 'nose', 'mouth', 'ear'];
  const MORE = ['neck', 'shoulder', 'elbow', 'knee', 'chest'];
  const LABEL1 = ['head', 'neck', 'shoulder', 'arm', 'elbow', 'hand', 'chest', 'tummy', 'leg', 'knee', 'foot'];
  const HAND = ['finger', 'thumb', 'nail', 'knuckle', 'wrist'];
  const PALM = ['finger', 'thumb', 'palm', 'wrist'];
  const FOOT = ['toe', 'toenail', 'heel', 'ankle', 'sole'];
  const FACE2 = ['chin', 'cheek', 'forehead', 'eyebrow', 'eyelash', 'lips'];
  const BACKV = ['head', 'neck', 'shoulder', 'back', 'elbow', 'bottom', 'knee', 'calf', 'heel', 'hand', 'arm', 'leg'];
  const EVERY = ['hip', 'thigh', 'shin', 'ankle', 'wrist'];
  const PAIRS = ['hand', 'foot', 'arm', 'leg', 'knee', 'elbow', 'shoulder'];

  const STAGES = [
    { id: 'big', name: 'Big parts', short: 'Big parts', band: 'eyfs', skill: 'Body parts',
      line: 'Find the big parts of the body: head, arms, hands, legs, feet and tummy.',
      steps: [
        { note: '2 parts glow, far apart', mix: [{ k: 'tap', pool: BIG, n: 2, far: true, views: ['front'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: BIG, n: 3, views: ['front'] }] },
        { note: 'The whole body, front or back', mix: [{ k: 'tap', pool: BIG, n: 0, views: ['front'] }, { k: 'tap', pool: BIG, n: 0, views: ['back'] }] },
      ] },
    { id: 'face', name: 'My face', short: 'My face', band: 'eyfs', skill: 'Parts of the face', same: true,
      line: 'Now the face: eyes, nose, mouth and ears.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', pool: FACE, n: 2, views: ['face'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: FACE, n: 3, views: ['face'] }] },
        { note: 'The whole face', mix: [{ k: 'tap', pool: FACE, n: 0, views: ['face'] }] },
      ] },
    { id: 'name', name: 'What is it called?', short: 'Names', band: 'eyfs', skill: 'Naming body parts',
      line: 'A part glows. Pick its name.',
      steps: [
        { note: '2 names, read aloud', mix: [{ k: 'name', pool: BIG, n: 2, views: ['front'] }, { k: 'name', pool: FACE, n: 2, views: ['face'] }] },
        { note: '3 names', mix: [{ k: 'name', pool: BIG, n: 3, views: ['front', 'back'] }, { k: 'name', pool: FACE, n: 3, views: ['face'] }] },
        { note: '3 names, parts close together', mix: [{ k: 'name', pool: BIG, n: 3, near: true, views: ['front'] }, { k: 'name', pool: FACE, n: 3, views: ['face'] }] },
      ] },
    { id: 'more', name: 'More parts', short: 'More parts', band: 'y1', skill: 'Body parts', same: true,
      line: 'More parts now: neck, shoulders, elbows, knees, chest and teeth.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: MORE, n: 2, far: true, views: ['front'] }, { k: 'tap', pool: ['teeth', 'nose', 'eye'], n: 2, views: ['face'] }] },
        { note: 'Tap it from 3; name it from 2', mix: [{ k: 'tap', pool: MORE.concat(BIG), n: 3, views: ['front'] }, { k: 'name', pool: MORE, n: 2, views: ['front'] }, { k: 'tap', pool: ['teeth', 'mouth', 'nose', 'ear'], n: 3, views: ['face'] }] },
        { note: 'The whole body; name it from 3', mix: [{ k: 'tap', pool: MORE.concat(BIG), n: 0, views: ['front'] }, { k: 'name', pool: MORE.concat(['teeth']), n: 3, views: ['front', 'face'] }] },
      ] },
    { id: 'senses', name: 'My senses', short: 'Senses', band: 'y1', skill: 'Senses',
      line: 'We see, hear, smell, taste and feel. Which part helps?',
      steps: [
        { note: '2 parts to choose from, with a picture', mix: [{ k: 'sense', n: 2 }] },
        { note: '3 parts', mix: [{ k: 'sense', n: 3 }] },
        { note: 'All 5 parts', mix: [{ k: 'sense', n: 5 }] },
        { note: 'The other way round: what does this part help you do?', mix: [{ k: 'sense', n: 5 }, { k: 'senseWord', n: 3 }] },
      ] },
    { id: 'label', name: 'Label the body', short: 'Labels', band: 'y1', skill: 'Labelling the body',
      line: 'Put the names on the picture, like a science book.',
      steps: [
        { note: '2 labels, with faint guides', mix: [{ k: 'label', pool: LABEL1, n: 2, guide: true, views: ['front'] }] },
        { note: '4 labels', mix: [{ k: 'label', pool: LABEL1, n: 4, views: ['front'] }] },
        { note: '6 labels, no guides', mix: [{ k: 'label', pool: LABEL1, n: 6, views: ['front'] }] },
      ] },
    { id: 'handsfeet', name: 'Hands and feet', short: 'Hands and feet', band: 'y1', skill: 'Hands and feet', same: true,
      line: 'A close look at the hand and the foot. The hand has fingers, a thumb, nails, knuckles, a palm and a wrist. The foot has toes, toenails, a heel, an ankle and a sole.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: HAND, n: 2, far: true, views: ['hand'] }, { k: 'tap', pool: FOOT, n: 2, far: true, views: ['foot'] }, { k: 'tap', pool: PALM, n: 2, far: true, views: ['palm'] }] },
        { note: 'Tap it from 3; name it from 2', mix: [{ k: 'tap', pool: HAND, n: 3, views: ['hand'] }, { k: 'name', pool: FOOT, n: 2, views: ['foot'] }, { k: 'tap', pool: PALM, n: 3, views: ['palm'] }, { k: 'name', pool: HAND, n: 2, views: ['hand'] }] },
        { note: 'Label 3; name it from 3', mix: [{ k: 'label', pool: HAND, n: 3, views: ['hand'] }, { k: 'name', pool: FOOT, n: 3, views: ['foot'] }, { k: 'label', pool: FOOT, n: 3, views: ['foot'] }, { k: 'name', pool: PALM, n: 3, views: ['palm'] }] },
      ] },
    { id: 'facesmall', name: 'The whole face', short: 'The whole face', band: 'y2', skill: 'Parts of the face', same: true,
      line: 'Smaller parts of the face: chin, cheeks, forehead, eyebrows, eyelashes and lips.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: FACE2, n: 2, far: true, views: ['face'] }] },
        { note: 'Tap it from 3; name it from 3', mix: [{ k: 'tap', pool: FACE2.concat(FACE), n: 3, views: ['face'] }, { k: 'name', pool: FACE2, n: 3, views: ['face'] }] },
        { note: 'Label 4', mix: [{ k: 'label', pool: FACE2.concat(FACE, ['teeth']), n: 4, views: ['face'] }, { k: 'name', pool: FACE2.concat(FACE), n: 3, views: ['face'] }] },
      ] },
    { id: 'back', name: 'Front and back', short: 'Front and back', band: 'y2', skill: 'Body parts', same: true,
      line: 'The body from behind: back, bottom, calves and heels.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: BACKV, n: 2, far: true, views: ['back'] }] },
        { note: 'Tap it from 3; name it from 3', mix: [{ k: 'tap', pool: BACKV, n: 3, views: ['back'] }, { k: 'name', pool: BACKV, n: 3, views: ['back'] }] },
        { note: 'Label 4', mix: [{ k: 'label', pool: BACKV, n: 4, views: ['back'] }, { k: 'tap', pool: BACKV, n: 0, views: ['back'] }] },
      ] },
    { id: 'every', name: 'Every part', short: 'Every part', band: 'y2', skill: 'Labelling the body', same: true,
      line: 'Hips, thighs, shins, ankles and wrists, then a whole labelled body.',
      steps: [
        { note: 'Tap it from 3', mix: [{ k: 'tap', pool: EVERY.concat(MORE), n: 3, views: ['front'] }] },
        { note: 'Name it from 3', mix: [{ k: 'name', pool: EVERY.concat(MORE), n: 3, views: ['front'] }, { k: 'tap', pool: EVERY.concat(MORE, BIG), n: 0, views: ['front'] }] },
        { note: 'Label 6', mix: [{ k: 'label', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }] },
        { note: 'Label 8, no guides', mix: [{ k: 'label', pool: EVERY.concat(LABEL1), n: 8, views: ['front'] }, { k: 'label', pool: BACKV, n: 6, views: ['back'] }] },
      ] },
    { id: 'sides', name: 'Left and right', short: 'Left and right', band: 'y2', skill: 'Left and right', fluent: true, sidetrackable: true, gateNeed: 9,
      line: 'The body\u2019s own left and right. From the back, its left is on your left. From the front, its left is on your right.',
      steps: [
        { note: 'From the back: hands and feet', mix: [{ k: 'side', pool: ['hand', 'foot'], views: ['back'] }] },
        { note: 'From the back: any pair', mix: [{ k: 'side', pool: PAIRS, views: ['back'] }] },
        { note: 'From the front, with the reminder', mix: [{ k: 'side', pool: ['hand', 'foot'], views: ['front'], remind: true }] },
        { note: 'From the front', mix: [{ k: 'side', pool: PAIRS, views: ['front'] }, { k: 'side', pool: PAIRS, views: ['back'] }] },
      ] },
    { id: 'scenes', name: 'Which sense?', short: 'Which sense?', band: 'y2', skill: 'Senses', same: true,
      line: 'Something happens. Which sense tells you?',
      steps: [
        { note: '3 parts to choose from', mix: [{ k: 'scene', n: 3 }] },
        { note: 'All 5 parts', mix: [{ k: 'scene', n: 5 }, { k: 'senseWord', n: 5 }] },
      ] },
    { id: 'missing', name: 'What is missing?', short: 'What\u2019s missing?', band: 'y2', skill: 'Finding what is missing', fluent: true,
      line: 'One label is missing. Which word goes there?',
      steps: [
        { note: '1 gap in 4 labels', mix: [{ k: 'missing', pool: LABEL1, n: 4, views: ['front'] }, { k: 'missing', pool: FACE.concat(['teeth']), n: 4, views: ['face'] }] },
        { note: '1 gap in 6 labels, every picture', mix: [{ k: 'missing', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }, { k: 'missing', pool: HAND, n: 4, views: ['hand'] }, { k: 'missing', pool: BACKV, n: 5, views: ['back'] }, { k: 'missing', pool: FACE2.concat(FACE), n: 6, views: ['face'] }] },
      ] },
    { id: 'wrong', name: 'Spot the wrong label', short: 'Wrong label', band: 'y2', skill: 'Spotting the wrong one', fluent: true,
      line: 'One label is wrong. Can you find it?',
      steps: [
        { note: 'Big parts, 4 labels', mix: [{ k: 'wrong', pool: LABEL1, n: 4, views: ['front'] }, { k: 'wrong', pool: FACE.concat(['teeth']), n: 4, views: ['face'] }] },
        { note: 'Small parts, 6 labels', mix: [{ k: 'wrong', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }, { k: 'wrong', pool: FOOT, n: 4, views: ['foot'] }, { k: 'wrong', pool: FACE2.concat(FACE), n: 5, views: ['face'] }] },
      ] },
  ];

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.outside = {
    id: 'outside', title: 'The outside of my body', short: 'Outside', emoji: '🧍', STAGES,
    words: { item: 'question', items: 'questions', expert: 'Body expert', expertLine: 'You know every part on the outside of the body.' },
  };
})();
