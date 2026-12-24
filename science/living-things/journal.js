// Optional consumer only. Nothing in the ladder or teaching state depends on this module.
window.NatureJournal = (() => {
  'use strict';
  const pref = 'living-things:journal-enabled';
  const page = n => 'living-things:journal:first-look:'+FirstLook.STAGES[n-1].id;
  const enabled = () => Kit.setting(pref) !== false;
  function keep(n=1,entry=1) {
    if (enabled()) Kit.setting(page(n),entry);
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
  function offer(host,start=1) {
    if (!enabled()) return;
    const pages=FirstLook.STAGES.map((_,i)=>i+1).filter(n=>{
      const entry=Kit.setting(page(n));
      if(n!==2) return !!entry;
      const allowed=Fieldwork.visitors(Kit.setting('living-things:small-visitors')!==false);
      return Array.isArray(entry) && entry.length===3 && entry.every(id=>allowed.includes(id));
    });
    if(!pages.length) return;
    const b = document.createElement('button');
    b.className = 'pp-key';
    b.dataset.journal = '';
    b.textContent = 'My Nature Journal';
    b.onclick = () => {
      const view = document.createElement('dialog');
      view.id = 'journalView';
      view.className = 'pp-sheet';
      view.setAttribute('aria-label','My Nature Journal');
      let index=Math.max(0,pages.indexOf(start));
      function draw() {
        const n=pages[index];
        view.innerHTML = `<h2>My Nature Journal</h2>
          <div class="folio">${Fieldwork.page(n,Kit.setting(page(n)))}</div>
          <p>${FirstLook.STAGES[n-1].name}. Tap Back to return.</p>
          <form method="dialog"><button class="pp-key is-lead">Back</button></form>`;
        if(pages.length>1) {
          const turn=document.createElement('button');
          turn.type='button';
          turn.className='pp-key';
          turn.textContent='Next page';
          turn.onclick=()=>{index=(index+1)%pages.length;draw();};
          view.querySelector('form').append(turn);
        }
      }
      draw();
      view.addEventListener('close', () => view.remove(), { once: true });
      document.body.append(view);
      view.showModal();
    };
    host.append(b);
  }
  return { settings, keep, offer };
})();
