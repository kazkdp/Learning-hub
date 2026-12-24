// Original movable paper models. Coordinates are in each illustration's viewBox.
const FieldArt = (() => {
  'use strict';
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const svg = (view,art) => `<svg viewBox="${view}" aria-hidden="true" class="model">${art}</svg>`;
  const layer = (transform,art,cls='') => `<g transform="${transform}" class="${cls}">${art}</g>`;
  const cut = (fill,d,edge='#fff4d7',width=1.6) =>
    `<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const line = (colour,d,width=3) => cut('none',d,colour,width);
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const picture = id => `<img class="pp-piece specimen-img" draggable="false" alt="" src="living-things/art/${id}.webp">`;
  const tile = (body,cls='') => `<div class="study ${cls}">${body}</div>`;
  const sheet = (body,cls='') => `<div class="study-sheet ${cls}">${body}</div>`;
  function visitor(id,open=false) {
    const screen = id==='fish' ? 'pool' : id==='earthworm' ? 'soil' : id==='robin' ? 'twig' : 'grass';
    const stems = repeat(6,i=>layer(`translate(${i*29} 400) rotate(${i*6-28})`,
      cut(['#6c9249','#9daa47','#739962'][i%3],`M0 10Q-20 -86 12 -${224-i*23}Q18 -65 28 10Z`)));
    const ground = screen==='pool' ? cut('#b8e2df','M-5 48Q135 65 280 46T605 49V-5H-5Z')+
      line('#f0fff5','M60 82h70m290 8h104M220 63h70',5) :
      screen==='twig' ? cut('#916342','M-6 304 Q220 320 606 294V314Q200 346 -6 332Z') :
      cut(screen==='soil'?'#bd835d':'#b8bd67','M-6 306Q257 266 606 310V406H-6Z')+
      cut(screen==='soil'?'#915b41':'#879e5b','M-6 343Q305 390 606 315V406H-6Z');
    return tile(svg('0 0 600 400',ground+stems+layer('translate(600 0) scale(-1 1)',stems))+
      `<div class="visitor">${picture(id)}</div><div class="blind">${id==='ladybird'?picture('leaf'):''}</div>`,
      `habitat ${screen} ${id} ${open?'opened':''}`);
  }

  // The beak tip (53,112) travels on an arc about the neck (180,152).
  // At -38 degrees it meets the seed at (55,199). The perch stays still.
  const pieces = ['beak','wing','feet'];
  const feet = () => [0,47].map((x,i)=>layer(`translate(${x} 0)`,
    line('#79563b', 'M246 265L221 315',9)+line('#bc895b','M244 268L220 313',3)+
    layer('',line('#84573a','M240 329Q242 310 218 315Q186 311 183 328M218 315Q194 318 196 332',6)
      +line('#e5b379','M236 318Q224 311 202 316',2),i?'toe':'')
  )).join('');
  const wing = () => layer('',repeat(6,i=>layer(`rotate(${i*5})`,
    cut(['#6e5140','#795b44','#84684a','#937451','#a08055','#b79566'][i],
    `M242 160Q315 137 ${424-i*15} 198Q${415-i*12} 221 258 201Z`,'#e7c28e'),
    'quill q'+i))+cut('#a47b51','M227 208C170 148 259 113 351 187L335 191L340 200L323 198L326 206L303 205Q279 229 227 208Z')+
    line('#d7b481','M245 160Q268 153 297 170M235 174Q246 185 261 182Q269 196 288 191M245 192Q257 206 273 204',4),'wing');
  const beak = () => cut('#493728','M113 96Q83 95 53 112L114 114Z')+
    layer('',cut('#785031','M53 112L112 112L109 125Z'),'jaw');
  const parts = {beak,wing,feet};
  const crops = {beak:'40 71 90 78',wing:'186 120 254 179',feet:'163 251 144 100'};
  const part = id => svg(crops[id],parts[id]());
  function bird(action='',drawing=null) {
    const pencil = drawing!==null;
    const piece = id=>layer('',parts[id](),pencil&&!drawing.includes(id)?'outline':'relief');
    const head = cut('#966e48','M103 138C75 61 146 16 205 66Q231 84 249 146L176 199Z')+
      cut('#e8792e','M101 100Q130 70 163 95L181 98L176 105L189 111L184 118L192 138Q203 186 157 207Q91 181 101 100Z','#f8ba6e')+
      dot(143,89,17,'#d9ae72')+dot(143,89,13,'#2c201c')+dot(139,85,4,'#fffaf0')+
      piece('beak')+(action==='beak'?layer('',dot(53,112,9,'#8b4e22')+dot(51,110,6,'#e9b448'),'held-seed'):'');
    return tile(svg('0 0 520 365',
      (!pencil?cut('#946542','M0 312Q230 324 522 298L524 322Q259 345 0 340Z')+
      line('#b88b64','M47 325l65 3m229-9l88-6',4):'')+
      (action==='beak'?cut('#b58255','M-2 208H88V227H-2Z')+layer('',dot(55,199,9,'#845127')+dot(53,197,6,'#efbc5c'),'seed'):'')+
      piece('feet')+
      layer('',cut('#79533b','M297 221L488 270L473 285L485 293L308 265Z')+
      line('#b28e67','M333 248L463 277M322 255L448 282',3)+
      cut('#94714c','M144 128Q205 68 282 133L400 238Q295 329 170 255Q124 226 144 128Z')+
      cut('#f9e3be','M134 158Q153 215 242 222Q301 259 392 237C313 306 159 320 134 158Z')+
      cut('#e57c30','M128 130Q180 125 223 166Q218 217 175 242Q131 228 123 171Z','#f9bc7e')+
      line('#ffc677','M158 195l12 14m10-12l6 6m-28 4l7 8',3),'relief')+
      layer('',head,'head')+piece('wing')),`bird-model ${pencil?'drawing':''} motion-${action}`);
  }
  const leafShape = 'M0 0Q-72 -34 -37 -109L0 -149L36 -108Q73 -40 0 0Z';
  const veins = 'M0 0V-137M0 -27L-35 -62M0 -52L-35 -91M0 -78L-25 -108M0 -28L34 -69M0 -53L32 -91M0 -76L21 -110';
  function seedling(count,variant=0) {
    const mirror=variant%2;
    const sprout = repeat(2,i=>layer(`translate(180 187) scale(${i?1:-1} 1) rotate(${variant===2?5:0})`,
      cut('#749a42','M-3 2C27 -45 94 -115 141 -78C179 -41 97 12 5 5Z')+
      line('#c6d77f','M3 1L135 -66M38 -17l20 -31M56 -26l39 -1M92 -45l14 -25',2.6),'relief'));
    const blade=layer('translate(180 189) rotate(-8)',line('#659145','M0 0V-59',8)+
      layer('translate(0 -29)',cut('#437e4d','M0 -8L-35 -5L-31 -19L-57 -19L-51 -37L-78 -63L-66 -74L-74 -94L-45 -91L-46 -120L-29 -114L0 -152L22 -116L41 -121L40 -98L72 -99L63 -77L79 -64L52 -46L59 -29L37 -27L34 -9Z')+
      line('#b1c870','M0 -4V-141M0 -22L-41 -32M0 -26L39 -35M0 -30L-67 -85M0 -36L63 -87M0 -69L-37 -111M0 -73L32 -111',3)),'relief blade');
    return svg('0 0 360 310',cut('#c87444','M93 248H267L253 325H107Z')+
      cut('#df925b','M79 230H281V264H79Z')+cut('#714938','M84 232Q180 210 276 232Q184 260 84 232Z')+
      layer(mirror?'translate(360 0) scale(-1 1)':'',line('#688d45','M180 235Q186 204 180 182',11)+(count>2?blade:'')+sprout));
  }
  function blossom(x,y,s) {
    return layer(`translate(${x} ${y}) scale(${s})`,repeat(5,i=>layer(`rotate(${72*i})`,
      cut('#fff5ed','M0 0C-18 -4 -42 -54 -14 -58Q-6 -61 0 -55Q24 -65 27 -39Q28 -9 0 0Z','#f6bec5')+
      line('#f6c8cd','M0 -4L-9 -41M2 -5L10 -37',2)))+
      repeat(11,i=>layer(`rotate(${i*33})`,line('#bb7932','M0 0V-13',2)+dot(0,-14,3,'#efa737'))),'relief');
  }
  function branch(day,variant=0) {
    const fruit = day>=2;
    const leaf=(x,y,a,s)=>layer(`translate(${x} ${y}) rotate(${a}) scale(${s})`,cut('#528049',leafShape)+line('#a8c575',veins,2),'relief');
    const flowers = [[163,172],[224,227],[119,233]].map(([x,y])=>line('#718839',`M173 102L${x} ${y}`,5)+
      (day===0?layer(`translate(${x} ${y})`,cut('#dd7082','M0 -12C-49 -12 -19 53 0 42C23 48 39 -15 0 -12Z')+cut('#72974d','M-20 -13L0 -19L20 -12L14 5L3 -2L-6 8Z')):blossom(x,y,.92))).join('');
    const apple=line('#73472b','M174 106Q178 133 162 169',8)+layer(`translate(163 156) scale(${day===2?.48:.98})`,
      cut(day===2||variant===2?'#91ad42':'#d94c38','M0 2C-123 -42 -99 94 -51 136Q-28 150 0 140Q45 165 74 92C106 20 77 -27 0 2Z')+
      line('#79522e','M-13 9Q1 15 16 8M-5 144l-7 6M0 144l5 6',4)+line(day===2||variant===2?'#c5d96c':'#f28c54','M-43 16Q-66 23 -60 62',9),'relief');
    return svg('0 0 360 320',layer(variant%2?'translate(360 0) scale(-1 1)':'',
      cut('#775138','M-9 24L100 54L177 76L270 62L365 6V28L282 81L170 101L80 75L-9 64Z')+
      line('#ad815b','M-6 48L86 65M106 71L167 87M225 77L277 72',4)+
      line('#785332','M179 85L172 116',14)+leaf(175,112,-61,.98)+leaf(182,105,61,1.08)+leaf(265,80,147,.75)+
      (fruit?apple:flowers)));
  }
  const dates=['March','April','June','August'];
  const caption=(text,body)=>`<div class="record"><span>${text}</span>${body}</div>`;
  function site(i) { return `<div class="water-view v${i}"></div>`; }
  function drop(salt=false) {
    return svg('0 0 100 110',cut('#4094b1','M50 4Q90 53 90 69A40 40 0 1 1 10 69Q10 53 50 4Z','#fffef3',4)+
      (salt?[[34,69],[58,54],[60,84]].map(([x,y])=>layer(`translate(${x} ${y}) rotate(15)`,cut('#fffbeb','M-8 -8H8V8H-8Z'))).join(''):''));
  }
  const sample = salt => `<span class="sample-tag">${drop(salt)}${salt?'Salty':'Fresh'}</span>`;
  const place = (i,label=true) => `<div class="water-card">${site(i)}${label?sample(i===1||i===2):''}</div>`;
  return {picture,tile,sheet,visitor,bird,pieces,part,seedling,branch,dates,caption,site,drop,sample,place};
})();

