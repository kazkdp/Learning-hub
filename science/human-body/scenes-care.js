/* My Body – the scenes of "Keeping my body well" (scenes-care.js). The kinds of beats are listed at the top of scenes.js. */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};
  S.care = {
    cleanhands: { beats: [
      { enter: 'me' },
      { does: 'muddy', say: 'I played outside. My hands are dirty.' },
      { enter: 'wash' },
      { does: 'lens', say: 'Tiny germs are on them too.' },
      { say: 'Some germs can make me ill.' },
      { does: 'away', say: 'Soap and water take them off.' },
      { prop: 'apple', at: [0.91, 0.42], tallAt: [0.3, 0.86], h: 150 },
      { prop: 'toilet', at: [0.91, 0.68], tallAt: [0.7, 0.86], h: 190, say: 'I wash before I eat, and after the toilet.' },
      { clear: 'all' },
      { pull: 'tap', tag: 'turn', ask: 'Turn the tap.', then: 'Water on.' },
      { pull: 'pump', tag: 'press', ask: 'Press the soap.', then: 'Now soap.' },
      { prop: 'foam', to: 'hand', off: [0, -0.9], h: 90 },
      { brush: 'foam', on: 'hand', own: 'rub', w: 300, h: 260, r: 74, need: 0.6, putAway: true, tag: 'rub', ask: 'Rub the soap on my hands.', then: 'Rub, rub. The soap lifts them off.' },
      { pull: 'under', tag: 'pull', ask: 'Pull my hands under the water.', then: 'Away they go.' },
      { pull: 'towel', tag: 'dry', ask: 'Bring the towel to my hands.', then: 'My hands are clean and dry.' },
      { say: 'One good wash is enough.' },
    ], end: 'Now you tell me what comes next.' },

    foodwater: { beats: [
      { enter: 'side' },
      { does: 'sit', say: 'I ran and ran. Now I am tired.' },
      { does: 'nod', say: 'My mouth is dry. I am thirsty.' },
      { does: 'tummy', say: 'My tummy rumbles. I am hungry.' },
      { pull: 'tipGlass', tag: 'drink', ask: 'Bring me the water, and tip it.', then: 'Water! I needed that.' },
      { pull: 'bite', bite: 1, tag: 'eat', rest: false, ask: 'Bring the banana to my mouth.' },
      { pull: 'bite', bite: 2, tag: 'eat', rest: false, ask: 'One more bite.' },
      { pull: 'bite', bite: 3, tag: 'eat', ask: 'And one more.', then: 'Food gives me energy.' },
      { pull: 'standUp', tag: 'pull', ask: 'Pull me up.', then: 'Now I can run again!' },
    ], end: 'Now you tell me what I need.' },
  };
})();
