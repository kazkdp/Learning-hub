/* My Body – the scenes for Year 7 (scenes-y7.js): cells and how things get into them, organ systems, the science names
   of the bones, marrow, kinds of joint, muscle pairs, levers and force. The same rules and beats as scenes.js. Each scene
   teaches what its stage asks, in the same order, and ends on what the first question is about (Kas's lesson plan,
   stages 58 to 73). A plain bone name he knows turns over to show its science name ({ fix }). */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};
  const add = (ch, scenes) => { S[ch] = Object.assign(S[ch] || {}, scenes); };

  /* ======================================================================
     CELLS
     ====================================================================== */
  add('cells', {
    tiny: { beats: [
      { enter: 'front' },
      { say: 'My whole body is made of tiny cells.' },
      { close: 'hand', from: 'hand', say: 'My skin is made of cells too.' },
      { say: 'They are too small to see with just my eyes.' },
      { close: 'cellBlur', say: 'A microscope makes them look big.' },
      { label: 'microscope', say: 'This is the microscope.' },
      { label: 'cells', say: 'Here are my cells. They are blurry!' },
      { clear: true },
      { tap: 'wheel', becomes: 'cellSharp', ask: 'Tap the wheel, to make them sharp.', then: 'Now I can see my cells.' },
    ], end: 'Now you try.' },

    parts: { beats: [
      { enter: 'front' },
      { close: 'cell', say: 'This is one of my cells, made very big.' },
      { label: 'cellMembrane', say: 'The cell membrane goes all round it.' },
      { label: 'cytoplasm', say: 'The cytoplasm fills it, like jelly.' },
      { label: 'mitochondria', say: 'These small shapes are mitochondria.' },
      { label: 'nucleus', say: 'And the big round part is the nucleus.' },
      { clear: true },
      { tap: 'nucleus', ask: 'Tap the nucleus.', then: 'Yes! The nucleus.' },
    ], end: 'Now you find more.', first: 'nucleus' },

    jobs: { beats: [
      { enter: 'front' },
      { close: 'cell', say: 'Every part of my cell has a job.' },
      { label: 'mitochondria', say: 'The mitochondria release energy.' },
      { label: 'cytoplasm', say: 'Chemical reactions happen in the cytoplasm.' },
      { label: 'cellMembrane', say: 'The cell membrane lets things in and out.' },
      { label: 'nucleus', say: 'The nucleus controls the cell.' },
      { clear: true },
      { tap: 'nucleus', ask: 'Tap the part that controls the cell.', then: 'Yes! The nucleus controls it.' },
    ], end: 'Now you find more.', first: 'nucleus' },

    spread: { beats: [
      { enter: 'front' },
      { aside: true, say: 'My cells need oxygen. How does it get in?' },
      { prop: 'water-clear', at: [0.68, 0.56], h: 420, say: 'Look at this water first.' },
      { prop: 'dropper', at: [0.68, 0.2], h: 230 },
      { touch: 'dropper', ask: 'Tap, to drop the colour in.' },
      { swap: 'water-clear', with: 'water-near', say: 'There are lots of tiny bits here: particles.' },
      { swap: 'water-clear', with: 'water-far', say: 'They spread out, to where there are few.' },
      { say: 'This is called diffusion.' },
      { clear: 'all' },
      { close: 'cellGas', say: 'Here is my cell, with lots of oxygen outside.' },
      { tap: 'insideCell', becomes: 'cellGasIn', ask: 'Tap where the oxygen will spread to.', then: 'Yes! Oxygen spreads into my cell.' },
    ], end: 'Now you try.' },

    special: { beats: [
      { enter: 'front' },
      { aside: true, say: 'My cells have different shapes, for different jobs.' },
      { prop: 'cell-red', out: 'chest', at: [0.5, 0.34], tallAt: [0.2, 0.42], h: 150, say: 'A red blood cell carries oxygen in my blood.' },
      { prop: 'cell-muscle', out: 'arm', at: [0.8, 0.34], tallAt: [0.68, 0.42], h: 100, say: 'A muscle cell gets shorter, and pulls.' },
      { prop: 'cell-cilia', out: 'neck', at: [0.5, 0.64], tallAt: [0.2, 0.64], h: 220, say: 'A ciliated cell has tiny hairs. They sweep out dirt.' },
      { prop: 'cell-nerve', out: 'head', at: [0.8, 0.64], tallAt: [0.68, 0.64], h: 200, say: 'A nerve cell is long. It carries messages.' },
      { touch: 'cell-nerve', ask: 'Tap the cell that carries messages.', then: 'Yes! The nerve cell.' },
    ], end: 'Now you find more.', first: 'nerveCell' },

    levels: { beats: [
      { enter: 'front' },
      { close: 'levels', say: 'My heart starts with one tiny cell.' },
      { label: 'cellL', say: 'This is one heart muscle cell.' },
      { label: 'tissue', say: 'Lots of the same cells make a tissue.' },
      { clear: true },
      { label: 'system', say: 'My heart and blood tubes make an organ system.' },
      { label: 'organism', say: 'All my systems make one organism: me!' },
      { clear: true },
      { label: 'organL', say: 'And my heart is an organ, made of tissues.' },
      { clear: true },
      { tap: 'organL', ask: 'Tap the organ.', then: 'Yes! My heart is an organ.' },
    ], end: 'Now you find more.', first: 'organL' },
  });

  /* ======================================================================
     THE WHOLE BODY
     ====================================================================== */
  add('body', {
    systems: { beats: [
      { enter: 'front' },
      { say: 'My organs work in teams, called organ systems.' },
      { become: 'skeleton', which: 'body', say: 'My skeletal system is all my bones.' },
      { become: 'muscles', which: 'body', say: 'My muscular system pulls on them.' },
      { become: 'nerveFig', which: 'body', say: 'My nervous system carries messages.' },
      { become: 'bloodFig', which: 'body', say: 'My circulatory system moves my blood.' },
      { become: 'breatheFig', which: 'body', say: 'My breathing system takes in air.' },
      { become: 'digestFig', which: 'body', say: 'My digestive system breaks down my food.' },
      { become: 'front', which: 'body' },
      { close: 'systemsA' },
      { tap: 'digestiveS', ask: 'Tap my digestive system.', then: 'Yes! It breaks down my food.' },
    ], end: 'Now you find more.', first: 'digestiveS' },
  });

  /* ======================================================================
     BONES: the science names, marrow, kinds of joint
     ====================================================================== */
  add('bones', {
    science: { beats: [
      { enter: 'front' },
      { close: 'armNames', from: 'elbow', say: 'Every bone has a science name too.' },
      { label: 'radius', say: 'This forearm bone is the radius.' },
      { label: 'ulna', say: 'This one is the ulna.' },
      { label: 'humerus', tag: 'upper arm bone', say: 'You know my upper arm bone.' },
      { fix: 'humerus', tag: 'humerus', say: 'Its science name is the humerus.' },
      { clear: true },
      { tap: 'humerus', ask: 'Tap the humerus.', then: 'Yes! The humerus.' },
    ], end: 'Now you find more.', first: 'humerus' },

    scienceLeg: { beats: [
      { enter: 'front' },
      { become: 'skeleton', which: 'body', say: 'Now the bones in my leg.' },
      { close: 'skeletonLegs' },
      { label: 'tibia', place: 'left', say: 'The thick shin bone is the tibia.' },
      { label: 'fibula', place: 'right', say: 'The thin one is the fibula.' },
      { label: 'femur', place: 'right', tag: 'thigh bone', say: 'You know my thigh bone.' },
      { fix: 'femur', tag: 'femur', say: 'Its science name is the femur.' },
      { clear: true },
      { tap: 'femur', ask: 'Tap the femur.', then: 'Yes! The femur is my longest bone.' },
    ], end: 'Now you find more.', first: 'femur' },

    scienceChest: { beats: [
      { enter: 'front' },
      { become: 'skeleton', which: 'body', say: 'Now the bones of my chest and back.' },
      { close: 'skeletonChest' },
      { label: 'clavicle', place: 'left', tag: 'collarbone', say: 'You know my collarbone.' },
      { fix: 'clavicle', tag: 'clavicle', say: 'Its science name is the clavicle.' },
      { label: 'scapula', place: 'right', say: 'My shoulder blade, at the back, is the scapula.' },
      { label: 'vertebrae', place: 'right', say: 'My backbone is made of small bones: vertebrae.' },
      { label: 'sternum', place: 'left', say: 'And my breastbone is the sternum.' },
      { clear: true },
      { tap: 'sternum', ask: 'Tap the sternum.', then: 'Yes! The sternum.' },
    ], end: 'Now you find more.', first: 'sternum' },

    blood: { beats: [
      { enter: 'front' },
      { become: 'skeleton', which: 'body', say: 'My skeleton has four jobs.' },
      { say: 'It holds me up.' },
      { say: 'It protects my soft parts.' },
      { say: 'It lets me move.' },
      { say: 'And it makes blood!' },
      { close: 'boneOpen', say: 'This is my thigh bone, cut open.' },
      { label: 'hardBone', say: 'The outside is hard bone.' },
      { label: 'marrow', say: 'The soft part inside is the marrow.' },
      { clear: true },
      { prop: 'cell-red', out: 'marrow', at: [0.8, 0.8], h: 120, say: 'My marrow makes new blood cells.' },
      { clear: 'all' },
      { tap: 'marrow', ask: 'Tap the part that makes blood cells.', then: 'Yes! The marrow.' },
    ], end: 'Now you find it.', first: 'marrow' },

    jointKinds: { beats: [
      { enter: 'front' },
      { become: 'skeleton', which: 'body', say: 'I have different kinds of joint.' },
      { close: 'jointKinds' },
      { label: 'ligament', say: 'A ligament holds the bones together.' },
      { label: 'cartilage', say: 'Smooth cartilage stops them rubbing.' },
      { clear: true },
      { label: 'ballSocket', say: 'My shoulder is a ball and socket joint. It goes round.' },
      { label: 'hingeJoint', say: 'My elbow is a hinge joint. It bends one way.' },
      { clear: true },
      { tap: 'hingeJoint', ask: 'Tap the hinge joint.', then: 'Yes! It bends one way, like a door.' },
    ], end: 'Now you find more.', first: 'hingeJoint' },
  });

  /* ======================================================================
     MUSCLES: pairs, levers, force
     ====================================================================== */
  add('muscles', {
    pairs: { beats: [
      { enter: 'front' },
      { close: 'arm', from: 'elbow', say: 'Watch the two muscles in my arm.' },
      { become: 'armBent', say: 'My arm bends.' },
      { label: 'biceps', say: 'My biceps contracts. It gets shorter, and pulls.' },
      { label: 'triceps', say: 'My triceps relaxes. It gets longer.' },
      { say: 'They work as a pair: an antagonistic pair.' },
      { clear: true },
      { say: 'To straighten my arm, they swap.' },
      { tap: 'triceps', becomes: 'arm', ask: 'Tap the muscle that contracts to straighten my arm.', then: 'Yes! My triceps contracts. My biceps relaxes.' },
    ], end: 'Now you move my arm.' },

    thigh: { beats: [
      { enter: 'front' },
      { close: 'leg', say: 'My thigh has a pair of muscles too.' },
      { label: 'hamstrings', say: 'My hamstrings are at the back.' },
      { become: 'legBent', say: 'They contract, and my knee bends.' },
      { label: 'quadriceps', say: 'My quadriceps is at the front.' },
      { clear: true },
      { tap: 'quadriceps', becomes: 'leg', ask: 'Tap my quadriceps, to kick.', then: 'It contracts, and my knee straightens. Kick!' },
    ], end: 'Now you find more.', first: 'quadriceps' },

    levers: { beats: [
      { enter: 'front' },
      { close: 'armCup', from: 'elbow', say: 'My arm lifts a cup. It works like a lever.' },
      { label: 'load', say: 'The cup is the load. It is what I lift.' },
      { label: 'effort', say: 'My biceps gives the effort. That is the pull.' },
      { label: 'pivot', say: 'My elbow is the pivot. It is the place that turns.' },
      { clear: true },
      { tap: 'pivot', ask: 'Tap the pivot.', then: 'Yes! My elbow is the pivot.' },
    ], end: 'Now you find more.', first: 'pivot' },

    force: { beats: [
      { enter: 'front' },
      { say: 'When my muscles pull, that is a force.' },
      { close: 'meter-arm20', from: 'elbow', say: 'This is a force meter. It measures the pull.' },
      { say: 'It says 20 newtons.' },
      { tap: 'forceMeter', becomes: 'meter-arm60', ask: 'Tap the meter, to pull harder.', then: 'Now it says 60 newtons.' },
      { close: 'meter-leg80', say: 'My leg pulls too.' },
      { say: 'It says 80 newtons. My leg pulled harder.' },
    ], end: 'Now you read the meter.' },
  });
})();
