/* Sentence Studio – the cast and the scene engine (17 Nov 2026).
   One small cast is drawn once and reused in every scene: Leo, Maya and Milo the cat.
   Each is a jointed SVG puppet; an "action" is a few lines that move the joints over time
   (jump, wave, eat, read…), so a new scene is just: a background + who + what they are doing + a prop.
   One animation loop drives everything; calm on purpose (one main thing moves, few particles).
   things.js adds the props, creatures and backgrounds. SBArt.setSpeed(0.02) is for the automatic tests. */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let SPEED = 1;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => k * k * (3 - 2 * k);
  const S01 = (x) => 0.5 + 0.5 * Math.sin(x);               // 0..1 wave
  const cyc = (t, T) => ((t % T) + T) % T / T;               // 0..1 position in a cycle of T seconds
  const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));   // 0→1→0 between a and b

  /* ===================================================================
     SOUNDS – soft, made with Web Audio (no files)
     =================================================================== */
  let actx = null, master = null, noiseBuf = null, soundCheck = () => true;
  function ac() {
    if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); master = actx.createGain(); master.gain.value = 0.85; master.connect(actx.destination); }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function osc(type, f0, f1, t, dur, vol) {
    const c = ac(), now = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, now);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + Math.min(0.03, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(master); o.start(now); o.stop(now + dur + 0.05);
  }
  function noise(t, dur, vol, ftype, f0, f1, q) {
    const c = ac(), now = c.currentTime + t;
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = ftype || 'lowpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0 || 1000, now); if (f1) f.frequency.exponentialRampToValueAtTime(f1, now + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + Math.min(0.05, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(now); s.stop(now + dur + 0.05);
  }
  const SND = {
    pop() { osc('sine', 520, 880, 0, 0.12, 0.1); },
    place(n) { const f = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319][Math.min(9, n || 0)]; osc('triangle', f, 0, 0, 0.18, 0.07); osc('sine', f * 2, 0, 0.02, 0.12, 0.02); },
    dot() { osc('sine', 880, 1320, 0, 0.1, 0.08); osc('sine', 1320, 0, 0.1, 0.22, 0.05); },
    soft() { osc('sine', 300, 250, 0, 0.16, 0.06); },
    magic() { [523, 659, 784, 1047, 1319].forEach((f, i) => osc('sine', f, 0, i * 0.08, 0.36, 0.045)); },
    sparkle() { [1047, 1319, 1568, 2093].forEach((f, i) => osc('sine', f, 0, i * 0.07, 0.28, 0.04)); },
    whoosh() { noise(0, 0.6, 0.08, 'bandpass', 300, 2400, 1.4); },
    boing() { osc('sine', 200, 560, 0, 0.2, 0.08); },
    splash() { noise(0, 0.4, 0.1, 'bandpass', 900, 280, 0.8); },
    fix() { osc('triangle', 660, 990, 0, 0.16, 0.07); osc('sine', 1320, 0, 0.14, 0.25, 0.04); },
    yay() { [523, 659, 784].forEach((f, i) => osc('triangle', f, 0, i * 0.09, 0.3, 0.05)); osc('triangle', 1047, 0, 0.3, 0.5, 0.05); }
  };
  function sound(name, arg) { if (!soundCheck()) return; try { if (SND[name]) SND[name](arg); } catch (e) {} }

  /* ===================================================================
     LOOKS – the three characters (change colours here)
     =================================================================== */
  const LOOKS = {
    leo: { skin: '#f4c9a6', skinD: '#e2ae88', cheek: '#f29a8a', hair: '#6b4226', hairL: '#8a5a37', shirt: '#e0795f', shirtD: '#c8634a', pants: '#3d5a80', pantsD: '#304a6b', lower: 'skin', shoe: '#2f3e52', sole: '#e9eef3', brow: '#5a361e' },
    maya: { skin: '#b97f58', skinD: '#a36c47', cheek: '#d9705a', hair: '#2a1b17', hairL: '#3d2a24', shirt: '#2a9d8f', shirtD: '#23867a', pants: '#6d597a', pantsD: '#5a4866', lower: 'pants', shoe: '#e0795f', sole: '#fbe4dc', brow: '#22140f', ties: '#f2b134' }
  };
  const CAT = { fur: '#f0a04b', furD: '#d07a2a', furDD: '#b8661f', belly: '#fde3c8', nose: '#f28482', eye: '#3a4a2a', ink: '#4a2511' };

  /* ===================================================================
     THE KID PUPPET (front view). Feet at (0,0); about 190 units tall.
     Actions (below) give joint angles over time. Every frame the arms and legs are drawn as smooth
     curves that bend through the elbows and knees ("rubber hose"), the face eases between
     expressions (eyes, brows, a mouth whose shape is worked out each frame) and the hair follows
     the head on a spring – so every movement flows.
     Joints: hipL/knL hipR/knR, shL/elL shR/elR, neck, body (bx, by, br, sy).
     tn (0..1) turns the kid to the side, to face right (use flip to face left): walking, running, digging. hs: size of the hands.
     L and R mean the left and right of the SCREEN. Positive angle = clockwise; 0 = hanging down.
     =================================================================== */
  const D2R = Math.PI / 180;
  const ARM = { sx: 23, sy: -103, up: 24, fore: 22, w: 11.5 };
  const LEG = { hx: 10, hy: -60, th: 28, sh: 26, w: 13.5 };
  const FACE_TURN = 11;   // how far the face slides across the head when a kid is turned to the side
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  function bend(px, py, a1, l1, a2, l2) {
    const r1 = a1 * D2R, r2 = (a1 + a2) * D2R;
    const ex = px - Math.sin(r1) * l1, ey = py + Math.cos(r1) * l1;
    const wx = ex - Math.sin(r2) * l2, wy = ey + Math.cos(r2) * l2;
    return { px, py, ex, ey, wx, wy, cx: 2 * ex - (px + wx) / 2, cy: 2 * ey - (py + wy) / 2, ang: a1 + a2 };
  }
  const curveD = (b) => `M${f1(b.px)} ${f1(b.py)}Q${f1(b.cx)} ${f1(b.cy)} ${f1(b.wx)} ${f1(b.wy)}`;
  function partD(b, t0, t1) {            // the piece of the limb's curve between t0 and t1
    const P = (t) => { const u = 1 - t; return [u * u * b.px + 2 * u * t * b.cx + t * t * b.wx, u * u * b.py + 2 * u * t * b.cy + t * t * b.wy]; };
    const p0 = P(t0), p1 = P(t1), k = (t1 - t0) / 2;
    const d0 = [2 * (1 - t0) * (b.cx - b.px) + 2 * t0 * (b.wx - b.cx), 2 * (1 - t0) * (b.cy - b.py) + 2 * t0 * (b.wy - b.cy)];
    return `M${f1(p0[0])} ${f1(p0[1])}Q${f1(p0[0] + d0[0] * k)} ${f1(p0[1] + d0[1] * k)} ${f1(p1[0])} ${f1(p1[1])}`;
  }
  /* The mouth is drawn from three numbers: width, smile (−1 sad … 1 happy) and open (0 … 1). */
  function mouthD(w, s, o) {
    const cy = -s * 2.2, up = cy + s * 3.2 - o * 3, lo = cy + s * 6 + o * 15;
    return `M${f1(-w)} ${f1(cy)}Q0 ${f1(up)} ${f1(w)} ${f1(cy)}Q0 ${f1(lo)} ${f1(-w)} ${f1(cy)}Z`;
  }
  const MOUTH = {
    smile: { w: 8, s: 1, o: 0 }, grin: { w: 10, s: 1, o: 0.5 }, open: { w: 6.5, s: 0.3, o: 0.75 }, talk: { w: 6, s: 0.4, o: 0.4 },
    oh: { w: 3.8, s: 0, o: 0.6 }, wide: { w: 7.5, s: 0, o: 1.1 }, blow: { w: 3, s: 0, o: 0.3, x: 3 }, chew: { w: 6, s: 0.6, o: 0.05 },
    flat: { w: 6, s: 0, o: 0 }, sleep: { w: 4, s: 0.6, o: 0 }, brush: { w: 9, s: 0.9, o: 0.4 }, sad: { w: 7, s: -0.8, o: 0 }, sing: { w: 7.5, s: 0.1, o: 1 }, yawn: { w: 9.5, s: 0, o: 1.35 }, big: { w: 11.5, s: 1, o: 1.05 }, laugh: { w: 9, s: 1, o: 0.85 }
  };
  const EYES = {
    open: { lid: 0, sq: 0, brow: 0 }, happy: { lid: 0, sq: 1, brow: 0.5 }, closed: { lid: 1, sq: 0, brow: -0.3 }, squeeze: { lid: 0.92, sq: 0.25, brow: -0.8 },
    surprised: { lid: 0, sq: 0, brow: 1.2 }, sleepy: { lid: 0.55, sq: 0, brow: -0.4 }, focus: { lid: 0.18, sq: 0, brow: -0.5 }
  };

  function kidHead(name) {
    const k = LOOKS[name];
    const eye = (x) => `<g transform="translate(${x},0)">
        <g data-k="eye"><ellipse rx="4.8" ry="5.6" fill="#2b2220"/><circle cx="-1.5" cy="-2.1" r="1.8" fill="#fff"/><circle cx="1.7" cy="1.9" r=".9" fill="#fff" opacity=".75"/></g>
        <path data-k="happy" d="M-5.2 1.2 Q0 -6 5.2 1.2" fill="none" stroke="#2b2220" stroke-width="2.8" stroke-linecap="round" opacity="0"/>
        <path data-k="shut" d="M-5.2 -1 Q0 4 5.2 -1" fill="none" stroke="#2b2220" stroke-width="2.6" stroke-linecap="round" opacity="0"/>
      </g>`;
    const puffs = name === 'maya'
      ? `<g data-k="puffL"><circle cx="-29" cy="-27" r="15" fill="${k.hair}"/><circle cx="-33" cy="-31" r="5" fill="${k.hairL}" opacity=".6"/></g>
         <g data-k="puffR"><circle cx="29" cy="-27" r="15" fill="${k.hair}"/><circle cx="25" cy="-31" r="5" fill="${k.hairL}" opacity=".6"/></g>` : '';
    const front = name === 'maya'
      ? `<path d="M-33 -4 C-33 -33 33 -33 33 -4 C24 -19 8 -22 0 -16 C-8 -22 -24 -19 -33 -4Z" fill="${k.hair}"/>
         <path d="M-22 -24 C-14 -29 -4 -30 4 -28" fill="none" stroke="${k.hairL}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>
         <g data-k="tieL"><rect x="-25" y="-21" width="9" height="6" rx="3" transform="rotate(-35 -20 -18)" fill="${k.ties}"/></g>
         <g data-k="tieR"><rect x="16" y="-21" width="9" height="6" rx="3" transform="rotate(35 20 -18)" fill="${k.ties}"/></g>`
      : `<path d="M-35 -2 C-37 -31 -12 -43 4 -39 C22 -41 37 -25 35 -2 C30 -12 24 -18 14 -19 C10 -13 2 -12 -4 -18 C-12 -12 -26 -12 -35 -2Z" fill="${k.hair}"/>
         <path d="M-10 -36 C-2 -40 10 -40 18 -35" fill="none" stroke="${k.hairL}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
         <g data-k="tuft"><path d="M-4 -37 C-2 -50 10 -54 16 -47 C9 -47 5 -43 4 -37Z" fill="${k.hair}"/></g>`;
    return `${puffs}
      <circle data-k="earL" cx="-34" cy="4" r="8" fill="${k.skinD}"/><circle data-k="earR" cx="34" cy="4" r="8" fill="${k.skinD}"/>
      <circle data-k="nose" cx="33" cy="8" r="6" fill="${k.skin}" opacity="0"/>
      <circle r="35" fill="${k.skin}"/>
      <ellipse cx="-11" cy="-15" rx="15" ry="9" fill="#fff" opacity=".13"/>
      <path d="M-24 22 Q0 38 24 22" fill="none" stroke="${k.skinD}" stroke-width="3" opacity=".35" stroke-linecap="round"/>
      <g data-k="face">
        <ellipse data-k="cheek" cx="-19" cy="10" rx="6.5" ry="4" fill="${k.cheek}" opacity=".45"/>
        <ellipse data-k="cheek" cx="19" cy="10" rx="6.5" ry="4" fill="${k.cheek}" opacity=".45"/>
        <g data-k="eyes">${eye(-12)}${eye(12)}</g>
        <g data-k="brows"><g data-k="browL"><path d="M-18 -11 Q-12 -14 -6 -11" fill="none" stroke="${k.brow}" stroke-width="2.6" stroke-linecap="round"/></g><g data-k="browR"><path d="M6 -11 Q12 -14 18 -11" fill="none" stroke="${k.brow}" stroke-width="2.6" stroke-linecap="round"/></g></g>
        <g transform="translate(0,14)"><g data-k="mouthG">
          <path data-k="mouth" d="${mouthD(8, 1, 0)}" fill="#9e3b33" stroke="#6e3b26" stroke-width="1.7" stroke-linejoin="round"/>
          <ellipse data-k="tongue" cx="0" cy="6" rx="3.6" ry="2.2" fill="#f08a80" opacity="0"/>
          <g data-k="foam" style="display:none"><circle cx="-4" cy="3" r="2.4" fill="#e7f6fb"/><circle cx="3" cy="3.6" r="2.8" fill="#e7f6fb"/><circle cx="8" cy="1.5" r="1.8" fill="#e7f6fb"/></g>
        </g></g>
      </g>
      ${front}
      <g class="hat"></g>`;
  }

  function kidMarkup(name) {
    const k = LOOKS[name];
    const legCol = k.lower === 'skin' ? k.skin : k.pants;
    const leg = (s) => `<g>
        <path data-k="leg${s}" fill="none" stroke="${legCol}" stroke-width="${LEG.w}" stroke-linecap="round"/>
        ${k.lower === 'skin' ? `<path data-k="shorts${s}" fill="none" stroke="${k.pants}" stroke-width="${LEG.w + 3.5}" stroke-linecap="round"/><path data-k="sock${s}" fill="none" stroke="#fff" stroke-width="${LEG.w + 0.4}" stroke-linecap="butt"/>` : ''}
        <g data-k="shoe${s}"><ellipse cx="${s === 'L' ? -2.5 : 2.5}" cy="0" rx="10.5" ry="6.2" fill="${k.shoe}"/><path d="M${s === 'L' ? -11.5 : -6.5} 2.8 Q${s === 'L' ? -2.5 : 2.5} 6.6 ${s === 'L' ? 6.5 : 11.5} 2.8" fill="none" stroke="${k.sole}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${s === 'L' ? -5 : 5}" cy="-2.6" rx="3.6" ry="1.6" fill="#fff" opacity=".22"/></g>
      </g>`;
    const arm = (s) => `<g data-k="limb${s}">
        <path data-k="arm${s}" fill="none" stroke="${k.skin}" stroke-width="${ARM.w}" stroke-linecap="round"/>
        <path data-k="sleeve${s}" fill="none" stroke="${k.shirt}" stroke-width="${ARM.w + 4.5}" stroke-linecap="round"/>
        <g data-hand="${s}"><ellipse cx="0" cy="1.5" rx="7.4" ry="8" fill="${k.skin}"/><ellipse cx="${s === 'L' ? 5.2 : -5.2}" cy="-1.5" rx="3" ry="4.6" fill="${k.skin}" transform="rotate(${s === 'L' ? -25 : 25} ${s === 'L' ? 5.2 : -5.2} -1.5)"/><path d="M${s === 'L' ? 2.5 : -2.5} 0 q${s === 'L' ? 1.2 : -1.2} 2 0 4" fill="none" stroke="${k.skinD}" stroke-width="1.2" stroke-linecap="round" opacity=".6"/><path data-k="finger" d="M0 4 L0 20" stroke="${k.skin}" stroke-width="6" stroke-linecap="round" style="display:none"/><g class="held"></g></g>
      </g>`;
    return `<path data-k="ropeB" fill="none" stroke="#d1495b" stroke-width="4" stroke-linecap="round" style="display:none"/><g data-k="body">
      ${leg('L')}${leg('R')}
      <g data-k="torso"><path d="M-22 -113 Q-28 -113 -28 -105 L-29 -66 Q-29 -57 -20 -57 L20 -57 Q29 -57 29 -66 L28 -105 Q28 -113 22 -113 Z" fill="${k.shirt}"/>
      <path d="M-26 -78 Q0 -74 26 -78 L26 -64 Q26 -58 20 -58 L-20 -58 Q-26 -58 -26 -64Z" fill="${k.shirtD}" opacity=".22"/>
      <ellipse cx="-10" cy="-100" rx="11" ry="7" fill="#fff" opacity=".14"/>
      ${k.lower === 'skin' ? `<rect x="-27" y="-70" width="54" height="16" rx="7" fill="${k.pants}"/><rect x="-27" y="-70" width="54" height="4" rx="2" fill="#000" opacity=".08"/>` : `<rect x="-27" y="-68" width="54" height="13" rx="6" fill="${k.pants}"/><rect x="-27" y="-68" width="54" height="3.5" rx="1.75" fill="#000" opacity=".08"/>`}
      ${name === 'leo' ? `<path d="M-6 -96 l2.2 4.4 4.8 .7 -3.5 3.4 .8 4.8 -4.3 -2.3 -4.3 2.3 .8 -4.8 -3.5 -3.4 4.8 -.7z" transform="translate(10,2) scale(.9)" fill="#fff4d6" opacity=".9"/>` : `<circle cx="0" cy="-96" r="3" fill="#bfe9e2" opacity=".85"/><circle cx="-8" cy="-92" r="2" fill="#bfe9e2" opacity=".6"/><circle cx="8" cy="-92" r="2" fill="#bfe9e2" opacity=".6"/>`}
      </g>
      <g data-k="neck"><rect x="-7" y="-8" width="14" height="12" rx="5" fill="${k.skinD}"/>
        <path d="M-12 1 Q0 7 12 1" fill="none" stroke="${k.shirtD}" stroke-width="3" stroke-linecap="round"/>
        <g transform="translate(0,-36)">${kidHead(name)}</g>
      </g>
      ${arm('L')}${arm('R')}
    </g><path data-k="ropeF" fill="none" stroke="#d1495b" stroke-width="4" stroke-linecap="round" style="display:none"/>`;
  }

  const KID_BASE = { shL: 9, elL: -6, shR: -9, elR: 6, hipL: 2, knL: 0, hipR: -2, knR: 0, thL: 1, thR: 1, skL: 1, skR: 1, neck: 0, bx: 0, by: 0, br: 0, sy: 1, look: 0, lookY: 0, mouth: 'smile', eyes: 'open',
    ikL: 0, ixL: 0, iyL: 0, mL: 0, mxL: 0, myL: 0, hlL: 0, haL: 0, ikR: 0, ixR: 0, iyR: 0, mR: 0, mxR: 0, myR: 0, hlR: 0, haR: 0, tn: 0, hs: 1 };
  const KID_NUM = ['shL', 'elL', 'shR', 'elR', 'hipL', 'knL', 'hipR', 'knR', 'thL', 'thR', 'skL', 'skR', 'neck', 'bx', 'by', 'br', 'sy', 'look', 'lookY',
    'ikL', 'ixL', 'iyL', 'mL', 'mxL', 'myL', 'hlL', 'haL', 'ikR', 'ixR', 'iyR', 'mR', 'mxR', 'myR', 'hlR', 'haR', 'tn', 'hs'];
  /* ---- Animation helpers ----
     keys(): an action as key poses with holds and easing, instead of an endless wave.
     frames = [[time 0..1, pose, how], ...]; numbers ease from one pose to the next, words (mouth, eyes, targets) switch.
     how (optional) is the move to the next frame: 'in' speeds up (a swing into a kick or a throw), 'out' slows down, 'lin' steady.
     Reaching (ik…): a hand can be sent to a point – the arm works out its own bend, so the hand always lands
     exactly (on the mouth, on the other hand) in every scene and at every size. ikR: how much the reach wins over
     the pose (0..1); ixR/iyR: a point on the body; mR: 0..1 from that point to the mouth (+ mxR/myR), so the hand
     travels in a straight, eased line; hlR/haR: hold the hand (and what it holds) at angle haR instead of along the arm. */
  function keys(p, frames) {
    let i = 0;
    for (let k = 0; k < frames.length; k++) if (frames[k][0] <= p) i = k;
    const A = frames[i], last = i === frames.length - 1, B = last ? frames[0] : frames[i + 1];
    const t1 = last ? 1 + frames[0][0] : B[0];
    const u0 = clamp((p - A[0]) / Math.max(1e-6, t1 - A[0]), 0, 1);
    const u = A[2] === 'in' ? u0 * u0 : A[2] === 'out' ? 1 - (1 - u0) * (1 - u0) : A[2] === 'lin' ? u0 : ease(u0);
    const out = {};
    Object.keys(A[1]).forEach((k) => { const va = A[1][k], vb = B[1][k]; out[k] = typeof va === 'number' && typeof vb === 'number' ? va + (vb - va) * u : va; });
    return out;
  }
  // The point of the mouth in the body's own coordinates (follows the neck and the face).
  function mouthPt(p) {
    const r = p.neck * D2R, mx = p.look * 3.5 + p.tn * FACE_TURN, my = -22 + p.lookY * 2.5;
    return { x: mx * Math.cos(r) - my * Math.sin(r), y: -112 + mx * Math.sin(r) + my * Math.cos(r) };
  }
  // Two-bone reach: shoulder (px,py) to target (tx,ty); the elbow always bends outwards (side: -1 left, 1 right).
  function reach(px, py, tx, ty, l1, l2, side) {
    const dx = tx - px, dy = ty - py;
    const d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
    const phi = Math.atan2(-dx, dy), al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    let best = null;
    [phi + al, phi - al].forEach((a1) => {
      const ex = px - Math.sin(a1) * l1, ey = py + Math.cos(a1) * l1;
      if (!best || side * ex > side * best.ex) best = { a1, ex, ey };
    });
    let a2 = Math.atan2(-(px + dx * 1 - best.ex), (py + dy - best.ey)) - best.a1;
    while (a2 > Math.PI) a2 -= 2 * Math.PI; while (a2 < -Math.PI) a2 += 2 * Math.PI;
    let a1 = best.a1; while (a1 > Math.PI) a1 -= 2 * Math.PI; while (a1 < -Math.PI) a1 += 2 * Math.PI;
    return { sh: a1 / D2R, el: a2 / D2R };
  }
  // A point in the scene -> the kid's own body coordinates, so a hand can reach something in the picture (Milo's back, Rex's head).
  function toBody(a, w) {
    const p = a.cur, f = a.flip < 0 ? -1 : 1;
    let x = (w.x - a.x - (a.dx || 0)) / (a.s * f) - p.bx, y = (w.y - a.y - (a.dy || 0)) / a.s - p.by;
    const r = -p.br * D2R, rx = x * Math.cos(r) - y * Math.sin(r), ry = x * Math.sin(r) + y * Math.cos(r);
    return { x: rx, y: ry / (p.sy || 1) };
  }
  // Where the hand should go for stroke and pat: a.touch = { from: {x, y}, to: {x, y} } in the scene, or a function giving it.
  // (ha: optionally hold the hand, and what it holds, at that angle – a brush kept against the fur.)
  const touchOf = (a) => { const tc = a && a.touch && (typeof a.touch === 'function' ? a.touch() : a.touch); return tc ? { A: toBody(a, tc.from), B: toBody(a, tc.to || tc.from), ha: tc.ha } : null; };
  const FACE_NUM = ['w', 's', 'o', 'x', 'lid', 'sq', 'brow'];

  /* Bent-knee helper: front view, knees bent outwards (crouch, landing, sitting on heels). */
  const crouch = (k) => ({ hipL: 18 * k, knL: -34 * k, hipR: -18 * k, knR: 34 * k, by: 11 * k });
  /* Knee lifted towards us (running, marching): the thigh looks shorter. */
  const lift = (side, k) => (side === 'L' ? { thL: 1 - 0.55 * k, knL: 4 * k } : { thR: 1 - 0.55 * k, knR: -4 * k });
  const sitDown = { thL: 0.32, thR: 0.32, hipL: 8, hipR: -8, knL: -4, knR: 4, by: 21 };   // sitting on a seat (thighs come towards us)
  const kneel = { thL: 0.55, thR: 0.55, hipL: 14, hipR: -14, knL: 0, knR: 0, skL: 0.22, skR: 0.22, by: 36 };   // kneeling on the ground

  /* ---------- What the kids can do. Each returns joint angles for time t (seconds). ---------- */
  // Things an action always needs in the right hand, unless the scene gives another one.
  const KID_PROPS = { sing: { prop: 'mic', s: 1.25 }, singDance: { prop: 'mic', s: 1.25 }, sneeze: { prop: 'tissue', s: 1.2 } };
  /* One leg of a side view stride (ph = where it is in the step): forward and back, the knee folding as it comes through. */
  const stride = (ph, hip, knee, rest) => ({ hip: -hip * Math.sin(ph) - 4, kn: rest + knee * Math.max(0, Math.cos(ph)) });
  // "Reduce motion": the one moment of an action that shows it best.
  const KID_STILL = { sneeze: 1.5, yawn: 1.7, clap: 0.32, drink: 1.7, eat: 1.15, kick: 0.98, wave: 0.9, skip: 1.15, run: 0.18, walk: 0.2, jump: 0.55 };
  const KID_ACTS = {
    leap: (t) => ({ tn: 1, hipL: -72, knL: 18, hipR: 46, knR: 34, by: -4, br: 8, neck: -4, shL: 70, elL: -20, shR: -118, elR: -14, mouth: 'grin', eyes: 'happy', look: 0.4 + Math.sin(t * 2) * 0.1 }),   // over something, in the air
    idle: (t) => {
      const sw = Math.sin(t * 0.55), br = Math.sin(t * 2.1);
      return { bx: sw * 1.6, br: sw * 0.9, by: br * 0.7, sy: 1 + br * 0.006, shL: 9 + br * 1.4 + sw, shR: -9 - br * 1.4 + sw, elL: -6 - br, elR: 6 + br, hipL: 2 + sw * 1.4, hipR: -2 + sw * 1.4, neck: Math.sin(t * 0.43) * 3, look: Math.sin(t * 0.37) * 0.5 + (S01(t * 0.21) > 0.92 ? 0.7 : 0), lookY: Math.sin(t * 0.29) * 0.25 };
    },
    cheer: (t) => { const p = cyc(t, 1), air = bump(p, 0.2, 0.75), sq = bump(p, 0.75, 1) + bump(p, 0, 0.2); return Object.assign({}, crouch(sq * 0.6), { by: -34 * air + 6 * sq, shL: 150 + Math.sin(t * 12) * 10, elL: 15, shR: -150 - Math.sin(t * 12) * 10, elR: -15, mouth: 'laugh', eyes: 'happy', neck: Math.sin(t * 6) * 4 }); },
    nod: (t) => ({ neck: 0, by: Math.max(0, Math.sin(t * 6)) * 2, lookY: 0.4 + 0.6 * Math.max(0, Math.sin(t * 6)), mouth: 'smile', eyes: Math.sin(t * 6) > 0.5 ? 'happy' : 'open' }),
    shrug: (t) => { const k = bump(cyc(t, 2.2), 0.1, 0.8); return { shL: 40 * k, elL: -110 * k, shR: -40 * k, elR: 110 * k, by: -3 * k, neck: 8 * k, mouth: k > 0.3 ? 'flat' : 'smile', eyes: 'surprised' }; },
    skip: (t) => {   // with a rope: it swings over the head, and a hop as it passes under the feet
      const w = t * 5.6 + 2.6, air = Math.pow(Math.max(0, Math.cos(w)), 0.7);
      return Object.assign({}, crouch(0.25 * (1 - air)), { rope: w, by: -30 * air + 2, ikL: 1, ixL: -42, iyL: -76 + Math.sin(w) * 4, ikR: 1, ixR: 42, iyR: -76 + Math.sin(w) * 4, thL: 1 - 0.25 * air, thR: 1 - 0.25 * air, mouth: 'grin', eyes: 'happy' });
    },
    listen: (t) => ({ neck: 7 + Math.sin(t * 0.8) * 2, look: 0.8, lookY: -0.3, shL: 12, shR: -12, mouth: 'smile', by: Math.sin(t * 2) * 0.6 }),
    happy: (t) => ({ by: Math.sin(t * 3) * 1.2, eyes: 'happy', mouth: 'grin', shL: 14, shR: -14 }),
    wave: (t) => {
      // the arm goes up, the hand waves from the elbow (the forearm trails a little behind the upper arm), then it rests a moment
      const T = 3.4, p = cyc(t, T);
      const up = ease(clamp((p - 0.02) / 0.1, 0, 1)) * (1 - ease(clamp((p - 0.86) / 0.1, 0, 1)));
      const w = clamp((p - 0.1) / 0.74, 0, 1), env = Math.sin(Math.PI * w) ** 0.5;
      const ph = (p - 0.1) * T * Math.PI * 2 * 2.1, s1 = Math.sin(ph), s2 = Math.sin(ph - 0.9);
      return { shR: -9 - 121 * up + s1 * 5 * env, elR: 6 - 38 * up + s2 * 28 * env, neck: -4 * up + s1 * 2.5 * env, br: -2.5 * up, bx: -1.5 * up,
        by: -Math.abs(s1) * 0.8 * env, shL: 12 + 2 * up, elL: -8, look: 0.4 * up, mouth: up > 0.3 ? 'grin' : 'smile', eyes: up > 0.5 && env > 0.3 ? 'happy' : 'open' };
    },
    jump: (t, a) => {
      const p = cyc(t, 1.15), air = bump(p, 0.18, 0.82), sq = p < 0.18 ? bump(p, 0, 0.36) : p > 0.82 ? bump(p, 0.64, 1) : 0;
      if (p > 0.16 && p < 0.2 && a && !a._j) { a._j = 1; } if (p > 0.82 && a && a._j) { a._j = 0; if (a.scene) a.scene.puff(a.x - 20 * a.s, a.y, 2); }
      return Object.assign({}, crouch(sq * 0.9), { by: -62 * air + 10 * sq, shL: 30 + 120 * air, shR: -30 - 120 * air, elL: -10, elR: 10, mouth: air > 0.3 ? 'grin' : 'smile', sy: 1 - sq * 0.05 + air * 0.03 });
    },
    run: (t, a) => {   // from the side: long strides, arms pumping, speed lines behind
      const w = t * 9.5 + 1.2, L = stride(w, 48, 78, 12), R = stride(w + Math.PI, 48, 78, 12), s = Math.sin(w);
      if (a && a.scene && Math.random() < 0.09) { a.scene.puff(a.x - 34 * a.s * a.flip, a.y, 1); a.scene.dash(a.x - 62 * a.s * a.flip, a.y - rnd(30, 150) * a.s, a.flip); }
      return { tn: 1, hipL: L.hip, knL: L.kn, hipR: R.hip, knR: R.kn, by: 3 - 9 * Math.abs(s), br: 9, neck: -4, shL: 52 * s - 6, elL: -82, shR: -52 * s - 6, elR: -82, mouth: 'open', look: 0.4 };
    },
    dance: (t) => {
      const w = t * 4.6, s = Math.sin(w);
      return { br: s * 7, bx: s * 6, by: -Math.abs(Math.cos(w)) * 7, shL: 120 + s * 30, elL: 20, shR: -40 - s * 20, elR: -60, hipL: 4 + Math.max(0, s) * 18, hipR: -4 + Math.min(0, s) * 18, neck: -s * 6, mouth: 'grin', eyes: 'happy' };
    },
    singDance: (t, a) => {   // both at once: the dance's legs and sway with the microphone and the open mouth
      const d = KID_ACTS.dance(t), g = KID_ACTS.sing(t, a);
      return Object.assign({}, d, { ikR: 1, mR: 1, mxR: 11, myR: 41, hlR: 1, haR: 172, mouth: g.mouth, eyes: g.eyes });
    },
    clap: (t, a) => {
      // hands open wide and snap together, a short touch with little lines around it; a breath every fifth beat
      const T = 0.62, n = Math.floor(t / T), p = cyc(t, T), rest = n % 5 === 4;
      let g;
      if (rest || p < 0.16) g = 0;
      else if (p < 0.55) { const u = (p - 0.16) / 0.39; g = 1 - (1 - u) * (1 - u); }
      else { const u = (p - 0.55) / 0.45; g = 1 - Math.pow(u, 2.2); }
      const hit = !rest && p < 0.16 ? Math.sin(Math.PI * p / 0.16) : 0;
      if (a && !rest && p < 0.08 && !a._c) { a._c = 1; if (a.scene) a.scene.clapLines(a.x, a.y - 96 * a.s, a.s); } if (p > 0.3) a._c = 0;
      const cy = -92 + hit * 1.2 - 4 * g, gap = 7 + 34 * g;
      return { ikL: 1, ikR: 1, ixL: -gap, iyL: cy, ixR: gap, iyR: cy, hlL: 1, haL: 180 + 14 * g, hlR: 1, haR: 180 - 14 * g, hs: 1.35,
        by: hit * 1.6, neck: Math.sin(t * Math.PI / T) * 3, lookY: 0.15, mouth: 'grin', eyes: 'happy' };
    },
    sing: (t, a) => {   // a microphone, a mouth that opens wide, and music
      if (a && a.scene && Math.random() < 0.05) a.scene.note(a.x + (Math.random() < 0.5 ? -1 : 1) * 58 * a.s, a.y - 150 * a.s, 1.7);
      const s = Math.sin(t * 2.6), long = Math.sin(t * 4.2);
      return { neck: s * 7, br: s * 2.5, ikR: 1, mR: 1, mxR: 11, myR: 41, hlR: 1, haR: 172, shL: 74 + s * 14, elL: 24, mouth: long > -0.55 ? 'sing' : 'oh', eyes: long > 0.2 ? 'closed' : 'happy', by: -Math.abs(s) * 2 };
    },
    laugh: (t, a) => {   // holding the tummy, shaking, eyes shut tight with a big open mouth
      if (a && a.scene) a.scene.word(a.x + (Math.floor(t / 1.7) % 2 ? -72 : 72) * a.s, a.y - 172 * a.s, 'Ha ha!', 1.05, { life: 1.7, vy: -10 });
      const sh = Math.sin(t * 15), big = Math.sin(t * 1.9);
      return { by: -Math.abs(sh) * 4, br: big * 5, neck: big * 5 + sh * 1.5, ikL: 1, ixL: -8, iyL: -78, ikR: 1, ixR: 9, iyR: -72, mouth: 'big', eyes: 'happy', lookY: -0.6, hs: 1.1 };
    },
    yawn: (t, a) => {   // one arm stretches up, the other hand comes to a very wide mouth, eyes shut
      const p = cyc(t, 4), k = ease(clamp(bump(p, 0.02, 0.92) * 1.9, 0, 1));
      if (a && a.scene && p > 0.25 && p < 0.6) a.scene.word(a.x + 74 * a.s, a.y - 150 * a.s, 'Aaaah…', 0.85, { life: 2, vy: -8, color: '#4a6fa5' });
      return { shL: 9 + 134 * k, elL: -6 + 10 * k, ikR: k, mR: 1, mxR: 21, myR: 13, hlR: k, haR: 150, neck: -7 * k, by: -3 * k, sy: 1 + 0.02 * k, lookY: -0.5 * k, mouth: k > 0.4 ? 'yawn' : 'flat', eyes: k > 0.35 ? 'closed' : 'sleepy' };
    },
    sneeze: (t, a) => {   // the head goes back (Aah…), then the whole body jerks forward into a tissue
      const p = cyc(t, 3), back = ease(clamp((p - 0.12) / 0.26, 0, 1)) * (p < 0.42 ? 1 : 0), fwd = p < 0.42 ? 0 : p < 0.48 ? (p - 0.42) / 0.06 : 1 - ease(clamp((p - 0.7) / 0.2, 0, 1));
      if (a && p > 0.42 && p < 0.5 && !a._s) { a._s = 1; if (a.scene) { a.scene.word(a.x + 92 * a.s * a.flip, a.y - 172 * a.s, 'Achoo!', 1.25, { life: 1.5, vy: -6 }); a.scene.spray(a.x + 34 * a.s * a.flip, a.y - 128 * a.s, a.flip); a.scene.spray(a.x + 34 * a.s * a.flip, a.y - 128 * a.s, a.flip); } }
      if (p < 0.3) a._s = 0;
      return { tn: 0.6, neck: -14 * back + 20 * fwd, br: -6 * back + 13 * fwd, by: -3 * back + 3 * fwd, ikR: 1, mR: 1, mxR: 9 + 10 * back + 4 * (1 - fwd), myR: 5 + 14 * back + 8 * (1 - fwd), hlR: 1, haR: 200, shL: 14 + 20 * fwd, elL: -30,
        mouth: back > 0.4 ? 'yawn' : fwd > 0.2 ? 'oh' : 'flat', eyes: back > 0.3 || fwd > 0.1 ? 'squeeze' : 'sleepy' };
    },
    sleep: (t) => ({ eyes: 'closed', mouth: 'sleep', by: Math.sin(t * 1.4) * 1.2, shL: 4, shR: -4, sy: 1 + Math.sin(t * 1.4) * 0.008 }),
    sit: (t) => Object.assign({}, sitDown, { by: sitDown.by + Math.sin(t * 2) * 0.6 }),
    sitSide: (t) => ({ tn: 1, hipL: -84, knL: 84, hipR: -88, knR: 86 + Math.sin(t * 1.6) * 7, by: 27, ikL: 1, ixL: 24, iyL: -64, ikR: 1, ixR: 20, iyR: -66, neck: Math.sin(t * 0.8) * 2, br: -2, sy: 1 + Math.sin(t * 2) * 0.006 }),   // on a chair, from the side ('chairSide')
    read: (t, a) => {
      const flip = cyc(t, 3.6) > 0.86;
      return Object.assign({}, sitDown, { shL: -24, elL: -86, shR: 24, elR: 86, neck: 6 + Math.sin(t * 0.9) * 2, lookY: 1, look: flip ? 0.5 : -0.2 + 0.4 * S01(t * 1.6), mouth: 'smile' });
    },
    eat: (t) => {
      // rest → lift → the mouth opens as the food arrives → bite (head dips) → hand lowers → chew, chew, chew → rest
      const p = cyc(t, 3.6);
      const R = { tn: 0.5, ikR: 1, ixR: 32, iyR: -78, mR: 0, mxR: 9, myR: 28, shL: 12, hlR: 1, haR: 180, neck: 0, lookY: 0.25, by: 0, mouth: 'smile', eyes: 'open' };
      const k = keys(p, [
        [0.00, R],
        [0.12, R],
        [0.30, Object.assign({}, R, { mR: 1, mxR: 15, myR: 28, neck: 0, lookY: 0.45, mouth: 'open' })],
        [0.36, Object.assign({}, R, { mR: 1, mxR: 11, myR: 25, neck: 4, lookY: 0.5, by: 0.6, mouth: 'chew', eyes: 'happy' })],
        [0.46, Object.assign({}, R, { mR: 1, mxR: 14, myR: 28, neck: 3, lookY: 0.4, by: 0.4, mouth: 'chew', eyes: 'happy' })],
        [0.62, Object.assign({}, R, { mouth: 'chew', eyes: 'happy' })],
        [0.92, Object.assign({}, R, { mouth: 'chew', eyes: 'open' })]
      ]);
      if (p > 0.4 && p < 0.93) { const c = Math.max(0, Math.sin(t * 14)); k.neck += c * 1.6; k.by += c * 0.5; }
      return k;
    },
    drink: (t) => {
      // from the side: a glass of water comes up, tips at the mouth for a long drink, comes down, a happy face
      const p = cyc(t, 4.4);
      const R = { tn: 0.6, ikR: 1, ixR: 30, iyR: -84, mR: 0, mxR: 22, myR: 12, hlR: 1, haR: 180, neck: 0, lookY: 0.2, mouth: 'smile', eyes: 'open', shL: 12 };
      const U = Object.assign({}, R, { mR: 1, mxR: 17, myR: 8, haR: 128, neck: -12, lookY: -0.3, mouth: 'oh', eyes: 'closed' });
      return keys(p, [[0, R], [0.06, R], [0.2, Object.assign({}, U, { haR: 160, neck: -4 })], [0.28, U], [0.66, Object.assign({}, U, { haR: 112, neck: -17 })], [0.8, Object.assign({}, R, { mouth: 'grin', eyes: 'happy' })], [0.92, Object.assign({}, R, { mouth: 'grin', eyes: 'happy' })]]);
    },
    kick: (t, a) => {
      // eyes on the ball → the leg swings back (knee bends) → it swings through, getting faster, and meets the ball at 0.42
      // (when the ball sets off) → follow-through, held a moment → the leg comes down and he watches it go
      const p = cyc(t, 2.2);
      let L;   // the kicking leg: 0 standing, 1 pulled back, -1 swung right through
      if (p < 0.12) L = 0;
      else if (p < 0.3) L = ease((p - 0.12) / 0.18);
      else if (p < 0.46) { const u = (p - 0.3) / 0.16; L = 1 - 2 * u * u; }
      else if (p < 0.56) L = -1 - 0.06 * Math.sin(Math.PI * (p - 0.46) / 0.1);
      else if (p < 0.86) L = -1 + ease((p - 0.56) / 0.3);
      else L = 0;
      if (a && p > 0.4 && p < 0.44 && !a._k) { a._k = 1; if (a.onKick) a.onKick(); } if (p < 0.3) a._k = 0;
      const bk = Math.max(0, L), fw = Math.max(0, -L), hit = p > 0.41;
      return Object.assign({}, crouch(0.18 * Math.abs(L)), { hipL: 4 + 6 * Math.abs(L), knL: -6 * Math.abs(L),
        tn: 0.55, hipR: -2 + 30 * bk - 72 * fw, knR: 40 * bk + 10 * fw, thR: 1 - 0.3 * bk, br: 2 * bk - 6 * fw,
        shL: 14 + 34 * Math.abs(L), elL: -10 - 14 * fw, shR: -14 - 30 * Math.abs(L), elR: 10 + 12 * bk,
        look: hit ? 0.9 : 0.75, lookY: hit && p > 0.5 ? -0.1 : 0.7, neck: 3 * bk - 2 * fw,
        mouth: hit ? 'grin' : 'smile', eyes: p > 0.58 && p < 0.92 ? 'happy' : 'open' });
    },
    throw: (t, a) => {
      // ball at the chest → up beside his head, ready (the other arm points the way) → a short wait →
      // the arm whips out towards the catcher, getting faster, and lets go at 0.47 → follow-through → back to the start
      const p = cyc(t, 2.4);
      const H = { shR: -24, elR: -66, shL: 12, elL: -6, br: 0, by: 0, neck: 0, look: 0.7, lookY: 0, mouth: 'smile', eyes: 'open' };
      const W = Object.assign({}, H, { shR: -104, elR: -84, shL: 42, elL: -10, br: -4, by: 1.5, neck: -2, lookY: -0.1 });
      if (a && p > 0.45 && p < 0.49 && !a._t) { a._t = 1; if (a.onThrow) a.onThrow(); } if (p < 0.3) a._t = 0;
      return keys(p, [
        [0.00, H],
        [0.10, H],
        [0.32, W],
        [0.41, Object.assign({}, W, { shR: -110, elR: -92, br: -5 }), 'in'],
        [0.48, Object.assign({}, H, { shR: -98, elR: -4, shL: 22, elL: -8, br: 4, by: 1, neck: 2, lookY: -0.15, mouth: 'grin' }), 'out'],
        [0.56, Object.assign({}, H, { shR: -50, elR: 12, shL: 16, br: 4, by: 0.5, lookY: -0.15, mouth: 'grin', eyes: 'happy' })],
        [0.80, Object.assign({}, H, { shR: -18, elR: -20, mouth: 'grin', eyes: 'happy' })]
      ]);
    },
    dig: (t, a) => {   // from the side, both hands on the spade: push it into the ground, lift, throw the earth
      const p = cyc(t, 2), A = { x: 23, y: -76, ang: -16, br: 7, by: 0 }, B = { x: 25, y: -64, ang: -14, br: 15, by: 5 }, C = { x: 13, y: -80, ang: -66, br: -3, by: 0 };
      if (a && p > 0.56 && p < 0.62 && !a._d) { a._d = 1; if (a.scene) a.scene.dirt(a.x + 78 * a.s * a.flip, a.y - 46 * a.s); } if (p < 0.3) a._d = 0;
      const k = keys(p, [[0, A], [0.1, A, 'in'], [0.26, B], [0.38, B], [0.58, C], [0.72, C], [0.98, A]]), r = k.ang * D2R;
      return { tn: 1, ikR: 1, ixR: k.x, iyR: k.y, hlR: 1, haR: k.ang, ikL: 1, ixL: k.x - Math.sin(r) * 27, iyL: k.y + Math.cos(r) * 27, br: k.br, by: k.by, hipL: -26, knL: 24, hipR: 20, knR: 8, look: 0.3, lookY: 0.9, neck: 6, mouth: 'smile' };
    },
    water: (t) => ({ tn: 0.5, shR: -78 + Math.sin(t * 1.4) * 5, elR: -10, hlR: 1, haR: Math.sin(t * 1.4) * 5, shL: 14, br: 3, look: 0.5, lookY: 1, neck: 4 }),
    paint: (t) => { const w = t * 2.8; return { shR: -96 + Math.sin(w) * 22, elR: -30 + Math.cos(w) * 22, shL: 18, br: 1, look: 0.9, mouth: 'smile' }; },
    brushTeeth: (t) => ({ ikR: 1, mR: 1, mxR: 38 + Math.sin(t * 15) * 4, myR: 2, hlR: 1, haR: Math.sin(t * 15) * 4, neck: Math.sin(t * 15) * 1.2, mouth: 'brush', look: -0.2, eyes: Math.sin(t * 0.8) > 0.3 ? 'happy' : 'open' }),
    wash: (t, a) => {
      if (a && a.scene && Math.random() < 0.08) a.scene.bubble(a.x + rnd(-14, 14) * a.s, a.y - 80 * a.s, 0.6);
      const s = Math.sin(t * 9);
      return { shL: -24 + s * 5, elL: -64 - s * 8, shR: 24 + s * 5, elR: 64 - s * 8, neck: 8, lookY: 1, mouth: 'smile' };
    },
    blowBubbles: (t, a) => {   // from the side: the ring is held in front of the mouth and bubbles float away
      const p = cyc(t, 2.8), blowing = p > 0.2 && p < 0.86;
      if (a && a.scene && blowing && Math.random() < 0.12) a.scene.bubble(a.x + 66 * a.s * a.flip, a.y - 132 * a.s, rnd(1.1, 2.1), { vx: a.flip * rnd(34, 74), vy: rnd(-34, 2) });
      return { tn: 0.6, ikR: 1, mR: 1, mxR: 27, myR: 40, hlR: 1, haR: 182, shL: 14, mouth: blowing ? 'blow' : 'smile', eyes: blowing ? 'open' : 'happy', sy: blowing ? 1.01 : 1, br: blowing ? 3 : 0 };
    },
    kite: (t) => ({ shR: -160 + Math.sin(t * 1.3) * 10, elR: -10 + Math.sin(t * 1.7) * 8, shL: 20, look: 0.6, lookY: -1, neck: -5, by: Math.sin(t * 1.3) * 1.2, mouth: 'grin' }),
    telescope: (t) => ({ shR: -40, elR: -50, shL: 30, elL: -70, br: 4, neck: 10, look: 1, lookY: -0.6, eyes: Math.sin(t * 0.7) > 0.6 ? 'happy' : 'open' }),
    magnify: (t) => ({ shR: -58 + Math.sin(t * 1.2) * 4, elR: -42, br: 8, neck: 10, look: 0.9, lookY: 1, by: 5, shL: 24, mouth: 'oh' }),
    point: (t, a) => {   // a straight arm and one finger, aimed at a.aim = {x, y} in the scene
      const w = a && a.aim ? toBody(a, a.aim) : { x: 90, y: -170 }, n = Math.sin(t * 2.4) * 2.5, dx = w.x - 10, dy = w.y - ARM.sy, d = Math.hypot(dx, dy) || 1, len = 43 + n;
      return { tn: 0.5, ikR: 1, ixR: 10 + dx / d * len, iyR: ARM.sy + dy / d * len, hlR: 1, haR: Math.atan2(-dx, dy) / D2R, hs: 1.2, finger: 1, shL: 12, look: 0.7, lookY: clamp(dy / d * 1.4, -1, 1), neck: dy < -40 ? -5 : 2, mouth: 'oh', eyes: 'surprised' };
    },
    swim: (t, a) => {
      const w = t * 4.2;
      if (a && a.scene && Math.random() < 0.06) a.scene.splash(a.x + Math.sin(w) * 40 * a.s, a.y - 70 * a.s);
      return { shL: 90 + (w * 57.3) % 360, elL: -10, shR: -90 - ((w * 57.3 + 180) % 360), elR: 10, by: Math.sin(w * 2) * 2, neck: Math.sin(w) * 6, mouth: 'grin' };
    },
    build: (t) => {   // kneeling and patting something on his right with alternate hands
      const s = Math.sin(t * 5), pr = Math.max(0, s), pl = Math.max(0, -s);
      return Object.assign({}, kneel, { br: 6, bx: 2, shR: -62 + pr * 16, elR: -18 - pr * 22, shL: -48 + pl * 14, elL: -46 - pl * 12, neck: 7 + s, look: 0.85, lookY: 0.9, mouth: S01(t * 0.4) > 0.7 ? 'grin' : 'smile', by: kneel.by + Math.abs(s) * 1.2 });
    },
    pat: (t, a) => {
      const tc = touchOf(a);
      if (!tc) { const s = Math.sin(t * 5); return { shR: -66 + s * 8, elR: -30 + s * 14, shL: 14, look: 0.8, mouth: 'grin', eyes: 'happy' }; }
      // gentle pats on the head: the hand lifts a little and comes down softly, three pats, then a little rest
      const T = 0.62, n = Math.floor(t / T), p = cyc(t, T), rest = n % 4 === 3;
      const lift = rest ? 4 : 9 * Math.pow(Math.sin(Math.PI * p), 1.6), side = Math.sin(t * 1.3) * 3;
      return { ikR: 1, ixR: tc.A.x + side, iyR: tc.A.y - lift, hlR: 0.5, haR: -80, shL: 14, br: 2, neck: 4, look: 0.8, lookY: 0.6, mouth: 'grin', eyes: 'happy', by: rest ? 0 : 0.6 * Math.sin(Math.PI * p) };
    },
    feed: (t, a) => {
      const p = cyc(t, 2.2), go = bump(p, 0.35, 0.6);
      if (a && p > 0.45 && p < 0.49 && !a._f) { a._f = 1; if (a.onThrow) a.onThrow(); } if (p < 0.3) a._f = 0;
      return { shR: -30 - 60 * go, elR: -40 + 30 * go, shL: 20, look: 0.9, lookY: 0.5, mouth: 'smile' };
    },
    umbrella: (t) => ({ shR: -150, elR: 20, shL: 14, look: Math.sin(t * 0.8) * 0.6, lookY: -0.6, by: Math.sin(t * 2) * 0.8 }),
    stir: (t) => { const w = t * 5; return { shL: -38, elL: -80, shR: 30 + Math.sin(w) * 10, elR: 88 + Math.cos(w) * 12, neck: 6, lookY: 1, mouth: 'smile' }; },
    drum: (t, a) => {
      const w = t * 8.5, s = Math.sin(w);
      if (a && Math.abs(s) > 0.98 && !a._b) { a._b = 1; if (a.scene) a.scene.spark(a.x + (s > 0 ? -1 : 1) * 22 * a.s, a.y - 70 * a.s, 1); } if (Math.abs(s) < 0.5) a._b = 0;
      return Object.assign({}, sitDown, { shL: -20 + Math.max(0, s) * 50, elL: -70, shR: 20 - Math.max(0, -s) * 50, elR: 70, mouth: 'grin', lookY: 1 });
    },
    stretch: (t) => { const s = Math.sin(t * 2.2); return { shL: -28 + s * 6, elL: -80 + s * 10, shR: 28 - s * 6, elR: 80 - s * 10, neck: 5, lookY: 1, mouth: 'grin' }; },
    hug: (t) => Object.assign({}, kneel, { shL: -30, elL: -78, shR: 30, elR: 78, neck: 8, br: Math.sin(t * 2) * 3, eyes: 'happy', mouth: 'grin' }),
    stroke: (t, a) => {
      const tc = touchOf(a);
      if (!tc) return Object.assign({}, kneel, { shR: -62 + Math.sin(t * 3) * 14, elR: -30, shL: 16, neck: 8, look: 0.9, lookY: 1, mouth: 'smile' });
      // slowly along the back from the neck to the tail, then the hand lifts a little and goes back to the neck
      const p = cyc(t, 2.4);
      let u, lift;
      if (p < 0.6) { u = ease(p / 0.6); lift = 0; } else { const v = (p - 0.6) / 0.4; u = 1 - ease(v); lift = 9 * Math.sin(Math.PI * v); }
      const x = tc.A.x + (tc.B.x - tc.A.x) * u, y = tc.A.y + (tc.B.y - tc.A.y) * u - lift + Math.sin(Math.PI * u) * -4;
      return Object.assign({}, kneel, { ikR: 1, ixR: x, iyR: y, hlR: tc.ha != null ? 1 : 0, haR: tc.ha || 0, shL: 16, br: 3 + 2 * u, neck: 8 + 2 * u, look: 0.9, lookY: 1, mouth: 'smile', eyes: p < 0.6 && u > 0.2 ? 'happy' : 'open', by: kneel.by + Math.sin(Math.PI * u) * 0.8 });
    },
    plant: (t) => Object.assign({}, kneel, { shR: -40 + Math.sin(t * 2.4) * 8, elR: -40, shL: -24, elL: -50, neck: 10, look: 0.7, lookY: 1 }),
    launch: (t) => { const p = cyc(t, 4); const yay = bump(p, 0.45, 0.9); return { shL: 30 + 120 * yay, shR: -30 - 120 * yay, by: -10 * yay, look: 0.7, lookY: -1, mouth: yay > 0.2 ? 'grin' : 'oh', eyes: yay > 0.5 ? 'happy' : 'open' }; },
    slime: (t) => { const s = S01(t * 2.2); return { shL: 16 + 26 * s, elL: 136 - 26 * s - 16 - 26 * s + 16, shR: -16 - 26 * s, elR: -(136 - 26 * s - 16 - 26 * s + 16), mouth: 'grin', lookY: 0.6, eyes: s > 0.8 ? 'happy' : 'open' }; },
    carry: (t) => ({ shL: -26, elL: -70, shR: 26, elR: 70, by: Math.sin(t * 4) * 1.5, mouth: 'smile' }),
    hold: (t) => ({ ikR: 1, ixR: 43, iyR: -90 + Math.sin(t * 2) * 1.5, hlR: 1, haR: 180, look: 0.9, lookY: -0.1, neck: 3, shL: 12, mouth: 'grin' }),   // held up to the side, to be seen
    look: (t) => ({ look: Math.sin(t * 0.9) * 0.9, lookY: -0.3, by: Math.sin(t * 2) * 0.8 }),
    think: (t) => ({ shR: 38, elR: 125, neck: -6, look: 0.6, lookY: -1, by: Math.sin(t * 1.6) * 0.8, mouth: 'flat' }),
    walk: (t) => {   // from the side: calm, even steps, arms swinging a little
      const w = t * 4.6 + 1.2, L = stride(w, 27, 34, 5), R = stride(w + Math.PI, 27, 34, 5), s = Math.sin(w);
      return { tn: 0.9, hipL: L.hip, knL: L.kn, hipR: R.hip, knR: R.kn, by: 3 - 3.5 * (1 - Math.abs(s)), br: 1.5, shL: 26 * s, elL: -14, shR: -26 * s, elR: -14, look: 0.3 };
    }
  };

  /* ===================================================================
     MILO THE CAT (side view, facing right). Three bodies: standing, sitting, curled up.
     =================================================================== */
  function catHead(c) {
    return `<g data-j="head">
      <polygon points="-20,-12 -15,-36 -2,-20" fill="${c.fur}"/><polygon points="-16,-15 -13,-30 -5,-20" fill="#f7b2ad"/>
      <polygon points="4,-21 16,-37 22,-12" fill="${c.fur}"/><polygon points="7,-21 15,-31 18,-15" fill="#f7b2ad"/>
      <circle r="24" fill="${c.fur}"/>
      <path d="M-8 -22 Q-6 -12 -9 -6" fill="none" stroke="${c.furD}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M2 -23 Q3 -13 0 -7" fill="none" stroke="${c.furD}" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="8" cy="9" rx="13" ry="9" fill="${c.belly}"/>
      <g data-p="ceyes">
        <g transform="translate(-4,-1)"><ellipse rx="4" ry="5" fill="${c.eye}"/><circle cx="1" cy="-1.6" r="1.4" fill="#fff"/></g>
        <g transform="translate(13,-1)"><ellipse rx="4" ry="5" fill="${c.eye}"/><circle cx="1" cy="-1.6" r="1.4" fill="#fff"/></g>
      </g>
      <g data-p="ceyes2" style="display:none">
        <path d="M-8 0 Q-4 3 0 0" fill="none" stroke="${c.ink}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M9 0 Q13 3 17 0" fill="none" stroke="${c.ink}" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <polygon points="6,6 12,6 9,10" fill="${c.nose}"/>
      <g data-p="cmouth"><path d="M9 10 Q6 15 3 13 M9 10 Q12 15 15 13" fill="none" stroke="${c.ink}" stroke-width="1.8" stroke-linecap="round"/></g>
      <g data-p="tongue" style="display:none"><ellipse cx="10" cy="16" rx="3" ry="4" fill="#f28482"/></g>
      <g stroke="#9a6a45" stroke-width="1.4" stroke-linecap="round" opacity=".8">
        <line x1="20" y1="8" x2="36" y2="5"/><line x1="20" y1="11" x2="36" y2="13"/><line x1="-3" y1="9" x2="-18" y2="7"/><line x1="-3" y1="12" x2="-17" y2="14"/>
      </g>
    </g>`;
  }
  function catSvg(form) {
    const c = CAT;
    if (form === 'curl') {
      return `<g data-j="body">
        <path d="M48 -10 C78 -8 82 -36 56 -40" fill="none" stroke="${c.fur}" stroke-width="15" stroke-linecap="round"/>
        <ellipse cx="10" cy="-30" rx="58" ry="31" fill="${c.fur}"/>
        <path d="M0 -60 Q3 -40 -2 -32" fill="none" stroke="${c.furD}" stroke-width="6" stroke-linecap="round"/>
        <path d="M22 -59 Q26 -40 20 -30" fill="none" stroke="${c.furD}" stroke-width="6" stroke-linecap="round"/>
        <path d="M42 -50 Q46 -36 40 -26" fill="none" stroke="${c.furD}" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="-30" cy="-4" rx="14" ry="7" fill="${c.belly}"/><ellipse cx="4" cy="-3" rx="14" ry="7" fill="${c.belly}"/>
        <g transform="translate(-36,-30)"><g data-j="head">
          <polygon points="-24,-14 -16,-42 -2,-24" fill="${c.fur}"/><polygon points="-20,-16 -15,-35 -6,-24" fill="#f7b2ad"/>
          <polygon points="2,-24 16,-42 24,-14" fill="${c.fur}"/><polygon points="6,-24 15,-35 19,-17" fill="#f7b2ad"/>
          <circle r="27" fill="${c.fur}"/>
          <path d="M-15 0 Q-9 6 -3 0" fill="none" stroke="${c.ink}" stroke-width="3" stroke-linecap="round"/>
          <path d="M5 0 Q11 6 17 0" fill="none" stroke="${c.ink}" stroke-width="3" stroke-linecap="round"/>
          <polygon points="-2,9 6,9 2,14" fill="${c.nose}"/>
          <g stroke="#9a6a45" stroke-width="1.6" stroke-linecap="round" opacity=".8"><line x1="-20" y1="12" x2="-38" y2="9"/><line x1="-20" y1="16" x2="-38" y2="18"/></g>
        </g></g>
      </g>`;
    }
    if (form === 'sit') {
      return `<g data-j="body">
        <path data-k="tail" fill="none" stroke="${c.fur}" stroke-width="12" stroke-linecap="round"/><path data-k="tailTip" fill="none" stroke="${c.furD}" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="-4" cy="-26" rx="30" ry="26" fill="${c.fur}"/>
        <path d="M-22 -44 Q-16 -30 -22 -16" fill="none" stroke="${c.furD}" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="12" cy="-44" rx="20" ry="30" fill="${c.fur}"/>
        <ellipse cx="18" cy="-38" rx="11" ry="20" fill="${c.belly}"/>
        <g transform="translate(14,-36)"><g data-j="lf2"><rect x="-6" y="0" width="12" height="36" rx="6" fill="${c.furD}"/></g></g>
        <g transform="translate(24,-36)"><g data-j="lf"><rect x="-6" y="0" width="12" height="36" rx="6" fill="${c.fur}"/><ellipse cx="2" cy="35" rx="8" ry="5" fill="${c.belly}"/></g></g>
        <ellipse cx="-12" cy="-3" rx="14" ry="6" fill="${c.fur}"/>
        <g transform="translate(16,-82)">${catHead(c)}</g>
      </g>`;
    }
    // standing
    const legC = (id, x, col, paw) => `<g transform="translate(${x},-32)"><g data-j="${id}"><rect x="-6" y="-2" width="12" height="33" rx="6" fill="${col}"/>${paw ? `<ellipse cx="2" cy="30" rx="8" ry="4.5" fill="${c.belly}"/>` : ''}</g></g>`;
    return `<g data-j="body">
      <path data-k="tail" fill="none" stroke="${c.fur}" stroke-width="11" stroke-linecap="round"/><path data-k="tailTip" fill="none" stroke="${c.furD}" stroke-width="11" stroke-linecap="round"/>
      ${legC('lb2', -30, c.furD)}${legC('lf2', 28, c.furD)}
      <ellipse cx="0" cy="-46" rx="46" ry="21" fill="${c.fur}"/>
      <ellipse cx="6" cy="-36" rx="30" ry="9" fill="${c.belly}" opacity=".85"/>
      <path d="M-20 -66 Q-16 -54 -22 -44" fill="none" stroke="${c.furD}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-4 -67 Q0 -55 -6 -45" fill="none" stroke="${c.furD}" stroke-width="5" stroke-linecap="round"/>
      <path d="M12 -66 Q15 -56 10 -48" fill="none" stroke="${c.furD}" stroke-width="5" stroke-linecap="round"/>
      ${legC('lb', -22, c.fur, 1)}${legC('lf', 34, c.fur, 1)}
      <g transform="translate(44,-66)">${catHead(c)}</g>
    </g>`;
  }
  const CAT_BASE = { lf: 0, lf2: 0, lb: 0, lb2: 0, tail: 0, head: 0, hx: 0, hy: 0, bx: 0, by: 0, br: 0, sy: 1, eyes: 'open', tongue: 0 };
  const CAT_NUM = ['lf', 'lf2', 'lb', 'lb2', 'tail', 'head', 'hx', 'hy', 'bx', 'by', 'br', 'sy', 'tongue'];
  const CAT_JOINT = {
    lf: (p) => `rotate(${p.lf.toFixed(1)})`, lf2: (p) => `rotate(${p.lf2.toFixed(1)})`, lb: (p) => `rotate(${p.lb.toFixed(1)})`, lb2: (p) => `rotate(${p.lb2.toFixed(1)})`,
    tail: (p) => `rotate(${p.tail.toFixed(1)})`,
    head: (p) => `translate(${p.hx.toFixed(1)},${p.hy.toFixed(1)}) rotate(${p.head.toFixed(1)})`,
    body: (p) => `translate(${p.bx.toFixed(1)},${p.by.toFixed(1)}) rotate(${p.br.toFixed(1)}) scale(1,${p.sy.toFixed(3)})`
  };
  const CAT_ACTS = {
    sleep: { form: 'curl', f: (t, a) => { if (a && a.scene && Math.random() < 0.012) a.scene.zzz(a.x - 40 * a.s, a.y - 70 * a.s); return { sy: 1 + Math.sin(t * 1.5) * 0.025, by: -Math.sin(t * 1.5) * 0.6, head: Math.sin(t * 0.7) * 2 }; } },
    sit: { form: 'sit', f: (t) => ({ tail: Math.sin(t * 1.3) * 10, head: Math.sin(t * 0.8) * 4 }) },
    purr: { form: 'sit', f: (t, a) => { if (a && a.scene && Math.random() < 0.012) a.scene.word(a.x + 30 * a.s, a.y - 120 * a.s, 'purr…', 0.8); return { eyes: 'closed', bx: Math.sin(t * 70) * 0.5, tail: Math.sin(t * 1.1) * 12, head: 6 + Math.sin(t * 0.8) * 3 }; } },
    wash: { form: 'sit', f: (t) => { const p = cyc(t, 1.4), k = bump(p, 0.1, 0.9); return { lf: -120 * k, head: -14 * k, eyes: k > 0.3 ? 'closed' : 'open', tongue: k > 0.4 ? 1 : 0, tail: Math.sin(t * 1.2) * 8 }; } },
    play: { form: 'sit', f: (t, a) => { const p = cyc(t, 1.6), k = bump(p, 0.15, 0.55); if (a && p > 0.3 && p < 0.34 && !a._p) { a._p = 1; if (a.onBat) a.onBat(); } if (p < 0.1) a._p = 0; return { lf: -70 * k, head: 8 + 6 * k, tail: Math.sin(t * 3) * 14 }; } },
    walk: { form: 'stand', f: (t) => { const s = Math.sin(t * 5); return { lf: s * 24, lb: -s * 24, lf2: -s * 24, lb2: s * 24, by: -Math.abs(Math.cos(t * 6)) * 2, tail: Math.sin(t * 3) * 10, head: Math.sin(t * 6) * 2 }; } },
    stand: { form: 'stand', f: (t) => ({ tail: Math.sin(t * 1.5) * 12, head: Math.sin(t * 0.8) * 3, by: Math.sin(t * 2) * 0.5 }) },
    chase: { form: 'stand', f: (t, a) => { if (a && a.scene && Math.random() < 0.08) { a.scene.puff(a.x - 44 * a.s * a.flip, a.y, 1); a.scene.dash(a.x - 82 * a.s * a.flip, a.y - rnd(24, 84) * a.s, a.flip); } const p = cyc(t, 0.9), air = bump(p, 0.15, 0.75), s = Math.sin(p * Math.PI * 2); return { by: -34 * air, br: -10 * Math.cos(p * Math.PI * 2) * air, lf: -40 * air + 15 * s, lf2: -30 * air, lb: 40 * air, lb2: 30 * air, tail: 20 + 10 * s, head: -8 * air }; } },
    pounce: { form: 'stand', f: (t) => { const p = cyc(t, 2.6), crouchK = clamp(p / 0.4, 0, 1) * (p < 0.45 ? 1 : 0), air = bump(p, 0.45, 0.75); return { sy: 1 - 0.12 * crouchK, by: 6 * crouchK - 50 * air, br: -12 * air, tail: 25 * crouchK + Math.sin(t * 20) * 6 * crouchK, lf: -45 * air, lb: 40 * air, lf2: -35 * air, lb2: 30 * air, hx: 0 }; } },
    drink: { form: 'stand', f: (t) => ({ head: 24, hx: 6, hy: 30, tongue: Math.sin(t * 12) > 0 ? 1 : 0, eyes: 'closed', tail: Math.sin(t * 1.5) * 10, lf: -6, lf2: -6 }) },
    jump: { form: 'stand', f: (t) => { const p = cyc(t, 1.4), crouchK = bump(p, 0, 0.3), air = bump(p, 0.25, 0.85); return { sy: 1 - 0.1 * crouchK, by: 5 * crouchK - 70 * air, br: -14 * Math.cos(Math.PI * (p - 0.25) / 0.6) * air, lf: -50 * air, lf2: -40 * air, lb: 50 * air, lb2: 40 * air, tail: 30 * air }; } },
    stretch: { form: 'stand', f: (t) => { const k = S01(t * 1.2); return { br: 8 * k, by: 6 * k, lf: -30 * k, lf2: -30 * k, tail: 30 + 10 * k, eyes: k > 0.6 ? 'closed' : 'open' }; } },
    hugged: { form: 'sit', f: (t) => ({ eyes: 'closed', tail: Math.sin(t * 1.4) * 14, head: 10 }) },
    hide: { form: 'sit', f: (t) => ({ head: Math.sin(t * 1.4) * 8, tail: 0 }) }
  };

  /* ===================================================================
     PARTICLES – notes, bubbles, dirt, drops, Zs, sparkles… (few at a time)
     =================================================================== */
  const P_SVG = {
    note: () => `<g><ellipse cx="0" cy="8" rx="6" ry="4.5" fill="#6d597a" transform="rotate(-20 0 8)"/><rect x="4" y="-14" width="2.6" height="22" rx="1" fill="#6d597a"/><path d="M6.6 -14 q8 3 6 12" fill="none" stroke="#6d597a" stroke-width="2.6" stroke-linecap="round"/></g>`,
    bubble: (s) => `<g><circle r="${(9 * s).toFixed(1)}" fill="rgba(200,235,255,.25)" stroke="#8ec9ec" stroke-width="2"/><circle cx="${(-3 * s).toFixed(1)}" cy="${(-3 * s).toFixed(1)}" r="${(2.2 * s).toFixed(1)}" fill="#fff"/></g>`,
    dash: () => `<path d="M-22 0 L14 0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`,
    clapLines: () => `<path d="M-50 -16 L-64 -24 M-54 0 L-70 0 M-50 16 L-64 24 M50 -16 L64 -24 M54 0 L70 0 M50 16 L64 24" stroke="#f2a93b" stroke-width="5" stroke-linecap="round"/>`,
    dirt: () => `<ellipse rx="5" ry="4" fill="#7f4f24"/>`,
    drop: () => `<path d="M0 -6 Q5 1 0 5 Q-5 1 0 -6Z" fill="#6fb3e4"/>`,
    rain: () => `<rect x="-1" y="-9" width="2.2" height="16" rx="1.1" fill="#7fb2dd" opacity=".85"/>`,
    snow: () => `<circle r="${rnd(2.5, 4.5).toFixed(1)}" fill="#fff" stroke="#d6e4f0" stroke-width=".8"/>`,
    leaf: () => `<path d="M0 -8 Q8 -2 0 8 Q-8 -2 0 -8Z" fill="${['#e4893a', '#d9622b', '#e9b33d', '#c8552d'][Math.floor(Math.random() * 4)]}"/>`,
    puff: () => `<circle r="7" fill="#e6dccb" opacity=".8"/>`,
    spark: () => `<path d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4Z" fill="#f5c542"/>`,
    heart: () => `<path d="M0 6 C-12 -2 -6 -12 0 -5 C6 -12 12 -2 0 6Z" fill="#ef8a9a"/>`,
    seed: () => `<ellipse rx="3.2" ry="2.4" fill="#7cae5a"/>`,
    spray: () => `<circle r="${rnd(1.5, 3).toFixed(1)}" fill="#bfe3fb"/>`,
    star: () => `<path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z" fill="#fff6c8"/>`,
    smoke: () => `<circle r="${rnd(8, 14).toFixed(1)}" fill="#eef1f4" opacity=".9"/>`,
    fire: () => `<circle r="${rnd(4, 8).toFixed(1)}" fill="${Math.random() < 0.5 ? '#f48c06' : '#ffd13b'}"/>`
  };

  /* ===================================================================
     THE SCENE – layers, actors, particles, role glows
     =================================================================== */
  let sceneCount = 0;
  const scenes = new Set();
  const GLOW = { who: '#e8833a', doing: '#e3b52c', what: '#3fa463', where: '#4a89dc', join: '#e06aa0', why: '#8e6cc9', when: '#9c6b3f', end: '#2f855a', hint: '#f5c542' };

  function el(tag, attrs, html) {
    const e = document.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k]));
    if (html != null) e.innerHTML = html;
    return e;
  }

  const unlight = (e) => { if (e._cut) e.setAttribute('filter', e._cut); else e.removeAttribute('filter'); };
  /* A background as sheets of paper: a flat sky, then each big shape with its own edge and shadow. Things that move (waves, stars) stay plain. */
  function paperBg(g, out, id) {
    const main = g.lastElementChild.tagName === 'g' && g.lastElementChild.hasAttribute('clip-path') ? g.lastElementChild : g;
    const kids = [...main.children].filter((e) => !/^(defs|clipPath|image)$/.test(e.tagName));
    kids.forEach((e) => { if (e.tagName === 'rect' && /url\(/.test(e.getAttribute('fill') || '')) e.setAttribute('fill', out.edge ? out.edge[0] : '#dfe9ee'); });
    const cut = (e, n) => { if (!e.querySelector('.waves,.tw,.seafront') && !e.classList.contains('waves') && !e.classList.contains('tw')) e.setAttribute('filter', `url(#${id}-${n})`); };
    kids.forEach((e) => {
      let b; try { b = e.getBBox(); } catch (x) { return; }
      if (!b.width || (b.width > 760 && (b.y <= 2 || b.y >= 385))) { if (e.tagName !== 'g') return; }   // the sky or the wall itself, and the ground that goes on below
      if (e.tagName === 'g' && [...e.children].some((c) => { const k = c.getBBox(); return k.width > 760; })) {
        [...e.children].forEach((c) => { const k = c.getBBox(); if (k.width * k.height > 2500 && !(k.width > 760 && (k.y <= 2 || k.y >= 385))) cut(c, k.width > 760 ? 'far' : 'flat'); });
      } else if (b.width * b.height > 300) cut(e, b.width > 760 ? 'far' : 'flat');
    });
    // the ground goes on below without a paper edge across it
    g.appendChild(el('rect', { x: -800, y: 396, width: 2400, height: 604, fill: out.edge ? out.edge[1] : '#f6f1e7' }));
  }
  function makeScene(svg, opts) {
    opts = opts || {};
    const id = 'sb' + (++sceneCount);
    svg.setAttribute('viewBox', opts.viewBox || '0 0 800 400');
    svg.setAttribute('preserveAspectRatio', opts.aspect || 'xMidYMid meet');
    // opts.paper: the picture is made of cut paper (PAPER-LOOK.md). Everyone and everything gets a pale die-cut edge and a shadow, the sky is
    // one flat colour, and the background is a picture of its own underneath, so its many edges are worked out only once.
    const under = opts.paper ? el('svg', { class: 'paper-under', 'aria-hidden': 'true', viewBox: svg.getAttribute('viewBox'), preserveAspectRatio: svg.getAttribute('preserveAspectRatio') }) : null;
    if (under) svg.parentNode.insertBefore(under, svg);
    const cutFilter = (n, r, dx, dy, blur, dark) => `<filter id="${id}-${n}" x="-15%" y="-15%" width="135%" height="135%" color-interpolation-filters="sRGB"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="2.2" intercept="-.8"/></feComponentTransfer><feMorphology in="a" operator="dilate" radius="${r}" result="big"/><feFlood flood-color="#FBF6EA"/><feComposite in2="big" operator="in" result="rim"/><feOffset in="big" dx="${dx}" dy="${dy}"${blur ? ' result="o"' : ' result="sh"'}/>${blur ? `<feGaussianBlur in="o" stdDeviation="${blur}" result="sh"/>` : ''}<feFlood flood-color="#4A341C" flood-opacity="${dark}"/><feComposite in2="sh" operator="in" result="shade"/><feMerge><feMergeNode in="shade"/><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    // (made of paper: a coloured edge round the cut-out, not a glow)
    const ring = (r) => `<filter id="${id}-g-${r}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="2.2" intercept="-.8"/></feComponentTransfer><feMorphology in="a" operator="dilate" radius="1.9" result="in"/><feFlood flood-color="#FBF6EA"/><feComposite in2="in" operator="in" result="rim"/><feMorphology in="a" operator="dilate" radius="5" result="out"/><feFlood flood-color="${GLOW[r]}"/><feComposite in2="out" operator="in" result="edge"/><feMerge><feMergeNode in="edge"/><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    const filters = under ? Object.keys(GLOW).map(ring).join('') : Object.keys(GLOW).map((r) => `<filter id="${id}-g-${r}" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="7" flood-color="${GLOW[r]}" flood-opacity="1"/><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="${GLOW[r]}" flood-opacity=".9"/></filter>`).join('');
    if (under) under.innerHTML = `<defs>${cutFilter('far', 1.5, 1.5, -1, 2, 0.26)}${cutFilter('flat', 1.4, 2, 3, 2, 0.28)}</defs><g class="L-bg"></g>`;
    svg.innerHTML = `<defs>${filters}${under ? cutFilter('cut', 1.9, 3, 4.5, 0, 0.22) : ''}</defs><g class="L-bg"></g><g class="L-back"></g><g class="L-act"></g><g class="L-front"></g><g class="L-fx"></g><g class="L-top"></g>`;
    const L = { bg: (under || svg).querySelector('.L-bg'), back: svg.querySelector('.L-back'), act: svg.querySelector('.L-act'), front: svg.querySelector('.L-front'), fx: svg.querySelector('.L-fx'), top: svg.querySelector('.L-top') };
    const S = {
      id, svg, under, L, cut: under ? `url(#${id}-cut)` : '', actors: [], parts: [], emitters: [], places: {}, t: 0, alive: true, opts,
      clear() {
        S.actors.forEach((a) => a.remove && a.remove());
        S.actors = []; S.parts = []; S.emitters = []; S.places = {}; S.ticks = [];
        Object.values(L).forEach((g) => { g.innerHTML = ''; });
        S.t = 0;
      },
      qa(sel) { return under ? [...under.querySelectorAll(sel), ...svg.querySelectorAll(sel)] : [...svg.querySelectorAll(sel)]; },   // anywhere in the picture
      view(v) { svg.setAttribute('viewBox', v); if (under) under.setAttribute('viewBox', v); },
      ticks: [],
      onTick(fn) { S.ticks.push(fn); },
      /* Swimming: hide a character below the water line (ly, in its own units) and ring it with gentle ripples. */
      waterline(a, ly, o) {
        o = o || {};
        const cid = `${id}-wl${S.actors.length}-${Math.round(S.t * 1000)}`;
        L.back.insertAdjacentHTML('beforeend', `<clipPath id="${cid}"><rect x="-500" y="-700" width="1000" height="${700 + ly}"/></clipPath>`);
        a.g.setAttribute('clip-path', `url(#${cid})`);
        const r = el('g', { fill: 'none', stroke: '#e6f5fc', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
        L.front.appendChild(r);
        r.innerHTML = '<ellipse/><ellipse/><ellipse/><path stroke-width="3.2"/>';
        const kids = [...r.children], w = o.w || 70, dx = o.dx || 0;
        S.onTick((t) => {
          const cx = a.x + dx * a.s * a.flip, cy = a.y + ly * a.s;
          kids.slice(0, 3).forEach((e, i) => {
            const k = ((t * 0.45 + i / 3) % 1 + 1) % 1;
            e.setAttribute('cx', cx.toFixed(1)); e.setAttribute('cy', (cy + 2).toFixed(1));
            e.setAttribute('rx', (w * a.s * (0.75 + 0.7 * k)).toFixed(1)); e.setAttribute('ry', (7 * a.s * (0.8 + 0.6 * k)).toFixed(1));
            e.setAttribute('opacity', (0.85 * (1 - k)).toFixed(2));
          });
          const hw = w * 0.72 * a.s, wob = Math.sin(t * 5) * 2;
          kids[3].setAttribute('d', `M${(cx - hw).toFixed(1)} ${cy.toFixed(1)} q${(hw / 2).toFixed(1)} ${(-4 + wob).toFixed(1)} ${hw.toFixed(1)} 0 t${hw.toFixed(1)} 0`);
        });
        return a;
      },
      bg(name, o) {
        L.bg.innerHTML = '';
        const B = window.SB_THINGS && window.SB_THINGS.bgs[name];
        if (!B) return;
        const out = B(o || {});
        const main = out.svg || out;
        // Wide screens: the picture carries on to the left and right (mirrored copies, without words or places).
        // Drawn as one flat picture, so there is no seam where it meets the middle.
        let ext = '';
        if (out.mirror !== false) {
          const side = main.replace(/<!--solo-->[\s\S]*?<!--\/solo-->/g, '').replace(/<text[\s\S]*?<\/text>/g, '');
          const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" width="800" height="400">${side}</svg>`);
          ext = `<image href="${url}" x="0" y="0" width="800" height="400" preserveAspectRatio="none" transform="matrix(-1 0 0 1 4 0)"/><image href="${url}" x="0" y="0" width="800" height="400" preserveAspectRatio="none" transform="matrix(-1 0 0 1 1596 0)"/>`;
        }
        // Tall screens: sky colour above and ground colour below, so there are no empty bands.
        const edge = out.edge || ['#f6f1e7', '#f6f1e7'];
        // The copies go underneath and reach 4 units into the middle; the crisp picture is cut to exactly 0–800 and
        // laid on top, so its soft edge sits on matching colour (no light seam) and its wide sky can't hide the copies.
        const cut = ext ? `${id}-bgcut` : '';
        L.bg.innerHTML = `<rect x="-800" y="-600" width="2400" height="606" fill="${edge[0]}"/><rect x="-800" y="394" width="2400" height="606" fill="${edge[1]}"/>` + ext +
          (cut ? `<clipPath id="${cut}"><rect x="0" y="-600" width="800" height="1600"/></clipPath><g clip-path="url(#${cut})">${main}</g>` : main);
        if (out.front) L.front.insertAdjacentHTML('beforeend', out.front);
        if (under) paperBg(L.bg, out, id);
        S.qa('[data-place]').forEach((p) => { S.places[p.getAttribute('data-place')] = p; });
        if (out.tick) S.onTick(out.tick.bind(null, S));
        if (out.fx) out.fx(S);
      },
      kid(name, o) { const a = makeKid(S, name, o || {}); S.actors.push(a); return a; },
      cat(o) { const a = makeCat(S, o || {}); S.actors.push(a); return a; },
      make(kind, o) { const f = FACTORIES[kind]; if (!f) { console.warn('No character', kind); return null; } const a = f(S, o || {}, INTERNAL); S.actors.push(a); return a; },
      dog(o) { return S.make('dog', o); },
      owl(o) { return S.make('owl', o); },
      thing(name, o) { const a = makeThing(S, name, o || {}); if (a) S.actors.push(a); return a; },
      prop(name, o) { o = Object.assign({ static: true }, o || {}); return S.thing(name, o); },
      // Particles
      spawn(kind, x, y, p) {
        if (REDUCED && !p.keep) return;
        const g = el('g', { class: 'pt' }, P_SVG[kind] ? P_SVG[kind](p.size || 1) : '');
        (p.layer ? L[p.layer] : L.fx).appendChild(g);
        S.parts.push(Object.assign({ g, x, y, vx: 0, vy: 0, ax: 0, ay: 0, life: 2, age: 0, rot: 0, vr: 0, sway: 0, fade: 0.3, grow: 0, sc: 1 }, p));
      },
      note(x, y, k) { S.spawn('note', x, y, { vx: rnd(-10, 14), vy: -34, life: 2.4, sway: 14, sc: rnd(0.8, 1.1) * (k || 1) }); },
      dash(x, y, dir) { S.spawn('dash', x, y, { vx: -90 * (dir || 1), life: 0.45, fade: 0.6 }); },
      clapLines(x, y, k) { S.spawn('clapLines', x, y, { life: 0.3, fade: 0.4, grow: 0.3, sc: k || 1 }); },
      bubble(x, y, s, p) { S.spawn('bubble', x, y, { size: s || 1, vx: rnd(-12, 22), vy: rnd(-36, -22), life: rnd(2.2, 3.4), sway: 10, sc: rnd(0.7, 1.3), pop: true, ...(p || {}) }); },
      dirt(x, y) { for (let i = 0; i < 5; i++) S.spawn('dirt', x + rnd(-6, 6), y - 6, { vx: rnd(10, 70), vy: rnd(-130, -70), ay: 300, life: 1, sc: rnd(0.6, 1.2) }); },
      puff(x, y, n) { for (let i = 0; i < (n || 2); i++) S.spawn('puff', x + rnd(-8, 8), y - 4, { vx: rnd(-26, 26), vy: rnd(-14, -4), life: 0.7, grow: 1.2, fade: 0.6, sc: rnd(0.5, 0.9) }); },
      spark(x, y, n) { for (let i = 0; i < (n || 1); i++) S.spawn('spark', x + rnd(-6, 6), y + rnd(-6, 6), { life: 0.5, vr: 200, grow: 0.8, fade: 0.4, sc: rnd(0.5, 0.9) }); },
      zzz(x, y) { S.word(x, y, 'z', 0.9, { vx: -12, vy: -20, life: 2.6, sway: 8, color: '#4a6fa5' }); },
      splash(x, y) { for (let i = 0; i < 3; i++) S.spawn('drop', x + rnd(-8, 8), y, { vx: rnd(-50, 50), vy: rnd(-110, -60), ay: 320, life: 0.7, sc: rnd(0.6, 1) }); },
      spray(x, y, dir) { for (let i = 0; i < 9; i++) S.spawn('spray', x + 30 * (dir || 1), y, { vx: (dir || 1) * rnd(60, 160), vy: rnd(-40, 40), life: 0.6, fade: 0.5 }); },
      hearts(x, y) { S.spawn('heart', x, y, { vx: rnd(-10, 10), vy: -30, life: 1.8, sway: 10, sc: rnd(0.8, 1.2) }); },
      word(x, y, text, size, p) {
        if (REDUCED) return;
        p = p || {};
        // Calm: one of each word at a time ("Ha ha!" never piles up on itself); sleepy z's may overlap
        if (text !== 'z' && S.parts.some((q) => q.word === text && q.age < q.life * 0.85)) return;
        const g = el('g', { class: 'pt' }, `<text text-anchor="middle" font-family="Quicksand, sans-serif" font-weight="700" font-size="${Math.round(26 * (size || 1))}" fill="${p.color || '#5a4a8a'}" stroke="#fff" stroke-width="5" paint-order="stroke">${text}</text>`);
        L.top.appendChild(g);
        S.parts.push(Object.assign({ g, x, y, vx: 0, vy: -18, ax: 0, ay: 0, life: 1.6, age: 0, rot: 0, vr: 0, sway: 0, fade: 0.5, grow: 0.15, sc: 1, popIn: true, word: text }, p));
      },
      emit(kind, o) { S.emitters.push(Object.assign({ kind, rate: 6, acc: 0 }, o)); },
      // Role glows: the part of the picture that a card is about lights up in its colour.
      glow(role, ms, colour) {
        const els = S.qa(`[data-role~="${role}"]`);
        const f = `url(#${id}-g-${colour || role})`;
        els.forEach((e) => {
          const was = e.getAttribute('filter') || '';
          if (!/-g-/.test(was)) e._cut = was;
          e.setAttribute('filter', f);
          clearTimeout(e._gt);
          e._gt = setTimeout(() => unlight(e), ms || 1500);
        });
        S.actors.forEach((a) => { if (a.roles && a.roles.includes(role)) a.pop = 1; });
        return els.length;
      },
      unglow() { S.qa('[filter]').forEach((e) => { if (/-g-/.test(e.getAttribute('filter'))) unlight(e); }); },
      stop() { S.alive = false; scenes.delete(S); },
      step(dt) { stepScene(S, dt); },
      start() { S.alive = true; scenes.add(S); },
      // Where is a point of an actor in scene coordinates (for particles from a hand)?
      pointOf(node) {
        try {
          const m = svg.getScreenCTM().inverse().multiply(node.getScreenCTM());
          return { x: m.e, y: m.f };
        } catch (e) { return { x: 400, y: 200 }; }
      }
    };
    scenes.add(S);
    return S;
  }

  /* ---------- Actors ---------- */
  function setRoles(g, roles) { if (roles && roles.length) g.setAttribute('data-role', roles.join(' ')); }
  function baseActor(S, o, layer) {
    const g = el('g', { class: 'actor' });
    let home = o.layer ? S.L[o.layer] : layer || S.L.act;
    if (S.cut) { home = home.appendChild(el('g', { filter: S.cut })); }   // (its own group, so a glow can still be put on the actor)
    home.appendChild(g);
    const a = {
      scene: S, g, x: o.x == null ? 400 : o.x, y: o.y == null ? 330 : o.y, s: o.s || 1, flip: o.flip ? -1 : 1, rot: o.rot || 0,
      roles: o.roles || [], pop: 0, action: o.act || 'idle', actT0: S.t, prev: null, blendT: 1, talking: false,
      nextBlink: S.t + rnd(1.5, 4), blinkUntil: 0, opacity: 1,
      remove() { g.remove(); }
    };
    setRoles(g, a.roles);
    return a;
  }
  function rootTransform(a, extraY) {
    const pop = a.pop > 0 ? 1 + 0.06 * Math.sin(Math.PI * a.pop) : 1;
    return `translate(${a.x.toFixed(1)},${(a.y + (extraY || 0)).toFixed(1)}) rotate(${a.rot}) scale(${(a.s * a.flip * pop).toFixed(3)},${(a.s * pop).toFixed(3)})`;
  }

  /* A gentle spring: overshoots a little, then settles (hair, ears, tails). */
  function spring(s, target, dt, k, c) { const h = Math.min(dt, 0.033); s.v += (-(s.x - target) * k - s.v * c) * h; s.x += s.v * h; return s.x; }
  /* A tail made of segments; each one follows the one before a little later, so it swishes like a whip. */
  function tailChain(st, x0, y0, dirs, seg, offset, waveAmp, waveSpeed, t, dt) {
    if (!st.lag) st.lag = dirs.map(() => offset);
    const pts = [[x0, y0]];
    let x = x0, y = y0;
    dirs.forEach((d, i) => {
      const rate = 22 / (1 + i * 0.75);
      st.lag[i] += (offset - st.lag[i]) * (1 - Math.exp(-dt * rate));
      const ang = (d + st.lag[i] + Math.sin(t * waveSpeed - i * 0.85) * waveAmp * (i + 1) / dirs.length) * D2R;
      x += Math.cos(ang) * seg; y += Math.sin(ang) * seg;
      pts.push([x, y]);
    });
    let dd = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      dd += `Q${f1(pts[i][0])} ${f1(pts[i][1])} ${f1(mx)} ${f1(my)}`;
    }
    const n = pts.length - 1;
    dd += `L${f1(pts[n][0])} ${f1(pts[n][1])}`;
    const tm = [(pts[n - 1][0] + pts[n][0]) / 2, (pts[n - 1][1] + pts[n][1]) / 2];
    return { d: dd, tip: `M${f1(tm[0])} ${f1(tm[1])}L${f1(pts[n][0])} ${f1(pts[n][1])}` };
  }

  function makeKid(S, name, o) {
    const a = baseActor(S, o);
    a.kind = 'kid'; a.name = name;
    a.g.innerHTML = `<ellipse class="shadow" cx="0" cy="1" rx="32" ry="6.5" fill="rgba(40,40,60,.15)"/>` + kidMarkup(name);
    if (o.noShadow) a.g.querySelector('.shadow').remove();
    const q = (k) => a.g.querySelector(`[data-k="${k}"]`), qa = (k) => Array.from(a.g.querySelectorAll(`[data-k="${k}"]`));
    const E = {
      body: q('body'), neck: q('neck'), face: q('face'), mouth: q('mouth'), mouthG: q('mouthG'), tongue: q('tongue'), foam: q('foam'),
      eyes: qa('eye'), happy: qa('happy'), shut: qa('shut'), cheeks: qa('cheek'), browL: q('browL'), browR: q('browR'),
      puffL: q('puffL'), puffR: q('puffR'), tieL: q('tieL'), tieR: q('tieR'), tuft: q('tuft'), leg: {}, shorts: {}, sock: {}, shoe: {}, arm: {}, sleeve: {}
    };
    ['L', 'R'].forEach((s) => { ['leg', 'shorts', 'sock', 'shoe', 'arm', 'sleeve'].forEach((k) => { E[k][s] = q(k + s); }); });
    ['torso', 'earL', 'earR', 'nose', 'limbL', 'ropeB', 'ropeF'].forEach((k) => { E[k] = q(k); });
    E.fingers = qa('finger');
    a.E = E;
    a.handEl = { L: a.g.querySelector('[data-hand="L"]'), R: a.g.querySelector('[data-hand="R"]') };
    a.hands = { L: a.handEl.L.querySelector('.held'), R: a.handEl.R.querySelector('.held') };
    a.hatEl = a.g.querySelector('.hat');
    a.shadow = a.g.querySelector('.shadow');
    a.cur = Object.assign({}, KID_BASE);
    a.pose = a.cur;
    a.fc = { w: 8, s: 1, o: 0, x: 0, lid: 0, sq: 0, brow: 0 };
    a.hairX = { x: 0, v: 0 }; a.hairY = { x: 0, v: 0 }; a.prevH = null;
    a.extra = o.pose || null;
    a.first = true; a.blinkAt = null;
    a.act = (n) => { if (n === a.action) return a; a.prev = Object.assign({}, a.cur); a.blendT = 0; a.action = n; a.actT0 = S.t; return a; };
    a.hold = (side, prop, po) => {
      po = po || {};
      const T = window.SB_THINGS && window.SB_THINGS.held[prop];
      a.hands[side].innerHTML = T ? `<g transform="translate(${po.dx || 0},${po.dy || 0}) rotate(${po.rot || 0}) scale(${po.s || 1})"${po.roles ? ` data-role="${po.roles.join(' ')}"` : ''}>${T}</g>` : '';
      return a;
    };
    a.hat = (h) => { const T = window.SB_THINGS && window.SB_THINGS.hats[h]; a.hatEl.innerHTML = T || ''; return a; };
    a.update = (t, dt) => {
      if (a.path) a.path(t, a);
      const fn = KID_ACTS[a.action] || KID_ACTS.idle;
      const lt = REDUCED ? KID_STILL[a.action] || 0.6 : t - a.actT0;
      const res = fn(lt, a) || {};
      const tg = Object.assign({}, KID_BASE, a.extra || {}, res);
      if (a.blendT < 1 && a.prev) {
        a.blendT = Math.min(1, a.blendT + dt / 0.35);
        const kb = ease(a.blendT);
        KID_NUM.forEach((n) => { tg[n] = lerp(a.prev[n], tg[n], kb); });
      }
      const p = a.cur, kj = a.first ? 1 : 1 - Math.exp(-dt * 24);
      KID_NUM.forEach((n) => { p[n] += (tg[n] - p[n]) * kj; });
      // ---- face: eases between expressions ----
      const M = MOUTH[tg.mouth] || MOUTH.smile, X = EYES[tg.eyes] || EYES.open;
      let mo = M.o, mw = M.w, ms = M.s;
      if (tg.mouth === 'chew') mo = 0.04 + 0.28 * Math.max(0, Math.sin(t * 14));
      if (tg.mouth === 'laugh') mo = 0.5 + 0.35 * Math.abs(Math.sin(t * 14));
      if (a.talking) { mo = 0.12 + 0.42 * Math.abs(Math.sin(t * 12.5) * 0.7 + Math.sin(t * 7.1) * 0.3); mw = 6.2 + Math.sin(t * 5) * 0.8; ms = 0.45; }
      const ft = { w: mw, s: ms, o: mo, x: M.x || 0, lid: X.lid, sq: X.sq, brow: X.brow };
      const kf = a.first ? 1 : 1 - Math.exp(-dt * (a.talking ? 32 : 14));
      FACE_NUM.forEach((n) => { a.fc[n] += (ft[n] - a.fc[n]) * kf; });
      const F = a.fc;
      if (X.lid < 0.5 && X.sq < 0.5 && t > a.nextBlink && !REDUCED) { a.blinkAt = t; a.nextBlink = t + rnd(2.2, 5.2); if (Math.random() < 0.18) a.nextBlink = t + 0.32; }
      const bl = a.blinkAt != null && t - a.blinkAt < 0.18 ? Math.sin(Math.PI * (t - a.blinkAt) / 0.18) : 0;
      const lid = Math.min(1, F.lid + bl * (1 - F.lid));
      // ---- body and limbs ----
      E.body.setAttribute('transform', `translate(${f1(p.bx)},${f1(p.by)}) rotate(${f1(p.br)}) scale(1,${p.sy.toFixed(3)})`);
      const tn = clamp(p.tn, 0, 1), hipX = LEG.hx * (1 - 0.75 * tn), shX = ARM.sx * (1 - 0.72 * tn), hand = {};
      E.torso.setAttribute('transform', `scale(${(1 - 0.27 * tn).toFixed(3)},1)`);
      E.earR.setAttribute('opacity', (1 - tn).toFixed(2)); E.earL.setAttribute('cx', f1(-34 + 4 * tn)); E.nose.setAttribute('opacity', clamp(tn * 2 - 0.6, 0, 1).toFixed(2));
      if ((tn > 0.45) !== !!a.farArm) { a.farArm = tn > 0.45; if (a.farArm) E.body.insertBefore(E.limbL, E.body.firstChild); else E.body.appendChild(E.limbL); }   // the far arm goes behind
      ['L', 'R'].forEach((s) => {
        const sx = s === 'L' ? -1 : 1;
        const lg = bend(sx * hipX, LEG.hy, p['hip' + s], LEG.th * p['th' + s], p['kn' + s], LEG.sh * p['sk' + s]);
        E.leg[s].setAttribute('d', curveD(lg));
        if (E.shorts[s]) { E.shorts[s].setAttribute('d', partD(lg, 0, 0.5)); E.sock[s].setAttribute('d', partD(lg, 0.84, 0.94)); }
        E.shoe[s].setAttribute('transform', `translate(${f1(lg.wx + tn * (s === 'L' ? 7 : 3))},${f1(lg.wy)}) rotate(${f1(clamp(lg.ang * (0.35 + 0.5 * tn), -35, 35 + 40 * tn))})`);
        let shA = p['sh' + s], elA = p['el' + s];
        const ikw = clamp(p['ik' + s], 0, 1);
        if (ikw > 0.002) {
          let tx = p['ix' + s], ty = p['iy' + s];
          const mk = clamp(p['m' + s], 0, 1);
          if (mk > 0.001) { const m = mouthPt(p); tx += (m.x + p['mx' + s] - tx) * mk; ty += (m.y + p['my' + s] - ty) * mk; }
          const r = reach(sx * shX, ARM.sy, tx, ty, ARM.up, ARM.fore, sx);
          let dsh = r.sh - shA; while (dsh > 180) dsh -= 360; while (dsh < -180) dsh += 360;
          shA += dsh * ikw; elA += (r.el - elA) * ikw;
        }
        const am = bend(sx * shX, ARM.sy, shA, ARM.up, elA, ARM.fore);
        E.arm[s].setAttribute('d', curveD(am));
        E.sleeve[s].setAttribute('d', partD(am, 0, 0.4));
        const hl = clamp(p['hl' + s], 0, 1);
        let hang = am.ang; if (hl > 0.001) { let dh = p['ha' + s] - hang; while (dh > 180) dh -= 360; while (dh < -180) dh += 360; hang += dh * hl; }
        a.handEl[s].setAttribute('transform', `translate(${f1(am.wx)},${f1(am.wy)}) rotate(${f1(hang)}) scale(${p.hs.toFixed(2)})`);
        hand[s] = { x: am.wx + p.bx, y: am.wy + p.by };
      });
      E.fingers.forEach((n, i) => { n.style.display = i === 1 && tg.finger ? '' : 'none'; });
      // ---- the skipping rope: from hand to hand, over the head and under the feet ----
      const rope = tg.rope != null;
      if (rope || a.roped) {
        a.roped = rope;
        const co = Math.cos(tg.rope || 0), front = Math.sin(tg.rope || 0) > 0, my = -78 + (co > 0 ? 112 : 190) * co, w = 104;
        const d = rope ? `M${f1(hand.L.x)} ${f1(hand.L.y)}C${-w} ${f1(my)} ${w} ${f1(my)} ${f1(hand.R.x)} ${f1(hand.R.y)}` : '';
        E.ropeF.setAttribute('d', d); E.ropeB.setAttribute('d', d);
        E.ropeF.style.display = rope && front ? '' : 'none'; E.ropeB.style.display = rope && !front ? '' : 'none';
      }
      E.neck.setAttribute('transform', `translate(0,-112) rotate(${f1(p.neck)})`);
      E.face.setAttribute('transform', `translate(${f1(p.look * 3.5 + tn * FACE_TURN)},${f1(p.lookY * 2.5)}) scale(${(1 - 0.12 * tn).toFixed(3)},1)`);
      const eo = (1 - F.sq) * (lid > 0.88 ? 0 : 1);
      E.eyes.forEach((e) => { e.setAttribute('transform', `translate(${f1(p.look * 1.5)},${f1(p.lookY * 1.2)}) scale(1,${Math.max(0.06, 1 - lid).toFixed(3)})`); e.setAttribute('opacity', eo.toFixed(2)); });
      E.happy.forEach((e) => e.setAttribute('opacity', (F.sq * (1 - lid)).toFixed(2)));
      E.shut.forEach((e) => e.setAttribute('opacity', (clamp((lid - 0.7) / 0.25, 0, 1) * (1 - F.sq)).toFixed(2)));
      E.browL.setAttribute('transform', `translate(0,${f1(-F.brow * 3)}) rotate(${f1(Math.min(0, F.brow) * -7)} -12 -12)`);
      E.browR.setAttribute('transform', `translate(0,${f1(-F.brow * 3)}) rotate(${f1(Math.min(0, F.brow) * 7)} 12 -12)`);
      E.mouth.setAttribute('d', mouthD(F.w, F.s, Math.max(0, F.o)));
      E.mouthG.setAttribute('transform', `translate(${f1(F.x)},0)`);
      E.tongue.setAttribute('opacity', clamp((F.o - 0.3) * 3, 0, 1).toFixed(2));
      E.tongue.setAttribute('cy', f1(-F.s * 2.2 + F.s * 4 + F.o * 9));
      E.foam.style.display = tg.mouth === 'brush' ? '' : 'none';
      E.cheeks.forEach((c) => c.setAttribute('opacity', (0.42 + 0.28 * F.sq).toFixed(2)));
      // ---- hair follows the head on a spring ----
      const hx = p.bx + p.br * 1.6 + p.neck * 0.9, hy = p.by;
      if (a.prevH && dt > 0) {
        const vx = (hx - a.prevH.x) / dt, vy = (hy - a.prevH.y) / dt;
        spring(a.hairX, clamp(-vx * 0.03, -7, 7), dt, 160, 8);
        spring(a.hairY, clamp(-vy * 0.035, -8, 8), dt, 160, 8);
      }
      a.prevH = { x: hx, y: hy };
      const HX = REDUCED ? 0 : a.hairX.x, HY = REDUCED ? 0 : a.hairY.x;
      if (E.puffL) {
        E.puffL.setAttribute('transform', `translate(${f1(HX * 0.8 - Math.max(0, HY) * 0.25)},${f1(HY)})`);
        E.puffR.setAttribute('transform', `translate(${f1(HX * 0.8 + Math.max(0, HY) * 0.25)},${f1(HY)})`);
        E.tieL.setAttribute('transform', `translate(${f1(HX * 0.5)},${f1(HY * 0.6)})`);
        E.tieR.setAttribute('transform', `translate(${f1(HX * 0.5)},${f1(HY * 0.6)})`);
      }
      if (E.tuft) E.tuft.setAttribute('transform', `rotate(${f1(HX * 2.2 + HY * 1.8)} 4 -38)`);
      if (a.shadow) { const hgt = Math.max(0, -p.by); a.shadow.setAttribute('transform', `scale(${(1 - Math.min(0.5, hgt / 140)).toFixed(3)},1)`); a.shadow.setAttribute('opacity', (1 - Math.min(0.5, hgt / 160)).toFixed(2)); }
      if (a.pop > 0) a.pop = Math.max(0, a.pop - dt * 2.2);
      a.g.setAttribute('transform', rootTransform(a));
      a.first = false;
    };
    if (KID_PROPS[a.action] && !(o.hold && o.hold.R)) a.hold('R', KID_PROPS[a.action].prop, KID_PROPS[a.action]);
    if (o.hold) Object.keys(o.hold).forEach((side) => { const h = o.hold[side]; if (h) a.hold(side, h.prop || h, h); });
    if (o.hat) a.hat(o.hat);
    a.update(S.t, 1 / 60);
    return a;
  }

  function makeCat(S, o) {
    const a = baseActor(S, o);
    a.kind = 'cat'; a.name = 'milo';
    a.form = '';
    a.build = (form) => {
      a.form = form;
      a.g.innerHTML = `<ellipse class="shadow" cx="${form === 'curl' ? 10 : 0}" cy="1" rx="${form === 'sit' ? 34 : 52}" ry="6" fill="rgba(40,40,60,.15)"/>` + catSvg(form);
      if (o.noShadow) a.g.querySelector('.shadow').remove();
      a.j = {}; a.g.querySelectorAll('[data-j]').forEach((n) => { a.j[n.getAttribute('data-j')] = n; });
      a.ce = a.g.querySelector('[data-p="ceyes"]'); a.ce2 = a.g.querySelector('[data-p="ceyes2"]'); a.tg = a.g.querySelector('[data-p="tongue"]');
      a.tailEl = a.g.querySelector('[data-k="tail"]'); a.tailTip = a.g.querySelector('[data-k="tailTip"]'); a.tailSt = {};
      a._e = ''; a._tg = -1;
    };
    a.pose = Object.assign({}, CAT_BASE);
    a.act = (n) => {
      const A = CAT_ACTS[n] || CAT_ACTS.sit;
      if (A.form !== a.form) { a.build(A.form); a.prev = null; a.blendT = 1; } else { a.prev = Object.assign({}, a.pose); a.blendT = 0; }
      a.action = n; a.actT0 = S.t; return a;
    };
    a.update = (t, dt) => {
      const A = CAT_ACTS[a.action] || CAT_ACTS.sit;
      const lt = REDUCED ? 0.6 : t - a.actT0;
      const target = Object.assign({}, CAT_BASE, A.f(lt, a) || {});
      if (a.blendT < 1 && a.prev) { a.blendT = Math.min(1, a.blendT + dt / 0.3); const k = ease(a.blendT); CAT_NUM.forEach((n) => { target[n] = lerp(a.prev[n], target[n], k); }); }
      if (!a.cur || a.curForm !== a.form) { a.cur = Object.assign({}, target); a.curForm = a.form; }
      const kc = 1 - Math.exp(-dt * 22);
      CAT_NUM.forEach((n) => { a.cur[n] += (target[n] - a.cur[n]) * kc; });
      const cp = Object.assign({}, target, a.cur);
      a.pose = cp;
      Object.keys(CAT_JOINT).forEach((n) => { if (a.j[n]) a.j[n].setAttribute('transform', CAT_JOINT[n](cp)); });
      if (a.tailEl) {
        const sit = a.form === 'sit';
        const tc = tailChain(a.tailSt, sit ? -24 : -42, sit ? -8 : -48, sit ? [178, 186, 205, 240, 275, 300] : [196, 222, 250, 270, 290, 310], sit ? 7.5 : 8.6, cp.tail * 0.8, REDUCED ? 0 : (A.wave || 9), A.waveSpeed || 2.2, t, dt);
        a.tailEl.setAttribute('d', tc.d); a.tailTip.setAttribute('d', tc.tip);
      }
      let eyes = target.eyes;
      if (eyes === 'open') { if (t > a.nextBlink) { a.blinkUntil = t + 0.13; a.nextBlink = t + rnd(2.5, 5); } if (t < a.blinkUntil) eyes = 'blink'; }
      if (a.ce && eyes !== a._e) {
        a._e = eyes;
        a.ce.style.display = eyes === 'closed' ? 'none' : ''; a.ce2.style.display = eyes === 'closed' ? '' : 'none';
        a.ce.setAttribute('transform', eyes === 'blink' ? 'scale(1,0.15)' : '');
      }
      if (a.tg && target.tongue !== a._tg) { a._tg = target.tongue; a.tg.style.display = target.tongue ? '' : 'none'; }
      if (a.pop > 0) a.pop = Math.max(0, a.pop - dt * 2.2);
      if (a.path) a.path(t, a);
      a.g.setAttribute('transform', rootTransform(a));
    };
    a.act(o.act || 'sit');
    a.update(S.t, 1);
    return a;
  }

  /* A creature, prop or thing from things.js: its svg plus an optional little animation. */
  function makeThing(S, name, o) {
    const T = window.SB_THINGS && window.SB_THINGS.things[name];
    if (!T) { console.warn('No thing called', name); return null; }
    const a = baseActor(S, o, T.layer ? S.L[T.layer] : null);
    a.kind = 'thing'; a.name = name; a.opts = o;
    a.g.innerHTML = typeof T.svg === 'function' ? T.svg(o) : T.svg;
    a.p = {}; a.g.querySelectorAll('[data-p]').forEach((n) => { a.p[n.getAttribute('data-p')] = n; });
    a.home = { x: a.x, y: a.y };
    if (o.opacity != null) a.opacity = o.opacity;
    a.anim = o.static && !o.act ? null : (T.acts && T.acts[o.act || T.def]) || null;
    a.act = (n) => { a.anim = T.acts && T.acts[n] || null; a.actT0 = S.t; a.action = n; return a; };
    a.update = (t, dt) => {
      a.dx = 0; a.dy = 0; a.drot = 0;
      if (a.anim) a.anim(REDUCED ? 0.6 : t - a.actT0, a, dt);
      if (a.pop > 0) a.pop = Math.max(0, a.pop - dt * 2.2);
      const pop = a.pop > 0 ? 1 + 0.08 * Math.sin(Math.PI * a.pop) : 1;
      a.g.setAttribute('transform', `translate(${(a.x + a.dx).toFixed(1)},${(a.y + a.dy).toFixed(1)}) rotate(${(a.rot + a.drot).toFixed(1)}) scale(${(a.s * a.flip * pop).toFixed(3)},${(a.s * pop).toFixed(3)})`);
      if (a.opacity !== a._op) { a._op = a.opacity; a.g.setAttribute('opacity', a.opacity); }
    };
    a.update(S.t, 1);
    return a;
  }

  /* ===================================================================
     THE ONE ANIMATION LOOP
     =================================================================== */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dtReal = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    const dt = dtReal;
    scenes.forEach((S) => {
      if (!S.alive || !S.svg.isConnected) return;
      if (S.svg.getBoundingClientRect().width === 0) return;
      stepScene(S, dt);
    });
  }
  /* One tick of one scene: its clock, its actors, its emitters and its particles. */
  function stepScene(S, dt) {
    {
      S.t += dt;
      S.ticks.forEach((fn) => { try { fn(S.t, dt); } catch (e) {} });
      S.actors.forEach((a) => { try { a.update(S.t, dt); } catch (e) {} });
      // emitters
      S.emitters.forEach((m) => {
        if (REDUCED) return;
        m.acc += dt * m.rate;
        while (m.acc >= 1) {
          m.acc -= 1;
          const x = typeof m.x === 'function' ? m.x() : m.x + rnd(-(m.w || 0) / 2, (m.w || 0) / 2);
          const y = typeof m.y === 'function' ? m.y() : m.y + rnd(-(m.h || 0) / 2, (m.h || 0) / 2);
          S.spawn(m.kind, x, y, Object.assign({}, m.p || {}, { vx: (m.p && m.p.vx || 0) + rnd(-(m.jx || 0), m.jx || 0), vy: (m.p && m.p.vy || 0) + rnd(-(m.jy || 0), m.jy || 0) }));
        }
      });
      // particles
      for (let i = S.parts.length - 1; i >= 0; i--) {
        const q = S.parts[i];
        q.age += dt;
        if (q.age >= q.life || (q.floor && q.y > q.floor)) { q.g.remove(); S.parts.splice(i, 1); if (q.floor && q.y > q.floor && q.onFloor) q.onFloor(q); continue; }
        q.vx += q.ax * dt; q.vy += q.ay * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
        const k = q.age / q.life;
        let sc = q.sc * (1 + q.grow * k);
        if (q.popIn) sc *= Math.min(1, q.age / 0.15);
        const op = k > 1 - q.fade ? (1 - k) / q.fade : 1;
        const sx = q.sway ? Math.sin(q.age * 3 + i) * q.sway : 0;
        q.g.setAttribute('transform', `translate(${(q.x + sx).toFixed(1)},${q.y.toFixed(1)}) rotate(${q.rot.toFixed(0)}) scale(${sc.toFixed(2)})`);
        q.g.setAttribute('opacity', op.toFixed(2));
      }
    }
  }
  requestAnimationFrame(frame);

  /* ===================================================================
     PICTURES FOR CARDS – a tiny face of each character (start card, word cards)
     =================================================================== */
  function faceIcon(name) {
    if (name === 'milo') return `<svg viewBox="-40 -44 80 74" aria-hidden="true"><g>${catHead(CAT)}</g></svg>`;
    if (FACES[name]) return FACES[name]();
    return `<svg viewBox="-54 -62 108 108" aria-hidden="true"><g>${kidHead(name)}</g></svg>`;
  }
  const FACES = {};

  /* Other characters (Rex the dog, Ollie the owl…) plug in here from friends.js. */
  const FACTORIES = {};
  function register(kind, make, face) { FACTORIES[kind] = make; if (face) FACES[kind === 'dog' ? 'rex' : kind === 'owl' ? 'ollie' : kind] = face; }
  /* A small picture of one character on its own (cards, the "I wonder…" box). */
  function mini(svg, kind, o) {
    o = o || {};
    const S = makeScene(svg, { viewBox: o.viewBox || (kind === 'owl' ? '-78 -128 156 134' : kind === 'dog' ? '-70 -140 180 146' : '-70 -215 140 222'), aspect: 'xMidYMid meet' });
    const a = kind === 'kid' ? S.kid(o.name || 'leo', Object.assign({ x: 0, y: 0, noShadow: true }, o)) : kind === 'cat' ? S.cat(Object.assign({ x: 0, y: 0, noShadow: true }, o)) : S.make(kind, Object.assign({ x: 0, y: 0, noShadow: true }, o));
    return { scene: S, actor: a };
  }
  const INTERNAL = { baseActor: (...x) => baseActor(...x), rootTransform: (...x) => rootTransform(...x), el, rnd, clamp, lerp, ease, S01, cyc, bump, D2R, f1, spring, tailChain, REDUCED };

  window.SBArt = {
    makeScene, sound, faceIcon, LOOKS, KID_ACTS, CAT_ACTS, P_SVG, REDUCED, register, mini, INTERNAL,
    setSoundCheck(fn) { soundCheck = fn; },
    setSpeed(v) { SPEED = v; },
    helpers: { rnd, clamp, lerp, ease, S01, cyc, bump }
  };
})();
