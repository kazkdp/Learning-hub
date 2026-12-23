function controls(main, getItem, choose, lift) {
  const $ = id => document.getElementById(id);
  let drag;
  main.addEventListener("keydown", e => {
    if (e.target.matches(".pp-tag[data-key]") && ["Enter"," "].includes(e.key)) {
      e.preventDefault(); choose(e.target.dataset.key);
    }
  });
  main.addEventListener('click', e => {
    const target = e.target.closest('[data-key]');
    if (target && !drag) choose(target.dataset.key);
  });
  const tray = main;
  tray.onpointerdown = e => {
    const current = getItem();
    const btn = e.target.closest('.loose');
    if (!btn || btn.disabled || !current || current.busy || drag || e.button !== 0) return;
    btn.setPointerCapture(e.pointerId);
    drag = { btn, x:e.clientX, y:e.clientY, id:e.pointerId };
  };
  tray.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const { btn, x, y } = drag;
    if (!drag.copy && Math.hypot(e.clientX-x, e.clientY-y) < 9) return;
    if (!drag.copy) {
      drag.copy = lift(btn.firstChild);
      btn.classList.add('is-picked');
      btn.firstChild.style.opacity = .2;
    }
    drag.copy.style.left = e.clientX - drag.copy.offsetWidth/2 + 'px';
    drag.copy.style.top = e.clientY - drag.copy.offsetHeight/2 + 'px';
  };
  tray.onpointerup = tray.onpointercancel = e => {
    if (drag?.id !== e.pointerId) return;
    const current = getItem();
    const { btn, copy } = drag;
    drag = null;
    if (!copy) return;
    btn.classList.remove('is-picked');
    btn.firstChild.style.opacity = '';
    btn.addEventListener('click', suppress, {once:true});
    function suppress(event) { event.stopPropagation(); }
    setTimeout(() => btn.removeEventListener('click', suppress), 350);
    const r = $('frame').getBoundingClientRect();
    if (current?.q.kind === 'sort') {
      const bin = document.elementFromPoint(e.clientX,e.clientY)?.closest('.bins button');
      if (bin && e.type === 'pointerup') choose(bin.dataset.key,copy);
      else copy.remove();
      return;
    }
    if (current?.q.drop) {
      if (e.type === "pointerup") current.q.drop(btn,copy,e,choose);
      else copy.remove();
      return;
    }
    const limit = current?.q.kind === 'order' || current?.q.stage >= 11 || current?.q.game ? 1 : .6;
    if (e.type === 'pointerup' && e.clientX >= r.left && e.clientX <= r.right &&
        e.clientY >= r.top && e.clientY <= r.top + r.height * limit) choose(btn.dataset.key, copy);
    else copy.remove();
  };

  return () => { drag = null; };
}
