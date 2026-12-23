const YearScenes = (() => {
  const {tag,visit}=Seasons, part=k=>Motion.part(k);
  const S = Seasons;
  const $ = id => document.getElementById(id);
  const label=word=>tag({word,pin:[307,531],at:[238,335]});
  async function pick(s,key) {
    await s.tap(Boards.button(key));
    Boards.button(key).classList.add('is-right');
  }
  async function weather(s,q,beat) {
    await beat('This is fog.',6800,async () => {
      await visit({fog:true});
      tag({word:'fog',key:'fog',at:[840,229]});
    });
    await beat("I can't see far in fog.",5900);
    tag();
    await beat('I wipe the fog.',4800,()=>Hands.demo(s,'wipe'));
    await beat('Now I can see far.',6000);
    await beat('The Sun is out, and it is raining.',7200,()=>Skies.wet(['sun','rain']));
    await beat('Sun and rain can make a rainbow.',7800,async () => {
      await Skies.rainbow(true);
      tag({word:'rainbow',pin:[808,328],at:[496,140]});
    });
    tag();
    await beat('This is a storm cloud.',7200,async () => {
      await visit({storm:true});
      Skies.stormTag('storm');
    });
    let storm;
    await beat('I press it. First I see lightning.',3000,async () => {
      await s.tap(part('storm'));
      storm = Skies.strike(s.wait);
      const rest = S.add('rest','',[240,790,40,40]);
      await Promise.all([s.go(rest,{ms:400}),s.wait(2000)]);
      rest.remove();
    });
    await beat('Then I hear thunder.',7400,() => storm);
    tag();
    await beat('In a storm, I go indoors.',6900,()=>visit());
  }
  async function tree(s,q,beat) {
    await beat('It is winter. There is no snow. The tree is bare.',6700,async () => {
      await S.grow('winter');
      label('winter');
    });
    async function change(name) {
      tag();
      await Promise.all([S.change(name),S.timeBar()]);
      label(name);
    }
    await beat('New leaves grow. It is spring.',7500,() => change('spring'));
    tag({word:'blossom',pin:[533,327],at:[795,330]});
    await beat('These flowers are called blossom.',6800);
    await beat('Lots of green leaves. It is summer.',7200,() => change('summer'));
    await beat('The leaves change colour. It is autumn.',7700,() => change('autumn'));
    await beat('I swipe the autumn tree.',4800,()=>Hands.demo(s,'autumn'));
    await beat('The leaves fall down.',5500);
    Garden.record('fallen');
    tag();
    await S.shrink();
    Boards.pictures(q);
    await beat('I tap the autumn tree.',6300,() => pick(s,'autumn'));
  }
  async function round(s,q,beat,lift) {
    Year.ring(q,true);
    for (const [i,line] of ['Spring.','Then summer.','Then autumn.','Then winter.','Then spring again.'].entries()) {
      await beat(line,4450,() => Promise.all([Year.light(i),S.timeBar(),S.season(Lessons.year[i%4])]));
    }
    await beat('I go round the ring.',7900,()=>Hands.demo(s,'ring',q));
    $('desk').querySelector('[data-part=marker]')?.remove();
    await beat('Spring, summer, autumn, winter.',8600,async () => {
      for (let i=1;i<=4;i++) {
        await s.wait(1050);
        S.season(Lessons.year[i%4]);await Year.light(i,940);
      }
    });
    await beat('What comes after spring?',6600,() => Year.gap(q,lift));
    await beat('Summer comes after spring.',6400,() => Year.insert(q,'summer',null,lift,s));
  }
  async function rain(s,q,beat) {
    const name = word => tag({word,key:'tree',at:[232,475]});
    name('spring');
    await beat('It can rain in spring.',5800);
    name('summer');
    await beat('It can rain in summer.',5800,() => S.season('summer'));
    await beat('It can rain in autumn, and in winter.',8000,async () => {
      name('autumn');
      S.season('autumn');await s.wait(1500);
      await s.wait(1800);
      name('winter');
      S.season('winter');
    });
    tag();
    await beat('It can rain in any season.',5500,()=>visit({season:'winter'}));
    await beat('Summer is often warm.',6100,()=>visit({weather:'sunny'}));
    await beat('Winter is cold. Sometimes it snows.',7400,()=>visit({season:'winter',weather:'snowy'}));
    await Garden.introduce(q.meet,(line,ms)=>Promise.all([s.tell(line),s.wait(ms)]),()=>true);
    Boards.pictures({...q,choices:Lessons.year.filter(k=>Garden.save().includes(k))});
    await beat('Snow is most likely in winter.',6100,() => pick(s,'winter'));
  }
  async function evening(s,q,beat,lift) {
    await beat("It is 7 o'clock in the evening.",6500,async () => {
      Year.showClock();
      await S.animate($('desk').firstChild,[{scale:1.3,opacity:0},{}],900);
    });
    const name = word => tag({word,pin:[330,666],at:[601,513]});
    name('summer');
    await beat('It is summer. It is still light.',6000);
    await beat('Summer days are long.',5300);
    tag();
    await beat('I pull the Sun across.',5100,()=>Hands.demo(s,'arc',{answer:'summer'}));
    $('paper').querySelector('[data-part=arc]')?.remove();
    name('winter');
    await beat("It is winter. The clock says 7 o'clock too.",7200,() => Year.evening('winter'));
    await beat('It is dark. Winter days are short.',6200);
    tag();
    await beat('I pull the Sun across.',5100,()=>Hands.demo(s,'arc',{answer:'winter'}));
    $('paper').querySelector('[data-part=arc]')?.remove();
    tag();
    await beat(q.line,5400,async()=>{
      await visit({place:'hill',season:'winter',hat:'woolly'});
      Year.noon(q);
    });
    await beat('I pick dark.',3700,async()=>{Year.cards(q); await pick(s,'dark');});
    await beat('The Sun goes down early. It is dark.',5100,()=>Year.runDay(q));
  }
  async function fix(s,q,beat,lift) {
    Year.pin('summer');
    await beat('It is summer.',6100);
    S.season('summer','winter');
    await beat('Something is wrong.',5500);
    await beat('The tree is bare. That is for winter.',7600,async () => {
      await s.tap(part('tree'));
      await Year.take('tree');
    });
    Boards.tray(q.replacements);
    await beat('I put the summer tree back.',8000,() => Year.replace(q,'summer',null,lift,s));
    await beat('Now it is all summer.',6100);
  }
  function run(s,q,beat,lift) {
    return [weather,tree,round,rain,evening,fix][q.stage-7](s,q,beat,lift);
  }
  return { run };
})();
