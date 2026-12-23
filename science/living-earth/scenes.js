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
  if (q.stage>3) {
    await Seasons.visit(startingWorld(q));
    await s.wait(0);
  }
  if (q.stage > 6) return YearScenes.run(s,q,beat,lift);
  if (q.stage > 3) return reception(s,q,beat,lift);
  const M=Motion, tag=M.tag;
  const weather=type=>M.travel({place:'world',weather:type},true);
  await weather('still');
  if (q.stage === 1) {
    await beat('This is a world made of paper.');
    await beat('This is the Sun.', 3100, async () => { await weather('sunny'); tag('sun'); });
    M.clearTags();
    await beat('It is sunny.');
    await beat('This is a cloud.', 3200, async () => { await weather('sun-cloud'); tag('cloud'); });
    M.fall('rain');
    tag('rain');
    await beat('This is rain.');
    M.clearTags();
    M.move(M.pieces.cloud,700,169);
    await beat('The rain falls from the cloud.', 3800);
    await beat('I catch the cloud.',2600,()=>Hands.demoCatch(s));
    await beat('I drag it to the tree.',3300,()=>Hands.demoCarry(s));
    await beat('Now it rains.',3000);
  } else if (q.stage === 2) {
    await beat('Everything is still.',3450);
    await beat('I swipe. Now it is windy.',3950,()=>Hands.demoSwipe(s));
    tag('tree');
    await beat('The wind moves the tree.',3700);
    tag('tree','washing');
    await beat('It moves the washing.',3650);
    tag('tree','washing','boat');
    await beat('It moves the boat.',3650);
    M.gust(false); M.clearTags();
    await beat('Now everything is still.',3750);
    await beat('This is snow.',4100,async()=>{ await weather('snowy');tag('snow'); });
    await beat('Snow is white. Snow is cold.',4300);
    M.clearTags();
    await weather('still');
    side(q);
    await beat('I want to make it snow.',3400);
    await beat('I put the snow cloud in the sky.',4000,async()=>{
      await s.go(answer('snow'),{low:.5});
      await make('snow',null,s);
    });
    await beat('Now it snows.',3000);
  } else {
    for (const word of ['sunny','cloudy','rainy','windy','snowy']) {
      await weather(word);
      $('answers').innerHTML = `<div class="pp-card">${word}</div>`;
      await beat('It is ' + word + '.',4050);
    }
    await weather('rainy');
    side(q);
    await beat('Drops are falling.', 3850);
    await beat('I pick rainy.', 3700, async () => { await s.tap(answer('rainy')); await pin('rainy'); });
  }
}


function startingWorld(q) {
  const base={place:q.place};
  if (q.stage===4) return {...base,weather:'snowy',noLine:true};
  if (q.stage===5) return {...base,weather:'sunny',sky:{sun:[1100,155]}};
  if (q.stage===6) return {...base,noLine:true};
  if (q.stage===8) return {...base,season:'winter',noLine:true};
  if (q.stage===9) return {...base,season:'spring'};
  if (q.stage===10) return {...base,weather:'rainy',season:'spring'};
  if (q.stage===12) { Object.assign(base,{season:q.season}); Year.plan(base,true); }
  return base;
}
async function reception(s,q,beat,lift) {
  const S=Seasons, {tag,visit,show}=S;
  const daylight={sun:[1100,155]};
  if (q.stage===4) {
    await beat('This is ice.',5200,async()=>{
      S.object('ice'); show('object',true);
      await S.animate(Motion.part('object'),[{translate:'-600% -50%'},{translate:'-50% -50%'}],970);
      tag({word:'ice',key:'object',at:[1180,683]});
    });
    tag();
    await beat('It is cold. The ice stays hard.',4900);
    await beat('The Sun makes it warm.',5700,()=>visit({weather:'sunny',ice:'ice'}));
    await beat('The ice is melting.',5500,()=>S.melt('melting'));
    await beat('I move the cloud away.',5400,()=>Hands.demo(s,'warm'));
    await beat('Now it is water.',5500,async()=>{
      await S.melt('water');tag({word:'water',key:'object',at:[1200,683]});
    });
    tag();
    await visit({weather:'snowy',ice:'ice'});
    Boards.tray(q.choices);
    await beat('I want to melt the ice.',5600);
    await beat('I put the Sun in the sky.',5100,async()=>{
      await Boards.carry(Boards.button('sun').firstChild,Motion.destination('sun',q),null,s,lift);
      await visit({weather:'sunny',ice:'ice',placed:true});
    });
    await beat('It is warm. The ice melts.',6200,async()=>{
      await s.wait(1200);await S.melt('melting');await s.wait(900);await S.melt('water');
    });
  } else if (q.stage===5) {
    await beat('It is day. The sky is light.',4600);
    await beat('Never look straight at the Sun.',4700);
    await beat('The Sun goes down.',4900,()=>Motion.move(Motion.pieces.sun,1100,685,6));
    await beat('It is night. The sky is dark.',4500,()=>S.nightfall(true));
    const moon={word:'Moon',key:'moon',at:[793,139]};
    await beat('At night I often see the Moon.',4900,async()=>{
      const o=Motion.pieces.moon;
      o.x=1100;o.y=490;show('moon',true);
      Motion.move(o,1100,155,16);await s.wait(1600);tag(moon);
    });
    await beat('And I often see stars.',5350,async()=>{
      for (const [i,[x,y]] of S.starPoints('world').entries()) {
        Object.assign(S.stars[i],{x,y});
        show('star-'+i,true);await s.wait(310);
      }
      tag(moon,{word:'stars',key:'star-2',at:[370,104]});
    });
    tag();
    await beat('The Sun comes up. It is day again.',6100,async()=>{
      S.stars.forEach(o=>show(o.key,false));show('moon',false);
      S.nightfall(false);await s.wait(2000);Motion.move(Motion.pieces.sun,1100,155,6);
    });
    await beat('I pull the Sun down.',5300,()=>Hands.demo(s,'down'));
    await beat('Now it is night.',4500,async()=>{
      show('moon',true);
      for (const star of S.stars) {show(star.key,true);await s.wait(310);}
    });
  } else {
    await beat('This is a tree.',4800,()=>S.grow('summer'));
    tag({word:'summer',pin:[330,440],at:[200,335]});
    await beat('It is summer. The tree has green leaves.',5400);
    const hat=S.add('clothing',Earth.img('sunhat'),[1310,693,284,218],document.getElementById('paper'));
    await beat('Summer is the warmest season. I wear a sun hat.',6800,
      ()=>visit({weather:'sunny',noLine:true}));
    tag();hat.remove();
    await visit({noLine:true});
    await beat('I pull the tab.',5200,()=>Hands.demo(s,'tab'));
    await beat('The leaves are gone.',4800);
    await beat('It takes a long time.',4700);
    document.querySelector('#paper [data-part=time]')?.remove();
    tag({word:'winter',pin:[402,486],at:[196,357]});
    await beat('It is winter. The branches are bare.',5300);
    const wool=S.add('clothing',Earth.img('woolly'),[1310,695,265,279],document.getElementById('paper'));
    await beat('Winter is the coldest season. I wear a woolly hat.',6600,
      ()=>S.animate(wool,[{transform:'translateX(150%)'},{transform:'none'}],1000));
    tag();wool.remove();
    await S.shrink();
    await beat('Winter can be cold without snow.',5700);
    await beat('Sometimes it snows in winter.',5000,()=>visit({season:'winter',weather:'snowy',noLine:true}));
    Garden.record('sunhat','woolly');
    await visit({season:'winter',noLine:true});
    Boards.pictures(q);
    await beat('I tap the winter tree.',4300,async()=>{
      await s.tap(Boards.button('winter'));Boards.button('winter').classList.add('is-right');
    });
  }
}
