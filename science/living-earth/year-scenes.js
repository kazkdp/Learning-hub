const YearScenes = (() => {
  const { part, tag, paint, img, slide, add, disc } = Earth;
  const S = Seasons;
  const $ = id => document.getElementById(id);
  const label = word => tag({word,pin:[307,531],at:[146,335]});
  function setup(q) {
    if (q.stage === 8) S.season('winter',true);
    if (q.stage === 9) Year.ring(q,true);
    if (q.stage === 10) {
      paint('rainy');
      S.season('spring',true);
    }
    if (q.stage === 12) Year.fix(q,true);
  }
  async function pick(s,key) {
    await s.tap(Boards.button(key));
    Boards.button(key).classList.add('is-right');
  }
  async function weather(s,q,beat) {
    await beat('This is fog.',6800,async () => {
      await Skies.fog();
      tag({word:'fog',pin:[680,470],at:[840,229]});
    });
    await beat("I can't see far in fog.",5900);
    tag();
    await beat('Now I can see far.',6000,() => Skies.fog(true));
    Skies.wet(['sun','rain']);
    part('rain').hidden = true;
    await beat('The Sun is out, and it is raining.',7200,async () => {
      await slide('cloud');
      part('rain').hidden = false;
    });
    await beat('Sun and rain can make a rainbow.',7800,async () => {
      await Skies.rainbow(true);
      tag({word:'rainbow',pin:[808,328],at:[496,140]});
    });
    tag();
    paint();
    Skies.storm();
    await beat('This is a storm cloud.',7200,async () => {
      await slide('storm');
      Skies.stormTag('storm');
    });
    let storm;
    await beat('I press it. First I see lightning.',3000,async () => {
      await s.tap(part('storm'));
      storm = Skies.strike(s.wait);
      const rest = add('rest','',[240,790,40,40]);
      await Promise.all([s.go(rest,{ms:400}),s.wait(2000)]);
      rest.remove();
    });
    await beat('Then I hear thunder.',7400,() => storm);
    tag();
    await beat('In a storm, I go indoors.',6900,() => slide('storm',true));
  }
  async function tree(s,q,beat) {
    await beat('The tree is bare. It is winter.',6700,async () => {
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
    S.leaves(5,true);
    await beat('The leaves fall down.',5500);
    tag();
    await S.shrink();
    Boards.pictures(q);
    await beat('I tap the autumn tree.',6300,() => pick(s,'autumn'));
  }
  async function round(s,q,beat,lift) {
    for (const [i,line] of ['Spring.','Then summer.','Then autumn.','Then winter.','Then spring again.'].entries()) {
      await beat(line,4450,() => Promise.all([Year.light(i),S.timeBar()]));
    }
    await beat('Spring, summer, autumn, winter.',8600,async () => {
      for (let i=1;i<=4;i++) {
        await s.wait(1050);
        await Year.light(i,940);
      }
    });
    await beat('What comes after spring?',6600,() => Year.gap(q,lift));
    await beat('Summer comes after spring.',6400,() => Year.insert(q,'summer',null,lift,s));
  }
  async function rain(s,q,beat) {
    const name = word => tag({word,pin:[330,667],at:[162,472]});
    name('spring');
    await beat('It can rain in spring.',5800);
    name('summer');
    await beat('It can rain in summer.',5800,() => S.season('summer'));
    await beat('It can rain in autumn, and in winter.',8000,async () => {
      name('autumn');
      await S.season('autumn');
      await s.wait(1800);
      name('winter');
      await S.season('winter');
    });
    tag();
    part('rain').remove();
    await beat('It can rain in any season.',5500,() => slide('cloud',true));
    await beat('Summer is often warm.',6100,async () => {
      await S.season('summer');
      add('sun',disc);
      await slide('sun');
    });
    await beat('Winter is cold. Sometimes it snows.',7400,async () => {
      await slide('sun',true);
      await S.season('winter');
      add('cloud-a',img('cloud-a'));
      await slide('cloud-a');
      paint('snowy');
      part('tree').innerHTML = img('tree-winter');
    });
    Boards.pictures({...q,choices:Lessons.year});
    await beat('Snow is most likely in winter.',6100,() => pick(s,'winter'));
  }
  async function evening(s,q,beat,lift) {
    await beat("It is 7 o'clock in the evening.",6500,async () => {
      await Year.evening('summer',true);
      await S.animate($('desk').firstChild,[{scale:1.3,opacity:0},{}],900);
    });
    const name = word => tag({word,pin:[330,666],at:[601,513]});
    name('summer');
    await beat('It is summer. It is still light.',6000);
    await beat('Summer days are long.',5300);
    name('winter');
    await beat("It is winter. The clock says 7 o'clock too.",7200,() => Year.evening('winter'));
    await beat('It is dark. Winter days are short.',6200);
    tag();
    Boards.tray(q.choices);
    await beat('I want a light evening. I pick summer.',7200,() => Year.putEvening('summer',null,lift,s));
    await beat('Now it is light.',5700,() => Year.evening('summer'));
  }
  async function fix(s,q,beat,lift) {
    await beat('It is summer.',6100);
    part('tree').innerHTML = img('tree-winter');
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
  return { setup, run };
})();
