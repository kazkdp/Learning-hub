// One beat per row. Use the same targets, routes and props on both turns.
(()=>{
  const {desk,answers,el}=Field;
  const {set,add,tag,piece,one,box,tween,dots,beads,dry,dew,swap,cards,falls,picture,bg}=WaterArt;
  const lines={
  "33": [
    "This is ice. It is frozen water.",
    "The ice melts. Now it is water.",
    "The puddle dries. The water goes into the air.",
    "This is water vapour. It is water in the air.",
    "The dots help me. Really, I can't see water vapour.",
    "I tap the ice."
  ],
  "34": [
    "A stone is solid. A solid keeps its shape.",
    "I tip the jug. Juice is a liquid. A liquid pours.",
    "Now the juice is the shape of the bowl.",
    "There is air in the balloon. Air is a gas.",
    "The air spreads out. A gas spreads out.",
    "Ice is a solid. Water is a liquid. Water vapour is a gas.",
    "I tap the one that pours."
  ],
  "35": [
    "This is water. The room is warm.",
    "I put it in the freezer.",
    "It gets colder and colder. It takes a few hours.",
    "At 0 degrees, water freezes. Now it is ice.",
    "I put it in the Sun. It gets warmer.",
    "The ice melts. Now it is water again.",
    "I want ice. I pick the freezer."
  ],
  "36": [
    "I move the cloud away.",
    "The Sun warms the puddle. The water goes into the air.",
    "The water isn't gone. It is water vapour now.",
    "This is called evaporation.",
    "The warm one dries first.",
    "Sea water evaporates too. The salt stays behind.",
    "I tap the one that dries first."
  ],
  "37": [
    "I take the glass out. It is very cold.",
    "There is water vapour in the air.",
    "It touches the cold glass. It turns into drops.",
    "This is called condensation.",
    "It happens on a cold window too.",
    "It is cold high up. The vapour turns into tiny drops.",
    "A cloud is made of tiny drops of water.",
    "I tap the cold glass."
  ],
  "38": [
    "This is one drop of water in the sea.",
    "The Sun warms it. It goes up as water vapour.",
    "It is cold high up. It is a drop in a cloud.",
    "Drops join. They get heavy.",
    "It rains.",
    "I follow the drop. It runs back to the sea.",
    "Then it goes round again. It is the same water.",
    "This is called the water cycle.",
    "What happens next? It rains."
  ],
  "39": [
    "Evaporation. Water goes up into the air.",
    "Condensation. Vapour turns into drops.",
    "Precipitation. Water falls from the clouds.",
    "Rain, snow, sleet and hail are all precipitation.",
    "Water goes up. I put evaporation here."
  ]
};
  const hide=()=>desk.querySelectorAll('.wt').forEach(e=>e.remove());
  async function tap(s,key){
    await s.wait(560);await s.tap(el(key));Field.mark(key,'is-right');
  }
  async function states(q,i,s){
    if(i===1){
      set('path');
      const ice=add(piece('ice',49,72,36,35,'ice-cube'));
      await tween(ice,[{transform:'translateX(-200%)'},{}],1100);
      add(tag('ice'));
    }
    if(i===2){
      hide();add(piece('Sun',80,20,23,32));
      const cube=one('.ice-cube');
      await swap(cube,'melting');await s.wait(300);
      cube.classList.add('pool-water');await swap(cube,'water');
      add(tag('water'));
    }
    if(i===3){hide();await Experiments.evaporate();}
    if(i===4)add(tag('water vapour'));
    if(i===5){
      hide();const air=one('.vapour');
      await tween(air,[{opacity:1},{opacity:0}],1800);air.remove();
    }
    if(i===6){Experiments.draw(q);await tap(s,'ice');}
  }
  async function solids(q,i,s){
    if(i===1){
      set('table');
      await tween(add(piece('stone',73,69,28,32)),[{left:'24%'},{left:'73%'}],2300);
    }
    if(i===2)await Hands.demo(s,'pour',q);
    if(i===3)await tween(one('.cut'),[{scale:'1 .92'},{scale:'1.05 1'},{scale:1}],1400);
    if(i===4)set('table',piece('balloon',51,44,38,72)+dots(51,37,26,44));
    if(i===5){
      const balloon=one('.cut'),air=one('.vapour');
      await Promise.all([tween(balloon,[{scale:1},{scale:.4,top:'76%'}],2350),
        tween(air,[{scale:1},{scale:3.4,opacity:0}],2600)]);
      set('table',piece('flat-balloon',51,79,24,18));
    }
    if(i===6||i===7){
      if(i===6)cards(['ice','cup','air'],k=>k==='air'?dots():picture(k));
      else Experiments.draw(q);
      for(const b of desk.querySelectorAll('button'))await tween(b,[{translate:'0 -150%',opacity:0},{}],660);
      if(i===7)await tap(s,'liquid');
    }
  }
  async function freeze(q,i,s){
    if(i===1)Experiments.setupCup();
    if(i===2||i===7){
      hide();
      if(i===7)await Experiments.moveCup('table');
      await Experiments.moveCup('freezer',null,s);
    }
    if(i===3)await Experiments.temperature(true);
    if(i===4){await swap(one('.vessel'),'frozen-cup');add(tag('freeze'));}
    if(i===5){hide();await Experiments.moveCup('sunny sill',null,s);await Experiments.temperature(false);}
    if(i===6){await swap(one('.vessel'),'cup');add(tag('melt'));}
  }
  async function drying(q,i,s){
    if(i===1)await Hands.demo(s,'dry',q);
    if(i===2)await Experiments.evaporate();
    if(i===4)add(tag('evaporation'));
    if(i===5||i===7){
      set('path');cards(['warm','cool'],k=>dry('puddle',k==='warm',false,i===5));
      if(i===7)return tap(s,'warm');
      const pool=one('.pool-water');add(WaterArt.time());
      await tween(pool,[{scale:1},{scale:0}],2850);pool.remove();
    }
    if(i===6){
      const air=add(dots(50,48,50,40));
      await tween(air,[{left:'20%'},{left:'83%'}],1000);
      set('coast',dots(50,40,54,44)+piece('salt',54,84,20,13));
    }
  }
  async function glass(q,i,s){
    if(i===1)await Hands.demo(s,'glass',q);
    if(i===2)add(dots(47,40,67,62));
    if(i===3){
      one('.vapour').remove();await WaterHands.condense();
    }
    if(i===4)add(tag('condensation'));
    if(i===5){
      hide();
      const glass=add(piece('window',82,34,27,42));
      await swap(glass,'wet-window',2050);
    }
    if(i===6){
      const sky=add(dots(50,48,69,54));
      await tween(sky,[{top:'60%'},{top:'15%'}],1500);
      set('world',dew('cloud'));
    }
    if(i===7)set('world',piece('cloud',50,36,70,62)+beads(50,37,44,30));
    if(i===8){Experiments.draw(q);await tap(s,'cold');}
  }
  async function journey(q,i,s){
    if(i===1){
      const film=Cycle.film();film.style.transform='translate(-21%,-24%) scale(1.65)';
      await tween(one('.hero-drop'),[{scale:1},{scale:1.5},{scale:1}],1600);
    }
    const film=one('.water-film');
    if(i===2){
      add(piece('Sun',69,16,20,26),film);one('.hero-drop').classList.add('in-air');
      await tween(film,[{transform:film.style.transform},{transform:'none'}],1100);film.style.transform='';
      await Cycle.run(Cycle.trip(Cycle.journey.slice(0,3)),2100);
    }
    if(i===3){
      one('.hero-drop').classList.remove('in-air');
      const cloud=add(box(piece('cloud',50,50,100,100)+beads(50,59,65,50),84,17,33,26,'cloud-group'),film);
      await tween(cloud,[{scale:.12,opacity:0},{scale:1,opacity:1}],1900);
    }
    if(i===4){
      const cloud=one('.cloud-group');
      await Promise.all([Cycle.run(Cycle.trip(Cycle.journey.slice(2,6)),2600),
        tween(cloud,[{left:'84%'},{left:'22%'}],2600)]);
      cloud.style.left='22%';cloud.style.filter='brightness(.77)';
    }
    if(i===5){
      for(let j=0;j<6;j++)add(piece('drop',13+3*j,28+j%2*5,2,5,'fall f'+j),film);
      await Cycle.run(Cycle.trip(Cycle.journey.slice(5,9)),1950);
    }
    if(i===6)await Hands.demo(s,'cycle',q);
    if(i===7){
      one('.hero-drop').classList.add('in-air');
      await Cycle.run(Cycle.trip(Cycle.journey.slice(0,3),1),1600);
      add(Earth.svg('<path class="path" d="M1280 910 Q1500 160 1260 110L338 110L338 473Q340 636 526 664L1280 910"/>'));
    }
    if(i===8)add(tag('the water cycle',52,43));
    if(i===9){Cycle.draw(q);await tap(s,'rain');}
  }
  async function names(q,i,s,lift){
    if(i<=3)Cycle.arrows(q,i,true);
    if(i===4){
      for(const k of ['rain','snow','sleet','hail']){
        const sample=add(box(falls(k),20,20,23,36)),word=add(tag(k,13,40));
        await s.wait(1450);sample.remove();word.remove();
      }
    }
    if(i===5){
      const slot=one('.wt');slot.classList.add('blank');slot.textContent='';
      Field.words(q);await Cycle.fill(q.answer,null,lift,s);
    }
  }
  [states,solids,freeze,drying,glass,journey,names].forEach((act,i)=>{
    Field.scenes[i+33]={lines,act,setup(q){set(q.place);}};
  });
})();
