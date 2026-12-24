// Composite questions report only once. Keep the dealt order, placed pieces
// and attempts on the pending question so leaving a round cannot reset it.
(() => {
  const {
    put,
    place,
    card,
    art,
    arrival
  } = PlantBook, {
    wait,
    motion
  } = Garden;
  const sides = ['left', 'right'];
  const say = text => {
    if (Kit.setting('voice') !== false) Kit.speak(text)
  };

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]]
    }
    return out;
  }

  function sortTable(w, spec) {
    const zones = {},
      centers = spec.centers || [
        [180, 400],
        [720, 400]
      ];
    sides.forEach((side, i) => {
      const [x, y] = centers[i];
      zones[side] = [x, y, 335, 248];
      if (!spec.centers) put(w, side, [x, y + 32, 345, 184], i ? 'tray2' : 'tray');
      const sign = Garden.box(document.createElement('button'), [x, y - 170, 320, 147]);
      sign.className = 'sortSign';
      for (const key of [spec.signs[i]].flat()) sign.append(card(key));
      sign.append(document.createTextNode(spec.labels[i]));
      sign.onclick = () => say(spec.labels[i]);
      w.targets.append(sign);
    });
    return {
      zones,
      centers
    }
  }

  function landing(spec, centers, id, index) {
    const side = spec.groups[0].includes(id) ? 0 : 1;
    const [x, y] = centers[side];
    return [x + (index ? 64 : -64), y, 124, 151]
  }

  function showSort(key, spec, lines) {
    const ids = spec.groups.map(g => g[0]);
    let table;
    Lessons.arrivals[key] = lines.map((line, i) => ({
      line,
      act: async w => {
        if (!i) {
          await place(w, spec.bg);
          table = sortTable(w, spec)
        }
        const id = ids[i],
          from = [450, 273, 208, 260];
        put(w, id, from);
        await Lessons.carry(w, id, from, landing(spec, table.centers, id, 0));
        if (spec.open?.[id]) w.get(id).src = Garden.url(art(spec.open[id]));
        Feel.snap();
      }
    }));
    return spec;
  }
  async function sort(w, q, page) {
    const spec = page.sort(q);
    await place(w, spec.bg);
    const {
      zones,
      centers
    } = sortTable(w, spec), from = spec.from || [450, 273, 208, 265];
    if (!q.progress) {
      const groups = spec.groups.map(g => shuffle(g).slice(0, 2));
      const deck = shuffle(groups.flat());
      if (q.previous?.every((id, i) => id === deck[i])) deck.push(deck.shift());
      q.progress = {
        deck,
        placed: [],
        errors: 0
      };
      q.save?.();
    }
    const state = q.progress,
      {
        deck,
        placed
      } = state;
    const current = () => deck[placed.length];
    const side = id => Number(!spec.groups[0].includes(id));
    const dest = id => landing(spec, centers, id, placed.filter(k => side(k) === side(id)).indexOf(id));
    const name = id => spec.names?.[id] || id.replace(/[A-Z]/g, m => ' ' + m.toLowerCase());
    let api, handle;
    const guide = () => api.choice(sides[side(current())]);
    let named;
    const nameIt = () => {
      if (current() && named !== current()) {
        named = current();
        const label = name(named);
        say(label[0].toUpperCase() + label.slice(1) + '.')
      }
    };

    function offer() {
      if (!current()) return;
      const item = put(w, current(), from);
      handle = api.hit(name(current()), from);
      handle.className = 'source';
      handle.onclick = () => {
        handle.classList.add('selected');
        api.arm()
      };
      api.drag(handle, item, b => b?.click());
    }
    async function land(id, model = false) {
      placed.push(id);
      handle?.remove();
      const to = dest(id);
      if (model) await Lessons.carry(w, id, from, to);
      else await w.move(id, to, 540);
      Feel.snap();
      if (spec.open?.[id]) w.get(id).src = Garden.url(art(spec.open[id]));
      await spec.move?.(w, id, side(id));
      state.errors = 0;
    }
    const signs = [...w.targets.querySelectorAll('.sortSign')];
    placed.forEach(id => put(w, id, dest(id), spec.open?.[id] || id));
    return {
      zones,
      guide,
      errors: () => state.errors,
      start: nameIt,
      bind(a) {
        api = a;
        offer()
      },
      async attempt(answer) {
        const id = current();
        if (answer !== sides[side(id)]) {
          state.errors++;
          await w.move(id, zones[answer].slice(0, 2).concat(145), 300);
          await w.move(id, from, 360);
          return false;
        }
        guide().classList.remove('hint');
        await land(id);
        if (!current()) return true;
        offer();
        nameIt();
      },
      async win() {
        while (current()) {
          const id = current();
          put(w, id, from);
          await land(id, true);
        }
        for (const sign of signs) {
          sign.disabled = true;
          w.pieces.append(sign);
        }
        await wait(2000);
      }
    }
  }

  // Choose a source, then tap its destination or carry it there in one drag.
  function delivery(w, q, zones, goals, drop) {
    return {
      zones,
      bind({
        choice,
        answer,
        hit,
        drag,
        arm
      }) {
        let selected;
        const select = id => {
          selected = id;
          arm();
          q.choices.forEach(k => choice(k).classList.toggle('selected', k === id));
        };
        goals.forEach((rect, i) => {
          const b = hit('place ' + (i + 1), rect);
          b.dataset.choice = 'goal';
          b.onclick = () => {
            if (selected) {
              drop(i);
              answer(selected)
            }
          };
        });
        for (const id of q.choices) {
          const b = choice(id);
          b.classList.add('source');
          b.onclick = () => select(id);
          drag(b, w.get(id), target => {
            select(id);
            if (target?.dataset.choice === 'goal') target.click()
          });
        }
      }
    };
  }
  Object.assign(PlantBook, {
    showSort,
    shuffle,
    delivery,
    say
  });
  PlantBook.kinds.sort = sort;
})();

// Assemble a picture from its registered cuts, or cards from successive states.
// Each stop owns its hit area, independent of the size of the printed piece.
PlantBook.assemble = (w, q, parts, fixed = 0) => {
  const state = q.progress ||= {
    done: parts.slice(0, fixed).map(p => p.id),
    errors: 0
  };
  q.save?.();
  let selected, api;
  const zones = {};
  const available = () => parts.filter(p => !state.done.includes(p.id));
  for (const part of parts) {
    const {
      id,
      to,
      key,
      from
    } = part;
    zones[id] = part.zone || to;
    if (state.done.includes(id)) PlantBook.put(w, id, to, key);
    else {
      if (q.kind === 'build') {
        const outline = PlantBook.put(w, 'outline' + id, to, key);
        outline.style.filter = 'brightness(0) invert(1) drop-shadow(1px 2px 2px #482a16)';
        outline.style.opacity = '.52';
      }
      PlantBook.put(w, id, from, key);
    }
  }

  function select(p) {
    api.arm();
    selected = p;
    for (const item of available()) item.handle.classList.toggle('selected', p === item)
  }
  async function seat(p, model = false) {
    if (model) await Lessons.carry(w, p.id, p.from, p.to);
    else await w.move(p.id, p.to, 480);
    Feel.snap();
    w.remove('outline' + p.id);
    api.choice(p.id).hidden = true;
    p.handle.remove();
    state.done.push(p.id);
    selected = null;
    state.errors = 0;
  }
  return {
    zones,
    errors: () => state.errors,
    guide: () => selected ? api.choice(selected.id) : available()[0]?.handle,
    bind(a) {
      api = a;
      for (const p of parts) {
        if (state.done.includes(p.id)) {
          api.choice(p.id).hidden = true;
          continue
        }
        const b = p.handle = api.hit(p.id, p.from);
        b.dataset.part = p.id;
        b.className = 'source';
        b.onclick = () => select(p);
        api.drag(b, w.get(p.id), target => {
          select(p);
          target?.click()
        });
      }
    },
    async attempt(id) {
      if (!selected) return;
      if (id !== selected.id) {
        state.errors++;
        await w.move(selected.id, zones[id], 330);
        await w.move(selected.id, selected.from, 350);
        return false
      }
      await seat(selected);
      if (!available().length) return true
    },
    async win() {
      for (const p of available()) await seat(p, true);
      if (q.kind === 'build') {
        w.pieces.replaceChildren();
        const full = PlantBook.put(w, q.plant, parts[0].whole);
        await Lessons.lift(full);
      }
    }
  }
};
