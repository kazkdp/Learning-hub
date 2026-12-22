/* Sentence Studio – the little cut-outs on the word cards (they were emoji before the paper look).
   They are the same drawings as in the pictures (kit/art/things.js), so the card shows what the child sees in the picture:
   t: a thing · h: something held · w: something worn · b: a place, cut out round · f: a friend's face · d: drawn here.
   SB_ICONS.get('an apple') gives the picture's code, or '' where a word has none. */
(function () {
  'use strict';
  const WORDS = {
    't:bee': ['the bee', 'a bee'], 't:caterpillar': ['the caterpillar'], 't:frog': ['the frog'], 't:duck': ['the duck', 'the ducks'], 't:fish': ['the fish'], 't:bird': ['the bird', 'a bird'],
    't:snail': ['the snail'], 't:owl': ['the owl'], 't:squirrel': ['the squirrel'], 'd:spider': ['the spider', 'a spider'], 't:ant': ['the ant'], 't:sun': ['the sun'],
    'd:rain': ['the rain', 'in the rain'], 't:snowman': ['the snowman', 'a snowman'], 't:leaf': ['the leaves', 'a leaf'], 'd:earth': ['the earth'], 't:rocket': ['the rocket', 'a rocket'],
    't:plant': ['the plant'], 't:ball': ['a ball'], 't:flower': ['the flowers', 'a flower'], 't:kite': ['a kite'], 't:moon': ['the moon', 'to the moon'], 't:butterfly': ['a butterfly'],
    't:wool': ['a ball of wool'], 't:sandcastle': ['a sandcastle'], 't:ladybird': ['a ladybird'], 't:drum': ['the drum'], 'd:slime': ['the slime'], 't:nest': ['a nest'],
    't:acorn': ['a nut', 'nuts'], 't:chair': ['on the chair', 'under the chair'], 't:web': ['a web'], 't:pot': ['in a pot'], 't:basket': ['in his basket'], 't:box': ['in a box', 'on the box', 'in the box'], 't:tree': ['in the tree', 'under the tree'],
    'h:bone': ['a bone'], 'd:apple': ['an apple'], 'h:bookOpen': ['a book'], 'h:umbrella': ['an umbrella'], 'h:seed': ['a seed'], 'h:banana': ['a banana'], 'h:spoon': ['a spoon'], 'h:cup': ['a cup'], 'h:brush': ['a paintbrush'], 'h:toothbrush': ['a toothbrush'], 't:table': ['on the table', 'under the table'],
    'w:sunhat': ['a sun hat'], 'w:woolly': ['a hat'], 'f:milo': ['milo'], 'f:rex': ['his tail'], 'f:ollie': ['his head'],
    'd:water': ['water'], 'd:rainbow': ['a rainbow'], 'd:bubbles': ['bubbles'], 'd:hole': ['a hole'], 'd:tooth': ['his teeth', 'her teeth'], 'd:hand': ['her hands', 'his hands'], 'd:paw': ['his paw'], 'd:cake': ['a cake'], 'd:sink': ['in the sink'],
    'd:garden': ['in the garden', 'on the grass'], 'd:sunny': ['in the sun'], 'b:park': ['in the park'], 'b:livingroom': ['on the rug', 'in the living room'], 'd:bed': ['in his bed', 'in her bedroom', 'in the bedroom', 'in her bed', 'in his bedroom', 'on the bed', 'under the bed', 'under his bed'],
    'd:board': ['in the classroom'], 'b:sea': ['in the sea'], 'd:kitchen': ['in the kitchen'], 'd:bath': ['in the bathroom'], 'b:beach': ['on the beach'], 'd:snow': ['in the snow'],
    'b:pond': ['at the pond', 'into the pond', 'on the pond', 'in the pond'], 'd:forest': ['in the forest'], 'd:sky': ['in the sky'], 'b:space': ['in space']
  };
  const LOOK = {};
  Object.keys(WORDS).forEach((k) => WORDS[k].forEach((w) => { LOOK[w] = k; }));
  const svg = (box, d) => `<svg class="pp-cut" viewBox="${box}">${d}</svg>`;
  const bead = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#A9D8E8"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.24}" fill="#fff"/>`;
  /* a small round picture of a place */
  const place = (back, d) => `<svg class="pp-cut" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="${back}"/>${d}</svg>`;
  const low = (c, y) => `<path d="M${(30 - Math.sqrt(729 - (y - 30) ** 2)).toFixed(1)} ${y} H${(30 + Math.sqrt(729 - (y - 30) ** 2)).toFixed(1)} A27 27 0 0 1 ${(30 - Math.sqrt(729 - (y - 30) ** 2)).toFixed(1)} ${y}Z" fill="${c}"/>`;
  const fir = (x, y, k, c) => `<path d="M${x} ${y - 26 * k} L${x + 10 * k} ${y} H${x - 10 * k}Z" fill="${c}"/><path d="M${x - 2 * k} ${y} h${4 * k} v${6 * k} h${-4 * k}Z" fill="#7C5636"/>`;
  const drop = (x, y) => `<path d="M${x} ${y} l-3 9" stroke="#4F93C4" stroke-width="4" stroke-linecap="round"/>`;
  const cloud = (c, y) => `<path d="M14 ${y} a8 8 0 0 1 3 -15.5 a13 13 0 0 1 24 -2 a9 9 0 0 1 6 17.5Z" fill="${c}"/>`;
  const DRAWN = {
    apple: svg('0 0 60 60', '<path d="M30 20 Q42 12 50 22 Q56 36 44 50 Q38 56 30 52 Q22 56 16 50 Q4 36 10 22 Q18 12 30 20Z" fill="#DE5550"/><path d="M30 20 Q29 10 35 5" fill="none" stroke="#7C5636" stroke-width="4" stroke-linecap="round"/><path d="M34 14 Q42 4 51 9 Q46 18 34 14Z" fill="#6FA968"/><path d="M16 27 Q17 21 22 21" fill="none" stroke="#F39C94" stroke-width="4" stroke-linecap="round"/>'),
    spider: svg('0 0 60 60', '<g fill="none" stroke="#4A4452" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 28 L10 20 L5 28 M19 33 L7 33 L3 42 M21 38 L11 44 L9 54 M40 28 L50 20 L55 28 M41 33 L53 33 L57 42 M39 38 L49 44 L51 54"/></g><circle cx="30" cy="34" r="14" fill="#5B5466"/><circle cx="25" cy="31" r="4.5" fill="#fff"/><circle cx="35" cy="31" r="4.5" fill="#fff"/><circle cx="25.5" cy="31.5" r="2" fill="#2A2533"/><circle cx="34.5" cy="31.5" r="2" fill="#2A2533"/>'),
    earth: svg('0 0 60 60', '<circle cx="30" cy="30" r="26" fill="#5FA6D3"/><path d="M14 14 Q24 6 32 12 Q34 20 25 23 Q24 31 16 30 Q8 24 14 14Z M34 28 Q46 22 53 30 Q52 44 41 50 Q34 46 37 39 Q31 34 34 28Z M17 40 Q24 40 24 48 Q19 50 14 44Z" fill="#83BA74"/>'),
    slime: svg('0 0 60 60', '<path d="M6 46 Q4 36 14 32 Q12 14 28 14 Q44 12 45 30 Q57 34 54 46 Q50 54 30 53 Q10 54 6 46Z" fill="#8CC65E"/><circle cx="24" cy="28" r="4" fill="#C6E59E"/><circle cx="37" cy="40" r="3" fill="#C6E59E"/>'),
    rain: svg('0 0 60 60', cloud('#8E9CAC', 32) + drop(20, 39) + drop(31, 42) + drop(42, 39)),
    sky: svg('0 0 60 60', '<circle cx="42" cy="20" r="12" fill="#F1CB57"/>' + cloud('#F4F8FA', 46)),
    sunny: svg('0 0 60 60', '<g stroke="#EBAE3F" stroke-width="5" stroke-linecap="round"><path d="M30 4 V10 M30 50 V56 M4 30 H10 M50 30 H56 M11.5 11.5 L16 16 M44 44 L48.5 48.5 M48.5 11.5 L44 16 M16 44 L11.5 48.5"/></g><circle cx="30" cy="30" r="15" fill="#F4CD55"/>'),
    snow: place('#8DB7D8', '<g stroke="#fff" stroke-width="3.6" stroke-linecap="round" fill="none"><path d="M30 12 V48 M14.4 21 L45.6 39 M14.4 39 L45.6 21 M25 15 L30 20 L35 15 M25 45 L30 40 L35 45 M14 27.5 L20.5 24.5 L20 18 M46 32.5 L39.5 35.5 L40 42 M14 32.5 L20.5 35.5 L20 42 M46 27.5 L39.5 24.5 L40 18"/></g>'),
    garden: place('#CFE5EF', low('#8CC07B', 36) + '<path d="M9 28 h5 v14 h-5Z M18 26 h5 v16 h-5Z M27 25 h5 v17 h-5Z M6 32 h28 v3 H6Z" fill="#FBF6EA"/><path d="M43 48 V34" stroke="#4F8A4B" stroke-width="3"/><g fill="#E77F8C"><circle cx="43" cy="25" r="5"/><circle cx="37" cy="30" r="5"/><circle cx="49" cy="30" r="5"/><circle cx="40" cy="36" r="5"/><circle cx="46" cy="36" r="5"/></g><circle cx="43" cy="31" r="4" fill="#F4CD55"/>'),
    forest: place('#F3D9B4', low('#C98F55', 42) + fir(17, 44, 1, '#6E9E63') + fir(43, 44, 1, '#6E9E63') + fir(30, 48, 1.35, '#568A56')),
    bed: svg('0 0 60 60', '<path d="M5 14 h5 v36 h-5Z M50 26 h5 v24 h-5Z" fill="#A8744A"/><path d="M8 34 H52 V44 H8Z" fill="#F7F1E4"/><path d="M22 28 H48 Q52 28 52 32 V42 H22Z" fill="#8C7CC0"/><rect x="10" y="25" width="14" height="10" rx="4" fill="#fff"/>'),
    bath: svg('0 0 60 60', bead(20, 18, 7) + bead(33, 13, 5) + '<path d="M50 28 V14 Q50 8 44 9" fill="none" stroke="#94A3AD" stroke-width="4" stroke-linecap="round"/><path d="M4 28 H56 V33 Q54 48 42 48 H18 Q6 48 4 33Z" fill="#E9F0F1"/><path d="M4 28 H56 V33 H4Z" fill="#8CC3DD"/><path d="M15 48 v6 M45 48 v6" stroke="#94A3AD" stroke-width="5" stroke-linecap="round"/>'),
    kitchen: svg('0 0 60 60', '<path d="M18 6 H36 Q42 6 42 12 V16 H18 Q12 16 12 11 Q12 6 18 6Z" fill="#8FA3B5"/><path d="M42 9 H54" stroke="#6B4A33" stroke-width="5" stroke-linecap="round"/><path d="M8 18 H52 V55 H8Z" fill="#E8E2D4"/><path d="M8 18 H52 V26 H8Z" fill="#C9C0AE"/><rect x="15" y="31" width="30" height="18" rx="3" fill="#5C6675"/><path d="M20 40 H40" stroke="#F0B64C" stroke-width="4" stroke-linecap="round"/>'),
    board: svg('0 0 60 60', '<rect x="4" y="8" width="52" height="38" rx="3" fill="#A8744A"/><rect x="9" y="13" width="42" height="28" fill="#4F7A63"/><path d="M16 34 L21 20 L26 34 M18 30 H24 M32 20 V34 H36 Q41 34 41 30.5 Q41 27 36 27 H32 M32 20 H35 Q39 20 39 23.5 Q39 27 35 27" fill="none" stroke="#FBF6EA" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 46 l-4 10 M46 46 l4 10" stroke="#A8744A" stroke-width="4" stroke-linecap="round"/>'),
    water: svg('0 0 60 60', '<path d="M12 12 H48 L44 54 H16Z" fill="#DCEBF0"/><path d="M13.6 26 H46.4 L44 54 H16Z" fill="#6FB3D6"/>'),
    rainbow: svg('0 0 60 60', ['#D9655B', '#EDA04E', '#F1D062', '#7DB87B', '#6B9FD0'].map((c, i) => `<path d="M${4 + i * 4.6} 46 A${26 - i * 4.6} ${26 - i * 4.6} 0 0 1 ${56 - i * 4.6} 46" fill="none" stroke="${c}" stroke-width="4.8"/>`).join('')),
    bubbles: svg('0 0 60 60', bead(22, 34, 15) + bead(44, 20, 9) + bead(45, 45, 7)),
    hole: svg('0 0 60 60', '<path d="M4 38 Q8 20 30 18 Q52 20 56 38 Q50 50 30 50 Q10 50 4 38Z" fill="#A97B50"/><ellipse cx="30" cy="35" rx="18" ry="9" fill="#4A3222"/>'),
    tooth: svg('0 0 60 60', '<path d="M12 22 Q12 8 24 10 Q30 13 36 10 Q48 8 48 22 Q48 32 43 40 Q41 52 37 52 Q33 52 32 40 Q30 36 28 40 Q27 52 23 52 Q19 52 17 40 Q12 32 12 22Z" fill="#F4F7F6"/><path d="M18 20 Q19 14 25 16" fill="none" stroke="#C6D5DA" stroke-width="3" stroke-linecap="round"/>'),
    hand: svg('0 0 60 60', '<g fill="none" stroke="#C98B62" stroke-width="8.5" stroke-linecap="round"><path d="M22 34 V14 M31 32 V9 M40 34 V13 M47 36 V21 M17 42 L9 31"/></g><rect x="15" y="30" width="36" height="25" rx="12" fill="#C98B62"/>'),
    paw: svg('0 0 60 60', '<g fill="#E9A15C"><ellipse cx="30" cy="40" rx="16" ry="13"/><ellipse cx="12" cy="25" rx="6" ry="8"/><ellipse cx="24" cy="15" rx="6" ry="8"/><ellipse cx="37" cy="15" rx="6" ry="8"/><ellipse cx="49" cy="25" rx="6" ry="8"/></g><ellipse cx="30" cy="41" rx="9" ry="7" fill="#D67F73"/>'),
    cake: svg('0 0 60 60', '<path d="M8 28 H52 V52 H8Z" fill="#E6BE85"/><path d="M6 24 H54 V32 Q50 40 46 33 Q42 41 37 33 Q32 41 27 33 Q22 41 17 33 Q12 39 6 32Z" fill="#EFA9B4"/><path d="M27 10 H33 V24 H27Z" fill="#7FB0D4"/><path d="M30 1 Q36 8 30 11 Q24 8 30 1Z" fill="#F0B64C"/>'),
    sink: svg('0 0 60 60', '<path d="M30 28 V14 Q30 8 38 8 Q45 8 45 15" fill="none" stroke="#94A3AD" stroke-width="6" stroke-linecap="round"/><path d="M4 28 H56 V34 Q54 52 40 52 H20 Q6 52 4 34Z" fill="#E4ECEE"/><path d="M10 33 H50" stroke="#79B7D6" stroke-width="5" stroke-linecap="round"/>')
  };
  const made = {};
  /* Drawn once out of sight, then kept as text */
  function make(key) {
    const kind = key.charAt(0), name = key.slice(2), ART = window.SBArt, T = window.SB_THINGS;
    if (kind === 'd') return DRAWN[name];
    if (kind === 'f') return ART.faceIcon(name).replace('<svg ', '<svg class="pp-cut" ');
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('style', 'position:absolute;left:-900px;top:0;width:800px;height:400px;visibility:hidden');
    document.body.appendChild(s);
    let out = '';
    try {
      const S = ART.makeScene(s);
      if (kind === 'b') {
        S.bg(name);
        out = `<span class="round"><svg viewBox="${name === 'livingroom' ? '150 90 310 310' : '240 90 310 310'}">${s.innerHTML}</svg></span>`;
      } else {
        const hold = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        s.appendChild(hold);
        if (kind === 't') hold.appendChild(S.thing(name, { x: 400, y: 300, noShadow: true, static: true }).g); else hold.innerHTML = (kind === 'h' ? T.held : T.hats)[name];
        const b = hold.getBBox(), m = Math.max(b.width, b.height), pad = m * 0.05, w = m + pad * 2;
        const defs = [...s.querySelectorAll('defs')].filter((d) => !hold.contains(d)).map((d) => d.outerHTML).join('');
        out = svg(`${b.x + b.width / 2 - w / 2} ${b.y + b.height / 2 - w / 2} ${w} ${w}`, defs + hold.innerHTML);
      }
      S.stop();
    } catch (e) { console.warn('icon', key, e); }
    s.remove();
    return out;
  }
  function get(text) {
    const key = LOOK[text.toLowerCase().trim()] || (/^(leo|maya|milo|rex|ollie)$/i.test(text) ? 'f:' + text.toLowerCase() : '');
    if (!key) return '';
    return key in made ? made[key] : (made[key] = make(key));
  }
  window.SB_ICONS = { get, all: Object.keys(LOOK) };
})();
