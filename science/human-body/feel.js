/* My Body – how pressing and answering feel (Kas, 23 Dec 2026). The sounds and the strip are the hub's own (kit/feel.js);
   here is only what is this app's:
   BodyFeel.press / snap: the sound of a key going down, and of a piece clicking into its place.
   BodyFeel.strip(S): the strip along the bottom that says how an answer went. It holds #tip, so whatever the app writes
   there shows on it. It never covers an answer (its place is kept free) and never blocks one: he can press another
   answer while it is up. */
(function (root) {
  'use strict';
  Feel.keys('.answer-card, .big-btn, #turnBtn, .scene-btn, .carry-on, #hearQuestion, .th-word, .turn-again', { skip: (k) => k.classList.contains('is-greyed') });

  function strip(S) {
    const st = Feel.strip({ text: 'tip', className: 'play-only',
      kind: (words, mode) => S.solved && words ? 'yes' : !S.solved && mode === 'miss' ? 'miss' : 'clue',
      quiet: () => S.item?.busy || (S.solved && !document.getElementById('tip').textContent.trim()),
      press: () => { if (!S.solved) return false; const go = S.go; S.go = null; if (go) go(); return true; }
    });
    return {
      miss() { st.head.textContent = ''; st.put('miss', ''); },
      right(words) { st.put('clue'); st.head.textContent = words || ''; st.draw(); },
      clear: st.clear,
    };
  }
  root.BodyFeel = { press: Feel.press, snap: Feel.snap, strip };
})(window);
