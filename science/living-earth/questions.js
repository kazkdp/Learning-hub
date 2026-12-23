// The ladder picks the stage and step. Only the picture, task and order of
// the alternatives vary here. Keep the last four across visits with the ladder.
const Weather = (() => {

  const find = (id, answer, line, tip, shown, yes) => ({ id, kind: 'find', answer, line, tip, shown, yes });
  const first = [
    find('s1-sun', 'sun', 'Tap the Sun.', 'It is round and yellow.', 'This is the Sun.', 'Yes! The Sun.'),
    find('s1-cloud', 'cloud', 'Tap the cloud.', 'It is up in the sky. It is grey.', 'This is the cloud.', 'Yes! The cloud.'),
    find('s1-rain', 'rain', 'Tap the rain.', 'It is lots of drops, falling down.', 'This is the rain.', 'Yes! Rain.'),
    find('s1-from', 'cloud', 'What does rain fall from? Tap your answer in the picture.', 'Look at the top of the rain.', 'Rain falls from the cloud.', 'Yes! The cloud.')
  ];
  const second = [
    find('s2-snow', 'snow', 'Tap the snow.', 'It is white.', 'This is the snow.', 'Yes! Snow.'),
    find('s2-wind', 'wind', 'Tap something the wind is moving.', 'Look for something that moves.',
      'The wind moves the tree.', 'Yes! The wind moves it.'),
    find('s2-cold', 'snow', 'Tap something cold.', 'Snow is cold.', 'The snow is cold.', 'Yes! Snow is cold.')
  ];
  const make = [
    ['sun', 'sunny', 'Find the Sun.'], ['rain', 'rain', 'Find the cloud with drops.'],
    ['snow', 'snow', 'Find the cloud with snow.'], ['wind', 'windy', 'Find the curly piece.']
  ].map(([answer, word, tip]) => ({
    id: 's2-make-' + answer, kind: 'make', answer, tip, line: 'Make it ' + word + '.',
    yes: 'Yes! You made it ' + word + '.', shown: 'This makes it ' + word + '.',
    effect: 'That makes it ' + word + '.'
  }));
  const words = [
    ['sunny', 'cloudy rainy windy snowy', 'The Sun is out.'],
    ['cloudy', 'sunny windy snowy', 'The sky is full of clouds.'],
    ['rainy', 'sunny windy snowy', 'Drops are falling.'],
    ['windy', 'cloudy rainy snowy', 'Look for the curls in the sky.'],
    ['snowy', 'sunny rainy windy', 'The ground is white.']
  ].map(([answer, others, tip]) => ({
    id: 's3-' + answer, kind: 'word', line: 'What is the weather?', answer,
    others: others.split(' '), tip, shown: 'It is ' + answer + '.', yes: 'Yes! It is ' + answer + '.'
  }));
  const examples = [
    { ...first[1], line: 'Tap the cloud or drag it to the tree.', movement:'carry', yes: 'Yes! It is raining.' },
    { ...make[2], choices: ['sun', 'snow'] },
    { ...words[2], choices: ['rainy', 'sunny'] }
  ];
  const opening = [first[2], make[2], words[4]];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const places = ['world', 'hill', 'sea'];
  const moving = { world: ['tree', 'washing', 'boat'], hill: ['tree', 'washing'], sea: ['boat'] };
  let history = [], counts = {}, turn = 0;
  const keep = {
    save: () => ({ explorer:Explorer.again, weather: { history, counts, turn }, worlds:Worlds.save(),garden:Garden.save(),water:Water.save() }),
    load(data) {
      Explorer.again=data.explorer;
      // A partial weather record must not prevent the ladder resuming a valid save.
      Worlds.load(data.worlds); Garden.load(data.garden); Water.load(data.water);
      const saved = data.weather || {};
      history = Array.isArray(saved.history)
        ? saved.history.filter(h => h && typeof h === 'object').slice(-4) : [];
      const valid = n => Number.isSafeInteger(n) && n >= 0;
      counts = Object.fromEntries(Object.entries(saved.counts || {}).filter(([,n]) => valid(n)));
      turn = valid(saved.turn) ? saved.turn : 0;
    },
    reset() { Explorer.again=false; Worlds.load(); Garden.load(); Water.load(); history = []; counts = {}; turn = 0; }
  };
  function locations(task, stage, step) {
    // Keep the tree in view for the windy word's tip, and the whole house
    // in view when it is an alternative to snow.
    if (task.kind === 'word') {
      if (step === 2) return task.answer === 'windy' ? ['hill'] : ['hill', 'sea'];
      return task.answer === 'windy' ? ['world', 'hill'] : places;
    }
    if (stage === 2 && task.kind === 'find' && step > 0)
      return task.answer === 'wind' ? ['world'] : ['world', 'hill'];
    return places;
  }

  function choose(stage, step) {
    const last = history.at(-1);
    const pool = stage === 1 ? first.slice(0, step === 2 ? 4 : 3)
      : stage === 2 ? second.slice(0, step === 2 ? 3 : 2).concat(make) : words;
    const options = [];
    for (const task of pool) {
      if (task.answer === last?.answer) continue;
      for (const place of locations(task, stage, step)) {
        if (last?.place === place && history.at(-2)?.place === place) continue;
        if (history.some(h => h.place === place && h.answer === task.answer)) continue;
        options.push({ ...task, place });
      }
    }
    // Balance making and finding, then give the least practised tasks priority.
    const prefer = stage === 2 && last?.kind === 'find' ? 'make' : 'find';
    const preferred = options.filter(t => t.kind === prefer);
    const eligible = preferred.length ? preferred : options;
    const least = Math.min(...eligible.map(t => counts[t.id] || 0));
    const candidates = eligible.filter(t => (counts[t.id] || 0) === least);
    // Stay where he is when the task allows it, so the view moves less often.
    const here = candidates.filter(t => t.place === last?.place);
    if (here.length) return pick(here);
    const wide = candidates.filter(t => t.place === 'world');
    return pick(stage === 3 && wide.length ? wide : candidates);
  }

  function question({ stage, step = 0 }, fixed = false, example = false) {
    if (stage > 3) {
      const q = (stage > 12 ? Field : Lessons).question(stage, step, fixed, example, history, counts, shuffle);
      if (!example) {
        const { id, place, answer, kind } = q;
        history = [...history.slice(-3), { id, place, answer, kind, flip:q.flip, garden:q.garden, slot:q.choices.indexOf(answer) }];
        counts[id] = (counts[id] || 0) + 1;
      }
      return q;
    }
    const task = example ? examples[stage - 1] : fixed ? opening[stage - 1] : choose(stage, step);
    const q = { place: 'world', ...task, example, step, stage, alternate: !example && !fixed && Math.random() < .5 };
    const { answer, place, kind } = q;
    q.right = [answer];
    if (kind === 'word') {
      q.weather = answer;
      if (!example) q.choices = shuffle([answer, ...shuffle(q.others).slice(0, step ? 2 : 1)]);
    } else if (kind === 'make') {
      q.weather = 'still';
      const alternatives = make.map(m => m.answer).filter(p => p !== answer &&
        (step || !['rain', 'snow'].includes(answer) || !['rain', 'snow'].includes(p)));
      if (!example) q.choices = fixed ? ['snow', 'sun'] : shuffle([answer, ...shuffle(alternatives).slice(0, step + 1)]);
    } else if (stage === 1) {
      const pair = answer === 'sun' ? pick(['rain', 'cloud']) : answer;
      q.choices = step ? ['sun', 'cloud', 'rain'] : ['sun', pair];
      q.weather = q.choices.includes('rain') ? 'sun-rain' : 'sun-cloud';
    } else if (answer === 'snow') {
      q.weather = 'sun-snow';
      q.choices = step ? ['sun', 'snow', 'house'] : ['sun', 'snow'];
    } else {
      q.weather = 'windy';
      q.right = moving[place];
      const still = place === 'sea' ? ['cliff'] : place === 'hill' ? ['mountain', 'house'] : ['house', 'mountain', 'cliff'];
      const target = pick(q.right);
      q.choices = step === 2 ? [target, ...q.right.filter(key => key !== target), ...still] : [target, ...shuffle(still).slice(0, step + 1)];
      q.shown = 'The wind moves the ' + target + '.';
      if (Paper.calm()) q.tip = 'Look for something that is leaning.';
    }
    if (!example) {
      history = [...history.slice(-3), { place, answer, kind }];
      counts[q.id] = (counts[q.id] || 0) + 1;
    }
    return q;
  }
  return { get turn() { return turn; }, set turn(value) { turn = value; }, stages: STAGE_LIST, carryLine:examples[0].line, keep, question, moving, effect: key => make.find(t => t.answer === key).effect };
})();
