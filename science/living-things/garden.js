// World coordinates belong to the painting. Overlays use a 900 × 600 window.
const Garden = (() => {
  const views = {
    plant: [100,40,1140,760], low: [400,520,720,480],
    apple: [0, 75, 885, 590],
    garden: [4, 4, 1528, 1016],
    top: [330, 60, 660, 440],
    ground: [340, 560, 690, 460],
    flowerBed: [814, 67, 711, 474],
    perch: [661, 385, 480, 320],
    log: [585, 232, 601, 401],
    grass: [60, 400, 660, 440],
    tree: [10, 120, 480, 320],
    bed: [960, 293, 450, 300],
    pot: [72, 350, 549, 366],
    pond: [900, 520, 636, 424]
  };
  const url = name => name === 'hand' ? '../kit/art/turn/hand.webp' : name.startsWith('@') ? 'living-things/art/plants/' + name.slice(1) + '.webp' : 'living-things/art/reception/' +
    name + '.webp';
  const wait = ms => new Promise(done => setTimeout(done, ms));
  async function motion(el, frames, ms = 700) {
    if (!el) return;
    if (Paper.calm()) {
      frames = [{
        opacity: .55
      }, {
        opacity: 1
      }];
      ms = 200
    }
    const anim = el.animate(frames, {
      duration: ms,
      easing: 'ease-in-out'
    });
    await anim.finished.catch(() => {});
  }

  function box(el, [x, y, w, h = w]) {
    Object.assign(el.style, {
      left: (x - w / 2) / 9 + '%',
      top: (y - h / 2) / 6 + '%',
      width: w / 9 + '%',
      height: h / 6 + '%'
    });
    return el;
  }

  function create(host) {
    host.innerHTML =
      '<div class="window"><div class="land"><img class="base" alt=""></div><div class="pieces"></div><div class="targets"></div><svg class="labels" viewBox="0 0 900 600"></svg></div>';
    const frame = host.firstChild,
      [land, pieces, targets, labels] = frame.children,
      base = land.firstChild;
    let view = 'garden',
      painting = '';

    function camera(v) {
      const [x, y, w, h] = views[v];
      return {
        width: 153600 / w + '%',
        height: 102400 / h + '%',
        left: -100 * x / w + '%',
        top: -100 * y / h + '%'
      };
    }
    Object.assign(land.style, camera(view));

    function project([x, y, w, h = w], v = view) {
      const [a, b, c, d] = views[v];
      return [(x - a) * 900 / c, (y - b) * 600 / d, w * 900 / c, h * 600 / d];
    }
    async function look(v, name, ms = 1400) {
      tick();
      const old = camera(view),
        next = camera(v);
      if (name && JSON.stringify(name) !== JSON.stringify(painting)) {
        const images = await Promise.all([name].flat().map(async art => {
          const im = new Image();
          im.src = url(art);
          im.alt = '';
          im.className = 'base';
          await im.decode();
          return im;
        }));
        const prev = land.cloneNode(true);
        const back = name === 'garden';
        land.classList.toggle('windows', images.length === 2);
        land.replaceChildren(...images);
        if (painting) {
          pieces.replaceChildren();
          Object.assign(land.style,next);
          view = v;
          if (ms) {
            const sheet = document.createElement('div');
            sheet.className = 'pageTurn';
            frame.insertBefore(sheet,pieces);
            sheet.append(back ? land : prev);
            if (back) frame.insertBefore(prev,sheet);
            const flat = {transform:'perspective(1350px) rotateY(0)',filter:'brightness(1)'};
            const turn = {transform:'perspective(1350px) rotateY(-91deg)',filter:'brightness(.68)'};
            await motion(sheet,back ? [turn,flat] : [flat,turn],1050);
            if (back) frame.insertBefore(land,prev);
            prev.remove();
            sheet.remove();
          }
        }
        painting = name;
      }
      if (v !== view) {
        view = v;
        Object.assign(land.style, next);
        await motion(land, [old, next], ms);
      }
    }

    function piece(id, rect, art = id) {
      remove(id);
      const el = box(document.createElement('img'), rect);
      el.dataset.piece = id;
      el.alt = '';
      el.src = url(art);
      el.draggable = false;
      pieces.append(el);
      return el;
    }
    const get = id => pieces.querySelector('[data-piece="' + id + '"]');
    function remove(id) {
      const el = get(id);
      if (el) {
        el.remove();
      }
    }

    function clear() {
      frame.classList.remove('robinClose', 'cardsOnly', 'podClose');
      frame.querySelector('.cardRow')?.remove();
      land.style.opacity = '';
    land.style.filter = '';
    pieces.style.filter = '';
      pieces.style.background = '';
      pieces.replaceChildren();
      targets.replaceChildren();
      tick();
    }

    function tag(word, pin, at) {
      const size = frame.clientWidth < 500 ? 43 : 32;
      const margin = Paper.widest([word], size) / 2 + 12;
      const [x, y] = at || [pin[0] < 450 ? 749 : 153, Math.max(74, Math.min(525, pin[1] - 90))];
      labels.innerHTML = Paper.label({
        word, pin, size, at: [Math.max(margin, Math.min(900 - margin, x)), y]
      });
    }

    function tick() {
      labels.replaceChildren();
    }

    function shade(rects) {
      const holes = rects.map(([x, y, w, h = w]) => '<ellipse fill="url(#feather)" cx="' + x + '" cy="' + y +
        '" rx="' + w * .78 + '" ry="' + h * .78 + '"/>').join('');
      targets.innerHTML =
        '<svg viewBox="0 0 900 600"><radialGradient id="feather"><stop offset=".52"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="light"><rect width="900" height="600" fill="white"/>' +
        holes +
        '</mask><rect width="900" height="600" fill="#faf5e8" opacity=".58" mask="url(#light)"/></svg>';
    }
    async function move(id, rect, ms = 800) {
      const el = get(id);
      if (!el) return;
      tick();
      const {
        left,
        top,
        width,
        height
      } = el.style;
      box(el, rect);
      await motion(el, [{
        left,
        top,
        width,
        height
      }, {
        left: el.style.left,
        top: el.style.top,
        width: el.style.width,
        height: el.style.height
      }], ms);
    }
    async function sheet(change, ms = 2000) {
      const paper = document.createElement('div');
      paper.className = 'sheet';
      frame.append(paper);
      await motion(paper, [{
        translate: '0 -100%'
      }, {
        translate: '0 0'
      }], 400);
      await change();
      await wait(ms);
      await motion(paper, [{
        translate: '0 0'
      }, {
        translate: '0 -100%'
      }], 400);
      paper.remove();
    }
    return {
      frame,
      land,
      pieces,
      targets,
      labels,
      project,
      look,
      piece,
      remove,
      get,
      clear,
      tag,
      tick,
      shade,
      move,
      sheet,
      get view() {
        return view
      },
      get painting() {
        return painting
      }
    };
  }
  return {
    create,
    views,
    url,
    box,
    wait,
    motion
  };
})();
