/* Learning Hub – Solar System Explorer data, SVG art & question builder (science/planets-data.js)
   Pure, dependency-free module so it runs in the browser (window.PlanetsData)
   and in Node unit tests (module.exports). All facts checked for primary-school UK curriculum. */
(function (root) {
  'use strict';

  var BODIES = [
    {
      id: 'sun', name: 'The Sun', short: 'Sun', kind: 'star', order: 0,
      band: 'eyfs',
      tagline: 'The star at the centre of our Solar System',
      fact: 'The Sun is a huge ball of hot glowing gas. It gives Earth light and warmth every day.',
      featureQ: 'Which glowing star sits at the centre of our Solar System?',
      clue: 'Look right at the very beginning of the Solar System — it shines bright gold!',
      colour: '#F59E0B', size: 58, orbitIndex: 0
    },
    {
      id: 'mercury', name: 'Mercury', short: 'Mercury', kind: 'planet', order: 1,
      band: 'y2',
      tagline: '1st planet · Closest to the Sun and smallest',
      fact: 'Mercury is a small, rocky grey planet covered in craters. It is the closest planet to the Sun.',
      featureQ: 'Which small rocky planet is closest to the Sun?',
      clue: 'Look at planet number 1, right beside the Sun.',
      colour: '#9CA3AF', size: 22, orbitIndex: 1
    },
    {
      id: 'venus', name: 'Venus', short: 'Venus', kind: 'planet', order: 2,
      band: 'y2',
      tagline: '2nd planet · The hottest planet',
      fact: 'Venus is wrapped in thick creamy clouds that trap heat, making it the hottest planet of all.',
      featureQ: 'Which planet is the hottest, wrapped in thick golden clouds?',
      clue: 'Look at planet number 2, between Mercury and Earth.',
      colour: '#E5B869', size: 30, orbitIndex: 2
    },
    {
      id: 'earth', name: 'Earth', short: 'Earth', kind: 'planet', order: 3,
      band: 'eyfs',
      tagline: '3rd planet · Our home planet',
      fact: 'Earth is our home. It has blue oceans, green land, and air that plants, animals and people need.',
      featureQ: 'Which planet is our home, with blue oceans and green land?',
      clue: 'Look for the blue and green planet — planet number 3 from the Sun.',
      colour: '#2B82C9', size: 32, orbitIndex: 3
    },
    {
      id: 'moon', name: 'The Moon', short: 'Moon', kind: 'moon', order: 3.5,
      band: 'eyfs',
      tagline: 'Earth’s rocky neighbour in the night sky',
      fact: 'The Moon travels around Earth. It does not make its own light — it reflects light from the Sun.',
      featureQ: 'Which rocky world travels around Earth and shines in our night sky?',
      clue: 'It sits right next to Earth and has grey dusty craters.',
      colour: '#CBD5E1', size: 22, orbitIndex: 3
    },
    {
      id: 'mars', name: 'Mars', short: 'Mars', kind: 'planet', order: 4,
      band: 'y2',
      tagline: '4th planet · Known as the Red Planet',
      fact: 'Mars is called the Red Planet because rusty red dust and rock cover its surface.',
      featureQ: 'Which planet is known as the Red Planet because of its rusty dust?',
      clue: 'Look for the rusty red planet — planet number 4, just after Earth.',
      colour: '#D95D39', size: 26, orbitIndex: 4
    },
    {
      id: 'jupiter', name: 'Jupiter', short: 'Jupiter', kind: 'planet', order: 5,
      band: 'y3',
      tagline: '5th planet · The largest planet',
      fact: 'Jupiter is a giant striped gas planet. It is the largest planet and has a huge storm called the Great Red Spot.',
      featureQ: 'Which giant striped planet is the largest in our Solar System?',
      clue: 'Look for the biggest striped planet — planet number 5.',
      colour: '#D99B66', size: 50, orbitIndex: 5
    },
    {
      id: 'saturn', name: 'Saturn', short: 'Saturn', kind: 'planet', order: 6,
      band: 'y2',
      tagline: '6th planet · Famous for its wide icy rings',
      fact: 'Saturn is a golden gas giant surrounded by bright, wide rings made of millions of pieces of ice and rock.',
      featureQ: 'Which planet is famous for its bright, wide icy rings?',
      clue: 'Look for the golden planet with big rings around it — planet number 6.',
      colour: '#E4C37A', size: 44, orbitIndex: 6
    },
    {
      id: 'uranus', name: 'Uranus', short: 'Uranus', kind: 'planet', order: 7,
      band: 'y3',
      tagline: '7th planet · Pale blue ice giant tilted on its side',
      fact: 'Uranus is a freezing pale blue-green ice giant that rolls around the Sun tilted on its side.',
      featureQ: 'Which pale blue-green ice giant spins tilted on its side?',
      clue: 'Look at planet number 7 — pale icy blue with a thin tilted ring.',
      colour: '#7DD3DC', size: 36, orbitIndex: 7
    },
    {
      id: 'neptune', name: 'Neptune', short: 'Neptune', kind: 'planet', order: 8,
      band: 'y3',
      tagline: '8th planet · Farthest from the Sun and very windy',
      fact: 'Neptune is a deep blue ice giant, farthest from the Sun, with the strongest winds in the Solar System.',
      featureQ: 'Which deep blue, windy planet is farthest from the Sun?',
      clue: 'Look at the very last planet — planet number 8, deep cobalt blue.',
      colour: '#3B66D6', size: 36, orbitIndex: 8
    }
  ];

  var PLANETS_ONLY = BODIES.filter(function (b) { return b.kind === 'planet'; });

  function byId(id) {
    for (var i = 0; i < BODIES.length; i++) if (BODIES[i].id === id) return BODIES[i];
    return null;
  }

  /* Crisp, scientifically recognisable bespoke SVG artwork for every body */
  function bodySVG(id, size, uid) {
    var s = size || 160;
    var p = (uid || id) + '-';
    var inner = '';
    switch (id) {
      case 'sun':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="42%" cy="38%" r="60%">' +
          '<stop offset="0%" stop-color="#FFF4B8"/><stop offset="55%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#EA580C"/></radialGradient></defs>' +
          '<circle cx="100" cy="100" r="78" fill="#FBBF24" opacity=".16"/>' +
          '<circle cx="100" cy="100" r="66" fill="#F59E0B" opacity=".22"/>' +
          '<circle cx="100" cy="100" r="56" fill="url(#' + p + 'g)"/>' +
          '<circle cx="80" cy="78" r="14" fill="#FFFBEB" opacity=".32"/>';
        break;
      case 'mercury':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="35%" cy="32%" r="65%">' +
          '<stop offset="0%" stop-color="#D1D5DB"/><stop offset="65%" stop-color="#9CA3AF"/><stop offset="100%" stop-color="#52525B"/></radialGradient></defs>' +
          '<circle cx="100" cy="100" r="52" fill="url(#' + p + 'g)"/>' +
          '<circle cx="82" cy="84" r="9" fill="#6B7280" opacity=".48"/>' +
          '<circle cx="118" cy="96" r="12" fill="#6B7280" opacity=".42"/>' +
          '<circle cx="96" cy="122" r="7" fill="#52525B" opacity=".45"/>' +
          '<circle cx="112" cy="72" r="5" fill="#6B7280" opacity=".4"/>';
        break;
      case 'venus':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="36%" cy="32%" r="68%">' +
          '<stop offset="0%" stop-color="#FEF3C7"/><stop offset="55%" stop-color="#E5B869"/><stop offset="100%" stop-color="#B46A28"/></radialGradient>' +
          '<clipPath id="' + p + 'c"><circle cx="100" cy="100" r="54"/></clipPath></defs>' +
          '<circle cx="100" cy="100" r="54" fill="url(#' + p + 'g)"/>' +
          '<g clip-path="url(#' + p + 'c)" opacity=".38">' +
          '<path d="M40 78 Q100 66 160 80" stroke="#FFFBEB" stroke-width="10" fill="none" stroke-linecap="round"/>' +
          '<path d="M40 104 Q100 116 160 100" stroke="#9A5B1F" stroke-width="9" fill="none" stroke-linecap="round"/>' +
          '<path d="M42 128 Q100 120 158 130" stroke="#FFF7ED" stroke-width="8" fill="none" stroke-linecap="round"/>' +
          '</g>';
        break;
      case 'earth':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="35%" cy="30%" r="70%">' +
          '<stop offset="0%" stop-color="#60A5FA"/><stop offset="60%" stop-color="#2563EB"/><stop offset="100%" stop-color="#1E3A8A"/></radialGradient>' +
          '<clipPath id="' + p + 'c"><circle cx="100" cy="100" r="54"/></clipPath></defs>' +
          '<circle cx="100" cy="100" r="54" fill="url(#' + p + 'g)"/>' +
          '<g clip-path="url(#' + p + 'c)">' +
          '<path d="M56 76 C66 64 84 64 90 76 C94 84 82 96 76 108 C72 118 62 122 54 110 C48 98 48 86 56 76 Z" fill="#34A853"/>' +
          '<path d="M108 62 C126 58 144 68 146 84 C148 98 134 106 122 104 C112 102 104 92 104 80 C104 70 104 64 108 62 Z" fill="#2F9E44"/>' +
          '<path d="M114 108 C124 106 136 116 132 132 C128 142 114 146 108 134 C104 124 106 112 114 108 Z" fill="#34A853"/>' +
          '<path d="M64 68 Q94 60 122 70" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/>' +
          '<path d="M74 126 Q104 132 136 120" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" fill="none" opacity=".48"/>' +
          '</g>';
        break;
      case 'moon':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="35%" cy="32%" r="68%">' +
          '<stop offset="0%" stop-color="#F1F5F9"/><stop offset="65%" stop-color="#CBD5E1"/><stop offset="100%" stop-color="#64748B"/></radialGradient></defs>' +
          '<circle cx="100" cy="100" r="50" fill="url(#' + p + 'g)"/>' +
          '<circle cx="80" cy="86" r="11" fill="#94A3B8" opacity=".55"/>' +
          '<circle cx="116" cy="82" r="7" fill="#94A3B8" opacity=".5"/>' +
          '<circle cx="112" cy="116" r="13" fill="#94A3B8" opacity=".48"/>' +
          '<circle cx="82" cy="118" r="6" fill="#64748B" opacity=".42"/>';
        break;
      case 'mars':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="34%" cy="32%" r="68%">' +
          '<stop offset="0%" stop-color="#F28C63"/><stop offset="58%" stop-color="#D95D39"/><stop offset="100%" stop-color="#8C2F1B"/></radialGradient>' +
          '<clipPath id="' + p + 'c"><circle cx="100" cy="100" r="54"/></clipPath></defs>' +
          '<circle cx="100" cy="100" r="54" fill="url(#' + p + 'g)"/>' +
          '<g clip-path="url(#' + p + 'c)">' +
          '<ellipse cx="100" cy="50" rx="22" ry="8" fill="#FFF7ED" opacity=".78"/>' +
          '<ellipse cx="82" cy="96" rx="16" ry="10" fill="#9A3412" opacity=".32"/>' +
          '<ellipse cx="122" cy="116" rx="14" ry="8" fill="#7C2D12" opacity=".3"/>' +
          '</g>';
        break;
      case 'jupiter':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="35%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#FDE6C4"/><stop offset="65%" stop-color="#D99B66"/><stop offset="100%" stop-color="#8C5328"/></radialGradient>' +
          '<clipPath id="' + p + 'c"><circle cx="100" cy="100" r="58"/></clipPath></defs>' +
          '<circle cx="100" cy="100" r="58" fill="url(#' + p + 'g)"/>' +
          '<g clip-path="url(#' + p + 'c)">' +
          '<rect x="38" y="64" width="124" height="10" fill="#B46938" opacity=".68"/>' +
          '<rect x="38" y="80" width="124" height="11" fill="#FEF3C7" opacity=".62"/>' +
          '<rect x="38" y="96" width="124" height="13" fill="#C26D3B" opacity=".72"/>' +
          '<rect x="38" y="114" width="124" height="9" fill="#FDE6C4" opacity=".55"/>' +
          '<rect x="38" y="128" width="124" height="11" fill="#9A542B" opacity=".65"/>' +
          '<ellipse cx="118" cy="112" rx="13" ry="8" fill="#C94A29" stroke="#F6C1A0" stroke-width="2"/>' +
          '</g>';
        break;
      case 'saturn':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="36%" cy="32%" r="68%">' +
          '<stop offset="0%" stop-color="#FEF6D4"/><stop offset="62%" stop-color="#E4C37A"/><stop offset="100%" stop-color="#A57E38"/></radialGradient>' +
          '<clipPath id="' + p + 'c"><circle cx="100" cy="100" r="44"/></clipPath></defs>' +
          '<g transform="rotate(-18 100 100)">' +
          '<ellipse cx="100" cy="100" rx="86" ry="22" fill="none" stroke="#DFC080" stroke-width="11" opacity=".82"/>' +
          '<ellipse cx="100" cy="100" rx="71" ry="17" fill="none" stroke="#F6E5B5" stroke-width="5" opacity=".78"/>' +
          '</g>' +
          '<circle cx="100" cy="100" r="44" fill="url(#' + p + 'g)"/>' +
          '<g clip-path="url(#' + p + 'c)" opacity=".45">' +
          '<rect x="52" y="76" width="96" height="7" fill="#C69C4E"/>' +
          '<rect x="52" y="96" width="96" height="9" fill="#FFFBEB"/>' +
          '<rect x="52" y="114" width="96" height="8" fill="#B5893D"/>' +
          '</g>' +
          '<g transform="rotate(-18 100 100)">' +
          '<path d="M14 100 A86 22 0 0 0 186 100" fill="none" stroke="#E7CA88" stroke-width="11" opacity=".92"/>' +
          '<path d="M29 100 A71 17 0 0 0 171 100" fill="none" stroke="#FAF0CE" stroke-width="5" opacity=".88"/>' +
          '</g>';
        break;
      case 'uranus':
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="35%" cy="32%" r="68%">' +
          '<stop offset="0%" stop-color="#CFFAFE"/><stop offset="60%" stop-color="#7DD3DC"/><stop offset="100%" stop-color="#2E8B99"/></radialGradient></defs>' +
          '<ellipse cx="100" cy="100" rx="18" ry="74" transform="rotate(14 100 100)" fill="none" stroke="#BAE6FD" stroke-width="3.5" opacity=".55"/>' +
          '<circle cx="100" cy="100" r="48" fill="url(#' + p + 'g)"/>' +
          '<path d="M84 170 A18 74 0 0 0 116 30" transform="rotate(14 100 100)" fill="none" stroke="#E0F2FE" stroke-width="3.5" opacity=".7"/>';
        break;
      case 'neptune':
      default:
        inner =
          '<defs><radialGradient id="' + p + 'g" cx="35%" cy="30%" r="68%">' +
          '<stop offset="0%" stop-color="#60A5FA"/><stop offset="58%" stop-color="#3B66D6"/><stop offset="100%" stop-color="#1E3278"/></radialGradient>' +
          '<clipPath id="' + p + 'c"><circle cx="100" cy="100" r="50"/></clipPath></defs>' +
          '<circle cx="100" cy="100" r="50" fill="url(#' + p + 'g)"/>' +
          '<g clip-path="url(#' + p + 'c)">' +
          '<path d="M46 82 Q100 74 154 84" stroke="#93C5FD" stroke-width="5" fill="none" opacity=".42"/>' +
          '<path d="M46 116 Q100 124 154 114" stroke="#1D4ED8" stroke-width="7" fill="none" opacity=".55"/>' +
          '<ellipse cx="86" cy="104" rx="11" ry="6.5" fill="#1E3A8A" opacity=".7"/>' +
          '</g>';
        break;
    }
    return '<svg viewBox="0 0 200 200" width="' + s + '" height="' + s + '" aria-hidden="true">' + inner + '</svg>';
  }

  function shuffle(arr, rng) {
    var r = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pickDistractors(target, pool, count, rng) {
    var others = shuffle(pool.filter(function (b) { return b.id !== target.id; }), rng);
    return others.slice(0, count);
  }

  /* Builds a calm, scientifically accurate question for one card in the Knowledge Deck.
     - Fresh cards (box 0): 3 choices, clear visual identification
     - Familiar cards (box >= 1): 4 choices, mixes visual identification, Solar System order & planet features */
  function buildQuestion(item, cardBox, rng) {
    var r = rng || Math.random;
    var box = Number(cardBox) || 0;
    var choiceCount = box === 0 ? 3 : 4;
    var modes = ['identify'];
    if (box >= 1) modes.push('feature');
    if (box >= 1 && item.kind === 'planet') modes.push('order');
    var mode = modes[Math.floor(r() * modes.length)];

    var pool = (mode === 'order' || item.kind === 'planet') ? PLANETS_ONLY : BODIES;
    if (item.kind !== 'planet') pool = BODIES;
    var distractors = pickDistractors(item, pool, choiceCount - 1, r);
    var options = shuffle([item].concat(distractors), r).map(function (b) {
      return { id: b.id, label: b.name, correct: b.id === item.id };
    });

    if (mode === 'feature') {
      return {
        item: item,
        mode: 'feature',
        skill: 'Planet features',
        band: item.band || 'y2',
        effort: 85,
        prompt: item.featureQ,
        showTargetPicture: false,
        showStripSlot: false,
        clue: item.clue,
        options: options
      };
    }

    if (mode === 'order') {
      var ordWords = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
      var prompt;
      if (item.order === 1) prompt = 'Which planet is 1st from the Sun (closest to the Sun)?';
      else if (item.order === 8) prompt = 'Which planet is 8th from the Sun (farthest away)?';
      else prompt = 'Which planet is ' + ordWords[item.order] + ' from the Sun?';
      return {
        item: item,
        mode: 'order',
        skill: 'Planet order',
        band: 'y3',
        effort: 90,
        prompt: prompt,
        showTargetPicture: false,
        showStripSlot: true,
        clue: item.clue,
        options: options
      };
    }

    return {
      item: item,
      mode: 'identify',
      skill: 'Planet names',
      band: item.band || 'y1',
      effort: 70,
      prompt: item.kind === 'planet' ? 'Which planet is this?' : 'What is this in space?',
      showTargetPicture: true,
      showStripSlot: true,
      clue: item.clue,
      options: options
    };
  }

  var api = {
    BODIES: BODIES,
    PLANETS_ONLY: PLANETS_ONLY,
    byId: byId,
    bodySVG: bodySVG,
    buildQuestion: buildQuestion
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.PlanetsData = api;
})(typeof window !== 'undefined' ? window : null);
