/* ============================================================
   Learning Hub – Living Things & Habitats data, custom SVGs & quiz
   Pure module (works in browser as window.HabitatsData and in Node via require).
   12 cards (8 habitats + 4 living things) for standalone Science Deck.
   ============================================================ */
(function (root) {
  'use strict';

  function defaultRng() { return Math.random(); }
  function shuffle(arr, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var CARDS = [
    {
      id: 'woodland',
      name: 'Oak Woodland',
      group: 'UK Habitat',
      skill: 'British habitats',
      climate: 'Cool and leafy',
      livesHere: 'Squirrels, owls, foxes and bluebells',
      foodChain: 'Acorn → Squirrel → Fox',
      fact: 'An oak woodland has shady trees, fallen leaves and cosy hollows where squirrels, owls and foxes live.',
      clue: 'Which UK habitat has tall oak trees, acorns and squirrels?'
    },
    {
      id: 'pond',
      name: 'Garden Pond',
      group: 'UK Habitat',
      skill: 'British habitats',
      climate: 'Freshwater',
      livesHere: 'Frogs, tadpoles, dragonflies and pond snails',
      foodChain: 'Pondweed → Tadpole → Heron',
      fact: 'A garden pond is still freshwater with lily pads and pondweed where frogs lay frogspawn and dragonflies hunt.',
      clue: 'Which calm freshwater habitat has lily pads, frogs and dragonflies?'
    },
    {
      id: 'seashore',
      name: 'Rocky Seashore',
      group: 'UK Habitat',
      skill: 'British habitats',
      climate: 'Salty and tidal',
      livesHere: 'Crabs, limpets, starfish and seaweed',
      foodChain: 'Seaweed → Limpet → Crab',
      fact: 'The rocky seashore has salty rock pools left behind by the tide, where crabs hide and limpets cling tightly to rocks.',
      clue: 'Where do crabs and limpets shelter inside salty rock pools?'
    },
    {
      id: 'meadow',
      name: 'British Meadow',
      group: 'UK Habitat',
      skill: 'British habitats',
      climate: 'Sunny grassland',
      livesHere: 'Honeybees, butterflies, grasshoppers and field mice',
      foodChain: 'Grass → Field mouse → Barn owl',
      fact: 'A British meadow is open grassland full of wildflowers, buzzing honeybees, butterflies and hidden field mice.',
      clue: 'Which sunny UK habitat is full of wildflowers, bees and field mice?'
    },
    {
      id: 'arctic',
      name: 'Arctic Tundra',
      group: 'World Habitat',
      skill: 'World habitats',
      climate: 'Freezing and icy',
      livesHere: 'Polar bears, Arctic foxes and seals',
      foodChain: 'Fish → Seal → Polar bear',
      fact: 'The Arctic is a freezing habitat of snow and sea ice. Animals there have thick fur and fat to stay warm.',
      clue: 'Which freezing, snowy habitat is home to polar bears and thick-furred Arctic foxes?'
    },
    {
      id: 'desert',
      name: 'Hot Desert',
      group: 'World Habitat',
      skill: 'World habitats',
      climate: 'Very hot and dry',
      livesHere: 'Camels, fennec foxes, lizards and cacti',
      foodChain: 'Cactus → Desert beetle → Lizard',
      fact: 'A hot desert gets very little rain. Cacti store water inside their thick stems and camels can walk far without drinking.',
      clue: 'Which very dry habitat has sandy dunes, camels and water-storing cacti?'
    },
    {
      id: 'rainforest',
      name: 'Tropical Rainforest',
      group: 'World Habitat',
      skill: 'World habitats',
      climate: 'Warm and rainy',
      livesHere: 'Toucans, tree frogs, monkeys and jaguars',
      foodChain: 'Leaves → Caterpillar → Tree frog',
      fact: 'A tropical rainforest is warm and rainy all year, with giant trees forming a leafy canopy full of birds and frogs.',
      clue: 'Which warm, rainy forest has tall canopy trees, toucans and tree frogs?'
    },
    {
      id: 'reef',
      name: 'Coral Reef',
      group: 'World Habitat',
      skill: 'World habitats',
      climate: 'Warm shallow sea',
      livesHere: 'Clownfish, sea turtles, parrotfish and coral',
      foodChain: 'Algae → Parrotfish → Reef shark',
      fact: 'A coral reef grows in warm, clear shallow seas and gives shelter to bright clownfish, sea turtles and tiny crabs.',
      clue: 'Which warm ocean habitat shelters clownfish and sea turtles among colourful coral?'
    },
    {
      id: 'hedgehog',
      name: 'Hedgehog',
      group: 'Living Thing',
      skill: 'Adaptations',
      climate: 'Gardens & hedgerows',
      livesHere: 'Sleeps under leaf piles by day',
      foodChain: 'Leaves → Beetle → Hedgehog',
      fact: 'A hedgehog is nocturnal and covered in thousands of sharp spines. When danger is near, it curls into a spiky ball.',
      clue: 'Which nocturnal UK animal curls into a spiky ball and eats beetles and slugs?'
    },
    {
      id: 'owl',
      name: 'Barn Owl',
      group: 'Living Thing',
      skill: 'Food chains',
      climate: 'Meadows & barns',
      livesHere: 'Hunts silently at dusk',
      foodChain: 'Grass → Field mouse → Barn owl',
      fact: 'A barn owl has soft feathers that let it fly silently at dusk, using its keen ears to find field mice in long grass.',
      clue: 'Which nocturnal bird has a white heart-shaped face and flies silently to hunt mice?'
    },
    {
      id: 'honeybee',
      name: 'Honeybee',
      group: 'Living Thing',
      skill: 'Adaptations',
      climate: 'Meadows & gardens',
      livesHere: 'Lives together in a hive',
      foodChain: 'Flower nectar → Honeybee → Bird',
      fact: 'A honeybee drinks sweet nectar from flowers and carries yellow pollen on its fuzzy legs, helping new fruit and seeds grow.',
      clue: 'Which buzzing insect carries pollen from flower to flower and makes honey in a hive?'
    },
    {
      id: 'frog',
      name: 'Common Frog',
      group: 'Living Thing',
      skill: 'Food chains',
      climate: 'Ponds & damp grass',
      livesHere: 'An amphibian: water and land',
      foodChain: 'Fly → Common frog → Heron',
      fact: 'A common frog is an amphibian. It starts life in water as a tadpole and uses webbed feet to swim and strong legs to leap.',
      clue: 'Which amphibian begins life as a tadpole and swims with webbed feet?'
    }
  ];

  function byId(id) {
    for (var i = 0; i < CARDS.length; i++) if (CARDS[i].id === id) return CARDS[i];
    return CARDS[0];
  }

  /* ---------- Calm custom inline SVG artwork for all 12 cards ---------- */
  function cardSVG(id) {
    var art = {
      woodland:
        '<rect width="240" height="150" rx="18" fill="#e6f2e8"/>' +
        '<rect y="112" width="240" height="38" fill="#89b07e"/>' +
        '<rect x="58" y="64" width="22" height="58" rx="4" fill="#7c5338"/>' +
        '<circle cx="69" cy="54" r="34" fill="#3b7a57"/>' +
        '<circle cx="48" cy="64" r="22" fill="#4c9168"/>' +
        '<circle cx="92" cy="64" r="22" fill="#2f6748"/>' +
        '<rect x="164" y="76" width="18" height="46" rx="4" fill="#8d6142"/>' +
        '<circle cx="173" cy="64" r="28" fill="#52946a"/>' +
        '<circle cx="122" cy="122" r="5" fill="#7a5330"/><circle cx="136" cy="126" r="4" fill="#d97706"/>' +
        '<circle cx="42" cy="125" r="4" fill="#6366f1"/><circle cx="52" cy="128" r="4" fill="#6366f1"/>',
      pond:
        '<rect width="240" height="150" rx="18" fill="#e0f2fe"/>' +
        '<rect y="95" width="240" height="55" fill="#9bc28b"/>' +
        '<ellipse cx="120" cy="118" rx="96" ry="26" fill="#4aa3c8"/>' +
        '<ellipse cx="88" cy="116" rx="18" ry="8" fill="#4f9d69"/>' +
        '<ellipse cx="152" cy="122" rx="22" ry="9" fill="#3f8b58"/>' +
        '<circle cx="88" cy="110" r="8" fill="#5fb467"/><circle cx="85" cy="105" r="3" fill="#fff"/><circle cx="91" cy="105" r="3" fill="#fff"/>' +
        '<line x1="34" y1="68" x2="34" y2="108" stroke="#4d7c49" stroke-width="4"/><ellipse cx="34" cy="70" rx="5" ry="12" fill="#6b4423"/>' +
        '<line x1="204" y1="64" x2="204" y2="108" stroke="#4d7c49" stroke-width="4"/><ellipse cx="204" cy="68" rx="5" ry="12" fill="#6b4423"/>' +
        '<path d="M132 58 L156 54 M144 56 L136 48 M144 56 L152 48" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>',
      seashore:
        '<rect width="240" height="150" rx="18" fill="#dbeafe"/>' +
        '<rect y="74" width="240" height="36" fill="#5da9d9"/>' +
        '<path d="M0 110 Q60 96 120 108 T240 104 L240 150 L0 150 Z" fill="#e7d3ad"/>' +
        '<ellipse cx="64" cy="122" rx="34" ry="18" fill="#94a3b8"/>' +
        '<ellipse cx="174" cy="126" rx="40" ry="16" fill="#64748b"/>' +
        '<ellipse cx="118" cy="128" rx="30" ry="11" fill="#38bdf8"/>' +
        '<ellipse cx="118" cy="128" rx="10" ry="7" fill="#dc573f"/><circle cx="114" cy="122" r="2" fill="#1e293b"/><circle cx="122" cy="122" r="2" fill="#1e293b"/>' +
        '<circle cx="195" cy="34" r="14" fill="#fde047"/>',
      meadow:
        '<rect width="240" height="150" rx="18" fill="#e0f2fe"/>' +
        '<circle cx="196" cy="34" r="15" fill="#facc15"/>' +
        '<path d="M0 102 Q70 84 140 96 T240 90 L240 150 L0 150 Z" fill="#88c273"/>' +
        '<path d="M0 120 Q80 108 160 118 T240 114 L240 150 L0 150 Z" fill="#6aa856"/>' +
        '<circle cx="52" cy="116" r="6" fill="#fff"/><circle cx="52" cy="116" r="3" fill="#f59e0b"/>' +
        '<circle cx="96" cy="126" r="6" fill="#f472b6"/><circle cx="96" cy="126" r="2.5" fill="#fef08a"/>' +
        '<circle cx="148" cy="114" r="6" fill="#fde047"/><circle cx="148" cy="114" r="2.5" fill="#b45309"/>' +
        '<circle cx="192" cy="128" r="6" fill="#a78bfa"/><circle cx="192" cy="128" r="2.5" fill="#fff"/>' +
        '<ellipse cx="122" cy="64" rx="9" ry="6" fill="#f59e0b"/><ellipse cx="118" cy="56" rx="5" ry="4" fill="#ffffffcc"/>',
      arctic:
        '<rect width="240" height="150" rx="18" fill="#dbeafe"/>' +
        '<polygon points="20,104 72,42 126,104" fill="#f1f5f9"/>' +
        '<polygon points="108,104 166,34 226,104" fill="#e2e8f0"/>' +
        '<rect y="102" width="240" height="48" fill="#3b82b6"/>' +
        '<ellipse cx="90" cy="124" rx="58" ry="16" fill="#ffffff"/>' +
        '<ellipse cx="86" cy="108" rx="18" ry="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
        '<circle cx="104" cy="104" r="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
        '<circle cx="108" cy="103" r="1.8" fill="#1e293b"/>' +
        '<circle cx="48" cy="36" r="3" fill="#fff"/><circle cx="138" cy="28" r="3" fill="#fff"/><circle cx="204" cy="44" r="3" fill="#fff"/>',
      desert:
        '<rect width="240" height="150" rx="18" fill="#fef3c7"/>' +
        '<circle cx="190" cy="38" r="18" fill="#f59e0b"/>' +
        '<path d="M0 106 Q70 76 140 104 T240 94 L240 150 L0 150 Z" fill="#eab364"/>' +
        '<path d="M0 124 Q90 106 180 124 T240 120 L240 150 L0 150 Z" fill="#d99a4e"/>' +
        '<rect x="64" y="62" width="16" height="58" rx="8" fill="#2f855a"/>' +
        '<path d="M64 88 H52 Q48 88 48 82 V72" fill="none" stroke="#2f855a" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M80 82 H92 Q96 82 96 76 V68" fill="none" stroke="#2f855a" stroke-width="10" stroke-linecap="round"/>' +
        '<ellipse cx="164" cy="112" rx="22" ry="13" fill="#b4783e"/><circle cx="164" cy="99" r="9" fill="#b4783e"/><circle cx="188" cy="102" r="7" fill="#b4783e"/>',
      rainforest:
        '<rect width="240" height="150" rx="18" fill="#d1fae5"/>' +
        '<rect x="28" y="34" width="16" height="116" fill="#6b4423"/>' +
        '<rect x="192" y="34" width="16" height="116" fill="#6b4423"/>' +
        '<circle cx="44" cy="32" r="34" fill="#15803d"/><circle cx="102" cy="24" r="36" fill="#166534"/>' +
        '<circle cx="160" cy="28" r="34" fill="#15803d"/><circle cx="208" cy="36" r="32" fill="#14532d"/>' +
        '<path d="M60 54 Q120 92 186 58" fill="none" stroke="#22c55e" stroke-width="4"/>' +
        '<ellipse cx="122" cy="90" rx="16" ry="12" fill="#1e293b"/>' +
        '<path d="M134 86 Q158 84 156 94 Q142 96 134 92 Z" fill="#f97316"/>' +
        '<circle cx="128" cy="86" r="2.5" fill="#fde047"/>',
      reef:
        '<rect width="240" height="150" rx="18" fill="#bae6fd"/>' +
        '<rect y="114" width="240" height="36" fill="#fde68a"/>' +
        '<path d="M36 122 V84 M36 100 L22 86 M36 96 L52 82" stroke="#f43f5e" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M188 122 V80 M188 98 L172 86 M188 94 L204 82" stroke="#a855f7" stroke-width="9" stroke-linecap="round"/>' +
        '<ellipse cx="116" cy="70" rx="22" ry="13" fill="#f97316"/>' +
        '<polygon points="94,70 80,60 80,80" fill="#f97316"/>' +
        '<rect x="108" y="58" width="6" height="24" fill="#fff"/><rect x="122" y="58" width="5" height="24" fill="#fff"/>' +
        '<circle cx="130" cy="67" r="2.2" fill="#0f172a"/>' +
        '<circle cx="152" cy="46" r="4" fill="#ffffffaa"/><circle cx="160" cy="34" r="3" fill="#ffffffaa"/>',
      hedgehog:
        '<rect width="240" height="150" rx="18" fill="#ecfdf5"/>' +
        '<rect y="110" width="240" height="40" fill="#95c488"/>' +
        '<path d="M62 108 Q64 56 126 56 Q168 56 176 92 L172 110 Z" fill="#7c5338"/>' +
        '<polygon points="74,64 64,52 86,58" fill="#5c3a23"/><polygon points="104,56 100,42 118,54" fill="#5c3a23"/>' +
        '<polygon points="134,58 140,44 150,60" fill="#5c3a23"/>' +
        '<ellipse cx="164" cy="96" rx="24" ry="17" fill="#d9b99b"/>' +
        '<circle cx="186" cy="96" r="5" fill="#1e293b"/>' +
        '<circle cx="168" cy="90" r="3.5" fill="#1e293b"/><circle cx="169" cy="89" r="1.2" fill="#fff"/>',
      owl:
        '<rect width="240" height="150" rx="18" fill="#e2e8f0"/>' +
        '<circle cx="48" cy="36" r="14" fill="#fef08a"/>' +
        '<rect x="44" y="114" width="152" height="12" rx="6" fill="#7c5338"/>' +
        '<ellipse cx="120" cy="84" rx="28" ry="36" fill="#e6c89c"/>' +
        '<ellipse cx="120" cy="92" rx="18" ry="26" fill="#f8fafc"/>' +
        '<path d="M98 62 Q108 46 120 56 Q132 46 142 62 Q136 80 120 82 Q104 80 98 62 Z" fill="#ffffff" stroke="#c89f6d" stroke-width="2.5"/>' +
        '<circle cx="111" cy="65" r="3.5" fill="#0f172a"/><circle cx="129" cy="65" r="3.5" fill="#0f172a"/>' +
        '<polygon points="120,70 116,77 124,77" fill="#d97706"/>',
      honeybee:
        '<rect width="240" height="150" rx="18" fill="#fefce8"/>' +
        '<circle cx="184" cy="116" r="22" fill="#f472b6"/><circle cx="184" cy="116" r="10" fill="#facc15"/>' +
        '<ellipse cx="102" cy="56" rx="18" ry="12" fill="#e0f2fe" stroke="#93c5fd" stroke-width="2"/>' +
        '<ellipse cx="126" cy="54" rx="18" ry="12" fill="#e0f2fe" stroke="#93c5fd" stroke-width="2"/>' +
        '<ellipse cx="114" cy="82" rx="36" ry="22" fill="#facc15" stroke="#854d0e" stroke-width="2.5"/>' +
        '<rect x="96" y="61" width="9" height="42" fill="#1e293b"/>' +
        '<rect x="114" y="60" width="9" height="44" fill="#1e293b"/>' +
        '<circle cx="138" cy="78" r="3.5" fill="#0f172a"/>' +
        '<path d="M144 64 Q152 54 156 56 M140 62 Q144 50 150 52" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>',
      frog:
        '<rect width="240" height="150" rx="18" fill="#e0f2fe"/>' +
        '<ellipse cx="120" cy="122" rx="86" ry="20" fill="#4f9d69"/>' +
        '<ellipse cx="120" cy="96" rx="36" ry="26" fill="#4aa35a"/>' +
        '<ellipse cx="120" cy="104" rx="22" ry="14" fill="#bbf7d0"/>' +
        '<circle cx="102" cy="68" r="12" fill="#4aa35a"/><circle cx="138" cy="68" r="12" fill="#4aa35a"/>' +
        '<circle cx="102" cy="68" r="7" fill="#fff"/><circle cx="138" cy="68" r="7" fill="#fff"/>' +
        '<circle cx="102" cy="68" r="3.5" fill="#0f172a"/><circle cx="138" cy="68" r="3.5" fill="#0f172a"/>' +
        '<path d="M104 92 Q120 102 136 92" fill="none" stroke="#14532d" stroke-width="3" stroke-linecap="round"/>'
    };
    return '<svg viewBox="0 0 240 150" class="hab-svg" role="img" aria-label="' + byId(id).name + '">' +
      (art[id] || art.woodland) + '</svg>';
  }

  /* ---------- Spaced-repetition Question Builder ---------- */
  function buildQuestion(cardId, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    var card = byId(cardId);
    var others = shuffle(CARDS.filter(function (c) { return c.id !== card.id; }), r);
    // Prefer same group distractors first so guessing is harder
    var sameGroup = others.filter(function (c) { return c.group === card.group; });
    var diffGroup = others.filter(function (c) { return c.group !== card.group; });
    var distractors = sameGroup.concat(diffGroup).slice(0, 3);
    var options = shuffle([card].concat(distractors), r).map(function (c) {
      return { id: c.id, label: c.name };
    });

    var roll = r();
    if (roll < 0.5) {
      return {
        id: card.id,
        skill: card.skill,
        effort: 75,
        kind: 'visual',
        showArt: true,
        prompt: card.group === 'Living Thing' ? 'Which living thing is this?' : 'Which habitat is this?',
        answerId: card.id,
        options: options,
        tip: card.fact
      };
    }

    return {
      id: card.id,
      skill: card.skill,
      effort: 90,
      kind: 'clue',
      showArt: false,
      prompt: card.clue,
      answerId: card.id,
      options: options,
      tip: card.fact
    };
  }

  var api = {
    CARDS: CARDS,
    byId: byId,
    cardSVG: cardSVG,
    buildQuestion: buildQuestion
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.HabitatsData = api;
})(typeof window !== 'undefined' ? window : globalThis);
