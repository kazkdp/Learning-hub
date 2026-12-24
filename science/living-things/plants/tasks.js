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
      q.progress = {
        deck: shuffle(groups.flat()),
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
    const nameIt = () => {
      if (current()) say(name(current()) + '.')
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
