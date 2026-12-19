/* Time Studio – Parametric animated SVG clock, Two-Lap 24h dial,
   live storybook window sky & baked Nano Banana scene engine (v2).
   Autism & SEND visual-first clock pedagogy:
   - Concrete One-Hand mode (Stages 1–2): ONLY the short chunky hour hand so a child
     who knows 1–12 succeeds immediately before a second hand ever appears.
   - Dual-coded hands: short chunky coral-amber HOUR hand with arrow tip vs long slender
     royal-blue MINUTE hand with round tip, fading cleanly to a classic black-hand clock.
   - Two-Lap 24-Hour Dial (Stage 14): inner 1–12 morning/midday ring + outer 13–23 & 00
     afternoon/night ring with a radial bridge showing "+12 after lunch".
   - Live 24-hour Storybook Window Sky that reacts continuously as hands are dragged.
   - Baked Nano Banana WebP scene cards with automatic animated SVG fallback (zero broken images). */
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

  function normHour24(h) {
    return ((Math.round(h) % 24) + 24) % 24;
  }

  function normMin(m) {
    return ((Math.round(m) % 60) + 60) % 60;
  }

  /* Two-Lap mapping:
     Lap 1 (01:00–12:59): h 1..12 -> h24 1..12 (morning & midday)
     Lap 2 (13:00–23:59 & 00:00–00:59): h 1..11 -> h24 13..23, h 12 -> h24 0 (afternoon, evening & midnight) */
  function lap12To24(h12, lap) {
    const h = normHour12(h12);
    if (lap === 2) return h === 12 ? 0 : h + 12;
    return h;
  }

  function hour24ToLap12(h24) {
    const x = normHour24(h24);
    if (x === 0) return { h: 12, lap: 2, ampm: 'am' };
    if (x < 12) return { h: x, lap: 1, ampm: 'am' };
    if (x === 12) return { h: 12, lap: 1, ampm: 'pm' };
    return { h: x - 12, lap: 2, ampm: 'pm' };
  }

  function periodForHour24(h24) {
    const x = normHour24(h24);
    if (x >= 5 && x < 7) return 'dawn';
    if (x >= 7 && x < 12) return 'morning';
    if (x >= 12 && x < 14) return 'midday';
    if (x >= 14 && x < 17) return 'afternoon';
    if (x >= 17 && x < 20) return 'evening';
    return 'night';
  }

  function periodLabel(period) {
    return {
      dawn: 'Early morning',
      morning: 'Morning',
      midday: 'Midday',
      afternoon: 'Afternoon',
      evening: 'Evening',
      night: 'Night'
    }[period] || 'Daytime';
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

  function format24(h24, m) {
    return `${pad2(normHour24(h24))}:${pad2(normMin(m))}`;
  }

  function formatDigital(h, m, opts) {
    opts = opts || {};
    const min = normMin(m);
    if (opts.use24) {
      return `${pad2(normHour24(h))}:${pad2(min)}`;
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

  function sectorPath(cx, cy, r, startDeg, sweepDeg) {
    const sweep = Math.max(0, Math.min(359.5, sweepDeg));
    if (sweep <= 0.5) return '';
    const a = pt(cx, cy, r, startDeg);
    const b = pt(cx, cy, r, startDeg + sweep);
    const large = sweep > 180 ? 1 : 0;
    return `M${cx},${cy} L${a.x.toFixed(1)},${a.y.toFixed(1)} A${r},${r} 0 ${large},1 ${b.x.toFixed(1)},${b.y.toFixed(1)} Z`;
  }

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
     MAIN CLOCK RENDERER (Supports One-Hand, Standard, and Two-Lap 24h)
     spec: { h, m, aria? }
     opts:
       oneHand: boolean (Stages 1–2: show ONLY short chunky hour hand)
       plain: boolean (true = classic black hands & neutral face, no colour coding)
       sector: 'none' | 'half' | 'qpast' | 'qto' | 'past' | 'to' | 'elapsed'
       elapsedMins: number (used when sector === 'elapsed')
       ring: 'none' | 'five-past' | 'five-to' | 'five-all' | 'quarters' | 'lap2'
       lap: 1 | 2 (used with ring === 'lap2' to highlight Lap 1 inner vs Lap 2 outer 13–23/00)
       haloHour: number | null (warm circle behind target/current hour numeral)
       nextArrow: boolean (curved/dashed ring on next hour for quarter-to / minutes-to)
       ghost: { h, m, oneHand? } | null (faint target guide hands)
       interactive: boolean (adds data-dial="1" + subtle tactile hand grip)
       celebrate: boolean (warm green rim + sparkles)
       pulseHand: 'hour' | 'min' | null
       sizeClass: string
     ===================================================================== */
  function clockSvg(spec, opts) {
    opts = opts || {};
    const h = normHour12(spec.h != null ? spec.h : 12);
    const m = normMin(spec.m != null ? spec.m : 0);
    const plain = !!opts.plain;
    const oneHand = !!opts.oneHand;
    const isLap2Ring = opts.ring === 'lap2';
    const lap = opts.lap === 2 ? 2 : 1;

    const vbSize = isLap2Ring ? 256 : 220;
    const cx = vbSize / 2;
    const cy = vbSize / 2;
    const R = isLap2Ring ? 82 : 86;

    const hourColor = plain ? '#1f2937' : '#d95d24';
    const minColor = plain ? '#1f2937' : '#2563eb';
    const rimStroke = opts.celebrate ? '#2f855a' : (isLap2Ring && lap === 2 ? '#4f46e5' : plain ? '#64748b' : '#c6b497');
    const rimOuter = opts.celebrate ? '#e6f6ec' : (isLap2Ring && lap === 2 ? '#eef2ff' : '#f2e9d8');

    // Mechanically true angles
    const minAngle = m * 6;
    const hourAngle = oneHand ? (h % 12) * 30 : (h % 12) * 30 + m * 0.5;

    // 1. Optional pastel sector shading
    let sectorHtml = '';
    if (!plain && !oneHand && opts.sector && opts.sector !== 'none') {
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

    // 2. Ticks (softer in oneHand mode so numbers 1–12 pop first)
    let ticksHtml = '';
    for (let i = 0; i < 60; i++) {
      const deg = i * 6;
      const major = i % 5 === 0;
      if (oneHand && !major) continue;
      const p1 = pt(cx, cy, major ? R - 10 : R - 5.5, deg);
      const p2 = pt(cx, cy, R - 2, deg);
      ticksHtml += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${major ? '#64748b' : '#cbd5e1'}" stroke-width="${major ? 2.6 : 1.25}" stroke-linecap="round"/>`;
    }

    // 3. Outer helper rings (5-minute rings OR Two-Lap 24-hour outer ring 13..23 & 00)
    let ringHtml = '';
    if (isLap2Ring) {
      const outerR = R + 24;
      ringHtml += `<circle cx="${cx}" cy="${cy}" r="${outerR + 13}" fill="${lap === 2 ? '#eef2ff' : '#f8f5ee'}" stroke="${lap === 2 ? '#818cf8' : '#dfd6c5'}" stroke-width="2"/>`;
      for (let i = 1; i <= 12; i++) {
        const deg = i * 30;
        const h24Num = i === 12 ? 0 : i + 12;
        const label24 = pad2(h24Num);
        const pOut = pt(cx, cy, outerR, deg);
        const pIn = pt(cx, cy, R - 22, deg);
        const isCurrent = (i === h);
        if (lap === 2 && isCurrent) {
          // Radial "+12" bridge line connecting inner hour numeral to active outer 24h numeral!
          ringHtml += `<line x1="${pIn.x.toFixed(1)}" y1="${pIn.y.toFixed(1)}" x2="${pOut.x.toFixed(1)}" y2="${pOut.y.toFixed(1)}" stroke="#4f46e5" stroke-width="2.5" stroke-dasharray="3.5 3" opacity="0.72"/>`;
          ringHtml += `<circle cx="${pOut.x.toFixed(1)}" cy="${pOut.y.toFixed(1)}" r="13" fill="#4338ca" stroke="#ffffff" stroke-width="2"/>
            <text x="${pOut.x.toFixed(1)}" y="${(pOut.y + 4.4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">${label24}</text>`;
        } else {
          ringHtml += `<text x="${pOut.x.toFixed(1)}" y="${(pOut.y + 4).toFixed(1)}" text-anchor="middle" font-size="11.2" font-weight="700" fill="${lap === 2 ? '#3730a3' : '#94a3b8'}" opacity="${lap === 2 ? '0.9' : '0.68'}">${label24}</text>`;
        }
      }
    } else if (!plain && !oneHand && opts.ring && opts.ring !== 'none') {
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

    // 4. Hour numerals (1–12)
    let numsHtml = '';
    const haloTarget = (!plain && opts.haloHour) ? normHour12(opts.haloHour) : (isLap2Ring ? h : null);
    const numFontSize = oneHand ? 18 : isLap2Ring ? 15.5 : 16.5;
    const numR = oneHand ? R - 24 : R - 23;
    for (let i = 1; i <= 12; i++) {
      const p = pt(cx, cy, numR, i * 30);
      const isHalo = haloTarget === i;
      if (isHalo) {
        const haloFill = (isLap2Ring && lap === 2) ? '#e0e7ff' : '#ffedd5';
        const haloStroke = (isLap2Ring && lap === 2) ? '#6366f1' : '#ea7b3c';
        numsHtml += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${oneHand ? 14 : 13}" fill="${haloFill}" stroke="${haloStroke}" stroke-width="2"/>`;
      }
      const txtCol = isHalo ? ((isLap2Ring && lap === 2) ? '#312e81' : '#9a3412') : '#1e293b';
      numsHtml += `<text x="${p.x.toFixed(1)}" y="${(p.y + 5.8).toFixed(1)}" text-anchor="middle" font-size="${numFontSize}" font-weight="700" fill="${txtCol}">${i}</text>`;
    }

    // 5. Optional "to the next hour" dashed cue
    let nextArrowHtml = '';
    if (!plain && !oneHand && opts.nextArrow && m > 30) {
      const nextH = normHour12(h + 1);
      const pNext = pt(cx, cy, numR, nextH * 30);
      nextArrowHtml = `<circle cx="${pNext.x.toFixed(1)}" cy="${pNext.y.toFixed(1)}" r="14" fill="none" stroke="#d95d24" stroke-width="2.4" stroke-dasharray="4 3"/>`;
    }

    // 6. Optional target ghost hands
    let ghostHtml = '';
    if (opts.ghost) {
      const gh = normHour12(opts.ghost.h);
      const gm = normMin(opts.ghost.m || 0);
      const gOne = !!(opts.ghost.oneHand || oneHand);
      const gMinA = gm * 6;
      const gHrA = gOne ? (gh % 12) * 30 : (gh % 12) * 30 + gm * 0.5;
      ghostHtml = `
        <g opacity="0.24" pointer-events="none">
          <g transform="rotate(${gHrA.toFixed(1)} ${cx} ${cy})">
            <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 44}" stroke="#d95d24" stroke-width="9.5" stroke-linecap="round"/>
          </g>
          ${gOne ? '' : `<g transform="rotate(${gMinA.toFixed(1)} ${cx} ${cy})">
            <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 66}" stroke="#2563eb" stroke-width="5.5" stroke-linecap="round"/>
          </g>`}
        </g>`;
    }

    // 7. Hands
    const hrTip = cy - (oneHand ? 46 : 44);
    const minTip = cy - (isLap2Ring ? 64 : 68);
    const hrCls = 'ts-hand ts-hour-hand' + (opts.pulseHand === 'hour' ? ' ts-hand-pulse' : '');
    const minCls = 'ts-hand ts-min-hand' + (opts.pulseHand === 'min' ? ' ts-hand-pulse' : '');
    const gripHr = opts.interactive
      ? `<circle cx="${cx}" cy="${hrTip - 1}" r="11" fill="${hourColor}" opacity="0.16"/>`
      : '';
    const gripMin = (opts.interactive && !oneHand)
      ? `<circle cx="${cx}" cy="${minTip}" r="10.5" fill="${minColor}" opacity="0.16"/>`
      : '';

    const hourHandSvg = `
      <g class="${hrCls}" style="transform:rotate(${hourAngle.toFixed(1)}deg);transform-origin:${cx}px ${cy}px">
        ${gripHr}
        <line x1="${cx}" y1="${cy + 9}" x2="${cx}" y2="${hrTip}" stroke="${hourColor}" stroke-width="${oneHand ? 10 : 8.5}" stroke-linecap="round"/>
        <polygon points="${cx},${hrTip - 10} ${cx - 7.5},${hrTip + 3} ${cx + 7.5},${hrTip + 3}" fill="${hourColor}"/>
      </g>`;

    const minHandSvg = oneHand ? '' : `
      <g class="${minCls}" style="transform:rotate(${minAngle.toFixed(1)}deg);transform-origin:${cx}px ${cy}px">
        ${gripMin}
        <line x1="${cx}" y1="${cy + 12}" x2="${cx}" y2="${minTip}" stroke="${minColor}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${minTip}" r="3.4" fill="${minColor}"/>
      </g>`;

    const capSvg = oneHand
      ? `<circle cx="${cx}" cy="${cy}" r="8" fill="#ffffff" stroke="${hourColor}" stroke-width="3.6"/>
         <circle cx="${cx}" cy="${cy}" r="3" fill="${hourColor}"/>`
      : `<circle cx="${cx}" cy="${cy}" r="7" fill="#ffffff" stroke="${hourColor}" stroke-width="3.4"/>
         <circle cx="${cx}" cy="${cy}" r="2.6" fill="${minColor}"/>`;

    const dialAttr = opts.interactive ? ' data-dial="1"' : '';
    const extraCls = (opts.sizeClass ? ' ' + opts.sizeClass : '') + (isLap2Ring ? ' is-lap2' : '');
    const aria = spec.aria || (oneHand ? `One-hand clock pointing to ${h}` : `Clock showing ${formatWords(h, m)}`);

    return `<svg class="ts-clock-svg${extraCls}" viewBox="0 0 ${vbSize} ${vbSize}" role="img" aria-label="${esc(aria)}"${dialAttr}>
      ${isLap2Ring ? ringHtml : ''}
      <circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="${rimOuter}" stroke="${rimStroke}" stroke-width="3.5"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="#fffdf8" stroke="#dfd6c5" stroke-width="2"/>
      ${sectorHtml}
      ${ticksHtml}
      ${isLap2Ring ? '' : ringHtml}
      ${nextArrowHtml}
      ${numsHtml}
      ${ghostHtml}
      ${hourHandSvg}
      ${minHandSvg}
      ${capSvg}
      ${opts.celebrate ? sparklesSvg(cx, cy, R + (isLap2Ring ? 30 : 12)) : ''}
    </svg>`;
  }

  /* =====================================================================
     DIGITAL CLOCK DISPLAY (12h & 24h)
     ===================================================================== */
  function digitalHtml(h, m, opts) {
    opts = opts || {};
    const min = normMin(m);
    const hrVal = opts.use24 ? pad2(normHour24(h)) : (opts.padHour ? pad2(normHour12(h)) : String(normHour12(h)));
    const minVal = pad2(min);
    const colCls = opts.plain ? 'is-plain' : (opts.use24 ? 'is-24h' : 'is-coded');
    const ap = opts.ampm ? `<span class="dig-ap">${esc(opts.ampm)}</span>` : '';
    return `<span class="dig-face ${colCls}"><span class="dig-h">${esc(hrVal)}</span><span class="dig-sep">:</span><span class="dig-m">${esc(minVal)}</span>${ap}</span>`;
  }

  /* =====================================================================
     LIVE STORYBOOK WINDOW SKY (Continuous 24-hour celestial backdrop)
     ===================================================================== */
  let skySeq = 0;

  function windowSkySvg(h24, m, opts) {
    opts = opts || {};
    const hr = normHour24(h24 != null ? h24 : 9);
    const min = normMin(m || 0);
    const t = hr + min / 60; // 0..24 continuous hours
    const period = opts.period || periodForHour24(hr);

    const palettes = {
      dawn:      { top: '#fcd5ce', bot: '#fef3c7', hill: '#7ab874', hill2: '#5f9c5b', text: '#5c2d16', isNight: false },
      morning:   { top: '#93d5f8', bot: '#fef6d8', hill: '#7ec472', hill2: '#64aa5b', text: '#1e3a5f', isNight: false },
      midday:    { top: '#74c4f4', bot: '#d8f1ff', hill: '#74bf68', hill2: '#59a650', text: '#0c4a6e', isNight: false },
      afternoon: { top: '#8cc7eb', bot: '#fde8a8', hill: '#83be6a', hill2: '#66a151', text: '#6b3410', isNight: false },
      evening:   { top: '#9982c9', bot: '#fdba8c', hill: '#597a5a', hill2: '#426045', text: '#31204f', isNight: false },
      night:     { top: '#172542', bot: '#2b3e67', hill: '#1f3a36', hill2: '#162b29', text: '#f8fafc', isNight: true }
    };
    const pal = palettes[period] || palettes.morning;
    const gid = 'tsw-' + (++skySeq);
    const cid = 'tswc-' + skySeq;

    // Celestial arc across window width (x: 36..244, y: 74 down to 24 apex)
    let orbHtml = '';
    if (pal.isNight) {
      // Moon progresses from 19:00 (left) -> 00:00 (apex) -> 05:00 (right)
      const nt = t >= 19 ? (t - 19) / 10 : (t + 5) / 10;
      const frac = Math.max(0.06, Math.min(0.94, nt));
      const mx = 36 + frac * 208;
      const my = 66 - Math.sin(frac * Math.PI) * 38;
      orbHtml = `
        <circle class="ts-twinkle" cx="56" cy="28" r="2" fill="#fef08a"/>
        <circle class="ts-twinkle" style="animation-delay:0.5s" cx="104" cy="22" r="2.5" fill="#fef9c3"/>
        <circle class="ts-twinkle" style="animation-delay:1.1s" cx="182" cy="25" r="2.2" fill="#fef08a"/>
        <circle class="ts-twinkle" style="animation-delay:1.6s" cx="228" cy="34" r="1.9" fill="#fef9c3"/>
        <circle class="ts-twinkle" style="animation-delay:0.8s" cx="145" cy="38" r="1.7" fill="#ffffff"/>
        <g class="ts-sky-float" transform="translate(${mx.toFixed(1)},${my.toFixed(1)})">
          <path d="M-4,-13 A13,13 0 1,0 11,6 A10,10 0 1,1 -4,-13 Z" fill="#fde68a"/>
        </g>`;
    } else {
      // Sun progresses from 05:30 (left) -> 12:30 (apex) -> 19:30 (right)
      const frac = Math.max(0.05, Math.min(0.95, (t - 5.5) / 14));
      const sx = 36 + frac * 208;
      const sy = 68 - Math.sin(frac * Math.PI) * 42;
      const scol = (period === 'dawn' || period === 'evening') ? '#fb923c' : '#facc15';
      const glow = (period === 'dawn' || period === 'evening') ? '#fed7aa' : '#fef08a';
      orbHtml = `
        <g transform="translate(${sx.toFixed(1)},${sy.toFixed(1)})">
          <circle cx="0" cy="0" r="20" fill="${glow}" opacity="0.45"/>
          <g class="ts-sun-spin">
            <circle cx="0" cy="0" r="12.5" fill="${scol}" stroke="#eab308" stroke-width="1.6"/>
            <g stroke="${scol}" stroke-width="2.4" stroke-linecap="round">
              <line x1="0" y1="-19" x2="0" y2="-16"/>
              <line x1="0" y1="16" x2="0" y2="19"/>
              <line x1="-19" y1="0" x2="-16" y2="0"/>
              <line x1="16" y1="0" x2="19" y2="0"/>
            </g>
          </g>
        </g>
        <g class="ts-cloud-drift" opacity="${period === 'evening' ? '0.68' : '0.86'}">
          <ellipse cx="78" cy="36" rx="18" ry="7.5" fill="#ffffff"/>
          <ellipse cx="68" cy="34" rx="10" ry="6.5" fill="#ffffff"/>
          <ellipse cx="89" cy="35" rx="9" ry="5.5" fill="#ffffff"/>
        </g>
        <g class="ts-cloud-drift" style="animation-delay:2.4s" opacity="0.72">
          <ellipse cx="212" cy="44" rx="15" ry="6.5" fill="#ffffff"/>
          <ellipse cx="204" cy="42" rx="8" ry="5.5" fill="#ffffff"/>
        </g>`;
    }

    const label = opts.label || periodLabel(period);
    const sub = opts.subLabel ? ` · ${opts.subLabel}` : '';
    const sillText = `${label}${sub}`;

    return `<svg class="ts-window-svg" viewBox="0 0 280 108" role="img" aria-label="${esc(sillText)}">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${pal.top}"/>
          <stop offset="100%" stop-color="${pal.bot}"/>
        </linearGradient>
        <clipPath id="${cid}">
          <rect x="8" y="6" width="264" height="82" rx="18"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${cid})">
        <rect x="8" y="6" width="264" height="82" fill="url(#${gid})"/>
        ${orbHtml}
        <path d="M8 74 Q82 58 156 72 T272 68 L272 88 L8 88 Z" fill="${pal.hill}"/>
        <path d="M8 82 Q70 72 140 80 T272 78 L272 88 L8 88 Z" fill="${pal.hill2}"/>
      </g>
      <rect x="8" y="6" width="264" height="82" rx="18" fill="none" stroke="#c9b496" stroke-width="3.5"/>
      <line x1="140" y1="6" x2="140" y2="88" stroke="#c9b496" stroke-width="2.2" opacity="0.45"/>
      <rect x="2" y="84" width="276" height="22" rx="8" fill="#efe4d0" stroke="#c9b496" stroke-width="2"/>
      <text x="140" y="99" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4a3928">${esc(sillText)}</text>
    </svg>`;
  }

  /* Legacy alias preserved for compatibility */
  function skyBannerSvg(period, iconEmoji, label) {
    const hMap = { dawn: 6, morning: 9, midday: 12, afternoon: 15, evening: 18, night: 21 };
    return windowSkySvg(hMap[period] != null ? hMap[period] : 9, 0, { period, label: (iconEmoji ? iconEmoji + ' ' : '') + (label || periodLabel(period)) });
  }

  /* =====================================================================
     NANO BANANA BAKED STORYBOOK SCENE RENDERER + ZERO-BROKEN-IMAGE FALLBACK
     ===================================================================== */
  let IMG_MANIFEST = null;
  const IMG_BASE = 'time/img/';

  function setImgManifest(map) {
    if (map && typeof map === 'object') {
      IMG_MANIFEST = map.items ? map.items : map;
    }
  }

  function imgUrl(key) {
    if (!key) return '';
    if (IMG_MANIFEST && IMG_MANIFEST[key]) return IMG_BASE + IMG_MANIFEST[key];
    // Deterministic slug fallback while manifest loads
    const slug = String(key).replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    return IMG_BASE + slug + '.webp';
  }

  // Silently fetch manifest on boot so baked WebP scenes appear seamlessly
  if (typeof fetch === 'function') {
    fetch(IMG_BASE + 'manifest.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data) setImgManifest(data); })
      .catch(() => {});
  }

  /* Render a warm storybook scene card with baked Nano Banana WebP artwork
     and an automatic animated window-sky SVG fallback if offline or missing. */
  function sceneCardHtml(imgKey, spec) {
    spec = spec || {};
    const url = imgKey ? imgUrl(imgKey) : '';
    const period = spec.period || periodForHour24(spec.h24 != null ? spec.h24 : 9);
    const caption = spec.caption || '';
    const alt = spec.alt || caption || periodLabel(period);
    const h24 = spec.h24 != null ? spec.h24 : ({ dawn: 6, morning: 9, midday: 12, afternoon: 15, evening: 18, night: 21 }[period] || 9);
    const fallback = `
      <div class="ts-pb-fallback">
        ${windowSkySvg(h24, spec.m || 0, { period, label: spec.short || periodLabel(period) })}
        ${spec.buddyId ? `<svg id="${esc(spec.buddyId)}" class="routine-buddy" aria-hidden="true"></svg>` : ''}
      </div>`;

    if (!url) {
      return `<div class="ts-pb-frame pb-fallback${spec.celebrate ? ' is-won' : ''}">
        ${fallback}
        ${caption ? `<div class="ts-pb-cap">${esc(caption)}</div>` : ''}
      </div>`;
    }

    return `<div class="ts-pb-frame${spec.celebrate ? ' is-won' : ''}">
      <div class="ts-pb-art">
        <img class="ts-pb-img" src="${esc(url)}" alt="${esc(alt)}" decoding="async" referrerpolicy="no-referrer"
          onerror="var f=this.closest('.ts-pb-frame');if(f)f.classList.add('pb-fallback');">
        ${fallback}
      </div>
      ${caption ? `<div class="ts-pb-cap">${esc(caption)}</div>` : ''}
    </div>`;
  }

  window.TSArt = {
    pad2,
    normHour12,
    normHour24,
    normMin,
    lap12To24,
    hour24ToLap12,
    periodForHour24,
    periodLabel,
    formatWords,
    format24,
    formatDigital,
    clockSvg,
    digitalHtml,
    windowSkySvg,
    skyBannerSvg,
    setImgManifest,
    imgUrl,
    sceneCardHtml
  };
})();
