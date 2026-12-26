LivingScene.lessons.amphibians=(()=>{
  const P=LivingScene.pond,A=LivingScene.animals,F=LivingScene.wild;
  const files=P.files('robin','frogspawn stone fish newt nest sideFin tailFin backFin',
    'brown-head brown-body brown-tail brown-front brown-back goldfish-body');
  LivingScene.paper.life={files,prepare(box){P.prepare(box);LivingScene.lawn.edges(box);}};
  const steps=['eggs','tadpole','back','four','frog'];
  const clues={tadpole:'A tadpole has a long tail.',amphibian:'It lives in water, then on land.',leg:'A frog hops with its legs.'};
  const lines=['These eggs are called *frogspawn*.','A *tadpole* grows into a frog.',
    'First it grows *back legs*.','Then it grows *front legs*.','Now it can live on *land*.',
    'An *amphibian* starts life in water. Later it can live on land.'];
  const ease=(x,lo,hi)=>{const k=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return k*k*(3-2*k);};
  function eggs(g,d,x,y,w,t){
    if(!w)return;
    d('frogspawn',x,y,w,{rot:.035*Math.sin(t*2)});
    if(!t)return;
    // Wriggle the dark centres inside the original transparent eggs.
    for(const [u,v] of [[.31,.38],[.53,.17],[.72,.4],[.43,.62],[.69,.69]]){
      const dx=(u-.5)*w,dy=(v-.5)*w*.81;
      g.save();g.beginPath();g.arc(x+dx,y+dy,.069*w,0,Math.PI*2);g.clip();
      d('frogspawn',x+w*.009*Math.sin(6*t+u*14),y+w*.009*Math.cos(5*t+v*15),w,{rot:.035*Math.sin(t*2)});
      g.restore();
    }
  }
  function sample(g,d,stage,x,y,k,t=0){
    if(stage===1)return eggs(g,d,x,y,143*k,t);
    A.paint(g,d,{...A.animal('brown',x+(stage<4?12:0)*k,y+59*k,k),age:stage},t);
  }
  const end=i=>-265+i*106;
  function strip(g,d,s,t){
    const y=131-163*s.lift,n=s.open;
    g.save();g.translate(0,y);
    for(let i=0;i<5;i++){
      const fold=Math.min(1,Math.max(0,n-i));
      if(!fold)break;
      g.save();g.translate(end(i),0);g.scale(fold,1);
      g.transform(1,(i%2?-1:1)*.14*Math.sin(Math.PI*fold),0,1,0,0);
      g.fillStyle='#83634a';g.fillRect(1,-40,106,89);
      g.fillStyle=i%2?'#f6ebcd':'#fff8df';g.fillRect(0,-44,106,88);
      const light=g.createLinearGradient(0,0,106,0);
      light.addColorStop(0,'#764a2444');light.addColorStop(.13,'#764a2400');
      light.addColorStop(1,'rgba(100,65,30,'+(.04+.35*(1-fold))+')');
      g.fillStyle=light;g.fillRect(0,-44,106,88);
      sample(g,d,i+1,53,0,.444,i===1&&s.react.tadpole?t:0);
      g.restore();
    }
    if(n<5){
      const x=end(n);
      for(let j=3;j>=0;j--){
        g.fillStyle=j%2?'#c9a67b':'#fff1c1';g.fillRect(x+j*4,-44,14,88);
      }
    }else if(!s.lift){
      g.strokeStyle='#f8bd3f';g.lineWidth=6;g.beginPath();g.roundRect(end(s.age-1),-44,106,88,6);g.stroke();
    }
    if(s.lift){
      const k=s.lift;
      g.fillStyle=s.react.amphibian?'#ffcf58':'#308373';g.fillRect(-265*k,57,530*k,18);
    }
    g.restore();
  }
  // One continuous timeline for hatch, growth, climb, rest and leap.
  function life(g,d,t,s){
    const age=s.age,hatch=ease(age,1,2),land=ease(age,4,4.49),leap=ease(age,4.59,5);
    const hop=4*leap*(1-leap),fold=ease(age,4.5,4.6)-ease(age,4.6,4.7);
    d('grass',237,-50,129,{ay:1});
    if(s.stone)d('stone',111,-38,119*s.stone,{sy:.83});
    g.save();g.translate(0,-245*s.lift);
    eggs(g,d,-130-277*hatch,-7,128*ease(age,0,.97),t);
    if(hatch){
      const x=-132+111*hatch+16*ease(age,2,4)+118*land+114*leap;
      const y=-9+63*hatch-116*land-44*hop;
      const k=(.09+1.09*hatch-.42*land);
      const a=A.animal('brown',x,y,k);
      Object.assign(a,{age,hop,fold,stretch:hop*.64});
      A.paint(g,d,a,t);
    }
    g.restore();
    strip(g,d,s,t);
  }
  function picture(age=0){return P.scene([],{line:-65,age,open:age,stone:0,lift:0,overlay:life});}
  const start=(api,n)=>LivingScene.places.start(api,[],picture(n));
  const show={parts:2,set(api){start(api,0);},async act(api,hand){
    const {w}=api,s=w.S,d=LivingScene.field(api).demo(hand,0,0);
    await Promise.all([d.tell('I pull my paper *strip*.'),d.go(end(0),131)]);
    hand.hold(true);
    await d.go(end(1),131,1410,(x,y)=>{s.age=s.open=w.clamp((w.toWorld(x,y).x-end(0))/106);});
    hand.hold(false);s.age=s.open=1;hand.bead();
    await d.tell('I can see tiny *eggs* in the pond.');hand.bead();d.clear();
  }};
  async function stone(api){
    const {w,c}=api,s=w.S;
    const [place]=LivingScene.field(api).targets([['stone',111,-38,120,84]],'socket').spots;
    const piece=c.thing('stone',110,76,'<img alt="" src="'+w.ART.stone+'">',{});
    c.write('*drag*');const help=F.cue(api,'drag');
    await c.carry(piece,place,'drag');c.clearTray();help.remove();s.stone=1;
    await w.tween(2.83,(_,p)=>s.age=s.open=4+p);
    w.rustle(500,.24);
  }
  async function slide(api){
    const {w,c}=api,s=w.S,ui=LivingScene.gestures(api);
    const at=()=>w.toPic(end(s.age-.5),131);
    const track=ui.mark('slide',()=>w.toPic(0,131),'walker');
    track.dataset.slide='';track.style.width=530*w.cam.s+'px';track.style.height=90*w.cam.s+'px';
    c.write('*slide*');
    const hint=ui.cue('slide',at,()=>w.toPic(-212,131),k=>s.age=5-.52*k,[0,-70*w.cam.s]);
    await new Promise(done=>{
      let held,busy=false;
      function set(x,y){s.age=w.clamp((w.toWorld(x,y).x+265)/106+.5,1,5);}
      function finish(){hint.clear();c.quiet();done();}
      async function replay(){
        if(busy)return;busy=true;hint.finish();c.quiet();
        const from=s.age;await w.tween(2,k=>s.age=w.mix(from,1,k));
        await w.tween(3.5,k=>s.age=1+4*k);busy=false;finish();
      }
      for(const el of [track,hint.tag]){
        el.onpointerdown=e=>{
          if(held||busy)return;hint.finish();c.stir();el.setPointerCapture(e.pointerId);
          held=e.pointerId;set(e.clientX,e.clientY);
        };
        el.onpointermove=e=>{if(e.pointerId===held){c.stir();set(e.clientX,e.clientY);}};
        el.onpointerup=e=>{if(e.pointerId===held){held=null;if(el===hint.tag&&s.age===5)replay();else finish();}};
        el.onpointercancel=()=>held=null;
        el.onclick=e=>{if(!e.detail)replay();};
      }
      c.ready('slide',()=>track,null,replay);
    }).then(w.live(w.run));
    await LivingScene.field(api).say(lines[5]);await api.next(lines[5]);ui.clear();
  }
  async function nameLife(api,q,result){
    const s=api.w.S;
    s.nameTag={w:160,h:54};
    await F.labels(api,q,result,{
      tadpole:{px:-106,py:-30,x:-116,y:-146},
      amphibian:{px:0,py:35,x:0,y:134},
      leg:{px:195,py:-20,x:204,y:-146}
    });
  }
  async function turn(api){
    const {w,c}=api,s=start(api,0),f=LivingScene.field(api);
    for(let i=0;i<4;i++){
      const rail=LivingScene.rail(api,{name:'strip',from:[end(i),131],to:[end(i+1),131],
        read:()=>s.open-i,set:k=>s.age=s.open=i+k,offset:[0,-70*w.cam.s]});
      await rail.pull(1);rail.clear();
      const from=s.open;await w.tween(.13,k=>s.age=s.open=w.mix(from,i+1,k));
      await f.say(lines[i]);
    }
    await stone(api);await f.say(lines[4]);await slide(api);
    await w.tween(1,k=>s.lift=k);
    const ask='Tadpole. Amphibian.';c.write(ask);
    await nameLife(api,{ask,order:['amphibian','tadpole']},{wrong:t=>c.say(clues[t.name])});
    await c.say(ask);
  }
  const {rows:questions,go}=LivingScene.year.questions('life','life');
  return {title:'A frog grows up',outside:'life',guided:true,cover:()=>picture(3.7),show,turn,questions};
})();
