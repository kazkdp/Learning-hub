/* Learning Hub – World & Countries Explorer data, crisp SVG World Map & Flags (geography/world-data.js)
   Pure, dependency-free module so it runs in the browser (window.WorldData)
   and in Node unit tests (module.exports). All facts checked for primary-school UK curriculum. */
(function (root) {
  'use strict';

  var CONTINENTS = [
    {
      id: 'europe', name: 'Europe', group: 'continent', band: 'y1',
      cx: 416, cy: 118,
      tagline: 'Home to the United Kingdom, France, Spain and Italy',
      fact: 'Europe is the continent where the United Kingdom is. It has over 40 countries and many famous rivers and mountains.',
      clue: 'Look in the upper middle of the world map, just north of Africa.',
      path: 'M368 134 C362 114 374 88 398 76 C420 68 446 72 464 88 C472 102 466 124 452 138 C436 146 414 146 394 144 C380 144 372 140 368 134 Z'
    },
    {
      id: 'africa', name: 'Africa', group: 'continent', band: 'y1',
      cx: 422, cy: 238,
      tagline: 'Home to the Sahara Desert and the River Nile',
      fact: 'Africa is the second-largest continent. It has sunny savannas, rainforests, the Sahara Desert and the River Nile.',
      clue: 'Look right in the middle of the world map, south of Europe.',
      path: 'M366 164 C386 154 426 154 454 166 C474 176 488 202 480 228 C472 254 456 298 436 318 C422 324 410 314 402 296 C394 274 388 248 370 232 C356 216 352 182 366 164 Z'
    },
    {
      id: 'asia', name: 'Asia', group: 'continent', band: 'y1',
      cx: 586, cy: 138,
      tagline: 'The largest continent on Earth',
      fact: 'Asia is the biggest continent of all, with the highest mountain (Mount Everest) and countries like India, China and Japan.',
      clue: 'Look on the large right-hand side of the northern half of the map.',
      path: 'M468 84 C508 60 594 56 664 78 C696 90 706 120 686 150 C668 178 634 208 604 218 C580 224 558 216 544 196 C526 208 506 202 494 184 C478 172 462 154 464 128 C464 108 462 94 468 84 Z'
    },
    {
      id: 'north-america', name: 'North America', group: 'continent', band: 'y1',
      cx: 174, cy: 132,
      tagline: 'Includes Canada, the United States and Mexico',
      fact: 'North America stretches from snowy Arctic islands in the north to warm tropical beaches in the south.',
      clue: 'Look on the top left side of the world map.',
      path: 'M74 86 C112 56 196 52 248 74 C272 90 258 124 238 148 C222 168 214 192 198 208 C184 212 168 198 156 184 C132 174 104 156 84 134 C68 118 64 98 74 86 Z'
    },
    {
      id: 'south-america', name: 'South America', group: 'continent', band: 'y1',
      cx: 244, cy: 296,
      tagline: 'Home to the Amazon Rainforest and Andes Mountains',
      fact: 'South America is famous for the Amazon Rainforest, the Andes Mountains and countries like Brazil.',
      clue: 'Look on the bottom left side of the world map, south of North America.',
      path: 'M208 216 C234 208 268 222 288 248 C300 268 286 306 266 336 C252 356 238 364 230 352 C222 330 218 298 206 274 C196 250 194 226 208 216 Z'
    },
    {
      id: 'oceania', name: 'Australia & Oceania', group: 'continent', band: 'y2',
      cx: 656, cy: 268,
      tagline: 'Includes Australia, New Zealand and Pacific islands',
      fact: 'Oceania is the smallest continent region, made up of Australia, New Zealand and thousands of Pacific islands.',
      clue: 'Look in the bottom right corner of the world map, surrounded by ocean.',
      path: 'M602 268 C626 248 672 248 696 268 C712 286 706 316 682 326 C654 334 618 326 602 308 C592 296 592 278 602 268 Z'
    },
    {
      id: 'antarctica', name: 'Antarctica', group: 'continent', band: 'y2',
      cx: 410, cy: 386,
      tagline: 'The icy continent at the South Pole',
      fact: 'Antarctica sits at the very bottom of the Earth. It is covered in thick ice and is home to penguins and visiting scientists.',
      clue: 'Look all the way along the very bottom of the world map.',
      path: 'M184 378 C258 364 352 362 444 364 C522 366 598 370 644 382 C652 396 620 406 544 408 C446 410 318 410 228 404 C186 400 172 388 184 378 Z'
    }
  ];

  var COUNTRIES = [
    {
      id: 'uk', name: 'United Kingdom', group: 'country', continent: 'europe', band: 'eyfs',
      x: 382, y: 108, capital: 'London',
      tagline: 'Island nation in Europe · Capital: London',
      fact: 'The United Kingdom is made up of England, Scotland, Wales and Northern Ireland. Its capital city is London.',
      clue: 'Look on the western edge of Europe — an island nation in the North Atlantic.'
    },
    {
      id: 'france', name: 'France', group: 'country', continent: 'europe', band: 'y2',
      x: 394, y: 126, capital: 'Paris',
      tagline: 'In western Europe · Capital: Paris',
      fact: 'France is just across the English Channel from the UK. Its capital city is Paris, home to the Eiffel Tower.',
      clue: 'Look in western Europe, right across the sea south of the United Kingdom.'
    },
    {
      id: 'spain', name: 'Spain', group: 'country', continent: 'europe', band: 'y2',
      x: 378, y: 140, capital: 'Madrid',
      tagline: 'In south-west Europe · Capital: Madrid',
      fact: 'Spain sits in sunny south-west Europe. Its capital city is Madrid and people speak Spanish there.',
      clue: 'Look at the bottom-left corner of Europe, just south of France.'
    },
    {
      id: 'italy', name: 'Italy', group: 'country', continent: 'europe', band: 'y2',
      x: 418, y: 138, capital: 'Rome',
      tagline: 'In southern Europe · Capital: Rome',
      fact: 'Italy is shaped like a boot stretching into the Mediterranean Sea. Its capital city is Rome.',
      clue: 'Look in southern Europe, stretching down into the sea between Europe and Africa.'
    },
    {
      id: 'egypt', name: 'Egypt', group: 'country', continent: 'africa', band: 'y2',
      x: 452, y: 178, capital: 'Cairo',
      tagline: 'In north-east Africa · Capital: Cairo',
      fact: 'Egypt is in north-east Africa along the River Nile. It is famous for the ancient pyramids near Cairo.',
      clue: 'Look in the top-right corner of Africa, beside the Mediterranean and Red Sea.'
    },
    {
      id: 'kenya', name: 'Kenya', group: 'country', continent: 'africa', band: 'y3',
      x: 462, y: 238, capital: 'Nairobi',
      tagline: 'In eastern Africa · Capital: Nairobi',
      fact: 'Kenya is in East Africa on the Equator, famous for its wildlife parks and Mount Kenya.',
      clue: 'Look on the east side of Africa, right near the middle of the continent.'
    },
    {
      id: 'india', name: 'India', group: 'country', continent: 'asia', band: 'y2',
      x: 562, y: 192, capital: 'New Delhi',
      tagline: 'In southern Asia · Capital: New Delhi',
      fact: 'India is a huge country in South Asia, south of the Himalayas, with vibrant festivals and the Taj Mahal.',
      clue: 'Look at the big triangle-shaped land pointing south in Asia.'
    },
    {
      id: 'china', name: 'China', group: 'country', continent: 'asia', band: 'y2',
      x: 618, y: 152, capital: 'Beijing',
      tagline: 'In eastern Asia · Capital: Beijing',
      fact: 'China is a vast country in East Asia, home to giant pandas and the Great Wall of China.',
      clue: 'Look in the large eastern part of Asia.'
    },
    {
      id: 'japan', name: 'Japan', group: 'country', continent: 'asia', band: 'y2',
      x: 696, y: 148, capital: 'Tokyo',
      tagline: 'Island nation in East Asia · Capital: Tokyo',
      fact: 'Japan is made of islands off the east coast of Asia. Its capital is Tokyo and it is famous for Mount Fuji.',
      clue: 'Look at the islands on the far eastern edge of Asia.'
    },
    {
      id: 'australia', name: 'Australia', group: 'country', continent: 'oceania', band: 'y2',
      x: 656, y: 290, capital: 'Canberra',
      tagline: 'Island country in Oceania · Capital: Canberra',
      fact: 'Australia is both a giant island country and part of Oceania. Kangaroos and koalas live there.',
      clue: 'Look at the big island continent in the bottom right of the world map.'
    },
    {
      id: 'usa', name: 'United States', group: 'country', continent: 'north-america', band: 'y2',
      x: 174, y: 142, capital: 'Washington, D.C.',
      tagline: 'In North America · Capital: Washington, D.C.',
      fact: 'The United States spans across North America from the Atlantic Ocean to the Pacific Ocean.',
      clue: 'Look in the middle of North America on the top-left of the map.'
    },
    {
      id: 'brazil', name: 'Brazil', group: 'country', continent: 'south-america', band: 'y2',
      x: 262, y: 266, capital: 'Brasília',
      tagline: 'Largest country in South America · Capital: Brasília',
      fact: 'Brazil is the largest country in South America and holds most of the Amazon Rainforest.',
      clue: 'Look at the big eastern side of South America on the bottom-left of the map.'
    }
  ];

  var ALL_ITEMS = CONTINENTS.concat(COUNTRIES);

  function byId(id) {
    for (var i = 0; i < ALL_ITEMS.length; i++) if (ALL_ITEMS[i].id === id) return ALL_ITEMS[i];
    return null;
  }

  function continentName(id) {
    var c = byId(id);
    return c ? c.name : '';
  }

  /* Crisp geometric SVG flags — works identically across Chromebooks, iPads, Windows and phones */
  function flagSVG(id, w, h) {
    var W = w || 120, H = h || 80;
    var body = '';
    switch (id) {
      case 'uk':
        body =
          '<rect width="120" height="80" fill="#012169"/>' +
          '<path d="M0 0 L120 80 M120 0 L0 80" stroke="#fff" stroke-width="15"/>' +
          '<path d="M0 0 L120 80 M120 0 L0 80" stroke="#C8102E" stroke-width="6"/>' +
          '<path d="M60 0 V80 M0 40 H120" stroke="#fff" stroke-width="22"/>' +
          '<path d="M60 0 V80 M0 40 H120" stroke="#C8102E" stroke-width="13"/>';
        break;
      case 'france':
        body =
          '<rect width="40" height="80" x="0" fill="#002395"/>' +
          '<rect width="40" height="80" x="40" fill="#FFFFFF"/>' +
          '<rect width="40" height="80" x="80" fill="#ED2939"/>';
        break;
      case 'spain':
        body =
          '<rect width="120" height="20" y="0" fill="#AA151B"/>' +
          '<rect width="120" height="40" y="20" fill="#F1BF00"/>' +
          '<rect width="120" height="20" y="60" fill="#AA151B"/>' +
          '<rect x="28" y="30" width="14" height="20" rx="3" fill="#AA151B" stroke="#8A6112" stroke-width="2"/>';
        break;
      case 'italy':
        body =
          '<rect width="40" height="80" x="0" fill="#009246"/>' +
          '<rect width="40" height="80" x="40" fill="#FFFFFF"/>' +
          '<rect width="40" height="80" x="80" fill="#CE2B37"/>';
        break;
      case 'egypt':
        body =
          '<rect width="120" height="27" y="0" fill="#CE1126"/>' +
          '<rect width="120" height="26" y="27" fill="#FFFFFF"/>' +
          '<rect width="120" height="27" y="53" fill="#111111"/>' +
          '<path d="M54 34 L60 31 L66 34 L64 47 L60 49 L56 47 Z" fill="#C09300"/>';
        break;
      case 'kenya':
        body =
          '<rect width="120" height="24" y="0" fill="#111111"/>' +
          '<rect width="120" height="4" y="24" fill="#FFFFFF"/>' +
          '<rect width="120" height="24" y="28" fill="#BB0000"/>' +
          '<rect width="120" height="4" y="52" fill="#FFFFFF"/>' +
          '<rect width="120" height="24" y="56" fill="#006600"/>' +
          '<ellipse cx="60" cy="40" rx="10" ry="18" fill="#BB0000" stroke="#FFFFFF" stroke-width="2"/>' +
          '<ellipse cx="60" cy="40" rx="3" ry="8" fill="#111111"/>';
        break;
      case 'india':
        body =
          '<rect width="120" height="27" y="0" fill="#FF9933"/>' +
          '<rect width="120" height="26" y="27" fill="#FFFFFF"/>' +
          '<rect width="120" height="27" y="53" fill="#138808"/>' +
          '<circle cx="60" cy="40" r="9" fill="none" stroke="#000080" stroke-width="2"/>' +
          '<circle cx="60" cy="40" r="2.2" fill="#000080"/>';
        break;
      case 'china':
        body =
          '<rect width="120" height="80" fill="#DE2910"/>' +
          '<polygon points="22,12 25,21 34,21 27,26 30,35 22,29 14,35 17,26 10,21 19,21" fill="#FFDE00"/>' +
          '<circle cx="42" cy="14" r="2.8" fill="#FFDE00"/>' +
          '<circle cx="47" cy="21" r="2.8" fill="#FFDE00"/>' +
          '<circle cx="47" cy="30" r="2.8" fill="#FFDE00"/>' +
          '<circle cx="42" cy="37" r="2.8" fill="#FFDE00"/>';
        break;
      case 'japan':
        body =
          '<rect width="120" height="80" fill="#FFFFFF"/>' +
          '<circle cx="60" cy="40" r="22" fill="#BC002D"/>';
        break;
      case 'australia':
        body =
          '<rect width="120" height="80" fill="#00008B"/>' +
          '<rect width="54" height="36" fill="#012169"/>' +
          '<path d="M0 0 L54 36 M54 0 L0 36" stroke="#fff" stroke-width="6"/>' +
          '<path d="M27 0 V36 M0 18 H54" stroke="#fff" stroke-width="9"/>' +
          '<path d="M27 0 V36 M0 18 H54" stroke="#C8102E" stroke-width="5"/>' +
          '<circle cx="27" cy="57" r="6" fill="#FFFFFF"/>' +
          '<circle cx="92" cy="20" r="3.5" fill="#FFFFFF"/>' +
          '<circle cx="105" cy="34" r="3.5" fill="#FFFFFF"/>' +
          '<circle cx="80" cy="38" r="3.5" fill="#FFFFFF"/>' +
          '<circle cx="92" cy="56" r="4" fill="#FFFFFF"/>' +
          '<circle cx="99" cy="44" r="2.4" fill="#FFFFFF"/>';
        break;
      case 'usa':
        body =
          '<rect width="120" height="80" fill="#FFFFFF"/>' +
          '<rect y="0" width="120" height="8" fill="#B22234"/>' +
          '<rect y="14" width="120" height="8" fill="#B22234"/>' +
          '<rect y="28" width="120" height="8" fill="#B22234"/>' +
          '<rect y="42" width="120" height="8" fill="#B22234"/>' +
          '<rect y="56" width="120" height="8" fill="#B22234"/>' +
          '<rect y="70" width="120" height="10" fill="#B22234"/>' +
          '<rect width="54" height="44" fill="#3C3B6E"/>' +
          '<circle cx="11" cy="11" r="2.4" fill="#fff"/><circle cx="23" cy="11" r="2.4" fill="#fff"/><circle cx="35" cy="11" r="2.4" fill="#fff"/><circle cx="46" cy="11" r="2.4" fill="#fff"/>' +
          '<circle cx="17" cy="22" r="2.4" fill="#fff"/><circle cx="29" cy="22" r="2.4" fill="#fff"/><circle cx="41" cy="22" r="2.4" fill="#fff"/>' +
          '<circle cx="11" cy="33" r="2.4" fill="#fff"/><circle cx="23" cy="33" r="2.4" fill="#fff"/><circle cx="35" cy="33" r="2.4" fill="#fff"/><circle cx="46" cy="33" r="2.4" fill="#fff"/>';
        break;
      case 'brazil':
      default:
        body =
          '<rect width="120" height="80" fill="#009C3B"/>' +
          '<polygon points="60,10 108,40 60,70 12,40" fill="#FFDF00"/>' +
          '<circle cx="60" cy="40" r="18" fill="#002776"/>' +
          '<path d="M43 37 Q60 31 77 42" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>';
        break;
    }
    return '<svg class="flag-svg" viewBox="0 0 120 80" width="' + W + '" height="' + H + '" role="img" aria-label="Country flag">' +
      body + '<rect x="0.5" y="0.5" width="119" height="79" fill="none" stroke="rgba(15,23,42,.15)" stroke-width="1"/></svg>';
  }

  /* Clean, calm interactive SVG World Map (800x420) */
  function worldMapSVG(opts) {
    opts = opts || {};
    var hiCont = opts.highlightContinent || '';
    var clueCont = opts.clueContinent || '';
    var hiCountry = opts.highlightCountry || '';
    var showLabels = !!opts.showLabels;
    var showPins = opts.showPins !== false;
    var interactive = !!opts.interactive;
    var pinFilter = opts.pinFilter || null; // optional array of country ids to show as clickable pins

    var out = [];
    out.push('<svg class="world-map" viewBox="0 0 800 420" role="img" aria-label="World map">');
    // Calm ocean backdrop + gentle latitude/longitude guide lines
    out.push('<rect x="0" y="0" width="800" height="420" rx="18" fill="#DFF1FA"/>');
    out.push('<g stroke="#C6E4F3" stroke-width="1" opacity=".8">');
    out.push('<line x1="0" y1="210" x2="800" y2="210" stroke-dasharray="6 6" stroke="#9ACCE6"/>');
    out.push('<line x1="0" y1="115" x2="800" y2="115"/>');
    out.push('<line x1="0" y1="305" x2="800" y2="305"/>');
    out.push('<line x1="400" y1="0" x2="400" y2="420"/>');
    out.push('<line x1="200" y1="0" x2="200" y2="420"/>');
    out.push('<line x1="600" y1="0" x2="600" y2="420"/>');
    out.push('</g>');

    // Extra islands (UK, Japan, New Zealand, Madagascar, Greenland) so geography looks real & familiar!
    out.push('<g fill="#DCE8D5" stroke="#9DB895" stroke-width="1.5">');
    out.push('<path d="M266 38 C290 30 322 36 332 54 C334 68 312 80 292 78 C272 74 256 54 266 38 Z"/>'); // Greenland
    out.push('<ellipse cx="381" cy="107" rx="7" ry="12"/>'); // UK & Ireland
    out.push('<path d="M694 134 C702 140 704 156 692 166 C686 160 688 144 694 134 Z"/>'); // Japan
    out.push('<ellipse cx="486" cy="276" rx="6" ry="14" transform="rotate(14 486 276)"/>'); // Madagascar
    out.push('<ellipse cx="732" cy="330" rx="7" ry="14" transform="rotate(24 732 330)"/>'); // New Zealand
    out.push('</g>');

    // Continents
    CONTINENTS.forEach(function (c) {
      var isHi = c.id === hiCont;
      var isClue = c.id === clueCont;
      var fill = isHi ? '#1E6F50' : isClue ? '#FDE68A' : '#DCE8D5';
      var stroke = isHi ? '#134B35' : isClue ? '#D97706' : '#9DB895';
      var cls = 'map-cont' + (isHi ? ' is-hi' : '') + (isClue ? ' is-clue' : '') + (interactive ? ' is-click' : '');
      out.push('<path class="' + cls + '" data-map-id="' + c.id + '" data-map-group="continent" d="' + c.path +
        '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isHi || isClue ? 3 : 1.8) + '"/>');
      if (showLabels && !(isClue && hiCountry)) {
        out.push('<text class="map-lbl" x="' + c.cx + '" y="' + c.cy + '" text-anchor="middle" fill="' +
          (isHi ? '#FFFFFF' : '#2E4A3E') + '">' + c.name + '</text>');
      }
    });

    // Country pins
    if (showPins) {
      COUNTRIES.forEach(function (co) {
        if (pinFilter && pinFilter.indexOf(co.id) === -1) return;
        var isHi = co.id === hiCountry;
        var r = isHi ? 12 : 7.5;
        var cls = 'map-pin' + (isHi ? ' is-hi' : '') + (interactive ? ' is-click' : '');
        out.push('<g class="' + cls + '" data-map-id="' + co.id + '" data-map-group="country">');
        if (isHi) {
          out.push('<circle cx="' + co.x + '" cy="' + co.y + '" r="21" fill="#F59E0B" opacity=".28"/>');
        }
        out.push('<circle cx="' + co.x + '" cy="' + co.y + '" r="' + r + '" fill="' + (isHi ? '#D97706' : '#1E6F50') +
          '" stroke="#FFFFFF" stroke-width="2.5"/>');
        if (showLabels && isHi) {
          out.push('<rect x="' + (co.x - 56) + '" y="' + (co.y - 38) + '" width="112" height="22" rx="11" fill="#183028"/>');
          out.push('<text x="' + co.x + '" y="' + (co.y - 23) + '" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="700">' + co.name + '</text>');
        }
        out.push('</g>');
      });
    }
    out.push('</svg>');
    return out.join('');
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

  function buildQuestion(item, cardBox, rng) {
    var r = rng || Math.random;
    var box = Number(cardBox) || 0;
    var choiceCount = box === 0 ? 3 : 4;

    if (item.group === 'continent') {
      var others = shuffle(CONTINENTS.filter(function (c) { return c.id !== item.id; }), r).slice(0, choiceCount - 1);
      var opts = shuffle([item].concat(others), r).map(function (c) {
        return { id: c.id, label: c.name, correct: c.id === item.id };
      });
      return {
        item: item,
        mode: 'continent-map',
        skill: 'Continents',
        band: item.band || 'y1',
        effort: 70,
        prompt: 'Which continent is highlighted on the map?',
        clue: item.clue,
        clueContinent: '',
        highlightContinent: item.id,
        highlightCountry: '',
        showFlag: false,
        options: opts
      };
    }

    // Country card: mix between Map location, Flag recognition, and Continent membership
    var modes = ['country-map', 'flag'];
    if (box >= 1) modes.push('country-continent');
    var mode = modes[Math.floor(r() * modes.length)];

    if (mode === 'country-continent') {
      var rightCont = byId(item.continent);
      var otherConts = shuffle(CONTINENTS.filter(function (c) { return c.id !== item.continent; }), r).slice(0, choiceCount - 1);
      return {
        item: item,
        mode: 'country-continent',
        skill: 'Continents',
        band: 'y2',
        effort: 80,
        prompt: 'Which continent is ' + item.name + ' in?',
        clue: item.clue,
        clueContinent: item.continent,
        highlightContinent: '',
        highlightCountry: item.id,
        showFlag: true,
        options: shuffle([rightCont].concat(otherConts), r).map(function (c) {
          return { id: c.id, label: c.name, correct: c.id === item.continent };
        })
      };
    }

    var otherCos = shuffle(COUNTRIES.filter(function (c) { return c.id !== item.id; }), r).slice(0, choiceCount - 1);
    var coOpts = shuffle([item].concat(otherCos), r).map(function (c) {
      return { id: c.id, label: c.name, correct: c.id === item.id };
    });

    if (mode === 'flag') {
      return {
        item: item,
        mode: 'flag',
        skill: 'World flags',
        band: item.band || 'y2',
        effort: 80,
        prompt: 'Which country does this flag belong to?',
        clue: 'This country is in ' + continentName(item.continent) + '. ' + item.clue,
        clueContinent: item.continent,
        highlightContinent: '',
        highlightCountry: '',
        showFlag: true,
        options: coOpts
      };
    }

    return {
      item: item,
      mode: 'country-map',
      skill: 'Finding countries',
      band: item.band || 'y2',
      effort: 75,
      prompt: 'Which country is marked on the map?',
      clue: 'Look in ' + continentName(item.continent) + '. ' + item.clue,
      clueContinent: item.continent,
      highlightContinent: '',
      highlightCountry: item.id,
      showFlag: false,
      options: coOpts
    };
  }

  var api = {
    CONTINENTS: CONTINENTS,
    COUNTRIES: COUNTRIES,
    ALL_ITEMS: ALL_ITEMS,
    byId: byId,
    continentName: continentName,
    flagSVG: flagSVG,
    worldMapSVG: worldMapSVG,
    buildQuestion: buildQuestion
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.WorldData = api;
})(typeof window !== 'undefined' ? window : null);
