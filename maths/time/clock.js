/* Time Studio – Parametric animated SVG clock, digital display & sky backdrop engine (v1).
   Autism & SEND visual-first clock pedagogy:
   - Distinct, unmistakable hands: short chunky coral-amber HOUR hand, long slender royal-blue MINUTE hand
     on scaffolded steps, smoothly fading to a classic plain black-hand classroom clock as help decreases.
   - Mechanically true hour-hand progression: angle = (h % 12) * 30 + m * 0.5.
   - Pastel pie sectors for half past, quarter past, quarter to, minutes past/to, and elapsed time sweeps.
   - Interactive clock face supports direct tap/drag on the dial + big +/- controls.
   - Respects prefers-reduced-motion; pure SVG with zero external dependencies. */
(function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function pad2(n) {
    return String(Math.floor(Math.abs(n))).padStart(2, '0');
  }

  function normHour12(h) {
    const r = ((Math.round(h) % 12) + 12) % 12;
    return r === 0 ? 12 : r;
  }

  function normMin(m) {
    return ((Math.round(m) % 60) + 60) % 60;
  }

  /* Exact British English spoken & written time phrases */
  function formatWords(h, m) {
    const hr = normHour12(h);
    const min = normMin(m);
    const nextHr = normHour12(hr + 1);
    if (min === 0) return `${hr} o’clock`;
    if (min === 15) return `quarter past ${hr}`;
    if (min === 30) return `half past ${hr}`;
    if (min === 45) return `quarter to ${nextHr}`;
    if (min < 30) return `${min} past ${hr}`;
    return `${60 - min} to ${nextHr}`;
  }

  function formatDigital(h, m, opts) {
    opts = opts || {};
    const min = normMin(m);
    if (opts.use24) {
      const h24 = ((Math.round(h) % 24) + 24) % 24;
      return `${pad2(h24)}:${pad2(min)}`;
    }
    const hr = normHour12(h);
    const base = `${opts.padHour ? pad2(hr) : hr}:${pad2(min)}`;
    return opts.ampm ? `${base} ${opts.ampm}` : base;
  }

  /* Polar coordinate helper (0 deg = 12 o'clock, clockwise) */
  function pt(cx, cy, r, deg) {
    const rad = (deg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  /* SVG pie wedge path from startDeg clockwise by sweepDeg */
  function sectorPath(cx, cy, r, startDeg, sweepDeg) {
    const sweep = Math.max(0, Math.min(359.5, sweepDeg));
    if (sweep <= 0.5) return '';
    const a = pt(cx, cy, r, startDeg);
    const b = pt(cx, cy, r, startDeg + sweep);
    const large = sweep > 180 ? 1 : 0;
    return `M${cx},${cy} L${a.x.toFixed(1)},${a.y.toFixed(1)} A${r},${r} 0 ${large},1 ${b.x.toFixed(1)},${b.y.toFixed(1)} Z`;
  }

  /* SVG arc path along radius r from startDeg clockwise by sweepDeg */
  function arcPath(cx, cy, r, startDeg, sweepDeg) {
    const sweep = Math.max(0, Math.min(359.5, sweepDeg));
    if (sweep <= 0.5) return '';
    const a = pt(cx, cy, r, startDeg);
    const b = pt(cx, cy, r, startDeg + sweep);
    const large = sweep > 180 ? 1 : 0;
    return `M${a.x.toFixed(1)},${a.y.toFixed(1)} A${r},${r} 0 ${large},1 ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
  }

  function sparklesSvg(cx, cy, r) {
    const pts = [
      pt(cx, cy, r, 35),
      pt(cx, cy, r, 145),
      pt(cx, cy, r, 220),
      pt(cx, cy, r, 320)
    ];
    return pts.map((p, i) => `
      <g class="ts-twinkle" style="animation-delay:${(i * 0.35).toFixed(2)}s" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})">
        <path d="M0,-9 L2.4,-2.4 L9,0 L2.4,2.4 L0,9 L-2.4,2.4 L-9,0 L-2.4,-2.4 Z" fill="#f5b82e" stroke="#b97b04" stroke-width="1"/>
      </g>`).join('');
  }

  /* =====================================================================
     MAIN CLOCK RENDERER
     spec: { h, m, aria? }
     opts:
       plain: boolean (true = classic black hands & neutral face, no colour coding)
       sector: 'none' | 'half' | 'qpast' | 'qto' | 'past' | 'to' | 'elapsed'
       elapsedMins: number (used when sector === 'elapsed', sweeps clockwise from m)
       ring: 'none' | 'five-past' | 'five-to' | 'five-all' | 'quarters'
       haloHour: number | null (soft warm circle behind the target hour numeral)
       nextArrow: boolean (subtle curved arrow toward next hour for quarter-to / minutes-to)
       ghost: { h, m } | null (faded target hands for Stage 4 Step 1 scaffold)
       interactive: boolean (adds clean accessible dial markers for click/drag setting)
       celebrate: boolean (warm green ring + subtle sparkles)
       pulseHand: 'hour' | 'min' | null (gentle idle highlight)
       sizeClass: string
     ===================================================================== */
  function clockSvg(spec, opts) {
    opts = opts || {};
    const h = normHour12(spec.h != null ? spec.h : 12);
    const m = normMin(spec.m != null ? spec.m : 0);
    const plain = !!opts.plain;
    const cx = 110, cy = 110, R = 86;

    const hourColor = plain ? '#1f2937' : '#d95d24';
    const minColor = plain ? '#1f2937' : '#2563eb';
    const rimStroke = opts.celebrate ? '#2f855a' : plain ? '#64748b' : '#c8b99e';
    const rimOuter = opts.celebrate ? '#e6f6ec' : '#efe7d8';

    // Mechanically true angles
    const minAngle = m * 6;
    const hourAngle = (h % 12) * 30 + m * 0.5;

    // 1. Optional pastel sector shading (never shown on plain clocks unless explicitly requested)
    let sectorHtml = '';
    if (!plain && opts.sector && opts.sector !== 'none') {
      if (opts.sector === 'half' && m === 30) {
        sectorHtml = `<path d="${sectorPath(cx, cy, R - 5, 0, 180)}" fill="#dbeafe" opacity="0.72"/>`;
      } else if (opts.sector === 'qpast' && m === 15) {
        sectorHtml = `<path d="${sectorPath(cx, cy, R - 5, 0, 90)}" fill="#dbeafe" opacity="0.78"/>`;
      } else if (opts.sector === 'qto' && m === 45) {
        sectorHtml = `<path d="${sectorPath(cx, cy, R - 5, 270, 90)}" fill="#ffedd5" opacity="0.82"/>`;
      } else if (opts.sector === 'past' && m > 0 && m <= 30) {
        sectorHtml = `<path d="${sectorPath(cx, cy, R - 5, 0, m * 6)}" fill="#dbeafe" opacity="0.72"/>`;
      } else if (opts.sector === 'to' && m > 30) {
        sectorHtml = `<path d="${sectorPath(cx, cy, R - 5, m * 6, (60 - m) * 6)}" fill="#ffedd5" opacity="0.78"/>`;
      } else if (opts.sector === 'elapsed' && opts.elapsedMins > 0) {
        const sweep = Math.min(359, opts.elapsedMins * 6);
        sectorHtml = `<path d="${sectorPath(cx, cy, R - 5, minAngle, sweep)}" fill="#dcfce7" opacity="0.8"/>
          <path d="${arcPath(cx, cy, R - 10, minAngle, sweep)}" fill="none" stroke="#16a34a" stroke-width="3.5" stroke-dasharray="6 4" stroke-linecap="round"/>`;
      }
    }

    // 2. Minute ticks (60 crisp ticks; 5-minute ticks bold)
    let ticksHtml = '';
    for (let i = 0; i < 60; i++) {
      const deg = i * 6;
      const major = i % 5 === 0;
      const p1 = pt(cx, cy, major ? R - 11 : R - 6, deg);
      const p2 = pt(cx, cy, R - 2, deg);
      ticksHtml += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${major ? '#475569' : '#cbd5e1'}" stroke-width="${major ? 2.6 : 1.3}" stroke-linecap="round"/>`;
    }

    // 3. Outer 5-minute helper ring (faded away on higher steps!)
    let ringHtml = '';
    if (!plain && opts.ring && opts.ring !== 'none') {
      const rr = R + 13;
      if (opts.ring === 'five-past' || opts.ring === 'five-all') {
        const maxI = opts.ring === 'five-past' ? 6 : 11;
        for (let i = 1; i <= maxI; i++) {
          const mins = i * 5;
          const p = pt(cx, cy, rr, i * 30);
          const lit = m === mins;
          ringHtml += lit
            ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10.5" fill="#2563eb"/>
               <text x="${p.x.toFixed(1)}" y="${(p.y + 3.8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${mins}</text>`
            : `<text x="${p.x.toFixed(1)}" y="${(p.y + 3.6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#2563eb" opacity="0.82">${mins}</text>`;
        }
      } else if (opts.ring === 'five-to') {
        for (let i = 7; i <= 11; i++) {
          const toMins = (12 - i) * 5;
          const p = pt(cx, cy, rr, i * 30);
          const lit = m === i * 5;
          ringHtml += lit
            ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="11" fill="#d95d24"/>
               <text x="${p.x.toFixed(1)}" y="${(p.y + 3.8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">${toMins}</text>`
            : `<text x="${p.x.toFixed(1)}" y="${(p.y + 3.6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#c2521d" opacity="0.85">${toMins}</text>`;
        }
      } else if (opts.ring === 'quarters') {
        const labels = [
          { deg: 0, txt: ':00', col: '#475569' },
          { deg: 90, txt: ':15', col: '#2563eb' },
          { deg: 180, txt: ':30', col: '#2563eb' },
          { deg: 270, txt: ':45', col: '#c2521d' }
        ];
        labels.forEach((l) => {
          const p = pt(cx, cy, rr + 1, l.deg);
          ringHtml += `<text x="${p.x.toFixed(1)}" y="${(p.y + 3.6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${l.col}">${l.txt}</text>`;
        });
      }
    }

    // 4. Hour numerals (1–12) with optional warm halo on the active hour
    let numsHtml = '';
    const haloTarget = !plain && opts.haloHour ? normHour12(opts.haloHour) : null;
    for (let i = 1; i <= 12; i++) {
      const p = pt(cx, cy, R - 23, i * 30);
      const isHalo = haloTarget === i;
      if (isHalo) {
        numsHtml += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="13" fill="#ffedd5" stroke="#ea7b3c" stroke-width="2"/>`;
      }
      numsHtml += `<text x="${p.x.toFixed(1)}" y="${(p.y + 5.8).toFixed(1)}" text-anchor="middle" font-size="16.5" font-weight="700" fill="${isHalo ? '#9a3412' : '#1e293b'}">${i}</text>`;
    }

    // 5. Optional gentle "to the next hour" arc cue for Stage 6 / Stage 8
    let nextArrowHtml = '';
    if (!plain && opts.nextArrow && m > 30) {
      const nextH = normHour12(h + 1);
      const pNext = pt(cx, cy, R - 23, nextH * 30);
      nextArrowHtml = `<circle cx="${pNext.x.toFixed(1)}" cy="${pNext.y.toFixed(1)}" r="14" fill="none" stroke="#d95d24" stroke-width="2.4" stroke-dasharray="4 3"/>`;
    }

    // 6. Optional target ghost hands (Stage 4 Step 1 scaffold so beginner sees where to aim)
    let ghostHtml = '';
    if (opts.ghost) {
      const gh = normHour12(opts.ghost.h);
      const gm = normMin(opts.ghost.m);
      const gMinA = gm * 6;
      const gHrA = (gh % 12) * 30 + gm * 0.5;
      ghostHtml = `
        <g opacity="0.24" pointer-events="none">
          <g transform="rotate(${gHrA.toFixed(1)} ${cx} ${cy})">
            <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 44}" stroke="#d95d24" stroke-width="9" stroke-linecap="round"/>
          </g>
          <g transform="rotate(${gMinA.toFixed(1)} ${cx} ${cy})">
            <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 68}" stroke="#2563eb" stroke-width="5.5" stroke-linecap="round"/>
          </g>
        </g>`;
    }

    // 7. Hands (Hour: chunky shorter with rounded arrow tip; Minute: longer slender blue/dark)
    const hrTip = cy - 45;
    const minTip = cy - 69;
    const hrCls = 'ts-hand ts-hour-hand' + (opts.pulseHand === 'hour' ? ' ts-hand-pulse' : '');
    const minCls = 'ts-hand ts-min-hand' + (opts.pulseHand === 'min' ? ' ts-hand-pulse' : '');
    const handsHtml = `
      <g class="${hrCls}" style="transform:rotate(${hourAngle.toFixed(1)}deg);transform-origin:${cx}px ${cy}px">
        <line x1="${cx}" y1="${cy + 9}" x2="${cx}" y2="${hrTip}" stroke="${hourColor}" stroke-width="8.5" stroke-linecap="round"/>
        <polygon points="${cx},${hrTip - 9} ${cx - 6.5},${hrTip + 3} ${cx + 6.5},${hrTip + 3}" fill="${hourColor}"/>
      </g>
      <g class="${minCls}" style="transform:rotate(${minAngle.toFixed(1)}deg);transform-origin:${cx}px ${cy}px">
        <line x1="${cx}" y1="${cy + 12}" x2="${cx}" y2="${minTip}" stroke="${minColor}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${minTip}" r="3.2" fill="${minColor}"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="7" fill="#ffffff" stroke="${hourColor}" stroke-width="3.4"/>
      <circle cx="${cx}" cy="${cy}" r="2.6" fill="${minColor}"/>`;

    // 8. Interactive dial hit attribute
    const dialAttr = opts.interactive ? ' data-dial="1"' : '';
    const extraCls = opts.sizeClass ? ' ' + opts.sizeClass : '';
    const aria = spec.aria || `Clock showing ${formatWords(h, m)}`;

    return `<svg class="ts-clock-svg${extraCls}" viewBox="0 0 220 220" role="img" aria-label="${esc(aria)}"${dialAttr}>
      <circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="${rimOuter}" stroke="${rimStroke}" stroke-width="3.5"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="#ffffff" stroke="#e2d9c8" stroke-width="2"/>
      ${sectorHtml}
      ${ticksHtml}
      ${ringHtml}
      ${nextArrowHtml}
      ${numsHtml}
      ${ghostHtml}
      ${handsHtml}
      ${opts.celebrate ? sparklesSvg(cx, cy, R + 12) : ''}
    </svg>`;
  }

  /* =====================================================================
     DIGITAL CLOCK DISPLAY (Stage 9, 11, 12)
     ===================================================================== */
  function digitalHtml(h, m, opts) {
    opts = opts || {};
    const min = normMin(m);
    const hrVal = opts.use24 ? pad2(((Math.round(h) % 24) + 24) % 24) : (opts.padHour ? pad2(normHour12(h)) : String(normHour12(h)));
    const minVal = pad2(min);
    const colCls = opts.plain ? 'is-plain' : 'is-coded';
    const ap = opts.ampm ? `<span class="dig-ap">${esc(opts.ampm)}</span>` : '';
    return `<span class="dig-face ${colCls}"><span class="dig-h">${esc(hrVal)}</span><span class="dig-sep">:</span><span class="dig-m">${esc(minVal)}</span>${ap}</span>`;
  }

  /* =====================================================================
     CALM ANIMATED SKY BACKDROP (Start Showcase & Stage 11 Routines)
     period: 'morning' | 'midday' | 'afternoon' | 'evening' | 'night'
     ===================================================================== */
  function skyBannerSvg(period, iconEmoji, label) {
    const P = {
      morning:   { bg1: '#fef3c7', bg2: '#bae6fd', orb: 'sun-low',  ink: '#7c2d12', tag: 'Morning' },
      midday:    { bg1: '#bae6fd', bg2: '#e0f2fe', orb: 'sun-high', ink: '#0c4a6e', tag: 'Midday' },
      afternoon: { bg1: '#fde68a', bg2: '#dbeafe', orb: 'sun-mid',  ink: '#78350f', tag: 'Afternoon' },
      evening:   { bg1: '#fed7aa', bg2: '#c7d2fe', orb: 'sunset',   ink: '#4338ca', tag: 'Evening' },
      night:     { bg1: '#1e293b', bg2: '#334155', orb: 'moon',     ink: '#f8fafc', tag: 'Night' }
    }[period] || { bg1: '#e0f2fe', bg2: '#f8fafc', orb: 'sun-high', ink: '#0f172a', tag: '' };

    const gid = 'sky-' + period + '-' + Math.floor(Math.random() * 10000);
    let celestial = '';
    if (P.orb === 'moon') {
      celestial = `
        <g class="ts-sky-float">
          <path d="M58 28 A16 16 0 1 0 74 48 A12 12 0 1 1 58 28 Z" fill="#fde68a"/>
        </g>
        <circle class="ts-twinkle" cx="110" cy="24" r="2.2" fill="#fef08a"/>
        <circle class="ts-twinkle" style="animation-delay:0.6s" cx="148" cy="36" r="2.6" fill="#fef08a"/>
        <circle class="ts-twinkle" style="animation-delay:1.2s" cx="182" cy="22" r="2" fill="#fef08a"/>`;
    } else {
      const sy = P.orb === 'sun-high' ? 30 : P.orb === 'sun-mid' ? 42 : 58;
      const sx = P.orb === 'sun-low' ? 54 : P.orb === 'sunset' ? 168 : 110;
      const scol = P.orb === 'sunset' ? '#fb923c' : '#facc15';
      celestial = `
        <g class="ts-sun-spin" style="transform-origin:${sx}px ${sy}px">
          <circle cx="${sx}" cy="${sy}" r="15" fill="${scol}" stroke="#eab308" stroke-width="2"/>
          <g stroke="${scol}" stroke-width="2.6" stroke-linecap="round">
            <line x1="${sx}" y1="${sy - 23}" x2="${sx}" y2="${sy - 19}"/>
            <line x1="${sx}" y1="${sy + 19}" x2="${sx}" y2="${sy + 23}"/>
            <line x1="${sx - 23}" y1="${sy}" x2="${sx - 19}" y2="${sy}"/>
            <line x1="${sx + 19}" y1="${sy}" x2="${sx + 23}" y2="${sy}"/>
          </g>
        </g>
        <g class="ts-cloud-drift" opacity="0.82">
          <ellipse cx="164" cy="36" rx="18" ry="8" fill="#ffffff"/>
          <ellipse cx="154" cy="34" rx="10" ry="7" fill="#ffffff"/>
          <ellipse cx="174" cy="35" rx="9" ry="6" fill="#ffffff"/>
        </g>`;
    }

    return `<svg class="ts-sky-svg" viewBox="0 0 220 96" role="img" aria-label="${esc(label || P.tag)}">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${P.bg1}"/>
          <stop offset="100%" stop-color="${P.bg2}"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="96" rx="16" fill="url(#${gid})"/>
      ${celestial}
      <path d="M0 78 Q55 68 110 76 T220 74 L220 96 L0 96 Z" fill="${period === 'night' ? '#1e3a2f' : '#86c57a'}" opacity="0.85"/>
      ${iconEmoji ? `<text x="26" y="84" font-size="24">${esc(iconEmoji)}</text>` : ''}
      <text x="112" y="85" text-anchor="middle" font-size="14" font-weight="700" fill="${period === 'night' ? '#f8fafc' : '#1e293b'}">${esc(label || P.tag)}</text>
    </svg>`;
  }

  window.TSArt = {
    pad2,
    normHour12,
    normMin,
    formatWords,
    formatDigital,
    clockSvg,
    digitalHtml,
    skyBannerSvg
  };
})();
