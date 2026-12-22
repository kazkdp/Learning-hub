/* Calculator Studio – the front page and the free calculator (maths/calculator/home.js), shown when no chapter is in the
   address. He picks one of four calculators, then tries it out or opens a chapter. Any chapter can be opened at any time.
   Power Keys is only there when a grown-up has turned it on (Curriculum.chapterVisibility, the same switch as Parent Report). */
(function () {
  'use strict';
  const S = window.Studio, $ = S.$;
  if (CalcPuzzles.chapters[S.chapter]) return;
  const POWER = 'maths/calculator/power.html';
  document.body.classList.add('is-home');

  /* small cut-outs for the cards */
  const cut = (inner) => '<svg class="pp-cut" viewBox="0 0 84 64" aria-hidden="true">' + inner + '</svg>';
  const key = (x, y, t, fill, ink) => '<rect x="' + x + '" y="' + (y + 4) + '" width="25" height="25" rx="5" fill="rgba(60,45,20,.28)"/><rect x="' + x + '" y="' + y + '" width="25" height="25" rx="5" fill="' + fill + '"/><text x="' + (x + 12.5) + '" y="' + (y + 19) + '" font-size="17" font-weight="600" text-anchor="middle" fill="' + (ink || '#22303A') + '" font-family="Lexend,system-ui">' + t + '</text>';
  const PIC = {
    keys: cut('<rect x="2" y="1" width="80" height="62" rx="9" fill="#35607A"/>' + key(8, 4, '1', '#F4E8D0') + key(36, 4, '2', '#F4E8D0') + key(8, 32, 'C', '#E2A294') + key(36, 32, '3', '#F4E8D0')),
    sums: cut([[12, 16], [32, 16], [12, 36], [32, 36]].map((p) => '<circle cx="' + p[0] + '" cy="' + (p[1] + 6) + '" r="8.500" fill="#4E8DC4"/>').join('') + '<path d="M46 32h14M53 25v14" stroke="#22303A" stroke-width="4" stroke-linecap="round"/>' + [[72, 22], [72, 42]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8.500" fill="#EE9C50"/>').join('')),
    money: cut('<path d="M22 2h40v58l-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4z" fill="#FFF9EC"/><path d="M29 14h15M29 24h18M29 34h12" stroke="#9A8A70" stroke-width="3" stroke-linecap="round"/><text x="42" y="51" font-size="14" font-weight="600" text-anchor="middle" fill="#22303A" font-family="Lexend,system-ui">£4.50</text>'),
    power: cut('<rect x="2" y="1" width="80" height="62" rx="9" fill="#8C7AA8"/>' + key(8, 4, '(', '#F4E8D0') + key(36, 4, ')', '#F4E8D0') + key(8, 32, '√', '#F2D27A') + key(36, 32, '%', '#F2D27A'))
  };
  const LINE = { keys: 'Find the keys. Fix a slip.', sums: 'Add, take away, times and share.', money: 'Prices, change and the dot key.', power: 'Below zero, brackets and percent.' };
  const visible = (ch) => { try { return Curriculum.chapterVisibility('maths/calculator/' + ch + '.html', Kit.rawStore()).status === 'active'; } catch (e) { return ch !== 'power'; } };
  function draw() {
    const last = S.setting('calculator:last');
    $('chapters').innerHTML = Object.keys(CalcPuzzles.chapters).filter(visible).map((ch) => '<a class="pp-card chapter" href="?ch=' + ch + '">' + PIC[ch] + '<span><b>' + CalcPuzzles.chapters[ch].title + '</b><small>' + LINE[ch] + '</small></span>' + (ch === last ? '<em>Carry on</em>' : '') + '</a>').join('');
    const on = visible('power');
    $('gpPower').textContent = on ? 'Power Keys: on (tap to hide)' : 'Power Keys: hidden (tap to turn on)'; $('gpPower').classList.toggle('active', on);
  }
  S.picker($('homeChoices'));

  /* ---------- the free calculator: any sum, no questions, no stars ---------- */
  let free = false;
  function open() {
    free = true; document.body.classList.remove('is-home');
    S.pad.extra(visible('power') ? ['±', 'x²', '√', '%'] : null); S.pad.reset(); S.scene.set(null); S.dots.reset({});
    $('ask').textContent = 'Press any sum. Watch the dots.'; $('model').innerHTML = ''; $('backBtn').hidden = false;
    S.say('Press any sum. Watch the dots.');
    if (location.hash !== '#free') history.pushState(null, '', '#free');
  }
  function close() { free = false; document.body.classList.add('is-home'); $('backBtn').hidden = true; S.dots.reset({}); draw(); }
  S.hooks.accept = () => (free ? true : null);
  S.hooks.keysLive = () => free;
  S.hooks.change = (v, ev) => { if (ev.type !== 'eq' && ev.type !== 'fn') { S.dots.look({}); S.dots.follow(v); } };
  S.hooks.equals = (ev, v) => {
    S.dots.look(ev.repeat > 1 && ev.op === '+' && Number.isInteger(ev.result / ev.b) && ev.result / ev.b <= 12 && ev.b <= 12 ? { rowsOf: ev.b } : {});   // = = = counts in steps
    S.dots.equals(ev); S.say(v.display);
  };
  $('freeBtn').addEventListener('click', open);
  $('backBtn').addEventListener('click', () => { history.replaceState(null, '', location.pathname); close(); });
  window.addEventListener('popstate', () => (location.hash === '#free' ? open() : close()));
  $('hearBtn').addEventListener('click', () => S.say($('ask').textContent));

  /* ---------- the top bar ---------- */
  function soundBtn() { const on = S.soundsOn() || S.voiceOn(), b = $('soundBtn'); b.innerHTML = '<span class="ico" aria-hidden="true">' + (on ? '🔔' : '🔕') + '</span><span class="tool-text">' + (on ? 'Sound on' : 'Sound off') + '</span>'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  $('soundBtn').addEventListener('click', () => { const on = !(S.soundsOn() || S.voiceOn()); S.setting('sounds', on); S.setting('readAloud', on); if (!on && window.Kit && Kit.stopSpeaking) Kit.stopSpeaking(); soundBtn(); });
  const dock = $('grownupsDock');
  $('grownupsBtn').addEventListener('click', (e) => { e.stopPropagation(); $('grownupsBtn').setAttribute('aria-expanded', dock.classList.toggle('open') ? 'true' : 'false'); });
  document.addEventListener('click', (e) => { if (!dock.contains(e.target)) dock.classList.remove('open'); });
  $('gpPower').addEventListener('click', () => {
    const all = Object.assign({}, S.setting('chapters:overrides') || {});
    if (visible('power')) all[POWER] = 'locked'; else all[POWER] = 'active';
    S.setting('chapters:overrides', all); draw();
  });
  soundBtn(); draw();
  if (location.hash === '#free') open();
  window.calculatorHome = { open: open, close: close };
})();
