/* Calculator Studio – the front page (maths/calculator/home.js), shown when no chapter is in the address. A room made of paper:
   the calculator standing on a desk, and the chapters pinned on a board. Any chapter can be opened at any time.
   Power Keys is only there when a grown-up has turned it on (Curriculum.chapterVisibility, the same switch as Parent Report). */
(function () {
  'use strict';
  const S = window.Studio, $ = S.$;
  if (CalcPuzzles.chapters[S.chapter]) return;
  const POWER = 'maths/calculator/power.html';
  document.body.classList.add('is-home');

  /* each chapter's picture: a few cut-outs in layers, on a 150 × 104 window */
  const F = 'font-family="Lexend,system-ui" font-weight="600" text-anchor="middle" fill="#22303A"';
  const cut = (x, y, w, h, inner, layer) => '<svg class="pp-cut' + (layer ? ' ' + layer : '') + '" style="left:' + x / 1.5 + '%;top:' + y / 1.04 + '%;width:' + w / 1.5 + '%" viewBox="0 0 ' + w + ' ' + h + '">' + inner + '</svg>';
  const key = (x, y, t, fill) => cut(x, y, 38, 38, '<rect width="38" height="38" rx="7" fill="' + fill + '"/><text x="19" y="28" font-size="25" ' + F + '>' + t + '</text>');
  const dot = (x, y, fill) => cut(x, y, 26, 26, '<circle cx="13" cy="13" r="13" fill="' + fill + '"/>');
  const box = (w, h, r, fill) => '<rect width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '"/>';
  const PIC = {
    keys: cut(18, 8, 114, 120, box(114, 120, 12, '#8FB083'), 'is-far') + key(32, 18, '1', '#FBF4E4') + key(80, 18, '2', '#FBF4E4') + key(32, 62, '3', '#FBF4E4') + key(80, 62, 'C', '#EBB0A6'),
    sums: cut(8, 16, 134, 74, box(134, 74, 12, '#FBF1DC'), 'is-far') + [[18, 24], [46, 24], [18, 54], [46, 54]].map((p) => dot(p[0], p[1], '#4E8DC4')).join('') + cut(79, 42, 22, 22, '<path d="M8 0h6v8h8v6h-8v8H8v-8H0V8h8z" fill="#35505E"/>') + dot(107, 24, '#EE9C50') + dot(107, 54, '#EE9C50'),
    money: cut(45, 6, 60, 66, '<path d="M0 5l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5v61H0z" fill="#FFFBF0"/><text x="30" y="34" font-size="19" ' + F + '>£4.50</text><path d="M10 46h40" stroke="#B7A88C" stroke-width="3" stroke-dasharray="5 4"/>') + cut(18, 54, 114, 64, '<path d="M14 0h86l14 22v42H0V22z" fill="#B65E4B"/><rect x="18" y="7" width="78" height="6" rx="3" fill="#7E3A2C"/>' + [0, 1, 2, 3].map((i) => '<rect x="' + (17 + i * 21) + '" y="27" width="16" height="12" rx="3" fill="#F6E3C4"/>').join(''), 'is-near'),
    power: cut(18, 8, 114, 120, box(114, 120, 12, '#7C6A9A'), 'is-far') + key(32, 18, '(', '#F6EAD2') + key(80, 18, ')', '#F6EAD2') + key(32, 62, '√', '#F2D27A') + key(80, 62, '%', '#F2D27A')
  };
  const LINE = { keys: 'Find the keys. Fix a slip.', sums: 'Add, take away, times and share.', money: 'Prices, change and the dot key.', power: 'Below zero, brackets and percent.' };
  const visible = (ch) => { try { return Curriculum.chapterVisibility('maths/calculator/' + ch + '.html', Kit.rawStore()).status === 'active'; } catch (e) { return ch !== 'power'; } };
  function draw() {
    const last = S.setting('calculator:last');
    $('chapters').innerHTML = Object.keys(CalcPuzzles.chapters).filter(visible).map((ch) => '<a class="chapter is-' + ch + '" href="?ch=' + ch + '"><i class="pp-pin" aria-hidden="true"></i><span class="chapter-pic" aria-hidden="true">' + PIC[ch] + '</span><span class="chapter-text"><b>' + CalcPuzzles.chapters[ch].title + '</b><small>' + LINE[ch] + '</small></span>' + (ch === last ? '<em>Carry on</em>' : '') + '</a>').join('');
    const on = visible('power');
    $('chapters').classList.toggle('has-four', on);
    $('gpPower').textContent = on ? 'Power Keys: on (tap to hide)' : 'Power Keys: hidden (tap to turn on)'; $('gpPower').classList.toggle('active', on);
  }
  S.picture($('heroPic'));
  // on the desk: two exercise books with counters on top to its left, a pot of pencils to its right
  const pencil = (x, y, h, fill) => '<path d="M' + x + ' ' + (y + 16) + 'l7-16 7 16v' + h + 'h-14z" fill="' + fill + '"/><path d="M' + (x + 4) + ' ' + (y + 7) + 'l3-7 3 7z" fill="#3B4650"/>';
  const thing = (x, y, w, h, inner, cls) => '<svg class="pp-cut' + (cls || '') + '" style="left:' + x + 'px;bottom:' + y + 'px;width:' + w + 'px;height:' + h + 'px" viewBox="0 0 ' + w + ' ' + h + '">' + inner + '</svg>';
  $('deskThings').innerHTML = '<div class="things is-left">' + thing(0, 0, 176, 22, box(176, 22, 4, '#7FA68E') + '<path d="M8 11h168" stroke="#FBF3E0" stroke-width="7"/>') + thing(12, 22, 152, 20, box(152, 20, 4, '#C9705A') + '<path d="M8 10h144" stroke="#FBF3E0" stroke-width="6"/>') +
    [['#4E8DC4', 26], ['#4E8DC4', 62], ['#EE9C50', 98]].map((c) => thing(c[1], 42, 30, 30, '<circle cx="15" cy="15" r="15" fill="' + c[0] + '"/>')).join('') + '</div><div class="things is-right">' +
    thing(10, 34, 74, 70, pencil(6, 14, 50, '#E2B04E') + pencil(28, 0, 60, '#5E93B8') + pencil(50, 10, 50, '#C9705A'), ' is-far') + thing(0, 0, 92, 62, '<path d="M0 0h92l-9 62H9z" fill="#35607A"/><path d="M3 16h86" stroke="#F2D27A" stroke-width="7"/>') + '</div>';

  S.hooks.keysLive = () => false;   // the calculator itself is in the chapters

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
})();
