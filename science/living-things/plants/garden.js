// Save the individual plots independently of ladder and sitting state.
// The original First look cover stays in use until the first new plot opens.
PlantBook.home = function(w, data, finale = false) {
  const plots = data.plots || [];
  if (!plots.length) return Lessons.home(w, data.garden ?? -1);
  clearInterval(Lessons.idle);
  const has = n => plots.includes(Plants.STAGES[n - 1].id);
  const {
    put
  } = PlantBook;
  const moving = [];

  function plant(id, r, key = id, clip = 0) {
    const el = put(w, id, r, key);
    if (clip) el.style.clipPath = 'inset(0 0 ' + clip + '% 0)';
    el.style.filter = 'drop-shadow(1px 2px 1px #471d0f38)';
    moving.push(el);
  }
  if (data.garden >= 4) w.piece('sunflower', [232, 246, 126, 210]);
  if (data.garden >= 5) w.piece('pod', [429, 174, 23, 104], 'hanging');
  if (has(1)) {
    for (const [i, x] of [54, 81, 122, 170].entries()) plant('wild' + i, [x, 382 + (i % 2) * 10, 27, 37],
      i % 2 ? 'daisy' : 'dandelion')
  }
  if (has(2) && data.flower) {
    const {
      id,
      x
    } = data.flower;
    plant('chosen', [563 + x * .295, 253, 70, 113], id + 'Root', 23);
  }
  if (has(3)) {
    plant('sapling', [300, 353, 60, 79], 'tinyOak');
    put(w, 'pot', [300, 390, 45]);
  }
  if (has(4))
    for (let i = 0; i < 3; i++) plant('red' + i, [573 + 24 * i, 279 - i % 2 * 9, 32, 67], 'poppy', 30);
  if (has(6)) {
    plant('tomatoPlant', [483, 292, 78, 98]);
    for (let i = 0; i < 4; i++) plant('row' + i, [433 + i * 11, 344, 19, 39], 'carrot', 51)
  }
  if (has(7)) plant('shrub', [799, 259, 75, 113], 'tinyHolly');
  if (has(8)) {
    const path = put(w, 'path', [739, 393, 191, 39]);
    path.style.objectFit = 'fill';
    put(w, 'can', [698, 362, 67]);
    put(w, 'car', [759, 373, 59]);
    put(w, 'rock', [418, 400, 38]);
  }
  const visitors = {
    snail: has(5) ? [131, 309, 38] : [447, 399, 51],
    robin: [554, 341, 89],
    bee: [439, 127, 42],
    ladybird: [319, 233, 28],
    butterfly: [153, 177, 52],
    frog: [622, 404, 49]
  };
  const daily = Math.floor(Date.now() / 86400000) % 6;
  const names = finale ? ['snail', 'robin'] : Object.keys(visitors);
  const guests = finale ? names : [0, 1, 2].map(i => names[(daily + i) % names.length]);
  guests.forEach(id => moving.unshift(put(w, id, visitors[id])));
  if (!finale) Lessons.idle = setInterval(() => {
    if (document.hidden || Paper.calm() || !moving[0]?.isConnected) return;
    const el = moving.shift();
    Lessons.lift(el);
    moving.push(el);
  }, 10000);
};
PlantBook.finale = async (w, player, data) => {
  player.stop();
  w.clear();
  await w.look('garden', 'flowering');
  PlantBook.home(w, data, true);
  await Lessons.liftPart(w, [380, 207, 206, 406]);
  for (const id of ['snail', 'robin', 'wild0', 'wild1', 'chosen', 'red0', 'red1', 'red2']) {
    if (w.get(id)) await Lessons.lift(w.get(id));
  }
  await player.say('All of these are living.');
  await Garden.wait(600);
};
