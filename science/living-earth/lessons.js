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

  const year = ['spring','summer','autumn','winter'];
  const four = year.join(' ');
  const capital = name => name[0].toUpperCase()+name.slice(1);
  stage('fog-rainbow-storm','Fog, rainbow and storm','More weather','Meet three new kinds of weather.',9,
    ['Find the new weather, 2 bright','3 bright, and make a rainbow from 3 pieces','The whole picture, and 4 pieces'],
    'press','storm');
  task('press',1,'find','storm','Press the storm cloud.','It is big and dark.','Yes! Lightning, then thunder.',
    'storm',{demoOnly:true});
  task('fog',1,'find','fog','Tap the fog.','It covers the hills.','Yes! Fog.','fog boat house');
  task('rainbow',1,'find','rainbow','Tap the rainbow.','It has lots of colours.','Yes! A rainbow.','rainbow sun cloud');
  task('storm',1,'find','storm','Tap the storm cloud.','It is big and dark.','Yes! A storm cloud.','storm cloud-a house');
  task('far',2,'word','fog','What makes it hard to see far?','It covers the hills.','Yes! Fog.','fog rainbow lightning');
  task('first',3,'word','lightning','What came first?','I saw it before the noise.','Yes! Lightning came first.',
    'lightning thunder',{press:true});
  task('make',2,'make','sun','Make a rainbow.','It needs Sun and rain.','Yes! Sun and rain.','sun rain snow wind');

  stage('spring-autumn','Spring and autumn','The seasons','Two more seasons for the same tree.',7,
    ['2 trees, spring or autumn is always the answer','3 trees, or 3 words','All 4 trees, or 4 words'],'autumn','spring');
  const tips = ['It has blossom.','It has lots of green leaves.','Its leaves are orange and red.','Its branches are bare.'];
  year.forEach((name,i) => {
    const yes = 'Yes! '+capital(name)+'.';
    task(name,i%2 ? 2 : 1,'pick',name,'Tap the '+name+' tree.',tips[i],yes,four);
    task('word-'+name,2,'word',name,'Which season is it?',tips[i],yes,four);
  });

  stage('round-year','Round the year','The order of the seasons','The seasons go round and round.',8,
    ['1 gap, 2 trees','1 gap, 3 trees','2 gaps, 3 trees, no words on the ring'],'spring','summer',true);
  const nextTip = {summer:'Next come lots of green leaves.',autumn:'Next, the leaves change colour.',
    winter:'Next, the branches are bare.',spring:'Next, new leaves grow.'};
  year.forEach((name,i) => {
    const next = year[(i+1)%4];
    task(name,1,'order',next,'What comes after '+name+'?',nextTip[next],
      'Yes! '+capital(next)+' comes after '+name+'.',four);
  });
  task('two',3,'order','summer','Put the seasons in order.',nextTip.summer,'Yes! The seasons go round.',four);

  stage('season-weather','Weather in each season','The seasons','What is the weather like in each season?',7,
    ['2 trees','3 trees, and yes or no','4 trees, and yes or no'],'snow','snow');
  task('snow',1,'pick','winter','When is snow most likely?','Snow needs cold weather.','Yes! In winter.',four);
  task('cold',1,'pick','winter','Which season is the coldest?','The branches are bare.','Yes! Winter.',four);
  task('warm',1,'pick','summer','Which season is the warmest?','It has lots of green leaves.','Yes! Summer.',four);
  task('rain',2,'word','yes','Can it rain in summer?','It can rain in any season.','Yes! It can rain in any season.','yes no');
  task('not-warm',2,'word','no','Is winter the warmest season?','Winter is the coldest.',
    "That's right. Winter is the coldest.",'yes no',{season:'winter'});
  task('not-cold',2,'word','no','Is summer the coldest season?','Summer is the warmest.',
    "That's right. Summer is the warmest.",'yes no',{season:'summer'});

  stage('long-short-days','Long days and short days','Day and night','Is it light or dark in the evening?',7,
    ['The trees help','The words long and short','No tree to help: only light or dark'],'light','dark');
  task('light',1,'make','summer','Make the evening light.','Summer days are long.','Yes! Summer evenings are light.',pair);
  task('dark',1,'make','winter','Make the evening dark.','Winter days are short.','Yes! Winter evenings are dark.',pair);
  task('winter',1,'pick','winter',"It is 7 o'clock in the evening. Tap winter.",'In winter it gets dark early.','Yes! Winter.',pair);
  task('summer',1,'pick','summer',"It is 7 o'clock in the evening. Tap summer.",'In summer it is still light.','Yes! Summer.',pair);
  task('long',2,'word','summer','When are the days long?','It is still light in the evening.','Yes! In summer.',pair);
  task('short',2,'word','winter','When are the days short?','It gets dark early.','Yes! In winter.',pair);

  stage('season-fix','What is wrong?','The seasons','One thing is in the wrong season. Find it.',5,
    ['2 things stay bright','3 things stay bright, all four seasons','The whole picture'],'summer-tree','winter-hat',true);
  for (const [season,answer,wrong,replacements,tip,after] of [
    ['summer','tree','winter','summer autumn','In summer the tree has green leaves.','Yes! That is a winter tree.'],
    ['summer','hat','woolly','sunhat woolly','What do I wear when it is warm?','Yes! That is for winter.'],
    ['winter','tree','spring','winter summer','In winter the tree is bare.','Yes! That is a spring tree.'],
    ['winter','hat','sunhat','woolly sunhat','What do I wear when it is cold?','Yes! That is for summer.'],
    ['autumn','tree','spring','autumn winter','In autumn the leaves are orange and red.','Yes! That is a spring tree.'],
    ['spring','tree','autumn','spring winter','In spring the tree has blossom.','Yes! That is an autumn tree.']
  ]) {
    const hat = pair.includes(season);
    task(season+'-'+answer,hat ? 1 : 2,'find',answer,'It is '+season+'. What is wrong?',tip,
      'Yes! Now it is all '+season+'.',hat ? 'tree hat house mountain' : 'tree house mountain',
      {season,wrong,replacements:replacements.split(' '),after});
  }


  function locations(t,stage,step) {
    if (stage === 7) {
      if (t.id === 's7-storm') return ['hill','world'];
      if (['s7-first','s7-far'].includes(t.id)) return ['sea','world','hill'];
      return ['world'];
    }
    if (stage === 11 && !step) return ['hill'];
    if (stage === 11 && step === 2 && t.kind === 'pick') return ['sea'];
    if (stage === 12 || t.kind === 'find' || t.kind === 'make' ||
        t.kind === 'word' && [6,8,10].includes(stage) || stage === 11 && t.kind === 'pick') return ['hill','world'];
    return ['world','hill','sea'];
  }

  function question(stage, step, fixed, example, history, counts, shuffle) {
    const info = stages[stage-4], last = history.at(-1), prev = history.at(-2);
    const first = 's'+stage+'-'+(example ? info.example : info.opening);
    const options = tasks[stage].filter(t => example || fixed ? t.id === first : !t.demoOnly && t.from <= step);
    const order = stage === 4 && step === 2 && !example &&
      !history.slice(-2).some(h => h.id === 's4-order') && !fixed;
    const pool = [];
    const yes = counts['s10-rain'] || 0;
    const no = (counts['s10-not-cold'] || 0) + (counts['s10-not-warm'] || 0);
    const two = (counts['s9-two'] || 0) % 4;
    for (const t of options) {
      if (!fixed && !example && stage === 10 && t.kind === 'word' &&
          (t.answer === 'yes' ? yes > no : no > yes)) continue;
      const answer = t.id === 's9-two' ? year[two] : t.answer;
      for (const place of locations(t,stage,step)) {
        let rank = counts[t.id] || 0;
        if (stage === 10 && t.answer === 'yes') rank /= 2;
        if (t.id === 's9-two') rank = last?.id === t.id ? rank : -500;
        // Some tasks only fit one view (for instance the rainbow).
        // Prefer a fresh view without ever cropping a required choice.
        if (last?.id === t.id) rank += 500;
        if (last?.answer === answer) rank += prev?.answer === answer ? 10000 : 2;
        if (history.some(h => h.id === t.id && h.place === place)) rank += 200;
        if (last?.place === place && prev?.place === place) rank += 100;
        if (order && t.kind === 'order') rank -= 1000;
        if (stage === 4 && t.kind === 'order' && !order) rank += 30;
        pool.push({ ...t, answer, place, rank });
      }
    }
    const q = shuffle(pool).sort((a,b) => a.rank - b.rank)[0];
    Object.assign(q, { step, stage, example, right:[q.answer] });
    if (example) q.place = [5,7,9].includes(stage) ? 'world' : 'hill';
    const others = shuffle(q.choices.filter(k => k !== q.answer));
    if (stage === 8 && (!step || example || fixed)) {
      q.choices = ['spring','autumn'];
      if (example) q.yes = 'Yes! The autumn tree.';
    } else if (stage === 8 || stage === 10 && q.kind === 'pick') {
      q.choices = !step || fixed || example ? pair.split(' ') : [q.answer,...others.slice(0,step+1)];
    } else if (stage === 9) {
      q.sequence = q.id === 's9-two' ? [q.answer,year[(two+1)%4]] : [q.answer];
      q.tip = nextTip[q.answer];
      q.choices = example ? ['summer','winter'] :
        [...q.sequence,...others.filter(k => !q.sequence.includes(k))].slice(0,step ? 3 : 2);
    } else if (q.id === 's10-rain') {
      q.season = year[yes%4];
      q.line = 'Can it rain in '+q.season+'?';
    } else if (q.id === 's7-make') {
      q.right = ['sun','rain'];
      if (step === 1) q.choices = [...q.right,shuffle(['snow','wind'])[0]];
    }
    if (q.kind === 'find') {
      if (stage === 12) {
        if (!example) q.replacements = shuffle(q.replacements);
        q.choices = [q.answer,...(example ? ['hat'] : others.slice(0,step === 2 ? 3 : step+1))];
      } else if (!step && !example) {
        q.choices = [q.answer, fixed ? stage === 5 ? 'moon' : 'cloud-a' : others[0]];
      }
    } else if (fixed) {
      if (stage === 4) q.choices = ['snow','sun'];
      if (stage === 9) q.choices.reverse();
      if (stage === 10) q.choices = ['winter','summer'];
    } else if (!example) {
      q.choices = shuffle(q.choices);
      if (q.choices.indexOf(q.answer) === last?.slot) q.choices.push(q.choices.shift());
    }
    return q;
  }
  return { stages, question, year, nextTip };
})();
