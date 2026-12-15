/* Describing Studio – Phase 2 animated parametric storybook SVG art engine (v3).
   Every adjective contrast is designed to be unmistakable at a single glance, even with sound off:
   - Full vs Empty: brimming sloshing water + bobbing ducky + bubbles vs hollow tilted interior + breeze
   - Wet / Soaked vs Dry: continuous falling raindrops + rippling puddle vs warm rotating golden sun
   - Hot / Steaming vs Cold / Freezing: curling rising steam plumes vs drifting snowflakes, icicles & shiver
   - Muddy vs Clean / Shiny / Sparkling: thick dripping mud splats vs sweeping glossy glint & twinkling stars
   - Open vs Closed: wide-open box/book with peeking contents & turning page vs sealed/latched shut
   - Happy / Delighted vs Sleepy: wagging tail, bounce & rising hearts vs calm breathing & drifting Zzz
   - Broken vs Shiny & Speedy: crooked cracked wobble + loose part & puff vs zoom trails & spinning wheels
   - Big / Small / Enormous / Tiny & Tall / Short / Long / Short: bold ratios on a shared ground baseline. */
(function () {
  'use strict';

  const COLOURS = {
    red:    { main: '#df4b4b', dark: '#a92c2c', light: '#f8a5a5', accent: '#fff2f2', hex: '#df4b4b' },
    blue:   { main: '#3c7fd6', dark: '#215398', light: '#a3c8f7', accent: '#eef5ff', hex: '#3c7fd6' },
    yellow: { main: '#f0bc2e', dark: '#b88408', light: '#fce79c', accent: '#fffbe6', hex: '#f0bc2e' },
    green:  { main: '#3fa463', dark: '#226b3d', light: '#a5dfb9', accent: '#eef9f2', hex: '#3fa463' },
    purple: { main: '#8a62c9', dark: '#5a3891', light: '#cbb5ef', accent: '#f5effd', hex: '#8a62c9' },
    orange: { main: '#ea8536', dark: '#b35714', light: '#f9c79b', accent: '#fff4ea', hex: '#ea8536' },
    pink:   { main: '#e274a3', dark: '#ab416f', light: '#f7bdd5', accent: '#fef0f6', hex: '#e274a3' },
    brown:  { main: '#9b6b46', dark: '#6a4427', light: '#d3b296', accent: '#f7efe8', hex: '#9b6b46' },
    teal:   { main: '#2f9ea8', dark: '#1c6d75', light: '#9bd8de', accent: '#e6f6f7', hex: '#2f9ea8' },
    grey:   { main: '#8b98a8', dark: '#5b6776', light: '#cdd6df', accent: '#f2f5f8', hex: '#8b98a8' }
  };

  let uid = 0;
  const nextId = (p) => (p || 'ds') + (++uid);

  function col(name) {
    return COLOURS[name] || COLOURS.blue;
  }

  /* Colourful Semantics "What like?" cloud glyph */
  function cloudSvg(cls) {
    return `<svg class="${cls || 'cloud-ico'}" viewBox="0 0 36 24" aria-hidden="true">
      <path d="M9 20h18a6 6 0 0 0 1-11.9A7.5 7.5 0 0 0 13.5 5.5a6.5 6.5 0 0 0-5.8 3.6A5.2 5.2 0 0 0 9 20Z"
        fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`;
  }

  /* Bold, high-contrast patterns (spotty / stripy) clipped cleanly to any item shape */
  function patternFill(pattern, c, id) {
    if (pattern === 'spotty') {
      return {
        defs: `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="${c.main}"/>
          <circle cx="6.5" cy="6.5" r="5" fill="#ffffff" stroke="${c.dark}" stroke-width="1" opacity="0.95"/>
          <circle cx="18.5" cy="18.5" r="5" fill="#ffffff" stroke="${c.dark}" stroke-width="1" opacity="0.95"/>
        </pattern>`,
        fill: `url(#${id})`
      };
    }
    if (pattern === 'stripy') {
      return {
        defs: `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="18" height="18" fill="${c.main}"/>
          <rect width="8.5" height="18" fill="#ffffff" opacity="0.92"/>
        </pattern>`,
        fill: `url(#${id})`
      };
    }
    return { defs: '', fill: c.main };
  }

  /* Background atmosphere behind the object (e.g. Dry sun, Soaked rain cloud, Hot glow, Cold frost halo) */
  function stateBackdrop(state, cx, cy, r) {
    if (!state || state === 'plain' || state === 'closed' || state === 'open' || state === 'full' || state === 'empty') return '';

    if (state === 'dry') {
      // Warm rotating golden sun in top-right + crisp warm sunlit glow — unmistakable vs Wet!
      const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const rad = (a * Math.PI) / 180;
        const x1 = Math.cos(rad) * 16, y1 = Math.sin(rad) * 16;
        const x2 = Math.cos(rad) * 24, y2 = Math.sin(rad) * 24;
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#f59e0b" stroke-width="3.2" stroke-linecap="round"/>`;
      }).join('');
      return `<g class="ds-fx ds-fx-dry">
        <ellipse cx="110" cy="156" rx="68" ry="12" fill="#fef3c7" opacity="0.8"/>
        <g transform="translate(178,34)">
          <g class="ds-sun-spin">${rays}</g>
          <circle cx="0" cy="0" r="13" fill="#fde047" stroke="#f59e0b" stroke-width="2.6"/>
        </g>
      </g>`;
    }

    if (state === 'wet' || state === 'soaked') {
      const heavy = state === 'soaked';
      return `<g class="ds-fx ds-fx-wet-bg">
        <ellipse class="ds-puddle" cx="110" cy="157" rx="${heavy ? 76 : 58}" ry="${heavy ? 12 : 9}" fill="#60b8f0" opacity="${heavy ? 0.65 : 0.45}"/>
        <ellipse class="ds-puddle ds-p2" cx="110" cy="157" rx="${heavy ? 54 : 38}" ry="${heavy ? 7 : 5}" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.8"/>
        <g transform="translate(${heavy ? 110 : 164}, 24)" opacity="${heavy ? 0.96 : 0.85}">
          <path d="M-24 10h48a10 10 0 0 0 1-19.8A13 13 0 0 0 -10 -12a11 11 0 0 0 -10 6.2A8.5 8.5 0 0 0 -24 10Z"
            fill="${heavy ? '#64748b' : '#94a3b8'}" stroke="${heavy ? '#475569' : '#64748b'}" stroke-width="2.2" stroke-linejoin="round"/>
        </g>
      </g>`;
    }

    if (state === 'hot' || state === 'steaming') {
      const heavy = state === 'steaming';
      return `<g class="ds-fx ds-fx-hot-bg">
        <circle cx="${cx}" cy="${cy}" r="${heavy ? 70 : 58}" fill="${heavy ? '#fed7aa' : '#ffedd5'}" opacity="${heavy ? 0.65 : 0.48}"/>
      </g>`;
    }

    if (state === 'cold' || state === 'freezing') {
      const heavy = state === 'freezing';
      return `<g class="ds-fx ds-fx-cold-bg">
        <circle cx="${cx}" cy="${cy}" r="${heavy ? 72 : 60}" fill="${heavy ? '#bae6fd' : '#e0f2fe'}" opacity="${heavy ? 0.7 : 0.55}"/>
      </g>`;
    }

    if (state === 'muddy') {
      return `<g class="ds-fx ds-fx-mud-bg">
        <ellipse cx="110" cy="157" rx="68" ry="11" fill="#7c4f2b" opacity="0.52"/>
        <circle cx="52" cy="158" r="6" fill="#6b4222" opacity="0.55"/>
        <circle cx="168" cy="154" r="5" fill="#7c4f2b" opacity="0.5"/>
      </g>`;
    }

    return '';
  }

  /* Foreground continuous animated overlays */
  function stateOverlay(state, cx, cy, r, itemName) {
    if (!state || state === 'dry' || state === 'plain' || state === 'closed' || state === 'open' || state === 'full' || state === 'empty') return '';

    if (state === 'wet' || state === 'soaked') {
      const heavy = state === 'soaked';
      const rainDrops = heavy
        ? [[52, 34, 0], [74, 28, 0.3], [96, 36, 0.6], [118, 26, 0.15], [140, 34, 0.45], [162, 30, 0.75], [64, 72, 0.5], [150, 74, 0.2], [108, 66, 0.85]]
        : [[64, 46, 0], [156, 40, 0.45], [88, 68, 0.9], [144, 76, 1.3]];
      const drop = (x, y, d) => `<path class="ds-rain" style="animation-delay:${d}s" d="M${x} ${y - 9} C${x + 5.5} ${y - 1} ${x + 5.5} ${y + 6} ${x} ${y + 6} C${x - 5.5} ${y + 6} ${x - 5.5} ${y - 1} ${x} ${y - 9}Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5"/>`;
      return `<g class="ds-fx ds-fx-wet">
        ${rainDrops.map(([x, y, d]) => drop(x, y, d)).join('')}
        <path class="ds-drip" d="M${cx - r * 0.62} ${cy + 14} C${cx - r * 0.62 + 4.5} ${cy + 21} ${cx - r * 0.62 + 4.5} ${cy + 27} ${cx - r * 0.62} ${cy + 27} C${cx - r * 0.62 - 4.5} ${cy + 27} ${cx - r * 0.62 - 4.5} ${cy + 21} ${cx - r * 0.62} ${cy + 14}Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.4"/>
        <path class="ds-drip ds-d2" d="M${cx + r * 0.62} ${cy + 10} C${cx + r * 0.62 + 4.5} ${cy + 17} ${cx + r * 0.62 + 4.5} ${cy + 23} ${cx + r * 0.62} ${cy + 23} C${cx + r * 0.62 - 4.5} ${cy + 23} ${cx + r * 0.62 - 4.5} ${cy + 17} ${cx + r * 0.62} ${cy + 10}Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.4"/>
      </g>`;
    }

    if (state === 'muddy') {
      return `<g class="ds-fx ds-fx-mud">
        <path d="M${cx - 30} ${cy + 14} Q${cx - 14} ${cy} ${cx - 2} ${cy + 16} Q${cx - 18} ${cy + 30} ${cx - 30} ${cy + 14}Z" fill="#784925" stroke="#4e2e14" stroke-width="1.6"/>
        <path d="M${cx + 4} ${cy + 10} Q${cx + 20} ${cy + 2} ${cx + 30} ${cy + 18} Q${cx + 16} ${cy + 32} ${cx + 4} ${cy + 10}Z" fill="#6b401f" stroke="#4e2e14" stroke-width="1.6"/>
        <circle cx="${cx - 16}" cy="${cy - 8}" r="7.5" fill="#784925"/>
        <circle cx="${cx + 22}" cy="${cy - 4}" r="6" fill="#6b401f"/>
        <circle cx="${cx + 4}" cy="${cy - 14}" r="4.5" fill="#8b5a34"/>
        <circle cx="${cx - 32}" cy="${cy - 2}" r="4" fill="#784925"/>
        <path class="ds-mud-drip" d="M${cx - 16} ${cy + 22} C${cx - 12} ${cy + 29} ${cx - 12} ${cy + 35} ${cx - 16} ${cy + 35} C${cx - 20} ${cy + 35} ${cx - 20} ${cy + 29} ${cx - 16} ${cy + 22}Z" fill="#6b401f"/>
        <path class="ds-mud-drip ds-d2" d="M${cx + 18} ${cy + 24} C${cx + 22} ${cy + 30} ${cx + 22} ${cy + 36} ${cx + 18} ${cy + 36} C${cx + 14} ${cy + 36} ${cx + 14} ${cy + 30} ${cx + 18} ${cy + 24}Z" fill="#784925"/>
      </g>`;
    }

    if (state === 'clean' || state === 'shiny' || state === 'sparkling') {
      const sp = (x, y, s, delay) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path class="ds-twinkle" style="animation-delay:${delay}s" d="M0 ${-11 * s} L${2.8 * s} ${-2.8 * s} L${11 * s} 0 L${2.8 * s} ${2.8 * s} L0 ${11 * s} L${-2.8 * s} ${2.8 * s} L${-11 * s} 0 L${-2.8 * s} ${-2.8 * s}Z" fill="#ffd84d" stroke="#d99a00" stroke-width="1.2"/></g>`;
      const isSpark = state === 'sparkling';
      const isShiny = state === 'shiny' || isSpark;
      const glint = isShiny
        ? `<g class="ds-glint" opacity="0.55"><polygon points="${cx - 34},${cy - 44} ${cx - 16},${cy - 44} ${cx - 42},${cy + 44} ${cx - 60},${cy + 44}" fill="#ffffff"/></g>`
        : '';
      return `<g class="ds-fx ds-fx-shine">
        ${glint}
        ${sp(cx - r * 0.85, cy - r * 0.62, isSpark ? 1.25 : 0.95, 0)}
        ${sp(cx + r * 0.86, cy - r * 0.38, isSpark ? 1.15 : 0.85, 0.55)}
        ${sp(cx + r * 0.42, cy - r * 0.95, isSpark ? 0.95 : 0.7, 1.1)}
        ${isSpark ? sp(cx - r * 0.72, cy + r * 0.36, 0.95, 0.3) + sp(cx + r * 0.76, cy + r * 0.38, 0.9, 0.85) + sp(cx - r * 0.2, cy - r * 1.05, 0.8, 1.4) : ''}
      </g>`;
    }

    if (state === 'hot' || state === 'steaming') {
      const heavy = state === 'steaming';
      const plumes = heavy
        ? [[-28, 0], [-10, 0.45], [10, 0.9], [28, 1.35]]
        : [[-18, 0], [0, 0.55], [18, 1.1]];
      const topY = cy - r * 0.72;
      return `<g class="ds-fx ds-fx-hot">
        ${plumes.map(([dx, delay]) => `<path class="ds-steam" style="animation-delay:${delay}s" d="M${cx + dx} ${topY} Q${cx + dx - 10} ${topY - 14} ${cx + dx} ${topY - 26} Q${cx + dx + 10} ${topY - 38} ${cx + dx} ${topY - 50}" fill="none" stroke="${heavy ? '#ea580c' : '#fb923c'}" stroke-width="${heavy ? 4.6 : 3.8}" stroke-linecap="round"/>`).join('')}
        ${heavy ? `<circle class="ds-steam" style="animation-delay:0.2s" cx="${cx - 12}" cy="${topY - 32}" r="9" fill="#fed7aa" opacity="0.65"/><circle class="ds-steam" style="animation-delay:0.8s" cx="${cx + 14}" cy="${topY - 38}" r="11" fill="#ffedd5" opacity="0.7"/>` : ''}
      </g>`;
    }

    if (state === 'cold' || state === 'freezing') {
      const heavy = state === 'freezing';
      const flake = (x, y, s, delay) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><g class="ds-snow" style="animation-delay:${delay}s" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round">
        <line x1="${-9 * s}" y1="0" x2="${9 * s}" y2="0"/><line x1="0" y1="${-9 * s}" x2="0" y2="${9 * s}"/>
        <line x1="${-6.5 * s}" y1="${-6.5 * s}" x2="${6.5 * s}" y2="${6.5 * s}"/><line x1="${-6.5 * s}" y1="${6.5 * s}" x2="${6.5 * s}" y2="${-6.5 * s}"/>
      </g></g>`;
      const icicles = heavy
        ? `<path d="M${cx - 38} ${cy - r * 0.56} L${cx - 31} ${cy - r * 0.14} L${cx - 24} ${cy - r * 0.56} L${cx - 14} ${cy - r * 0.06} L${cx - 5} ${cy - r * 0.56} L${cx + 8} ${cy - r * 0.18} L${cx + 18} ${cy - r * 0.56} L${cx + 28} ${cy - r * 0.12} L${cx + 38} ${cy - r * 0.56} Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.2" stroke-linejoin="round"/>`
        : '';
      return `<g class="ds-fx ds-fx-cold">
        ${icicles}
        ${flake(cx - r * 0.92, cy - r * 0.65, heavy ? 1.15 : 0.95, 0)}
        ${flake(cx + r * 0.92, cy - r * 0.5, heavy ? 1.1 : 0.9, 0.7)}
        ${flake(cx, cy - r * 1.02, heavy ? 1.1 : 0.85, 1.4)}
        ${heavy ? flake(cx - r * 0.82, cy + r * 0.2, 0.9, 0.35) + flake(cx + r * 0.84, cy + r * 0.22, 0.95, 1.05) : ''}
      </g>`;
    }

    if (state === 'broken') {
      const smoke = itemName === 'car'
        ? `<g class="ds-puff"><circle cx="${cx + 36}" cy="${cy - 34}" r="9" fill="#94a3b8" opacity="0.65"/><circle cx="${cx + 46}" cy="${cy - 46}" r="12" fill="#cbd5e1" opacity="0.55"/></g>`
        : '';
      return `<g class="ds-fx ds-fx-broken">
        <path d="M${cx - 12} ${cy - 30} L${cx + 5} ${cy - 10} L${cx - 9} ${cy + 6} L${cx + 10} ${cy + 28}" fill="none" stroke="#1e293b" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M${cx - 12} ${cy - 30} L${cx + 5} ${cy - 10} L${cx - 9} ${cy + 6} L${cx + 10} ${cy + 28}" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
        <polygon points="${cx + 34},${cy + 34} ${cx + 50},${cy + 28} ${cx + 45},${cy + 44}" fill="#94a3b8" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
        <path d="M${cx + 28} ${cy - 28} Q${cx + 36} ${cy - 36} ${cx + 42} ${cy - 26}" fill="none" stroke="#64748b" stroke-width="2.6" stroke-linecap="round"/>
        ${smoke}
      </g>`;
    }

    if (state === 'fast' || state === 'speedy') {
      const heavy = state === 'speedy';
      return `<g class="ds-fx ds-fx-fast">
        <g class="ds-zoom" stroke="#2563eb" stroke-width="${heavy ? 4.4 : 3.4}" stroke-linecap="round" opacity="0.88">
          <line x1="${cx - r * 1.55}" y1="${cy - 20}" x2="${cx - r * 0.88}" y2="${cy - 20}"/>
          <line x1="${cx - r * 1.75}" y1="${cy}" x2="${cx - r * 0.96}" y2="${cy}"/>
          <line x1="${cx - r * 1.45}" y1="${cy + 20}" x2="${cx - r * 0.84}" y2="${cy + 20}"/>
        </g>
        <g class="ds-puff" opacity="0.65">
          <circle cx="${cx - r * 1.05}" cy="${cy + 34}" r="9" fill="#cbd5e1"/>
          <circle cx="${cx - r * 1.28}" cy="${cy + 30}" r="7" fill="#e2e8f0"/>
        </g>
      </g>`;
    }

    if (state === 'happy' || state === 'delighted') {
      const heavy = state === 'delighted';
      const heart = (x, y, s, delay) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path class="ds-float-up" style="animation-delay:${delay}s" transform="scale(${s})" d="M0 6 C-7 0 -10 -6 -5 -10 C-2 -12 0 -8 0 -8 C0 -8 2 -12 5 -10 C10 -6 7 0 0 6Z" fill="#ef5b6c" stroke="#be123c" stroke-width="1"/></g>`;
      return `<g class="ds-fx ds-fx-happy">
        ${heart(cx + r * 0.78, cy - r * 0.72, 1.05, 0)}
        ${heart(cx - r * 0.72, cy - r * 0.82, 0.85, 0.8)}
        ${heavy ? heart(cx + r * 0.18, cy - r * 1.08, 1.0, 0.4) + heart(cx + r * 0.95, cy - r * 0.25, 0.8, 1.2) : ''}
      </g>`;
    }

    if (state === 'sleepy') {
      return `<g class="ds-fx ds-fx-sleep" font-family="Quicksand,sans-serif" font-weight="700" fill="#475569">
        <text class="ds-zzz" style="animation-delay:0s" x="${(cx + r * 0.45).toFixed(1)}" y="${(cy - r * 0.42).toFixed(1)}" font-size="17">z</text>
        <text class="ds-zzz" style="animation-delay:0.75s" x="${(cx + r * 0.72).toFixed(1)}" y="${(cy - r * 0.72).toFixed(1)}" font-size="22">z</text>
        <text class="ds-zzz" style="animation-delay:1.5s" x="${(cx + r * 0.95).toFixed(1)}" y="${(cy - r * 1.02).toFixed(1)}" font-size="27">Z</text>
      </g>`;
    }

    return '';
  }

  /* =====================================================================
     PARAMETRIC OBJECT & ANIMAL DRAWERS (All 25 Items)
     Grounded cleanly around baseline y=152 inside a 220x180 viewBox.
     ===================================================================== */
  const ITEMS = {
    ball(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const r = 46;
      return {
        defs: pf.defs,
        body: `<g>
          <circle cx="110" cy="102" r="${r}" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          ${!o.pattern || o.pattern === 'plain' ? `<path d="M74 80 Q110 104 146 80" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.55"/>` : ''}
          <ellipse cx="94" cy="78" rx="14" ry="8" transform="rotate(-24 94 78)" fill="#ffffff" opacity="0.32"/>
        </g>`,
        cx: 110, cy: 102, r: 46
      };
    },

    hat(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      return {
        defs: pf.defs,
        body: `<g>
          <path d="M58 122 C58 76 80 58 110 58 C140 58 162 76 162 122 Z" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6" stroke-linejoin="round"/>
          <rect x="52" y="114" width="116" height="19" rx="9.5" fill="${c.dark}"/>
          <circle cx="110" cy="49" r="12.5" fill="${c.light}" stroke="${c.dark}" stroke-width="3"/>
          <ellipse cx="92" cy="80" rx="12" ry="6" transform="rotate(-18 92 80)" fill="#ffffff" opacity="0.25"/>
        </g>`,
        cx: 110, cy: 98, r: 46
      };
    },

    umbrella(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      return {
        defs: pf.defs,
        body: `<g>
          <path d="M110 48 L110 144 C110 156 94 156 94 144" fill="none" stroke="#6b4427" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M44 104 C46 56 174 56 176 104 Q160 93 143 104 Q126 93 110 104 Q94 93 77 104 Q60 93 44 104 Z" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6" stroke-linejoin="round"/>
          <circle cx="110" cy="48" r="5" fill="${c.dark}"/>
        </g>`,
        cx: 110, cy: 98, r: 48
      };
    },

    mug(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const isFull = o.state === 'full';
      const hasDrink = isFull || o.state === 'hot' || o.state === 'steaming' || o.state === 'cold' || o.state === 'freezing';
      const isEmpty = o.state === 'empty';
      const isCold = o.state === 'cold' || o.state === 'freezing';
      const liqCol = isCold ? '#4db8f0' : isFull ? '#2f9ee6' : '#8b5734';
      const liqTop = isCold ? '#8ad8fc' : isFull ? '#5cc4f8' : '#b2784d';
      const h = o.size === 'tall' ? 104 : o.size === 'short' ? 46 : 74;
      const topY = 148 - h;
      const gid = nextId('mg');
      const bodyTilt = isEmpty ? ' transform="rotate(-11 108 118)"' : '';
      return {
        defs: `${pf.defs}<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#94a3b8"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient>`,
        body: `<g${bodyTilt} class="${isEmpty ? 'ds-empty-tilt' : ''}">
          <path d="M148 ${topY + 12} C174 ${topY + 12} 174 ${topY + h - 12} 148 ${topY + h - 12}" fill="none" stroke="${c.dark}" stroke-width="10" stroke-linecap="round"/>
          <path d="M148 ${topY + 12} C174 ${topY + 12} 174 ${topY + h - 12} 148 ${topY + h - 12}" fill="none" stroke="${c.main}" stroke-width="5.5" stroke-linecap="round"/>
          <rect x="68" y="${topY}" width="80" height="${h}" rx="12" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          <rect x="76" y="${topY + 14}" width="10" height="${Math.max(14, h - 26)}" rx="5" fill="#ffffff" opacity="0.22"/>
          ${isEmpty ? `
            <ellipse cx="108" cy="${topY + 6}" rx="40" ry="15" fill="url(#${gid})" stroke="${c.dark}" stroke-width="3.2"/>
            <ellipse cx="108" cy="${topY + 13}" rx="26" ry="6" fill="#94a3b8" opacity="0.55"/>
            <path d="M84 ${topY + 6} Q108 ${topY + 15} 132 ${topY + 6}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5 4" opacity="0.7"/>
            <g class="ds-breeze" opacity="0.75">
              <path d="M96 ${topY - 8} Q108 ${topY - 18} 122 ${topY - 10} Q128 ${topY - 6} 122 ${topY - 2}" fill="none" stroke="#94a3b8" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M84 ${topY - 16} Q94 ${topY - 23} 105 ${topY - 18}" fill="none" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/>
            </g>
          ` : hasDrink ? `
            <ellipse cx="108" cy="${topY + 4}" rx="40" ry="13" fill="${liqCol}" stroke="${c.dark}" stroke-width="3.2"/>
            <g class="ds-wave">
              <ellipse cx="108" cy="${topY + 3}" rx="34" ry="8.5" fill="${liqTop}"/>
              <path d="M82 ${topY + 3} Q95 ${topY - 2} 108 ${topY + 3} T134 ${topY + 3}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
            </g>
            ${isFull ? `
              <circle class="ds-bubble ds-b1" cx="96" cy="${topY - 6}" r="4.2" fill="#bae6fd" stroke="#2f9ee6" stroke-width="1.6"/>
              <circle class="ds-bubble ds-b2" cx="118" cy="${topY - 10}" r="3.4" fill="#e0f2fe" stroke="#2f9ee6" stroke-width="1.5"/>
              <path class="ds-drip" d="M144 ${topY + 8} C148 ${topY + 14} 148 ${topY + 20} 144 ${topY + 20} C140 ${topY + 20} 140 ${topY + 14} 144 ${topY + 8}Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.4"/>
            ` : ''}
            ${isCold ? `<rect x="89" y="${topY - 5}" width="14" height="12" rx="3" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2"/><rect x="110" y="${topY - 3}" width="13" height="11" rx="3" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2"/>` : ''}
          ` : `
            <ellipse cx="108" cy="${topY + 4}" rx="40" ry="11" fill="${c.light}" stroke="${c.dark}" stroke-width="3"/>
          `}
        </g>`,
        cx: 108, cy: topY + h / 2, r: 44
      };
    },

    bucket(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const isFull = o.state === 'full';
      const isEmpty = o.state === 'empty';
      const gid = nextId('bk');
      const cid = nextId('bkc');

      if (isFull) {
        return {
          defs: `${pf.defs}
            <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>`,
          body: `<g>
            <path d="M62 78 C66 36 154 36 158 78" fill="none" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
            <polygon points="62,78 158,78 144,148 76,148" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.8" stroke-linejoin="round"/>
            <path d="M74 90 L82 138" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.25"/>
            <ellipse cx="110" cy="78" rx="48" ry="14" fill="url(#${gid})" stroke="${c.dark}" stroke-width="3.2"/>
            <g class="ds-wave">
              <path d="M65 78 Q80 68 95 75 Q110 82 125 74 Q140 67 155 78 Q135 88 110 88 Q85 88 65 78 Z" fill="#5cc8fa" opacity="0.95"/>
              <path d="M76 76 Q92 71 108 76 T142 76" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.88"/>
            </g>
            <g class="ds-bob">
              <ellipse cx="112" cy="69" rx="14" ry="9" fill="#facc15" stroke="#b45309" stroke-width="2.2"/>
              <circle cx="122" cy="59" r="7.5" fill="#facc15" stroke="#b45309" stroke-width="2.2"/>
              <polygon points="128,58 136,60 128,63" fill="#f97316" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round"/>
              <circle cx="124" cy="57.5" r="1.6" fill="#1e293b"/>
              <path d="M105 68 Q112 72 118 68" fill="none" stroke="#d97706" stroke-width="1.8" stroke-linecap="round"/>
            </g>
            <circle class="ds-bubble ds-b1" cx="84" cy="62" r="4.8" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
            <circle class="ds-bubble ds-b2" cx="95" cy="52" r="3.5" fill="#ffffff" stroke="#0284c7" stroke-width="1.4"/>
            <circle class="ds-bubble ds-b3" cx="138" cy="60" r="4.2" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
            <path class="ds-drip" d="M67 84 C72 92 72 99 67 99 C62 99 62 92 67 84 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.6"/>
            <path class="ds-drip ds-d2" d="M153 84 C158 92 158 99 153 99 C148 99 148 92 153 84 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.6"/>
            <rect x="60" y="74" width="100" height="8" rx="4" fill="${c.main}" stroke="${c.dark}" stroke-width="2.6" opacity="0.35"/>
          </g>`,
          cx: 110, cy: 100, r: 48
        };
      }

      if (isEmpty) {
        return {
          defs: `${pf.defs}
            <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#64748b"/>
              <stop offset="45%" stop-color="#94a3b8"/>
              <stop offset="100%" stop-color="#cbd5e1"/>
            </linearGradient>
            <clipPath id="${cid}">
              <ellipse cx="110" cy="82" rx="46" ry="20"/>
            </clipPath>`,
          body: `<g class="ds-empty-tilt" transform="rotate(-10 110 120)">
            <path d="M62 82 C66 42 154 42 158 82" fill="none" stroke="#64748b" stroke-width="4.5" stroke-linecap="round"/>
            <polygon points="62,82 158,82 144,148 76,148" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6" stroke-linejoin="round"/>
            <ellipse cx="110" cy="82" rx="48" ry="21" fill="url(#${gid})" stroke="${c.dark}" stroke-width="3.4"/>
            <g clip-path="url(#${cid})">
              <ellipse cx="110" cy="96" rx="30" ry="11" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
              <line x1="76" y1="68" x2="84" y2="100" stroke="#475569" stroke-width="2" opacity="0.35"/>
              <line x1="144" y1="68" x2="136" y2="100" stroke="#475569" stroke-width="2" opacity="0.35"/>
              <path d="M84 84 Q110 92 136 84" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5 5" opacity="0.65"/>
            </g>
            <g class="ds-breeze" opacity="0.8">
              <path d="M92 64 Q108 50 126 58 Q134 62 126 68" fill="none" stroke="#94a3b8" stroke-width="2.8" stroke-linecap="round"/>
              <path d="M80 56 Q94 46 108 52" fill="none" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/>
            </g>
          </g>`,
          cx: 110, cy: 106, r: 46
        };
      }

      return {
        defs: pf.defs,
        body: `<g>
          <path d="M64 78 C68 38 152 38 156 78" fill="none" stroke="#475569" stroke-width="4.8" stroke-linecap="round"/>
          <polygon points="64,78 156,78 143,148 77,148" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M76 92 L83 136" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.28"/>
          <ellipse cx="110" cy="78" rx="46" ry="12" fill="${c.light}" stroke="${c.dark}" stroke-width="3.2"/>
        </g>`,
        cx: 110, cy: 106, r: 46
      };
    },

    box(o) {
      const c = col(o.colour || 'brown'), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const isOpen = o.state === 'open';
      return {
        defs: pf.defs,
        body: `<g>
          ${isOpen ? `
            <rect x="64" y="68" width="92" height="22" fill="#3b2616"/>
            <g class="ds-bob">
              <polygon points="110,44 115,56 128,57 118,66 121,78 110,71 99,78 102,66 92,57 105,56" fill="#fde047" stroke="#ca8a04" stroke-width="2.2" stroke-linejoin="round"/>
            </g>
            <g class="ds-lid-l"><polygon points="64,76 34,48 98,42 110,76" fill="${c.light}" stroke="${c.dark}" stroke-width="3.2" stroke-linejoin="round"/></g>
            <g class="ds-lid-r"><polygon points="156,76 186,48 122,42 110,76" fill="${c.light}" stroke="${c.dark}" stroke-width="3.2" stroke-linejoin="round"/></g>
          ` : `
            <polygon points="64,78 82,58 156,58 156,78" fill="${c.light}" stroke="${c.dark}" stroke-width="3.2" stroke-linejoin="round"/>
            <line x1="110" y1="58" x2="110" y2="78" stroke="${c.dark}" stroke-width="3"/>
            <polygon points="94,58 126,58 126,78 94,78" fill="#fde68a" stroke="#ca8a04" stroke-width="1.8" opacity="0.9"/>
          `}
          <rect x="64" y="76" width="92" height="72" rx="6" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          ${!isOpen ? `<rect x="94" y="76" width="32" height="24" rx="2" fill="#fde68a" stroke="#ca8a04" stroke-width="1.8" opacity="0.9"/>` : ''}
        </g>`,
        cx: 110, cy: 108, r: 48
      };
    },

    book(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const isOpen = o.state === 'open';
      if (isOpen) {
        return {
          defs: '',
          body: `<g>
            <path d="M110 66 C90 54 60 56 38 68 L38 140 C62 130 90 130 110 142 C130 130 158 130 182 140 L182 68 C160 56 130 54 110 66 Z" fill="${c.main}" stroke="${c.dark}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M110 68 C92 58 64 60 44 70 L44 134 C66 126 92 126 110 136 C128 126 154 126 176 134 L176 70 C156 60 128 58 110 68 Z" fill="#fffdf7" stroke="${c.dark}" stroke-width="2.6" stroke-linejoin="round"/>
            <line x1="110" y1="68" x2="110" y2="136" stroke="${c.dark}" stroke-width="3"/>
            <path d="M56 84 H96 M56 98 H96 M56 112 H88" stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round"/>
            <rect x="124" y="80" width="38" height="24" rx="5" fill="#bae6fd" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="136" cy="90" r="4.5" fill="#facc15"/>
            <path d="M124 114 H160" stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round"/>
            <path class="ds-page-flip" d="M110 68 C126 52 148 52 162 62 L162 126 C148 118 126 120 110 134 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" opacity="0.88"/>
          </g>`,
          cx: 110, cy: 102, r: 52
        };
      }
      return {
        defs: pf.defs,
        body: `<g>
          <rect x="64" y="52" width="90" height="98" rx="10" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.8"/>
          <rect x="64" y="52" width="18" height="98" rx="6" fill="${c.dark}"/>
          <rect x="94" y="72" width="44" height="26" rx="5" fill="#ffffff" opacity="0.92"/>
          <path d="M124 150 L124 162 L131 157 L138 162 L138 150 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/>
          ${o.state === 'closed' ? `<rect x="144" y="92" width="14" height="18" rx="4" fill="#facc15" stroke="#b45309" stroke-width="2.4"/>` : ''}
        </g>`,
        cx: 110, cy: 102, r: 48
      };
    },

    kite(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const longTail = o.size === 'long';
      const shortTail = o.size === 'short';
      const tail = longTail
        ? `<g class="ds-wave"><path d="M110 118 Q154 134 108 148 Q68 160 154 168" fill="none" stroke="${c.dark}" stroke-width="4" stroke-linecap="round"/>
           <circle cx="132" cy="134" r="6" fill="${c.light}" stroke="${c.dark}" stroke-width="1.8"/>
           <circle cx="96" cy="152" r="6" fill="${c.main}" stroke="${c.dark}" stroke-width="1.8"/>
           <circle cx="138" cy="165" r="6" fill="${c.light}" stroke="${c.dark}" stroke-width="1.8"/></g>`
        : shortTail
          ? `<path d="M110 118 L112 132" fill="none" stroke="${c.dark}" stroke-width="3.6" stroke-linecap="round"/>`
          : `<g class="ds-wave"><path d="M110 118 Q128 136 106 152" fill="none" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/><circle cx="116" cy="140" r="4.5" fill="${c.light}"/></g>`;
      return {
        defs: pf.defs,
        body: `<g>
          ${tail}
          <polygon points="110,28 152,73 110,118 68,73" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6" stroke-linejoin="round"/>
          <line x1="110" y1="28" x2="110" y2="118" stroke="${c.dark}" stroke-width="2.2" opacity="0.55"/>
          <line x1="68" y1="73" x2="152" y2="73" stroke="${c.dark}" stroke-width="2.2" opacity="0.55"/>
        </g>`,
        cx: 110, cy: 80, r: 46
      };
    },

    boot(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      return {
        defs: pf.defs,
        body: `<g>
          <path d="M84 52 L122 52 L122 112 L156 118 C166 120 168 134 156 142 L76 142 L76 60 C76 55 80 52 84 52 Z" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6" stroke-linejoin="round"/>
          <rect x="74" y="138" width="90" height="10" rx="4" fill="#334155"/>
          <rect x="80" y="50" width="46" height="10" rx="4" fill="${c.light}" stroke="${c.dark}" stroke-width="2.5"/>
        </g>`,
        cx: 112, cy: 102, r: 46
      };
    },

    car(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const isBroken = o.state === 'broken';
      const isFast = o.state === 'fast' || o.state === 'speedy';
      const wrapCls = isBroken ? 'ds-broken-wobble' : '';
      const tilt = isBroken ? ' transform="rotate(-7 110 120)"' : isFast ? ' transform="skewX(-5)"' : '';
      const wheel = (wx, wy, loose) => {
        const spin = isFast ? 'ds-wheel-spin' : '';
        return `<g transform="translate(${wx},${wy})"><g class="${spin}">
          <circle cx="0" cy="0" r="15" fill="#334155" stroke="#1e293b" stroke-width="3"/>
          <circle cx="0" cy="0" r="6" fill="#e2e8f0"/>
          ${isFast ? `<line x1="-10" y1="0" x2="10" y2="0" stroke="#94a3b8" stroke-width="2.2"/><line x1="0" y1="-10" x2="0" y2="10" stroke="#94a3b8" stroke-width="2.2"/>` : ''}
        </g>${loose ? `<line x1="-14" y1="-16" x2="14" y2="-16" stroke="#ef4444" stroke-width="2" stroke-dasharray="3 3"/>` : ''}</g>`;
      };
      return {
        defs: pf.defs,
        body: `<g class="${wrapCls}"${tilt}>
          <path d="M54 114 L66 80 C70 72 78 68 88 68 L134 68 C144 68 152 72 156 80 L168 114 Z" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M74 98 L82 78 L106 78 L106 98 Z M114 98 L114 78 L138 78 L146 98 Z" fill="#dff2fe" stroke="${c.dark}" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="44" y="102" width="132" height="32" rx="12" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          ${wheel(76, 136, false)}
          ${wheel(isBroken ? 156 : 144, isBroken ? 142 : 136, isBroken)}
          <circle cx="168" cy="116" r="5" fill="#fef08a"/>
        </g>`,
        cx: 110, cy: 106, r: 52
      };
    },

    house(o) {
      const c = col(o.colour), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const tall = o.size === 'tall', short = o.size === 'short';
      const h = tall ? 108 : short ? 42 : 72;
      const w = tall ? 80 : short ? 108 : 92;
      const x0 = 110 - w / 2;
      const topY = 150 - h;
      const open = o.state === 'open';
      return {
        defs: pf.defs,
        body: `<g>
          <rect x="${x0}" y="${topY}" width="${w}" height="${h}" rx="4" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          <polygon points="${x0 - 12},${topY + 4} 110,${topY - 34} ${x0 + w + 12},${topY + 4}" fill="${c.dark}" stroke="#1f2937" stroke-width="3" stroke-linejoin="round"/>
          <rect x="98" y="${150 - 30}" width="24" height="30" rx="3" fill="${open ? '#fef08a' : '#f8fafc'}" stroke="#1f2937" stroke-width="2.6"/>
          ${!open ? `<circle cx="116" cy="${150 - 15}" r="2.5" fill="#d97706"/>` : `<polygon points="98,${150 - 30} 112,${150 - 25} 112,${150 - 4} 98,150" fill="#cbd5e1" stroke="#1f2937" stroke-width="2"/>`}
          <rect x="${x0 + 10}" y="${topY + 12}" width="18" height="16" rx="3" fill="#dff2fe" stroke="#1f2937" stroke-width="2.2"/>
          <rect x="${x0 + w - 28}" y="${topY + 12}" width="18" height="16" rx="3" fill="#dff2fe" stroke="#1f2937" stroke-width="2.2"/>
          ${tall ? `
            <rect x="${x0 + 10}" y="${topY + 38}" width="18" height="16" rx="3" fill="#dff2fe" stroke="#1f2937" stroke-width="2.2"/>
            <rect x="${x0 + w - 28}" y="${topY + 38}" width="18" height="16" rx="3" fill="#dff2fe" stroke="#1f2937" stroke-width="2.2"/>
            <rect x="${x0 + 10}" y="${topY + 64}" width="18" height="16" rx="3" fill="#dff2fe" stroke="#1f2937" stroke-width="2.2"/>
            <rect x="${x0 + w - 28}" y="${topY + 64}" width="18" height="16" rx="3" fill="#dff2fe" stroke="#1f2937" stroke-width="2.2"/>
          ` : ''}
        </g>`,
        cx: 110, cy: topY + h / 2, r: 50
      };
    },

    cake(o) {
      const c = col(o.colour || 'pink'), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      return {
        defs: pf.defs,
        body: `<g>
          <ellipse cx="110" cy="146" rx="58" ry="10" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2.5"/>
          <rect x="66" y="88" width="88" height="54" rx="10" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          <path d="M66 98 Q78 112 90 98 Q102 112 114 98 Q126 112 138 98 Q146 108 154 98 L154 88 Q154 82 144 82 L76 82 Q66 82 66 88 Z" fill="#fffaf0" stroke="${c.dark}" stroke-width="2.8"/>
          <rect x="106" y="56" width="8" height="26" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
          <path class="ds-bob" d="M110 38 C116 46 116 55 110 55 C104 55 104 46 110 38 Z" fill="#f97316"/>
        </g>`,
        cx: 110, cy: 104, r: 48
      };
    },

    flower(o) {
      const c = col(o.colour || 'pink');
      const tall = o.size === 'tall', short = o.size === 'short';
      const topY = tall ? 40 : short ? 116 : 74;
      const petals = [0, 60, 120, 180, 240, 300].map((a) => {
        const rad = (a * Math.PI) / 180;
        const px = 110 + Math.cos(rad) * 23;
        const py = topY + Math.sin(rad) * 23;
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="14.5" fill="${c.main}" stroke="${c.dark}" stroke-width="2.8"/>`;
      }).join('');
      return {
        defs: '',
        body: `<g class="${tall ? 'ds-sway' : ''}">
          <path d="M110 ${topY + 14} Q106 ${(topY + 152) / 2} 110 152" fill="none" stroke="#2f855a" stroke-width="6.5" stroke-linecap="round"/>
          <ellipse cx="94" cy="${short ? 140 : 132}" rx="16" ry="8" transform="rotate(-26 94 ${short ? 140 : 132})" fill="#3fa463" stroke="#226b3d" stroke-width="2.4"/>
          <ellipse cx="126" cy="${short ? 138 : 122}" rx="16" ry="8" transform="rotate(24 126 ${short ? 138 : 122})" fill="#3fa463" stroke="#226b3d" stroke-width="2.4"/>
          ${petals}
          <circle cx="110" cy="${topY}" r="13.5" fill="#f6c431" stroke="#b88408" stroke-width="2.8"/>
        </g>`,
        cx: 110, cy: topY + 20, r: 44
      };
    },

    fish(o) {
      const c = col(o.colour || 'orange'), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      return {
        defs: pf.defs,
        body: `<g class="ds-bob">
          <polygon points="68,100 42,74 42,126" fill="${c.dark}" stroke="${c.dark}" stroke-width="3" stroke-linejoin="round"/>
          <ellipse cx="114" cy="100" rx="50" ry="32" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          <path d="M108 68 Q122 50 132 70" fill="${c.light}" stroke="${c.dark}" stroke-width="2.8"/>
          <circle cx="144" cy="92" r="7" fill="#ffffff"/><circle cx="146" cy="92" r="3.6" fill="#1f2937"/>
          <path d="M150 108 Q144 114 136 108" fill="none" stroke="${c.dark}" stroke-width="2.8" stroke-linecap="round"/>
        </g>`,
        cx: 112, cy: 100, r: 46
      };
    },

    frog(o) {
      const c = col(o.colour || 'green'), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const sleepy = o.state === 'sleepy';
      return {
        defs: pf.defs,
        body: `<g class="${sleepy ? 'ds-breathe' : ''}">
          <ellipse cx="76" cy="136" rx="22" ry="12" fill="${c.dark}"/>
          <ellipse cx="144" cy="136" rx="22" ry="12" fill="${c.dark}"/>
          <ellipse cx="110" cy="114" rx="44" ry="34" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.6"/>
          <ellipse cx="110" cy="124" rx="26" ry="18" fill="${c.light}"/>
          <circle cx="88" cy="80" r="16" fill="${c.main}" stroke="${c.dark}" stroke-width="3.2"/>
          <circle cx="132" cy="80" r="16" fill="${c.main}" stroke="${c.dark}" stroke-width="3.2"/>
          ${sleepy
            ? `<path d="M80 80 Q88 86 96 80 M124 80 Q132 86 140 80" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>`
            : `<circle cx="88" cy="80" r="9" fill="#ffffff"/><circle cx="132" cy="80" r="9" fill="#ffffff"/><circle cx="90" cy="80" r="4.5" fill="#1f2937"/><circle cx="134" cy="80" r="4.5" fill="#1f2937"/>`}
          <path d="M90 106 Q110 120 130 106" fill="none" stroke="${c.dark}" stroke-width="3.4" stroke-linecap="round"/>
        </g>`,
        cx: 110, cy: 106, r: 46
      };
    },

    butterfly(o) {
      const c = col(o.colour || 'purple'), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      return {
        defs: pf.defs,
        body: `<g class="ds-bob">
          <ellipse cx="76" cy="84" rx="32" ry="26" transform="rotate(-18 76 84)" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.2"/>
          <ellipse cx="144" cy="84" rx="32" ry="26" transform="rotate(18 144 84)" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.2"/>
          <ellipse cx="82" cy="118" rx="24" ry="20" transform="rotate(14 82 118)" fill="${c.light}" stroke="${c.dark}" stroke-width="3.2"/>
          <ellipse cx="138" cy="118" rx="24" ry="20" transform="rotate(-14 138 118)" fill="${c.light}" stroke="${c.dark}" stroke-width="3.2"/>
          <rect x="103" y="64" width="14" height="72" rx="7" fill="#334155"/>
          <path d="M107 66 Q94 46 86 50 M113 66 Q126 46 134 50" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
        </g>`,
        cx: 110, cy: 98, r: 48
      };
    },

    clock(o) {
      const c = col(o.colour || 'blue');
      const sq = o.shape === 'square';
      const isBroken = o.state === 'broken';
      const frame = sq
        ? `<rect x="60" y="50" width="100" height="100" rx="6" fill="${c.main}" stroke="${c.dark}" stroke-width="4"/>
           <rect x="74" y="64" width="72" height="72" rx="3" fill="#ffffff" stroke="${c.dark}" stroke-width="2.6"/>`
        : `<circle cx="110" cy="100" r="50" fill="${c.main}" stroke="${c.dark}" stroke-width="4"/>
           <circle cx="110" cy="100" r="37" fill="#ffffff" stroke="${c.dark}" stroke-width="2.6"/>`;
      return {
        defs: '',
        body: `<g class="${isBroken ? 'ds-broken-wobble' : ''}"${isBroken ? ' transform="rotate(-8 110 100)"' : ''}>
          ${frame}
          <line x1="110" y1="100" x2="${isBroken ? 102 : 110}" y2="${isBroken ? 124 : 76}" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/>
          <line x1="110" y1="100" x2="${isBroken ? 126 : 132}" y2="${isBroken ? 118 : 100}" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="110" cy="100" r="4.5" fill="#1f2937"/>
        </g>`,
        cx: 110, cy: 100, r: 50
      };
    },

    cushion(o) {
      const c = col(o.colour || 'teal'), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const sq = o.shape === 'square';
      return {
        defs: pf.defs,
        body: sq
          ? `<g><rect x="60" y="50" width="100" height="100" rx="6" fill="${pf.fill}" stroke="${c.dark}" stroke-width="4"/><rect x="70" y="60" width="80" height="80" rx="3" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 5" opacity="0.55"/><circle cx="110" cy="100" r="7.5" fill="${c.dark}"/></g>`
          : `<g><circle cx="110" cy="100" r="48" fill="${pf.fill}" stroke="${c.dark}" stroke-width="4"/><circle cx="110" cy="100" r="37" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 5" opacity="0.55"/><circle cx="110" cy="100" r="7.5" fill="${c.dark}"/></g>`,
        cx: 110, cy: 100, r: 48
      };
    },

    tree(o) {
      const c = col(o.colour || 'green');
      const tall = o.size === 'tall', short = o.size === 'short';
      const trunkTop = tall ? 52 : short ? 122 : 90;
      const crownY = tall ? 40 : short ? 110 : 76;
      const cr = short ? 22 : 34;
      return {
        defs: '',
        body: `<g class="${tall ? 'ds-sway' : ''}">
          <rect x="${short ? 102 : 98}" y="${trunkTop}" width="${short ? 16 : 24}" height="${154 - trunkTop}" rx="5" fill="#8b5a34" stroke="#5c381c" stroke-width="3.2"/>
          <circle cx="110" cy="${crownY}" r="${cr}" fill="${c.main}" stroke="${c.dark}" stroke-width="3.2"/>
          <circle cx="${110 - cr * 0.72}" cy="${crownY + cr * 0.4}" r="${cr * 0.65}" fill="${c.main}" stroke="${c.dark}" stroke-width="3"/>
          <circle cx="${110 + cr * 0.72}" cy="${crownY + cr * 0.4}" r="${cr * 0.65}" fill="${c.main}" stroke="${c.dark}" stroke-width="3"/>
          <circle cx="110" cy="${crownY + 6}" r="${cr * 0.78}" fill="${c.main}"/>
        </g>`,
        cx: 110, cy: crownY + 24, r: 46
      };
    },

    pencil(o) {
      const c = col(o.colour || 'yellow');
      const long = o.size === 'long', short = o.size === 'short';
      const x0 = long ? 14 : short ? 80 : 50;
      const w = long ? 152 : short ? 34 : 94;
      return {
        defs: '',
        body: `<g>
          <rect x="${x0}" y="88" width="18" height="26" rx="4" fill="#f497a9" stroke="#9d4256" stroke-width="2.8"/>
          <rect x="${x0 + 16}" y="88" width="${w}" height="26" fill="${c.main}" stroke="${c.dark}" stroke-width="3"/>
          <polygon points="${x0 + 16 + w},88 ${x0 + 44 + w},101 ${x0 + 16 + w},114" fill="#f3d4a0" stroke="#9b6b46" stroke-width="2.8" stroke-linejoin="round"/>
          <polygon points="${x0 + 34 + w},96 ${x0 + 44 + w},101 ${x0 + 34 + w},106" fill="#1f2937"/>
        </g>`,
        cx: 110, cy: 101, r: 48
      };
    },

    scarf(o) {
      const c = col(o.colour || 'red'), pid = nextId('pat'), pf = patternFill(o.pattern, c, pid);
      const long = o.size === 'long', short = o.size === 'short';
      const x0 = long ? 18 : short ? 76 : 48;
      const w = long ? 184 : short ? 68 : 124;
      return {
        defs: pf.defs,
        body: `<g class="${long ? 'ds-wave' : ''}">
          <rect x="${x0}" y="86" width="${w}" height="32" rx="10" fill="${pf.fill}" stroke="${c.dark}" stroke-width="3.4"/>
          <line x1="${x0 - 8}" y1="92" x2="${x0}" y2="92" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="${x0 - 8}" y1="102" x2="${x0}" y2="102" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="${x0 - 8}" y1="112" x2="${x0}" y2="112" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="${x0 + w}" y1="92" x2="${x0 + w + 8}" y2="92" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="${x0 + w}" y1="102" x2="${x0 + w + 8}" y2="102" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="${x0 + w}" y1="112" x2="${x0 + w + 8}" y2="112" stroke="${c.dark}" stroke-width="3.5" stroke-linecap="round"/>
        </g>`,
        cx: 110, cy: 102, r: 46
      };
    },

    elephant(o) {
      const c = col(o.colour || 'grey');
      return {
        defs: '',
        body: `<g>
          <rect x="74" y="114" width="18" height="36" rx="7" fill="${c.dark}"/>
          <rect x="116" y="114" width="18" height="36" rx="7" fill="${c.dark}"/>
          <ellipse cx="104" cy="102" rx="44" ry="32" fill="${c.main}" stroke="${c.dark}" stroke-width="3.4"/>
          <circle cx="144" cy="92" r="24" fill="${c.main}" stroke="${c.dark}" stroke-width="3.4"/>
          <ellipse cx="132" cy="92" rx="14" ry="20" fill="${c.light}" stroke="${c.dark}" stroke-width="2.6"/>
          <path d="M164 98 Q178 112 168 128 Q162 134 156 126" fill="none" stroke="${c.main}" stroke-width="11" stroke-linecap="round"/>
          <circle cx="152" cy="86" r="3.6" fill="#1f2937"/>
        </g>`,
        cx: 112, cy: 102, r: 50
      };
    },

    mouse(o) {
      const c = col(o.colour || 'grey');
      return {
        defs: '',
        body: `<g class="${o.size === 'tiny' ? 'ds-tiny-hop' : ''}">
          <path d="M68 122 Q44 130 42 112" fill="none" stroke="#e274a3" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="108" cy="116" rx="38" ry="24" fill="${c.main}" stroke="${c.dark}" stroke-width="3.2"/>
          <circle cx="122" cy="90" r="14" fill="${c.main}" stroke="${c.dark}" stroke-width="2.8"/>
          <circle cx="122" cy="90" r="8" fill="#f7bdd5"/>
          <circle cx="134" cy="110" r="3.5" fill="#1f2937"/>
          <circle cx="148" cy="116" r="4.5" fill="#e274a3"/>
        </g>`,
        cx: 108, cy: 112, r: 42
      };
    },

    dog(o) {
      const c = col(o.colour || 'brown');
      const sleepy = o.state === 'sleepy';
      const happy = o.state === 'happy' || o.state === 'delighted';
      const wet = o.state === 'wet' || o.state === 'soaked';
      const bodyCls = happy ? 'ds-happy-hop' : sleepy ? 'ds-breathe' : '';
      return {
        defs: '',
        body: `<g class="${bodyCls}">
          <g class="${happy ? 'ds-wag' : ''}" style="transform-origin:68px 98px">
            <path d="M66 96 Q48 74 58 62" fill="none" stroke="${c.main}" stroke-width="9.5" stroke-linecap="round"/>
          </g>
          <rect x="74" y="114" width="13" height="36" rx="6" fill="${c.dark}"/>
          <rect x="122" y="114" width="13" height="36" rx="6" fill="${c.dark}"/>
          <rect x="66" y="84" width="76" height="42" rx="20" fill="${c.main}" stroke="${c.dark}" stroke-width="3.4"/>
          <circle cx="144" cy="82" r="22" fill="${c.main}" stroke="${c.dark}" stroke-width="3.4"/>
          <ellipse cx="134" cy="${wet ? 90 : 84}" rx="8" ry="${wet ? 18 : 15}" fill="${c.dark}"/>
          <ellipse cx="158" cy="88" rx="11" ry="8" fill="${c.light}"/>
          <circle cx="166" cy="85" r="4.2" fill="#1f2937"/>
          ${sleepy
            ? `<path d="M142 77 Q149 83 156 77" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>`
            : happy
              ? `<path d="M143 77 Q149 70 155 77" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/><ellipse cx="159" cy="98" rx="5" ry="7" fill="#ef7f93"/>`
              : `<circle cx="149" cy="76" r="3.8" fill="#1f2937"/>`}
          <rect x="128" y="96" width="20" height="7" rx="3.5" fill="#df4b4b"/>
        </g>`,
        cx: 112, cy: 102, r: 48
      };
    },

    cat(o) {
      const c = col(o.colour || 'orange');
      const sleepy = o.state === 'sleepy';
      const happy = o.state === 'happy' || o.state === 'delighted';
      const bodyCls = happy ? 'ds-happy-hop' : sleepy ? 'ds-breathe' : '';
      return {
        defs: '',
        body: `<g class="${bodyCls}">
          <g class="${happy ? 'ds-wag' : ''}" style="transform-origin:78px 128px">
            <path d="M76 128 Q46 116 54 84" fill="none" stroke="${c.main}" stroke-width="9.5" stroke-linecap="round"/>
          </g>
          <ellipse cx="110" cy="118" rx="34" ry="30" fill="${c.main}" stroke="${c.dark}" stroke-width="3.4"/>
          <ellipse cx="110" cy="126" rx="18" ry="16" fill="${c.light}"/>
          <polygon points="86,74 82,46 104,64" fill="${c.main}" stroke="${c.dark}" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="134,74 138,46 116,64" fill="${c.main}" stroke="${c.dark}" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="110" cy="78" r="24" fill="${c.main}" stroke="${c.dark}" stroke-width="3.4"/>
          ${sleepy
            ? `<path d="M96 77 Q102 83 108 77 M112 77 Q118 83 124 77" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>`
            : happy
              ? `<path d="M96 77 Q102 70 108 77 M112 77 Q118 70 124 77" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>`
              : `<circle cx="101" cy="76" r="3.8" fill="#1f2937"/><circle cx="119" cy="76" r="3.8" fill="#1f2937"/>`}
          <polygon points="106,83 114,83 110,88" fill="#ef7f93"/>
          <path d="M104 90 Q110 96 116 90" fill="none" stroke="${c.dark}" stroke-width="2.5" stroke-linecap="round"/>
        </g>`,
        cx: 110, cy: 102, r: 46
      };
    }
  };

  /* =====================================================================
     NANO BANANA PICTURE-BOOK ARTWORK MANIFEST & LAYERED ANIMATION ENGINE
     Pre-baked static WebP illustrations (100% GitHub Pages / Chromebook ready)
     paired with live CSS/SVG overlays & bulletproof fallback to inline SVG.
     ===================================================================== */
  const PB_BASE = 'adjectives/img/';

  // Map canonical item:state -> { file, col? (native art colour when colour-specific) }
  const PB_ITEMS = {
    'dog:happy':        { file: 'dog-happy.webp' },
    'dog:sleepy':       { file: 'dog-sleepy.webp' },
    'dog:muddy':        { file: 'dog-muddy.webp' },
    'dog:wet':          { file: 'dog-wet.webp' },
    'dog:soaked':       { file: 'dog-soaked.webp' },
    'dog:dry':          { file: 'dog-dry.webp' },
    'cat:happy':        { file: 'cat-happy.webp' },
    'cat:delighted':    { file: 'cat-delighted.webp' },
    'cat:sleepy':       { file: 'cat-sleepy.webp' },
    'boot:muddy':       { file: 'boot-muddy.webp', col: 'yellow' },
    'boot:clean':       { file: 'boot-clean.webp', col: 'yellow' },
    'boot:wet':         { file: 'boot-wet.webp', col: 'blue' },
    'boot:dry':         { file: 'boot-dry.webp', col: 'blue' },
    'boot:soaked':      { file: 'boot-soaked.webp', col: 'blue' },
    'bucket:full':      { file: 'bucket-full.webp', col: 'blue' },
    'bucket:empty':     { file: 'bucket-empty.webp', col: 'blue' },
    'mug:hot':          { file: 'mug-hot.webp', col: 'red' },
    'mug:steaming':     { file: 'mug-steaming.webp', col: 'red' },
    'mug:cold':         { file: 'mug-cold.webp', col: 'blue' },
    'mug:freezing':     { file: 'mug-freezing.webp', col: 'blue' },
    'mug:full':         { file: 'mug-full.webp', col: 'yellow' },
    'mug:empty':        { file: 'mug-empty.webp', col: 'yellow' },
    'box:open':         { file: 'box-open.webp' },
    'box:closed':       { file: 'box-closed.webp' },
    'book:open':        { file: 'book-open.webp' },
    'book:closed':      { file: 'book-closed.webp' },
    'car:shiny':        { file: 'car-shiny.webp', col: 'red' },
    'car:sparkling':    { file: 'car-sparkling.webp', col: 'blue' },
    'car:muddy':        { file: 'car-muddy.webp', col: 'red' },
    'car:clean':        { file: 'car-clean.webp', col: 'red' },
    'car:fast':         { file: 'car-fast.webp', col: 'red' },
    'car:speedy':       { file: 'car-speedy.webp', col: 'red' },
    'car:broken':       { file: 'car-broken.webp', col: 'red' },
    'clock:broken':     { file: 'clock-broken.webp' },
    'umbrella:dry':     { file: 'umbrella-dry.webp' },
    'umbrella:wet':     { file: 'umbrella-wet.webp' },
    'umbrella:soaked':  { file: 'umbrella-soaked.webp' }
  };

  // Map expanded spatial scenes (rel:subject:prop) -> pre-baked 4:3 picture-book scene
  const PB_SCENES = {
    'under:dog:tree':       { file: 'scene-dog-under-tree.webp', fx: 'muddy' },
    'in:cat:box':           { file: 'scene-cat-in-box.webp', fx: 'sleepy' },
    'by:ball:hat':          { file: 'scene-ball-by-hat.webp', fx: '' },
    'on:mug:book':          { file: 'scene-mug-on-book.webp', fx: 'hot' },
    'by:frog:bucket':       { file: 'scene-frog-by-bucket.webp', fx: 'happy' },
    'on:cake:box':          { file: 'scene-cake-on-box.webp', fx: 'shiny' },
    'on:cat:cushion':       { file: 'scene-cat-on-cushion.webp', fx: 'sleepy' },
    'by:car:house':         { file: 'scene-car-by-house.webp', fx: 'sparkling' },
    'under:boot:umbrella':  { file: 'scene-boot-under-umbrella.webp', fx: 'wet' },
    'in:flower:bucket':     { file: 'scene-flower-in-bucket.webp', fx: '' },
    'under:ball:tree':      { file: 'scene-ball-under-tree.webp', fx: '' }
  };

  function matchPictureBookItem(spec) {
    if (!spec || !spec.item || !spec.state || spec.state === 'plain') return null;
    if (spec.pattern || spec.size || typeof spec.scale === 'number') return null;
    const entry = PB_ITEMS[`${spec.item}:${spec.state}`];
    if (!entry) return null;
    // Respect explicit colour contrast (e.g. Stage 10 "green boot" vs "blue boot")
    if (entry.col && spec.colour && spec.colour !== entry.col && spec.strictColour) return null;
    // In Stage 10 comparative lineups where colours identify each item, skip mismatched colours
    if (entry.col && spec.colour && spec.colour !== entry.col && spec.aria && spec.aria.toLowerCase().includes(spec.colour.toLowerCase())) {
      return null;
    }
    return entry;
  }

  function matchPictureBookScene(scene) {
    if (!scene || !scene.subject || !scene.prop) return null;
    const key = `${scene.rel || 'by'}:${scene.subject.item}:${scene.prop.item}`;
    return PB_SCENES[key] || null;
  }

  /* Crisp animated SVG overlay tailored for picture-book frames (rain, steam, Zzz, hearts, snow, shine) */
  function pbOverlaySvg(state, celebrate, wide) {
    const W = wide ? 380 : 220;
    const H = wide ? 240 : 220;
    const cx = W / 2, cy = H / 2, r = wide ? 78 : 66;
    let fx = '';
    if (state === 'wet' || state === 'soaked') {
      const heavy = state === 'soaked';
      const drops = heavy
        ? [[34, 24, 0], [66, 16, 0.25], [98, 22, 0.5], [130, 14, 0.15], [162, 24, 0.4], [190, 18, 0.7], [50, 74, 0.55], [176, 70, 0.3], [114, 58, 0.85]]
        : [[48, 30, 0], [166, 26, 0.45], [84, 52, 0.9], [142, 46, 1.3]];
      const sx = wide ? 1.65 : 1;
      fx += `<g class="ds-fx ds-fx-wet">${drops.map(([x, y, d]) => {
        const px = (x * sx).toFixed(1);
        return `<path class="ds-rain" style="animation-delay:${d}s" d="M${px} ${y - 8} C${Number(px) + 4.5} ${y - 1} ${Number(px) + 4.5} ${y + 5} ${px} ${y + 5} C${Number(px) - 4.5} ${y + 5} ${Number(px) - 4.5} ${y - 1} ${px} ${y - 8}Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.3" opacity="0.88"/>`;
      }).join('')}</g>`;
    } else if (state === 'hot' || state === 'steaming') {
      const heavy = state === 'steaming';
      const plumes = heavy ? [[-34, 0], [-12, 0.45], [12, 0.9], [34, 1.35]] : [[-20, 0], [0, 0.55], [20, 1.1]];
      fx += `<g class="ds-fx ds-fx-hot">${plumes.map(([dx, d]) =>
        `<path class="ds-steam" style="animation-delay:${d}s" d="M${cx + dx} ${cy - 36} Q${cx + dx - 10} ${cy - 54} ${cx + dx} ${cy - 70} Q${cx + dx + 10} ${cy - 86} ${cx + dx} ${cy - 100}" fill="none" stroke="${heavy ? '#ea580c' : '#fb923c'}" stroke-width="${heavy ? 4.4 : 3.4}" stroke-linecap="round" opacity="0.72"/>`
      ).join('')}</g>`;
    } else if (state === 'cold' || state === 'freezing') {
      const heavy = state === 'freezing';
      const flake = (x, y, s, delay) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><g class="ds-snow" style="animation-delay:${delay}s" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" opacity="0.85">
        <line x1="${-8 * s}" y1="0" x2="${8 * s}" y2="0"/><line x1="0" y1="${-8 * s}" x2="0" y2="${8 * s}"/>
        <line x1="${-5.5 * s}" y1="${-5.5 * s}" x2="${5.5 * s}" y2="${5.5 * s}"/><line x1="${-5.5 * s}" y1="${5.5 * s}" x2="${5.5 * s}" y2="${-5.5 * s}"/>
      </g></g>`;
      fx += `<g class="ds-fx ds-fx-cold">
        ${flake(cx - r, cy - r * 0.72, heavy ? 1.15 : 0.95, 0)}
        ${flake(cx + r, cy - r * 0.58, heavy ? 1.1 : 0.9, 0.7)}
        ${flake(cx - r * 0.25, cy - r * 1.12, 0.95, 1.3)}
        ${heavy ? flake(cx - r * 0.88, cy + r * 0.35, 0.9, 0.35) + flake(cx + r * 0.92, cy + r * 0.3, 0.95, 1.05) : ''}
      </g>`;
    } else if (state === 'happy' || state === 'delighted') {
      const heavy = state === 'delighted';
      const heart = (x, y, s, d) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path class="ds-float-up" style="animation-delay:${d}s" transform="scale(${s})" d="M0 6 C-7 0 -10 -6 -5 -10 C-2 -12 0 -8 0 -8 C0 -8 2 -12 5 -10 C10 -6 7 0 0 6Z" fill="#ef5b6c" stroke="#be123c" stroke-width="1"/></g>`;
      const star = (x, y, s, d) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path class="ds-twinkle" style="animation-delay:${d}s" d="M0 ${-9 * s} L${2.4 * s} ${-2.4 * s} L${9 * s} 0 L${2.4 * s} ${2.4 * s} L0 ${9 * s} L${-2.4 * s} ${2.4 * s} L${-9 * s} 0 L${-2.4 * s} ${-2.4 * s}Z" fill="#ffd84d" stroke="#d99a00" stroke-width="1"/></g>`;
      fx += `<g class="ds-fx ds-fx-happy">
        ${heart(cx + r * 0.92, cy - r * 0.72, 1.0, 0)}
        ${heart(cx - r * 0.88, cy - r * 0.82, 0.85, 0.75)}
        ${star(cx + r * 0.55, cy - r * 1.05, 0.95, 0.35)}
        ${heavy ? heart(cx - r * 0.2, cy - r * 1.12, 1.0, 0.4) + star(cx - r * 0.95, cy - r * 0.1, 0.9, 1.05) : ''}
      </g>`;
    } else if (state === 'sleepy') {
      fx += `<g class="ds-fx ds-fx-sleep" font-family="Quicksand,sans-serif" font-weight="700" fill="#475569">
        <text class="ds-zzz" style="animation-delay:0s" x="${(cx + r * 0.42).toFixed(1)}" y="${(cy - r * 0.48).toFixed(1)}" font-size="18">z</text>
        <text class="ds-zzz" style="animation-delay:0.8s" x="${(cx + r * 0.68).toFixed(1)}" y="${(cy - r * 0.78).toFixed(1)}" font-size="23">z</text>
        <text class="ds-zzz" style="animation-delay:1.6s" x="${(cx + r * 0.92).toFixed(1)}" y="${(cy - r * 1.08).toFixed(1)}" font-size="28">Z</text>
      </g>`;
    } else if (state === 'shiny' || state === 'sparkling' || state === 'clean') {
      const isSpark = state === 'sparkling';
      const sp = (x, y, s, delay) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path class="ds-twinkle" style="animation-delay:${delay}s" d="M0 ${-11 * s} L${2.8 * s} ${-2.8 * s} L${11 * s} 0 L${2.8 * s} ${2.8 * s} L0 ${11 * s} L${-2.8 * s} ${2.8 * s} L${-11 * s} 0 L${-2.8 * s} ${-2.8 * s}Z" fill="#ffd84d" stroke="#d99a00" stroke-width="1.2"/></g>`;
      fx += `<g class="ds-fx ds-fx-shine">
        ${sp(cx - r * 0.95, cy - r * 0.68, isSpark ? 1.2 : 0.95, 0)}
        ${sp(cx + r * 0.95, cy - r * 0.45, isSpark ? 1.15 : 0.85, 0.55)}
        ${sp(cx + r * 0.35, cy - r * 1.02, 0.85, 1.1)}
        ${isSpark ? sp(cx - r * 0.85, cy + r * 0.38, 0.95, 0.3) + sp(cx + r * 0.88, cy + r * 0.36, 0.9, 0.85) : ''}
      </g>`;
    } else if (state === 'fast' || state === 'speedy') {
      const heavy = state === 'speedy';
      fx += `<g class="ds-fx ds-fx-fast">
        <g class="ds-zoom" stroke="#2563eb" stroke-width="${heavy ? 4 : 3}" stroke-linecap="round" opacity="0.72">
          <line x1="12" y1="${cy - 22}" x2="54" y2="${cy - 22}"/>
          <line x1="6" y1="${cy}" x2="48" y2="${cy}"/>
          <line x1="16" y1="${cy + 22}" x2="52" y2="${cy + 22}"/>
        </g>
      </g>`;
    } else if (state === 'dry') {
      const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const rad = (a * Math.PI) / 180;
        return `<line x1="${(Math.cos(rad) * 14).toFixed(1)}" y1="${(Math.sin(rad) * 14).toFixed(1)}" x2="${(Math.cos(rad) * 21).toFixed(1)}" y2="${(Math.sin(rad) * 21).toFixed(1)}" stroke="#f59e0b" stroke-width="2.8" stroke-linecap="round"/>`;
      }).join('');
      fx += `<g class="ds-fx ds-fx-dry" transform="translate(${W - 34},34)">
        <g class="ds-sun-spin">${rays}</g>
        <circle cx="0" cy="0" r="11" fill="#fde047" stroke="#f59e0b" stroke-width="2.2"/>
      </g>`;
    }

    if (celebrate) {
      fx += stateOverlay('sparkling', cx, cy, r * 0.9, '');
    }
    if (!fx) return '';
    return `<svg class="ds-pb-fx" viewBox="0 0 ${W} ${H}" aria-hidden="true">${fx}</svg>`;
  }

  function pbMotionClass(state) {
    if (state === 'happy' || state === 'delighted') return 'ds-pb-joy';
    if (state === 'sleepy') return 'ds-pb-sleep';
    if (state === 'soaked' || state === 'freezing') return 'ds-pb-shiver';
    if (state === 'fast' || state === 'speedy') return 'ds-pb-speed';
    if (state === 'broken') return 'ds-pb-wobble';
    if (state === 'shiny' || state === 'sparkling' || state === 'clean') return 'ds-pb-sheen';
    if (state === 'full' || state === 'open' || state === 'hot' || state === 'steaming') return 'ds-pb-gentle';
    return '';
  }

  /* Dramatic, unmistakable scale ratios grounded on a shared baseline */
  function sizeScale(size) {
    if (size === 'enormous') return 1.32;
    if (size === 'big') return 1.22;
    if (size === 'small') return 0.56;
    if (size === 'tiny') return 0.38;
    return 0.96;
  }

  /* Parametric SVG fallback renderer (used for dynamic colour/size/pattern drills & guaranteed fallback) */
  function renderVectorItemSvg(spec, opts) {
    opts = opts || {};
    const drawer = ITEMS[spec.item] || ITEMS.ball;
    const drawn = drawer(spec);
    const sc = typeof spec.scale === 'number' ? spec.scale : sizeScale(spec.size);
    const shadowRx = Math.round(44 * sc);
    const shadowY = 158;
    const bgFx = stateBackdrop(spec.state, drawn.cx, drawn.cy, drawn.r);
    const fx = stateOverlay(spec.state, drawn.cx, drawn.cy, drawn.r, spec.item);
    const ghost = opts.ghost ? 'opacity="0.28" filter="grayscale(0.9)"' : '';
    const sparkle = opts.celebrate ? stateOverlay('sparkling', 110, 98, 56, spec.item) : '';
    const shiver = spec.state === 'freezing' ? ' ds-shiver' : '';
    const showBaseline = spec.baseline || ['big', 'small', 'enormous', 'tiny', 'tall', 'short'].includes(spec.size);
    const tx = 110 * (1 - sc);
    const ty = 154 * (1 - sc);
    return `<svg class="ds-item-svg" viewBox="0 0 220 180" role="img" aria-label="${esc(spec.aria || spec.item)}">
      ${drawn.defs ? `<defs>${drawn.defs}</defs>` : ''}
      ${showBaseline ? `<line x1="26" y1="158" x2="194" y2="158" stroke="#d6cbb8" stroke-width="3" stroke-linecap="round"/>` : ''}
      ${bgFx}
      <ellipse cx="110" cy="${shadowY}" rx="${shadowRx}" ry="8" fill="rgba(31,41,55,0.12)"/>
      <g class="ds-item-root${shiver}" transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) scale(${sc.toFixed(3)})" ${ghost}>
        ${drawn.body}
        ${fx}
      </g>
      ${sparkle}
    </svg>`;
  }

  /* Render a standalone item: prefers pre-baked Nano Banana picture-book art + animated FX when available */
  function itemSvg(spec, opts) {
    opts = opts || {};
    const pb = !opts.forceVector ? matchPictureBookItem(spec) : null;
    if (pb) {
      const motion = pbMotionClass(spec.state);
      const ghostCls = opts.ghost ? ' is-ghost' : '';
      const celebCls = opts.celebrate ? ' is-celebrate' : '';
      const overlay = pbOverlaySvg(spec.state, !!opts.celebrate, false);
      const fallbackSvg = renderVectorItemSvg(spec, opts);
      return `<div class="ds-pb-frame ${motion}${ghostCls}${celebCls}" data-pb-key="${esc(spec.item + ':' + spec.state)}">
        <img class="ds-pb-img" src="${PB_BASE}${pb.file}" alt="${esc(spec.aria || (spec.state + ' ' + spec.item))}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('pb-fallback')">
        ${overlay}
        <div class="ds-pb-fallback" aria-hidden="true">${fallbackSvg}</div>
      </div>`;
    }
    return renderVectorItemSvg(spec, opts);
  }

  /* Parametric composite spatial scene fallback */
  function renderVectorCompositeSvg(scene, opts) {
    opts = opts || {};
    const rel = scene.rel || 'by';
    const subSpec = scene.subject || { item: 'dog', colour: 'brown' };
    const propSpec = scene.prop || null;
    const subDrawer = ITEMS[subSpec.item] || ITEMS.ball;
    const subDrawn = subDrawer(subSpec);
    const subBg = stateBackdrop(subSpec.state, subDrawn.cx, subDrawn.cy, subDrawn.r);
    const subFx = stateOverlay(subSpec.state, subDrawn.cx, subDrawn.cy, subDrawn.r, subSpec.item);
    const subShiver = subSpec.state === 'freezing' ? ' ds-shiver' : '';

    let propDrawn = null, propBg = '', propFx = '';
    if (propSpec) {
      const propDrawer = ITEMS[propSpec.item] || ITEMS.tree;
      propDrawn = propDrawer(propSpec);
      propBg = stateBackdrop(propSpec.state, propDrawn.cx, propDrawn.cy, propDrawn.r);
      propFx = stateOverlay(propSpec.state, propDrawn.cx, propDrawn.cy, propDrawn.r, propSpec.item);
    }

    const defs = [propDrawn && propDrawn.defs, subDrawn.defs].filter(Boolean).join('');
    const place = (gx, gy, sc) => `translate(${(gx - 110 * sc).toFixed(1)},${(gy - 154 * sc).toFixed(1)}) scale(${sc.toFixed(3)})`;
    const subBaseScale = subSpec.size === 'big' ? 0.88 : subSpec.size === 'small' ? 0.56 : 0.72;

    let layers = '';
    let celebX = 190, celebY = 108;

    if (!propDrawn) {
      layers = `
        <ellipse cx="190" cy="172" rx="60" ry="9" fill="rgba(31,41,55,0.12)"/>
        <g class="ds-item-root${subShiver}" transform="${place(190, 168, subBaseScale * 1.18)}">${subBg}${subDrawn.body}${subFx}</g>`;
    } else if (rel === 'under') {
      const propSc = propSpec.item === 'tree' ? 1.15 : 1.08;
      const subSc = subBaseScale * 0.86;
      celebX = 212; celebY = 130;
      layers = `
        <ellipse cx="165" cy="176" rx="92" ry="11" fill="rgba(31,41,55,0.11)"/>
        <g transform="${place(152, 172, propSc)}">${propBg}${propDrawn.body}${propFx}</g>
        <ellipse cx="222" cy="178" rx="44" ry="8" fill="rgba(31,41,55,0.14)"/>
        <g class="ds-item-root${subShiver}" transform="${place(222, 174, subSc)}">${subBg}${subDrawn.body}${subFx}</g>`;
    } else if (rel === 'in') {
      const propSc = 1.05;
      const subSc = subBaseScale * 0.82;
      celebX = 190; celebY = 86;
      layers = `
        <ellipse cx="190" cy="178" rx="70" ry="10" fill="rgba(31,41,55,0.12)"/>
        <g transform="${place(190, 174, propSc)}">${propBg}${propDrawn.body}${propFx}</g>
        <g class="ds-item-root${subShiver}" transform="${place(190, 126, subSc)}">${subBg}${subDrawn.body}${subFx}</g>`;
    } else if (rel === 'on') {
      const propSc = 0.94;
      const subSc = subBaseScale * 0.88;
      celebX = 190; celebY = 86;
      layers = `
        <ellipse cx="190" cy="180" rx="76" ry="10" fill="rgba(31,41,55,0.12)"/>
        <g transform="${place(190, 178, propSc)}">${propBg}${propDrawn.body}${propFx}</g>
        <ellipse cx="190" cy="126" rx="36" ry="6" fill="rgba(31,41,55,0.12)"/>
        <g class="ds-item-root${subShiver}" transform="${place(190, 124, subSc)}">${subBg}${subDrawn.body}${subFx}</g>`;
    } else {
      const propSc = propSpec.size === 'tall' ? 1.05 : 0.92;
      const subSc = subBaseScale * 0.98;
      celebX = 252; celebY = 114;
      layers = `
        <ellipse cx="122" cy="174" rx="58" ry="9" fill="rgba(31,41,55,0.11)"/>
        <g transform="${place(122, 170, propSc)}">${propBg}${propDrawn.body}${propFx}</g>
        <ellipse cx="252" cy="176" rx="52" ry="9" fill="rgba(31,41,55,0.13)"/>
        <g class="ds-item-root${subShiver}" transform="${place(252, 172, subSc)}">${subBg}${subDrawn.body}${subFx}</g>`;
    }

    const sparkle = opts.celebrate ? stateOverlay('sparkling', celebX, celebY, 54, subSpec.item) : '';
    return `<svg class="ds-item-svg ds-comp-svg" viewBox="0 0 380 200" role="img" aria-label="${esc(scene.aria || 'scene')}">
      ${defs ? `<defs>${defs}</defs>` : ''}
      <rect x="0" y="160" width="380" height="40" rx="14" fill="#e9e0ce" opacity="0.55"/>
      <line x1="22" y1="176" x2="358" y2="176" stroke="#d4c7b0" stroke-width="2.5" stroke-linecap="round"/>
      ${layers}
      ${sparkle}
    </svg>`;
  }

  /* Render an expanded spatial scene (Stages 11–12): uses pre-baked 4:3 Nano Banana picture-book scenes! */
  function compositeSvg(scene, opts) {
    opts = opts || {};
    const pb = !opts.forceVector ? matchPictureBookScene(scene) : null;
    if (pb) {
      const fxState = pb.fx || (scene.subject && scene.subject.state) || '';
      const overlay = pbOverlaySvg(fxState, !!opts.celebrate, true);
      const celebCls = opts.celebrate ? ' is-celebrate' : '';
      const fallbackSvg = renderVectorCompositeSvg(scene, opts);
      return `<div class="ds-pb-frame ds-pb-scene${celebCls}">
        <img class="ds-pb-img" src="${PB_BASE}${pb.file}" alt="${esc(scene.aria || 'scene')}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('pb-fallback')">
        ${overlay}
        <div class="ds-pb-fallback" aria-hidden="true">${fallbackSvg}</div>
      </div>`;
    }
    return renderVectorCompositeSvg(scene, opts);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  /* Small visual clue icon for describing-word cloud cards (faded out on higher steps!) */
  function wordIcon(word) {
    const w = String(word || '').toLowerCase();
    if (COLOURS[w]) {
      return `<span class="swatch" style="background:${COLOURS[w].main};border-color:${COLOURS[w].dark}" aria-hidden="true"></span>`;
    }
    const MAP = {
      big: '🐘', bigger: '🐘', biggest: '🐘', enormous: '🐘',
      small: '🐭', smaller: '🐭', smallest: '🐭', tiny: '🐭',
      tall: '🦒', taller: '🦒', tallest: '🦒',
      short: '🍄', shorter: '🍄', shortest: '🍄',
      long: '🐍', longer: '🐍', longest: '🐍',
      round: '⚪', square: '⬜',
      spotty: '🔵', stripy: '🦓',
      wet: '💧', wetter: '💧', wettest: '🌊', soaked: '🌊', dry: '☀️',
      muddy: '🟤', clean: '✨', cleaner: '✨', cleanest: '🌟', shiny: '✨', sparkling: '🌟',
      full: '🥛', empty: '🫙',
      open: '📖', closed: '📕',
      hot: '♨️', hotter: '♨️', hottest: '🔥', steaming: '♨️',
      cold: '❄️', colder: '❄️', coldest: '🧊', freezing: '🧊',
      broken: '🩹', new: '✨',
      happy: '😊', delighted: '😄', sleepy: '😴',
      fast: '💨', faster: '💨', fastest: '⚡', speedy: '⚡', slow: '🐢', quiet: '🤫'
    };
    return MAP[w] ? `<span class="wic" aria-hidden="true">${MAP[w]}</span>` : '';
  }

  function castBadge(who) {
    const ART = window.SBArt;
    if (!ART) return '';
    return ART.faceIcon(who);
  }

  window.DSArt = {
    COLOURS,
    ITEMS,
    PB_ITEMS,
    PB_SCENES,
    cloudSvg,
    itemSvg,
    compositeSvg,
    wordIcon,
    castBadge
  };
})();
