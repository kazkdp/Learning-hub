async function scene(s, q, { side, answer, make, pin, lift }) {
  const $ = id => document.getElementById(id);
  // Leave the line on its card long enough even on a device without speech.
  async function beat(text, duration = 3050, motion) {
    $('ask').hidden = false;
    if (q.stage === 3 && $('answers').children.length === 2) {
      $('feedback').textContent = text;
    } else $('line').textContent = text;
    await Promise.all([s.tell(text), s.wait(duration), motion?.()]);
    s.bead();
  }
  if (q.stage > 12) return Field.scene(s,q,beat,lift);
  if (q.stage > 6) return YearScenes.run(s,q,beat,lift);
  if (q.stage > 3) return reception(s,q,beat,lift);
  const paint = Earth.paint, slide = Earth.slide, tag = Earth.tag;
  if (q.stage === 1) {
    await beat('This is a world made of paper.');
    paint('sunny');
    await beat('This is the Sun.', 3100, async () => { await slide('sun'); tag('sun'); });
    tag();
    await beat('It is sunny.');
    paint('sun-cloud');
    await beat('This is a cloud.', 3200, async () => { await slide('cloud'); tag('cloud'); });
    paint('sun-rain');
    tag('rain');
    await beat('This is rain.');
    tag();
    const cloud = Earth.part('cloud');
    if (!Paper.calm()) cloud.animate([{top:cloud.style.top},{top:'16.5%'}], {duration:1050,fill:'forwards'});
    await beat('The rain falls from the cloud.', 3800);
    paint('sun-cloud');
    await s.wait(1300);
    s.bead();
    await beat('I tap the cloud.', 2400, () => s.tap(Earth.part('cloud')));
    paint('sun-rain');
    await beat('Now it rains.', 3000);
    paint('sun-cloud');
  } else if (q.stage === 2) {
    await beat('Everything is still.', 3450);
    await slide('wind');
    Earth.fadeWind();
    await s.wait(600);
    paint('still', {wind:['tree']});
    await beat('Now it is windy.', 3400);
    tag('tree');
    await beat('The wind moves the tree.', 3700);
    paint('still', {wind:['tree','washing']});
    tag('tree','washing');
    await beat('It moves the washing.', 3650);
    paint('windy');
    tag('tree','washing','boat');
    await beat('It moves the boat.', 3650);
    paint(); tag();
    await beat('Now everything is still.', 3750);
    paint('overcast');
    await slide('cloud-a');
    paint('snowy');
    tag('snow');
    await beat('This is snow.', 4100);
    await beat('Snow is white. Snow is cold.', 4300);
    tag();
    Earth.part('snow').remove();
    await slide('cloud-a', true);
    paint();
    side(q);
    await beat('I want to make it snow.', 3400);
    await beat('I put the snow cloud in the sky.', 4000, async () => {
      await s.go(answer('snow'), {low:.5});
      await make('snow', null, s);
    });
    await beat('Now it snows.', 3000);
  } else {
    for (const word of ['sunny','cloudy','rainy','windy','snowy']) {
      if (word === 'cloudy') await slide('sun', true);
      if (word === 'rainy') await Promise.all([slide('cloud-a', true), slide('cloud-b', true)]);
      if (word === 'windy') { Earth.part('rain').remove(); await slide('cloud', true); }
      if (word === 'snowy') {
        paint('overcast');
        await slide('cloud-a');
      }
      paint(word);
      $('answers').innerHTML = `<div class="pp-card">${word}</div>`;
      await beat('It is ' + word + '.', 4050, () => {
        if (word === 'sunny') return slide('sun');
        if (word === 'cloudy') return Promise.all(['cloud-a','cloud','cloud-b'].map(key => slide(key)));
      });
    }
    paint('rainy');
    side(q);
    await beat('Drops are falling.', 3850);
    await beat('I pick rainy.', 3700, async () => { await s.tap(answer('rainy')); await pin('rainy'); });
  }
}


function prepareScene(q) {
  if (q.stage > 6) return YearScenes.setup(q);
  if (q.stage === 4) {
    Seasons.ice(true);
    Earth.part('object').style.visibility = 'hidden';
  }
  if (q.stage === 5) Seasons.daylight();
  if (q.stage === 6) Earth.paint('still',{hideLine:true});
}

async function reception(s,q,beat,lift) {
  const { add, tag, slide, part, disc, paint } = Earth;
  const S = Seasons;
  if (q.stage === 4) {
    await beat('This is ice.',5200,async () => {
      part('object').style.visibility = '';
      await slide('object');
      tag({word:'ice',pin:[475,740],at:[745,644]});
    });
    tag();
    await beat('It is cold. The ice stays hard.',4900);
    await beat('The Sun makes it warm.',5700,async () => {
      S.ice(false,false);
      add('sun',disc);
      await slide('sun');
    });
    await beat('The ice is melting.',5500,() => S.melt('melting'));
    await beat('Now it is water.',5500,async () => {
      await S.melt('water');
      tag({word:'water',pin:[475,784],at:[745,655]});
    });
    tag();
    S.ice(true,false);
    Boards.tray(q.choices);
    await beat('I want to melt the ice.',5600);
    await beat('I put the Sun in the sky.',5100,async () => {
      await Boards.carry(Boards.button('sun').firstChild,Earth.destination('sun'),null,s,lift);
      add('sun',disc);
    });
    await beat('It is warm. The ice melts.',6200,async () => {
      paint('sunny',{hideLine:true});
      S.object('ice');
      await s.wait(1200);
      await S.melt('melting');
      await s.wait(900);
      await S.melt('water');
    });
  } else if (q.stage === 5) {
    await beat('It is day. The sky is light.',4600);
    await beat('Never look straight at the Sun.',4700);
    await beat('The Sun goes down.',4900,() => S.sunset());
    await beat('It is night. The sky is dark.',4500,() => S.night());
    const moon = {word:'Moon',pin:[1100,155],at:[793,139]};
    await beat('At night I often see the Moon.',4900,async () => {
      await S.animate(S.moon('world'),[{top:'48%'},{top:'15.14%'}],1600);
      tag(moon);
    });
    await beat('And I often see stars.',5350,async () => {
      await S.stars('world',{},true);
      tag(moon,{word:'stars',pin:[414,222],at:[370,104]});
    });
    tag();
    await beat('The Sun comes up. It is day again.',6100,async () => {
      part('moon').remove();
      document.querySelectorAll('[data-part^="star-"]').forEach(el => el.remove());
      await S.night(false);
      add('sun',disc);
      await S.sunset(true);
    });
    await beat('I press the Sun. It goes down.',5300,async () => {
      await s.tap(part('sun'));
      await S.sunset();
    });
    await beat('Now it is night.',4500,async () => {
      await S.night();
      S.moon('world');
      await S.stars('world',{},true);
    });
  } else {
    await beat('This is a tree.',4800,() => S.grow('summer'));
    tag({word:'summer',pin:[330,440],at:[152,344]});
    await beat('It is summer. The tree has green leaves.',5400);
    add('sun',disc);
    add('hat',Earth.img('sunhat'),[811,660,193,136]);
    await beat('Summer is the warmest season. I wear a sun hat.',6800,
      () => Promise.all([slide('sun'),slide('hat')]));
    tag();
    await beat('The leaves are gone.',4800,async () => {
      await Promise.all([slide('sun',true),slide('hat',true)]);
      S.leaves(10);
      await S.change('winter');
    });
    await beat('It takes a long time.',4700,() => S.timeBar());
    tag({word:'winter',pin:[402,486],at:[150,357]});
    await beat('It is winter. The branches are bare.',5300);
    add('hat',Earth.img('woolly'),[811,646,165,178]);
    await beat('Winter is the coldest season. I wear a woolly hat.',6600,() => slide('hat'));
    tag();
    part('hat').remove();
    await S.shrink();
    await s.wait(1250);
    s.bead();
    Boards.pictures(q);
    await beat('I tap the winter tree.',4300,async () => {
      await s.tap(Boards.button('winter'));
      Boards.button('winter').classList.add('is-right');
    });
  }
}
