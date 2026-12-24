// Optional consumer only. Nothing in the ladder or teaching state depends on this module.
window.NatureJournal = (() => {
  'use strict';
  const pref = 'living-things:journal-enabled';
  const page = 'living-things:journal:first-look:leaf-flower';
  const enabled = () => Kit.setting(pref) !== false;
  function keep() {
    if (enabled() && Kit.setting(page) !== 1) Kit.setting(page, 1);
  }
  function settings(box) {
    const btn = document.createElement('button');
    btn.className = 'pp-key';
    function draw() {
      btn.textContent = enabled() ? 'Nature Journal on' : 'Nature Journal off';
      btn.setAttribute('aria-pressed', String(enabled()));
    }
    btn.onclick = () => {
      Kit.setting(pref, !enabled());
      if (!enabled()) document.querySelectorAll('[data-journal]').forEach(el => el.remove());
      draw();
    };
    draw();
    box.replaceChildren(btn);
  }
  function offer(host) {
    if (!enabled() || Kit.setting(page) !== 1) return;
    const b = document.createElement('button');
    b.className = 'pp-key';
    b.dataset.journal = '';
    b.textContent = 'My Nature Journal';
    b.onclick = () => {
      const view = document.createElement('dialog');
      view.id = 'journalView';
      view.className = 'pp-sheet';
      view.setAttribute('aria-label','My Nature Journal');
      view.innerHTML = `<h2>My Nature Journal</h2>${GardenArt.pair()}
        <p>A leaf and a flower. Tap Back.</p><form method="dialog"><button class="pp-key is-lead">Back</button></form>`;
      view.addEventListener('close', () => view.remove(), { once: true });
      document.body.append(view);
      view.showModal();
    };
    host.append(b);
  }
  return { settings, keep, offer };
})();
