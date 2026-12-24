// Separate paper mechanisms. These remain available if the journal is removed.
const GardenArt = (() => {
  'use strict';
  const svg = (label, content, view = '0 0 300 300') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="${label}">${content}</svg>`;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  function print(part) {
    const leaf = part === 'leaf';
    const art = leaf ?
      `<path fill="#507e5a" d="M144 20C193 10 222 36 248 64S290 140 276 176 250 245 211 261 140 287 98 268 28 212 20 173 23 91 56 59 106 14 144 20Z"/>
       <g fill="none" stroke="#fff4d7" stroke-linecap="round">${repeat(9,i =>
        `<path transform="rotate(${i * 40 + 7} 150 148)" d="M150 148 Q146 98 150 28 M149 80l-22-28M149 94l23-26" stroke-width="3.6"/>`)}
       <circle cx="150" cy="148" r="6" fill="#fff4d7"/></g>` :
      `${repeat(5,i => `<g transform="rotate(${i * 72 + 36} 150 147)">
       <path fill="#ce602d" d="M150 147C133 124 83 101 89 54Q94 12 148 16C189 9 212 37 208 68Q203 98 150 147Z"/>
       <path stroke="#fff1d6" stroke-width="3" fill="none" d="M149 140L135 76M149 140L162 62M149 140L184 92"/></g>`)}
       <circle fill="#d89932" cx="150" cy="147" r="15"/>`;
    return svg(leaf ? 'Leaf print' : 'Flower print', art);
  }
  function pair() {
    return `<div class="prints">${print('leaf')}${print('flower')}</div>`;
  }

  // A fallen English oak leaf, with one short stalk and the veins raised on the underside.
  function oak() {
    const face = back => {
      const colours = back ? ['#ddb063','#fbe4a4'] : ['#bd6a2c','#e8b557'];
      return svg(back ? 'Underside of the leaf' : 'Top of the leaf',
        `<g transform="rotate(28 150 150)">
        <path fill="none" stroke="#946033" stroke-width="7" stroke-linecap="round" d="M151 222Q145 256 153 275"/>
        <path stroke="#fdf2db" stroke-width="2" fill="${colours[0]}" d="M151 232
          C126 249 96 236 111 219 C122 204 103 210 85 199 C62 184 76 168 97 171
          C123 177 94 149 75 150 C39 147 44 111 78 117 Q125 130 94 101
          C40 65 87 46 115 72 Q136 91 126 60 C112 16 169 3 176 42 Q181 56 169 75
          C153 108 201 53 220 70 Q246 93 193 109 C163 124 190 128 214 117
          C256 105 253 153 215 155 Q164 157 210 174 C249 196 212 218 190 208
          Q158 195 186 221 C204 246 163 240 151 232Z"/>
        <g stroke="${colours[1]}" stroke-linecap="round" fill="none" stroke-width="${back ? 5 : 3}">
          <path d="M151 238Q147 119 153 40" stroke-width="${back ? 8 : 5}"/>
          <path d="M150 137Q148 112 94 78M151 124Q173 98 212 82M150 167Q131 142 68 131
            M151 164Q177 141 231 134M151 198Q128 182 85 186M152 198Q177 177 214 191
            M151 221L122 229M152 219L176 226"/>
        </g></g>`);
    };
    return `<span class="oak-face">${face(false)}</span><span class="oak-face back">${face(true)}</span>`;
  }

  // Child-paced model. Each tulip tepal has its own hinge at the base of the cup.
  function tulip() {
    return svg('A tulip opening over several days', `
      <path d="M234 351Q189 267 211 203" stroke="#517347" stroke-width="15" fill="none"/>
      <path d="M230 351Q188 265 208 203" stroke="#95ab5f" stroke-width="6" fill="none"/>
      <g transform="translate(210 213)">
        ${[-1,1,0].map((d,i) => petal(d, i, true)).join('')}
        ${[-1,1,0].map((d,i) => petal(d, i, false)).join('')}
        <path d="M-26 -6Q-5 18 23 -8Q0 2 -26 -6" fill="#688047"/>
      </g>`, '0 0 420 345');
  }
  function petal(d,i,far) {
    const colours = far ? ['#ae382c','#bc4132','#bf3722'] : ['#e7552b','#f36639','#f97f45'];
    return `<g class="tepal" style="--angle:${d * (far ? 60 : 45)}deg;--tilt:${d * (far ? 23 : 16)}deg;--open:${d ? 1 : far ? .78 : .43};--part:${d ? .95 : far ? .94 : .78}">
      <path d="M0 0C-50 -25 -68 -107 -28 -153Q-10 -171 0 -177Q14 -174 32 -147C69 -96 39 -22 0 0Z" fill="${colours[i]}" stroke="#ffe6c3" stroke-width="1.3"/>
      <path d="M0 -6Q-26 -62 -20 -117M0 -6Q25 -56 22 -121" stroke="#ffce87" opacity=".48" stroke-width="2.6" fill="none"/>
    </g>`;
  }
  return { print, pair, oak, tulip };
})();
