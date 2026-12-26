(() => {
  const P = Places, { $,desk,answers,el } = Field;
  const { animate } = Seasons;
  const lines = {
    20: [
      'This is a weather map.',
      'This sign means rain.',
      'This sign means sunny.',
      'This sign means windy.',
      'It is raining at the house.',
      'I put the rain sign there.'
    ],
    21: [
      'On Monday it was sunny.',
      'On Tuesday it was rainy.',
      'On Wednesday it was windy.',
      'On Thursday it was cloudy.',
      'On Friday it was rainy.',
      'The weather changes from day to day.',
      'Which day was windy? Wednesday.'
    ],
    22: [
      'This is a thermometer. It shows how hot or cold it is.',
      'It gets warmer. The red goes up.',
      'It gets colder. The red goes down.',
      'This is a rain gauge. It shows how much rain fell.',
      'It rains. The water goes up.',
      'I want the red to go up. I pick the Sun.'
    ],
    23: [
      'This is the Earth. It is round, like a ball.',
      'I spin the Earth.',
      'The Equator is a line on maps. You can\'t see it on the ground.',
      'Most places near the Equator are hot.',
      'The North Pole is at the top. It is very cold.',
      'The South Pole is at the bottom. It is very cold too.',
      'I tap a very cold place.'
    ],
    24: [
      'This is a rainforest. It is hot and wet.',
      'This is a desert. It is hot and very dry.',
      'This is the South Pole. Ice covers the land.',
      'Which is hot and very dry? The desert.'
    ]
  };

  function setup(q) {
    if (q.stage===20) P.map();
    if (q.stage===21) P.week(q,true);
    if (q.stage===24) P.globe();
  }
  function shower(root,snow=false) {
    for (let i=0;i<12;i++) {
      root.insertAdjacentHTML('beforeend',Earth.img(snow?'flake':'drop'));
      const p = root.lastElementChild;
      p.className='local-fall';
      p.style.left=(i*23%87+5)+'%';
      p.style.top=(i*13%75+4)+'%';
      if (!Paper.still()) p.animate([{transform:'translateY(-150%)'},{transform:snow?'translate(180%,390%)':'translateY(390%)',opacity:0}],
        {duration:snow?2630:1400,delay:i*90,fill:'both'});
    }
  }
  async function tools(i,s,lift) {
    if (i===1 || i===4) {
      if (i===4) await Seasons.visit();
      P.measure(i===4);
      await animate(desk.firstChild,[{translate:'-180% 0'},{translate:'0 0'}],850);
      desk.insertAdjacentHTML('beforeend',Earth.svg(Paper.label({word:i===1?'thermometer':'rain gauge',
        pin:[715,474],at:[336,250],size:Math.max(42,23040/desk.clientWidth)})));
    } else if (i===6) {
      await Seasons.visit();
      P.measure();
      Boards.tray(['sun','snow']);
      await Boards.carry(el('sun').firstChild,Motion.destination('sun',{place:'hill'}),null,s,lift);
      await P.change('sun');
    } else {
      desk.querySelector('.labels,svg.trace')?.remove();
      if (i===5) return Hands.demo(s,'gauge');
      await P.change(i===2?'sun':'snow');
    }
  }
  async function poles(i,s) {
    if (i===2) return Hands.demo(s,'spin');
    if (i>2) i--;
    if (i===1) {
      P.globe(false);
      desk.insertAdjacentHTML('beforeend','<img class="tile" alt="" src="'+Earth.art('world')+'">');
      const tile=desk.lastChild;
      await animate(tile,[{transform:'translate(0,0) scale(1)'},{transform:'translate(4%,9%) scale(.045)'}],1950);
      tile.remove();
    } else if (i===2) {
      P.globe();
      await animate(desk.querySelector('.equator'),[{scale:'0 1'},{scale:'1 1'}],950);
      P.tag(0);
    } else if (i<6) {
      P.shine(i-3);
      P.tag(i-3);
    } else {
      P.draw({stage:23,kind:'find',choices:P.regions});
      await s.tap(el('North Pole'));
      Field.mark('North Pole','is-right');
    }
  }
  async function visit(i,s) {
    if (i===4) {
      P.draw({stage:24,kind:'pick',choices:P.lands});
      await s.tap(el('desert'));
      Field.mark('desert','is-right');
      return;
    }
    const land=P.lands[i-1];
    const tile=await P.visit(land);
    if (i!==2) shower(tile,i===3);
    await s.wait(2270);
    await P.visit(land,true);
  }
  async function act(q,i,s,lift) {
    if (q.stage===20) {
      if (i>=2 && i<=4) {
        const node = $(['mountain','house','island'][i-2]);
        node.innerHTML=P.sign(['rain','sun','wind'][i-2]);
        await animate(node,[{translate:'-50% -180%',opacity:0},{translate:'-50% -50%',opacity:1}],940);
        if (i===2) {
          node.insertAdjacentHTML('beforeend','<span class="drizzle"></span>');
          shower(node.lastChild);
        }
      }
      if (i===5) { P.map(); P.signTray(q); }
      if (i===6) await P.place(q,'rain',null,{lift},s);
    }
    if (q.stage===21) {
      if (i<=5) {
        const card=desk.children[i-1];
        card.style.visibility='';
        await animate(card,[{translate:'65% 0',opacity:0},{translate:'0 0',opacity:1}],800);
      }
      if (i===7) { await s.tap(el('Wednesday')); Field.mark('Wednesday','is-right'); }
    }
    if (q.stage===22) return tools(i,s,lift);
    if (q.stage===23) return poles(i,s);
    if (q.stage===24) return visit(i,s);
  }
  for (let n=20;n<=24;n++) Field.scenes[n]={setup,lines,act};

  function report(q) {
    const [site,answer,line] = q.list[q.index];
    Object.assign(q,{site,answer,line,misses:0});
    P.signTray(q);
    for (const k of q.used) el(k).style.visibility='hidden';
    Field.ask(q);
  }
  function start() {
    const snow = Math.random()<.5;
    const q = {game:true,play,index:0,used:[],choices:['rain','sun','snow','wind'], list:[
      ['house','sun','It will be sunny at the house.'],
      ['mountain',snow?'snow':'rain',snow?'It will snow on the mountain.':'It will rain on the mountain.'],
      ['island','wind','It will be windy on the island.']
    ]};
    for (let i=3;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [q.choices[i],q.choices[j]]=[q.choices[j],q.choices[i]];
    }
    P.map();
    report(q);
    return q;
  }
  async function forecast(q,c) {
    answers.replaceChildren();
    $('ask').hidden=true;
    Bird.set(1);
    for (const k of ['far','mountain','middle','front']) Motion.aim(Motion.layers[k],'angle',0,40);
    await desk.animate({opacity:[1,0]},1100).finished;
    if (!c.active()) return;
    desk.replaceChildren();
    for (const [,k] of q.list) {
      if (!c.active()) return;
      let band;
      if (k==='sun') await Seasons.visit({weather:'sunny',sky:{sun:[605,160]}});
      else if (k==='wind') await Seasons.visit({weather:'windy'});
      else {
        const snow=k==='snow';
        await Seasons.visit({weather:snow?'still':'cloud',white:snow,sky:{sun:[300,106],cloud:[300,106]}});
        if (!c.active()) return;
        band=Seasons.add('local-band','',[300,266,260,193],Motion.layers.air.sheet);
        shower(band,snow);
      }
      await c.wait(2400);
      band?.remove();
    }
    if (c.active()) c.end('That is the weather. Well done.');
  }
  async function play(item,k,copy,c) {
    const {q}=item;
    item.busy=true;
    Kit.stopSpeaking();
    $('feedback').textContent='';
    if (k==='show') return forecast(q,c);
    if (k!==q.answer) {
      await P.rejectSign(q,k,copy,c);
      if (!c.active()) return;
      if (++q.misses>=2) Field.mark(q.answer,'is-hint');
      await c.feedback(P.hint(q.answer),1300);
    } else {
      await P.place(q,k,copy,c);
      if (!c.active()) return;
      q.used.push(k);
      if (++q.index===3) {
        answers.className='';
        answers.innerHTML='<button class="pp-key is-lead" data-key="show">Show the weather</button>';
        $('ask').hidden=true;
      } else {
        report(q);
        await c.say(q.line);
      }
    }
    item.busy=false;
  }
  Field.games.push({id:'reporter',name:'Weather reporter',stage:22,icon:'cloud-a',start});
})();
