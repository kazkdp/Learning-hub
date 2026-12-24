// A spread supplies its own scene actions and layouts. The player still owns
// progression, speech, feedback, retries and the one recorded result.
const PlantBook = (() => {
  const pages = {},
    kinds = {},
    {
      motion,
      wait
    } = Garden;
  const familiar = new Set(
    'can hand wet root tucked butterfly bee stone apple leaf flower bean seed snail frog robin ladybird shoot seedling shell water pour twig blossom pod sun sunflowerSeed'
    .split(' '));
  const art = key => familiar.has(key) ? key : '@' + key;
  const put = (w, id, rect, key = id) => w.piece(id, rect, art(key));
  const card = id => Lessons.card(art(id));
  const backgrounds = ['lawn', 'house', 'wood', 'patch', 'veg', 'pots'];
  async function place(w, v) {
    w.clear();
    if (backgrounds.includes(v)) {
      await w.look('garden', '@' + v);
    } else if (Garden.views[v]) await w.look(v, 'flowering');
    else w.land.style.opacity = '0';
  }

  // A pinned branch or a fruit moves as a unit even when opened. Keep its
  // back and front together in the same stacking context.
  function joint(w, layers) {
    const group = document.createElement('div');
    group.className = 'joint';
    group.append(...layers);
    w.pieces.append(group);
    return group;
  }

  function add(id, lines, [ask, yes], rows) {
    Lessons.questions[id] = rows;
    for (const row of rows) row.prerequisites = row.needs.length > 1;
    const setup = async (w, q) => {
      const page = pages[id];
      if (q.cards && q.large) {
        w.clear();
        w.land.style.opacity = '0';
        return page.cards?.(q) || {
          card,
          win: b => Lessons.lift(b.firstChild)
        }
      }
      if (kinds[q.kind]) return kinds[q.kind](w, q, page);
      return page.setup(w, q);
    };
    Lessons.lessons[id] = {
      get beats() {
        return lines.map((line, i) => ({
          line,
          ...pages[id].beats[i]
        }))
      },
      get turn() {
        return {
          ...Lessons.turn(ask, yes, pages[id].choices),
          ...pages[id].turn
        }
      },
      setup
    };
  }

  function arrival(id, line, act, word, pin, more = []) {
    Lessons.arrivals[id] = [{
      line,
      act,
      tag: word ? [word, pin] : null
    }, ...more];
  }

  function layout(w, q, slots, keys = {}, order = q.choices) {
    const zones = {};
    const list = order.slice();
    for (let i = 0; i < (q.variant || 0) % list.length; i++) list.unshift(list.pop());
    list.forEach((id, i) => {
      zones[id] = slots[i];
      put(w, id, zones[id], keys[id] || id);
    });
    return {
      zones,
      win: () => Lessons.lift(w.get(order[0]))
    };
  }
  const row = (n, y = 350, size = 230, h = size) => Array.from({
    length: n
  }, (_, i) => [900 * (i + 0.5) / n, y, size, h]);
  async function memory(w, q, slots, keys = {}) {
    const names = q.choices.slice(),
      right = names[q.variant % names.length];
    q.choices = [right, ...names.filter(k => k !== right)];
    if (q.cards) {
      q.order = q.order.filter(k => k !== right);
      q.order.splice(Number(q.place.at(-1)), 0, right)
    }
    q.yes = q.yes.replace('[name]', right.replace('Branch', '').replace('chestnut', 'horse chestnut'));
    const task = layout(w, q, slots, keys, names);
    async function repeat() {
      const im = w.get(right);
      im.hidden = q.kind === 'new';
      await wait(2200);
      await w.sheet(() => im.hidden = !im.hidden);
    }
    await repeat();
    return {
      ...task,
      repeat,
      card: id => card(keys[id] || id),
      win: async () => {
        w.get(right).hidden = false;
        await Lessons.lift(w.get(right))
      }
    };
  }
  // Only a deliberate answer scores. Covers may be inspected in any order.
  function reveal(q, zones, controls) {
    const [right] = q.choices;
    let choice;
    const update = () => q.choices.forEach(id => {
      choice(id).hidden = controls[id].stop === 0;
      controls[id].button.classList.remove('hint');
    });
    return {
      zones,
      bind(api) {
        choice = api.choice;
        for (const ctrl of new Set(Object.values(controls))) ctrl.onChange = () => {
          update();
          api.arm()
        };
        update();
      },
      guide: () => choice(right).hidden ? controls[right].button : choice(right),
      win: async () => {
        if (!controls[right].stop) await controls[right].go(1);
        await Lessons.lift(controls[right].subject)
      }
    };
  }

  function operate(q, zones, ctrl, end = 1) {
    const [right] = q.choices;
    return {
      zones,
      bind({
        answer,
        choice,
        arm
      }) {
        choice(right).hidden = true;
        ctrl.onChange = value => {
          arm();
          if (value === end) answer(right)
        };
      },
      guide: () => ctrl.button,
      win: () => ctrl.stop !== end ? ctrl.go(end) : null
    };
  }
  async function pulse(el, count, points) {
    for (let i = 0; i < count; i++) {
      const copy = el.cloneNode();
      copy.className = 'countLight';
      copy.style.filter = 'brightness(1.45) saturate(1.3)';
      copy.style.clipPath = 'circle(18% at ' + points[i][0] + '% ' + points[i][1] + '%)';
      el.after(copy);
      await wait(425);
      copy.remove();
    }
  }
  return {
    pages,
    joint,
    kinds,
    art,
    put,
    place,
    card,
    add,
    arrival,
    layout,
    row,
    memory,
    reveal,
    operate,
    pulse
  };
})();
