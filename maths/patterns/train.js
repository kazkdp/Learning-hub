/* The paper train. The game still owns the order of gaps, attempts and scoring.
   A drag submits the same answer as a click, only over the current carriage. */
(function () {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const slot = '.ln-train .car:is(.now, .q:not(.just))';
  const near = Feel.near(slot, { of: '.load' });
  let active = false, drag = null, flight = null;

  // Reuse the real controls, including their voice, hint and demo handlers.
  function layout(train) {
    cancelDrag();
    if (flight) clear(flight);
    if (train === active) return;
    active = train;
    const help = $('#train-help'), ask = $('#play .qrow');
    help.hidden = !train;
    ask.classList.toggle('pp-ask', train);
    ask.classList.toggle('points-left', train);
    if (train) {
      document.body.dataset.paper = 'ocean';
      const panel = document.createElement('div');
      panel.id = 'train-panel';
      $('#play').append(panel);
      panel.append(ask, $('#answers'), help);
      ask.append($('#say-btn'));
      help.append($('.turn-again'), $('#hint-btn'));
    } else {
      delete document.body.dataset.paper;
      $('#scene').before(ask);
      $('#scene').after($('#answers'), help);
      $('#train-panel').remove();
      $('#bar').prepend($('#say-btn'));
      $('#main-btn').before($('#hint-btn'));
      $('#play').append($('.turn-again'));
    }
  }

  function prepare(count) {
    if (!active) return;
    const answers = $('#answers');
    answers.dataset.count = count;
    for (const button of answers.querySelectorAll('button')) button.classList.add('pp-card');
  }

  function lift(button) {
    const source = button.querySelector('.cutout'), copy = source.cloneNode(true);
    const rect = source.getBoundingClientRect();
    copy.classList.add('in-hand');
    document.body.append(copy);
    button.classList.add('lifting');
    return { button, copy, source, width: rect.width };
  }

  function position(item, x, y, size) {
    Object.assign(item.copy.style, {
      left: x - size / 2 + 'px', top: y - size / 2 + 'px', width: size + 'px', height: size + 'px'
    });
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
    // Bake in the end of the tap glide so the return starts at the carriage.
    position(item, from.left + from.width / 2, from.top + from.height / 2, from.width);
    copy.style.transform = '';
    return copy.animate([
      { transform: 'none' },
      { transform: `translate(${dx}px,${dy}px) scale(${to.width / from.width})` }
    ], { duration: 280, easing: 'ease-in-out' }).finished.catch(() => {});
  }

  // All pieces are attracted equally. Only a successful placement clicks in.
  async function place(button, fits, commit, dropped) {
    const target = active && $(slot + ' .load');
    if (!target) return commit();
    const item = flight = dropped || lift(button);
    const { source, copy, width } = item;
    try {
      if (!calm() && !dropped) {
        const r = source.getBoundingClientRect();
        position(item, r.left + width / 2, r.top + width / 2, width);
        await Paper.glide(copy, target, { scale: target.getBoundingClientRect().width / width, ms: 440 });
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
    Feel.keys('body[data-paper] :is(#play, #bar) button', {
      skip: key => !!flight || key.getAttribute('aria-disabled') === 'true'
    });
    let suppress = null;
    answers.addEventListener('pointerdown', e => {
      if (!active || !e.isPrimary || e.button !== 0 || flight || drag) return;
      suppress = null;
      const button = e.target.closest('.opt.k-tok:enabled:not([aria-disabled="true"])');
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
      if (hit) position(item, hit.x, hit.y, hit.w);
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
        // No attempt when released off the active carriage or during a guard pause.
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

  window.PTrain = { init, layout, prepare, place, busy: () => !!(flight || drag) };
})();
