// A lesson has an unscored example, a fixed opening and three practice pools.
const Lessons = (() => {
  const stages = [], tasks = {};
  function stage(id, name, skill, line, parts, notes, example, opening, noJump = false) {
    const n = stages.length + 4;
    stages.push({ id, name, skill, line, parts, sidetrackable:true, noJump, band:n < 7 ? 'eyfs' : 'y1',
      steps:notes.map(note => ({note})), example, opening });
    tasks[n] = [];
  }
  const task = (id, step, kind, answer, line, tip, yes, choices, extra = {}) => {
    const n = stages.length + 3;
    tasks[n].push({ id:'s'+n+'-'+id, from:step-1, kind, answer, line, tip, yes,
      shown:yes.replace(/^(Yes!|That's right\.) /, ''), choices:choices.split(' '), ...extra });
  };

  stage('hot-cold','Hot and cold','Hot and cold','Find out what is hot and what is cold.',8,
    ['Hot or cold, with real things','More things, and keeping ice cold','The ice melting, in order'],
    'melt','melt',true);
  for (const [piece, answer, tip] of [
    ['ice','cold','Ice is cold.'], ['snowball','cold','Snow is cold.'], ['lolly','cold','An ice lolly is cold.'],
    ['fire','hot','Fire is hot.'], ['drink','hot','The steam shows it is hot.'], ['sun','hot','The Sun is hot.']
  ]) task(piece, ['lolly','drink'].includes(piece) ? 2 : 1, 'sort',answer,'Is it hot or cold?',tip,
    piece === 'drink' ? 'Yes! It is hot.' : 'Yes! '+tip,'hot cold',{piece});
  task('melt',1,'make','sun','Melt the ice.','Make it warm.','Yes! The ice melts.','sun snow');
  task('keep',2,'make','snow','Keep the ice hard.','Keep it cold.','Yes! It stays cold and hard.','sun snow');
  task('order',3,'order','melting','Put the pictures in order. The ice is melting.','The ice gets smaller.',
    'Yes! Ice melts into water.','melting water',{ sequence:['melting','water'], shown:'Ice, then melting ice, then water.' });

  stage('day-night','Day and night','Day and night','Find out about day and night.',9,
    ['2 to choose from, with the Sun, Moon and stars to help','The words day and night','An empty sky: only light or dark'],
    'sun','stars');
  task('sun',1,'find','sun','Press the Sun. Make it night.','The Sun goes down.','Yes! Now it is night.','sun',{demoOnly:true});
  task('moon',1,'find','moon','Tap the Moon.','It is big and round.','Yes! The Moon.','moon stars house');
  task('stars',1,'find','stars','Tap the stars.','They are small. There are lots.','Yes! The stars.','stars moon house');
  for (const time of ['day','night']) {
    const tip = time === 'day' ? 'The sky is light.' : 'The sky is dark.';
    const yes = 'Yes! It is '+time+'.';
    task(time,1,'pick',time,'Tap '+time+'.',time === 'day' ? 'In the day the sky is light.' : 'At night the sky is dark.',
      yes,'day night');
    task('word-'+time,2,'word',time,'Is it day or night?',tip,yes,'day night');
  }

  const pair = 'summer winter';
  stage('summer-winter','Summer and winter','The seasons','See the same tree in summer and winter.',9,
    ['Two trees','The words, and what I wear','Warmest and coldest too'],'winter','summer');
  task('winter',1,'pick','winter','Tap the winter tree.','Its branches are bare.','Yes! The winter tree.',pair);
  task('summer',1,'pick','summer','Tap the summer tree.','It has green leaves.','Yes! The summer tree.',pair);
  task('cold',3,'pick','winter','Which season is the coldest?','Winter is the coldest.','Yes! Winter.',pair);
  task('warm',3,'pick','summer','Which season is the warmest?','Summer is the warmest.','Yes! Summer.',pair);
  for (const season of pair.split(' ')) {
    const hot = season === 'summer', piece = hot ? 'sunhat' : 'woolly';
    task('word-'+season,2,'word',season,'Is it summer or winter?',hot ? 'The tree has green leaves.' : 'The branches are bare.',
      'Yes! It is '+season+'.',pair);
    task(piece,2,'sort',season,'When do I wear this?',hot ? 'A sun hat is for warm days.' : 'A woolly hat is for cold days.',
      'Yes! In '+season+'.',pair,{piece});
  }

  function question(stage, step, fixed, example, history, counts, shuffle) {
    const info = stages[stage-4], last = history.at(-1), prev = history.at(-2);
    const first = 's'+stage+'-'+(example ? info.example : info.opening);
    const options = tasks[stage].filter(t => example || fixed ? t.id === first : !t.demoOnly && t.from <= step);
    const order = stage === 4 && step === 2 && !example &&
      !history.slice(-2).some(h => h.id === 's4-order') && !fixed;
    const pool = [];
    for (const t of options) {
      const hill = t.kind === 'make' || t.kind === 'word' && stage === 6;
      const places = hill || t.kind === 'find' ? ['hill','world'] : ['world','hill','sea'];
      for (const place of places) {
        let rank = counts[t.id] || 0;
        if (last?.id === t.id) rank += 500;
        if (last?.answer === t.answer) rank += prev?.answer === t.answer ? 10000 : 2;
        if (history.some(h => h.id === t.id && h.place === place)) rank += 200;
        if (last?.place === place && prev?.place === place) rank += 100;
        if (order && t.kind === 'order') rank -= 1000;
        if (stage === 4 && t.kind === 'order' && !order) rank += 30;
        pool.push({ ...t, place, rank });
      }
    }
    const q = shuffle(pool).sort((a,b) => a.rank - b.rank)[0];
    Object.assign(q, { step, stage, example, right:[q.answer] });
    if (example) q.place = stage === 5 ? 'world' : 'hill';
    if (q.kind === 'find') {
      if (!step && !example) q.choices = [q.answer, fixed ? 'moon' : shuffle(q.choices.slice(1))[0]];
    } else if (fixed) {
      if (stage === 4) q.choices = ['snow','sun'];
    } else if (!example) {
      q.choices = shuffle(q.choices);
      if (q.choices.indexOf(q.answer) === last?.slot) q.choices.push(q.choices.shift());
    }
    return q;
  }
  return { stages, question };
})();
