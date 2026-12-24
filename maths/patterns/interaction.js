/* Paper pieces. The game still owns the order of gaps, attempts and scoring.
   A drag submits the same answer as a click, only over the active gap. */
(function () {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const slot = '#scene .socket';
  const inside = '.load, .box:not(:has(.load)), .fig-q';
  const near = Feel.near(slot, { of: inside });
  let active = false, drag = null, flight = null;

  // One read-aloud button follows the question or the footer.
  function layout(playing) {
    cancelDrag();
    if (flight) clear(flight);
    if (playing === active) return;
    active = playing;
    if (playing) $('#panel .qrow').append($('#say-btn'));
    else $('#bar').prepend($('#say-btn'));
  }

  function prepare(puzzle, view) {
    if (!active) return;
    const answers = $('#answers');
    // The square input and output tickets keep their shape in the hand.
    if (puzzle.scene.type === 'machine') {
      for (const token of document.querySelectorAll('#play .p-num')) token.classList.add('machine-number');
    }
    answers.dataset.count = (puzzle.palette || puzzle.opts || []).length;
    for (const button of answers.querySelectorAll('button')) button.classList.add('pp-card');
    // Only a puzzle with a physical destination accepts a drop. Comparisons,
    // counting and picking a repeating unit still use the ordinary buttons.
    if (view.solved || view.revealed) return;
    const target = puzzle.target ? $(`#scene [data-id="${puzzle.target}"]`) : $('#scene .now, #scene .pic-q');
    if (target) target.classList.add('socket');
  }

  function lift(button) {
    const source = button.querySelector('.mini, .blocks, .pic, .cutout, .otext');
    const copy = source.cloneNode(true), rect = source.getBoundingClientRect();
    if (source.matches('.otext')) copy.style.font = getComputedStyle(source).font;
    copy.classList.add('in-hand');
    document.body.append(copy);
    button.classList.add('lifting');
    return { button, copy, source, width: rect.width, height: rect.height };
  }

  function position(item, x, y, size) {
    const height = size * item.height / item.width;
    if (item.copy.matches('.otext')) item.copy.style.fontSize = Math.min(32, height * .8) + 'px';
    Object.assign(item.copy.style, {
      left: x - size / 2 + 'px', top: y - height / 2 + 'px', width: size + 'px', height: height + 'px'
    });
  }

  function fit(item, w, h) {
    return Math.min(w, h * item.width / item.height);
  }

  function clear(item) {
    item.copy.remove();
    item.button.classList.remove('lifting');
    if (flight === item) flight = null;
  }

  function cancelDrag() {
    if (drag && drag.item) clear(drag.item);
    drag = null;
  }

  const calm = () => document.body.classList.contains('calm') || Paper.calm();

  function putBack(item) {
    const { copy, source } = item;
    if (calm() || !copy.animate) return;
    const from = copy.getBoundingClientRect(), to = source.getBoundingClientRect();
    const dx = to.left + to.width / 2 - from.left - from.width / 2;
    const dy = to.top + to.height / 2 - from.top - from.height / 2;
    // Bake in the end of the tap glide so the return starts at the gap.
    position(item, from.left + from.width / 2, from.top + from.height / 2, from.width);
    copy.style.transformOrigin = '';
    copy.style.transform = '';
    return copy.animate([
      { transform: 'none' },
      { transform: `translate(${dx}px,${dy}px) scale(${to.width / from.width})` }
    ], { duration: 280, easing: 'ease-in-out' }).finished.catch(() => {});
  }

  // All pieces are attracted equally. Only a successful placement clicks in.
  async function place(button, fits, commit, dropped) {
    const gap = active && $(slot);
    if (!gap) {
      if (fits) Feel.snap();
      return commit();
    }
    const target = gap.querySelector(inside) || gap;
    const item = flight = dropped || lift(button);
    const { source, copy, width } = item;
    try {
      if (!calm() && !dropped) {
        const r = source.getBoundingClientRect();
        position(item, r.left + width / 2, r.top + r.height / 2, width);
        const dest = target.getBoundingClientRect();
        if (gap.matches('.row-gap')) {
          // Align the entire strip with the opening, then slide it under the edge.
          const x = dest.left - r.left, y = dest.top - r.top;
          const scale = `scale(${dest.width / width},${dest.height / r.height})`;
          copy.style.transformOrigin = 'top left';
          const end = `translate(${x}px,${y}px) ${scale}`;
          await copy.animate([{ transform: 'none' },
            { transform: `translate(${x + dest.width * .23}px,${y}px) ${scale}`, offset: .72 },
            { transform: end }], { duration: 490, easing: 'ease-in-out' }).finished.catch(() => {});
          copy.style.transform = end;
        } else {
          await Paper.glide(copy, target, { scale: fit(item, dest.width, dest.height) / width, ms: 440 });
        }
      }
      if (flight !== item) return;
      if (!fits) await putBack(item);
      if (flight !== item || !target.isConnected) return;
      if (fits) Feel.snap();
      commit();
    } finally {
      clear(item);
    }
  }

  function init(submit) {
    const answers = $('#answers');
    Feel.keys('body[data-paper] :is(main, #bar) button', {
      skip: key => !!flight || key.getAttribute('aria-disabled') === 'true'
    });
    let suppress = null;
    answers.addEventListener('pointerdown', e => {
      if (!active || !e.isPrimary || e.button !== 0 || flight || drag) return;
      suppress = null;
      const button = e.target.closest('.opt:enabled:not([aria-disabled="true"])');
      if (!button || !$(slot)) return;
      drag = { button, id: e.pointerId, x: e.clientX, y: e.clientY };
      button.setPointerCapture(e.pointerId);
    });
    function move(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const x = e.clientX, y = e.clientY;
      if (!drag.item && Math.hypot(x - drag.x, y - drag.y) < 7) return;
      const item = drag.item || (drag.item = lift(drag.button));
      const hit = near(x, y);
      if (hit && item.copy.matches('.tiles')) {
        position(item, hit.x, hit.y, hit.w);
        item.copy.style.height = hit.h + 'px';
        item.copy.style.top = hit.y - hit.h / 2 + 'px';
      } else if (hit) position(item, hit.x, hit.y, fit(item, hit.w, hit.h));
      else position(item, x, y, item.width * 1.06);
      item.copy.classList.toggle('aligned', !!hit);
      return hit;
    }
    answers.addEventListener('pointermove', move);
    answers.addEventListener('pointerup', async e => {
      if (!drag || drag.id !== e.pointerId) return;
      const hit = move(e);
      const { button, item } = drag;
      drag = null;
      if (!item) return; // A tap continues through the browser's click event.
      suppress = button;
      if (hit) submit(button, item);
      if (item.copy.isConnected && flight !== item) {
        // No attempt when released off the active gap or during a guard pause.
        flight = item;
        try { await putBack(item); } finally { clear(item); }
      }
    });
    answers.addEventListener('click', e => {
      if (e.detail && suppress && suppress.contains(e.target)) {
        e.stopPropagation();
        suppress = null;
      }
    });
    for (const event of ['pointercancel', 'lostpointercapture']) {
      answers.addEventListener(event, e => { if (drag && drag.id === e.pointerId) cancelDrag(); });
    }
    window.addEventListener('blur', cancelDrag);
    window.addEventListener('resize', cancelDrag);
  }

  window.PInteraction = { init, layout, prepare, place, busy: () => !!(flight || drag) };
})();
