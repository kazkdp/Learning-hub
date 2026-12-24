// The scheduler is pure apart from the supplied history. Save the chosen order
// with the pending question so reloading can't change an answer.
const LessonPlayer = (() => {
  function pick(list, step, state, first = false) {
    const {
      history = [], counts = {}
    } = state;
    const last = history.at(-1),
      prior = history.at(-2);
    const allowed = (key, value) => last?.[key] !== value || prior?.[key] !== value;
    const options = [];
    for (const q of list) {
      if (q.step > step || q.id === last?.id || !allowed('kind', q.kind)) continue;
      const order = q.choices.slice();
      // Prefer a different card slot even on two-choice trials.
      if (q.cards) {
        const slots = order.map((_, i) => i).filter(i => last?.place !== 'card' + i);
        order.shift();
        if (!/^s[123]-/.test(q.id)) {
          for (let i=order.length-1;i>0;i--) {
            const j=Math.floor(Math.random()*(i+1));
            [order[i],order[j]]=[order[j],order[i]];
          }
        }
        order.splice(slots[Math.floor(Math.random() * slots.length)], 0, q.choices[0]);
      }
      const place = q.cards ? 'card' + order.indexOf(q.choices[0]) : q.place;
      if (!allowed('place', place)) continue;
      // Leave a legal follow-up when the only alternative kind shares a target.
      if (last?.kind === q.kind && last.place === place && !list.some(next => next.step <= step && next
          .kind !== q.kind && (next.cards || next.place !== place))) continue;
      const score = (q.step === step ?
        0 : 1000) + (counts[q.id] || 0) * 5 + (last
        ?.view === q.view ? 0 : 1) + Math.random();
      options.push({
        id: q.id,
        kind: q.kind,
        view: q.view,
        place,
        order,
        score
      });
    }
    if (first) return options.find(o => o.id === list[0].id);
    options.sort((a, b) => a.score - b.score);
    return options[0];
  }

  function remember(state, item) {
    state.history = [...(state.history || []).slice(-1), item];
    state.counts ||= {};
    state.counts[item.id] = (state.counts[item.id] || 0) + 1;
  }

  function create(world, strip, helper = () => {}) {
    const $ = id => document.getElementById(id),
      actions = $('actions');
    function stop() {
      Kit.stopSpeaking();
      world.tick();
      strip.clear();
      actions.replaceChildren();
      helper(null)
    }
    function key(text, fn, host = actions) {
      const b = document.createElement('button');
      b.className = 'pp-key';
      b.textContent = text;
      b.onclick = fn;
      host.append(b);
      return b;
    }
    return {stop, key};
  }
  return {pick, remember, create};
})();
