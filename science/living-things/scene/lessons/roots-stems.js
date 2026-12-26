LivingScene.lessons['roots-stems']=(()=>{
  const bud=0,flower=1,tiny=2,big=2.58,ripe=3;
  const petal='petal',fruit='fruit',seed='seed';
  const facts=['Apple flowers are called *blossom*.','*Petals* are the colourful parts of a flower.',
    'Now a tiny *apple* starts to grow.','The flower has grown into a *fruit*.',
    'You picked the *apple*.','A fruit has *seeds* inside.'];
  const clues={petal:'Petals are part of the flower.',fruit:'A fruit has seeds inside.',seed:'A seed can grow into a plant.'};
  LivingScene.paper.orchard={files:LivingScene.year.files('appleLeaf fruitlet ripeApple appleInside lawn',
    'tabletop leafPaper fruitBranch fruitStem appleBud blossomHeart pinkPetal'),prepare};
  // The two pigments have the same cut edge. Only the colour channels
  // change, first on the sunlit cheek, then across the rest of the apple.
  function prepare({art,sheet,cutout}){
    const c=sheet(314,325),g=c.getContext('2d',{willReadFrequently:true});
    const pigment=name=>{
      g.clearRect(0,0,314,325);g.drawImage(art[name],0,0);
      return g.getImageData(0,0,314,325);
    };
    const green=pigment('fruitlet'),red=pigment('ripeApple');
    for(let n=0;n<=36;n++){
      const frame=g.createImageData(314,325);
      for(let i=0;i<green.data.length;i+=4){
        const x=(i/4%314)/314,y=Math.floor(i/1256)/325;
        const k=Math.max(0,Math.min(1,n/36*1.65-x*.44-y*.21));
        for(let j=i;j<i+3;j++)frame.data[j]=green.data[j]+(red.data[j]-green.data[j])*k;
        frame.data[i+3]=green.data[i+3];
      }
      g.putImageData(frame,0,0);cutout('blush'+n,c,325);
    }
  }
  const sun=k=>[-265+530*k,-148-28*Math.sin(Math.PI*k)];
  // One joint on the branch, one stalk pivot and one expanding ovary.
  // The fruit load is independent of ripeness so the picked branch rebounds.
  function joint(w,s){
    const load=w.part(s.age,1.92,2.74),bend=.069*load*(1-s.picked);
    const angle=-.94*(1-load)+.035*Math.sin(s.time*2)*load;
    const x=-399+435*Math.cos(bend)+47*Math.sin(bend),y=-29+435*Math.sin(bend)-47*Math.cos(bend);
    const u=x-5*Math.cos(angle)-44*Math.sin(angle),v=y-5*Math.sin(angle)+44*Math.cos(angle);
    return {bend,angle,x,y,u,v};
  }
  function branch(g,draw,w,s,t){
    const {part,mix}=w,{age}=s;
    const {bend,angle,x,y,u,v}=joint(w,s);
    g.save();g.translate(-399,-29);g.rotate(bend);
    draw('fruitBranch',0,0,755,{ax:0,ay:.83});
    if(!s.bare){
      for(const [i,[dx,dy,rot,width]] of [[112,-19,-1.27,76],[185,-33,3,102],[258,-98,-1.57,59],
        [258,-98,1.08,60],[516,-73,1.16,68],[600,-17,2.45,85],[688,-21,-.94,55]].entries()){
        draw('appleLeaf',dx,dy,width,{ax:.255,ay:.958,rot:rot+.03*Math.sin(t*1.4+i)});
      }
    }
    g.restore();
    if(s.bare||s.noFlower||s.picked>=.999)return;
    draw('fruitStem',x,y,14,{ax:.8,ay:.056,rot:angle});
    const open=part(age,0,.94),swell=part(age,1.12,2),heavy=part(age,1.96,2.73);
    const size=21+swell*33+heavy*86,blush=Math.round(part(age,2.4,3)*36);
    draw('blush'+blush,u,v,size,{ax:.46,ay:.05,rot:angle*.23});
    const cx=u+5,cy=v+10+23*swell;
    for(let i=0;i<5;i++){
      const k=part(age,.04*i,.77+.045*i),a=1.25664*i+.56;
      const fall=i===s.touched?s.fall:part(age,1.01+i*.074,1.63+i*.081);
      const wave=Math.sin(Math.PI*fall);
      if(fall<1&&k){
        const dx=wave*Math.sin(fall*8+i)*31+fall*(i-2)*31;
        draw('pinkPetal',cx+dx,cy+fall*324,56*k,{ay:.97,rot:a+1.08*(1-k)+wave*.77+fall*3,sy:1-.41*wave,sx:.58+.42*k});
      }
    }
    const heart=open*(1-part(age,1.45,1.98));
    if(heart)draw('blossomHeart',cx,cy,51*heart);
    if(open<1)draw('appleBud',cx,cy,58*(1-open),{rot:Math.PI+angle});
  }
  const apple='apple',pear='pear',carrot='carrot',pumpkin='pumpkin';
  const whole={apple:'ripeApple',pear:'ripePear',carrot:'carrot',pumpkin:'pumpkin'};
  const inside={apple:'appleInside',pear:'pearInside',carrot:'carrotCut',pumpkin:'pumpkinInside'};
  // Each half pivots on its fold. At edge-on only the thickness of
  // the card is visible. The reverse face has the pips in the centre.
  function openCard(g,draw,name,x,y,size,k=0){
    const angle=k*Math.PI,side=Math.cos(angle);
    if(!k){draw(whole[name],x,y,size);return;}
    for(const sign of [-1,1]){
      g.save();g.translate(x+sign*size*(.082*k+.26*Math.sin(angle)),y);
      g.scale(Math.max(.024,Math.abs(side)),1);
      g.beginPath();g.rect(0,-size,sign*size,size*2);g.clip();
      draw(side>0?whole[name]:inside[name],0,0,size);g.restore();
    }
  }
  function closeUp(w,props){
    return scene(w,{...props,wide:242,span:242,sunlight:null,outside(g,draw,s,t){
      const {u,v}=joint(w,s);
      g.save();g.translate(-u,-v-(s.age>tiny?56:20));
      branch(g,draw,w,s,t);g.restore();
    }});
  }
  function desk(draw,top){draw('tabletop',0,top,960,{ay:0,sy:1.75});}
  function pickedPhoto(w,k){
    return scene(w,{wide:248,span:248,outside(g,draw){
      desk(draw,-155);openCard(g,draw,apple,0,0,169,k);
    }});
  }
  const photoX=i=>(i-2.5)*101;
  async function snap(api,index){
    const {w}=api,s=w.S,print=w.sheet(266,266);
    const shot=index<4?closeUp(w,{age:s.age,touched:s.touched,fall:s.fall}):pickedPhoto(w,s.open);
    w.print(print,shot);w.rustle(1900,.15);
    const card={print,x:photoX(index),y:171,size:86};
    s.photos.push(card);
    await w.tween(.76,k=>{
      card.y=w.mix(53,171,k);card.size=86*k+84*Math.sin(Math.PI*k);
    });
  }
  function album(g,draw,s,t){
    for(const [i,p] of s.photos.entries()){
      const pulse=s.react[i===0?petal:i===3?fruit:'']||0;
      g.save();g.translate(p.x,p.y-s.raise*134);
      g.rotate(.024*(i%2?1:-1)+pulse*.12*Math.sin(t*17));
      draw('leafPaper',0,0,p.size);
      const d=p.size*.89;g.drawImage(p.print,-d/2,-d/2-2,d,d);g.restore();
    }
  }
  async function pick(api){
    const {w,c}=api,s=w.S,field=LivingScene.field(api),{u,v}=joint(w,s);
    c.write('*tap*');
    const {spots,clear}=field.targets([[apple,u+6,v+65,131,123]],'ring'),cue=field.cue('tap');
    await new Promise(done=>{spots[0].onclick=done;c.ready('tap',()=>spots[0],null,done);}).then(w.live(w.run));
    clear();cue.remove();w.rustle();s.noFlower=true;
    const card=s.card={x:u+6,y:v+65,size:140};
    await w.tween(1.42,(k,p)=>{
      s.picked=1-Math.exp(-6*p)*Math.cos(15*p);s.table=k;
      card.x=(u+6)*(1-k);card.y=w.mix(v+65,9,k)-46*Math.sin(Math.PI*k);card.size=140+46*k;
    });
    s.picked=1;
  }
  async function open(api,name,x,y,set){
    api.c.write('*open*');
    await LivingScene.stroke(api,{name,word:'open',line:'open',point:k=>api.w.toPic(x+85+99*k,y),
      offset:[28,0],set,preview:set});
  }
  function paint(w,g,draw,s,t){
    draw('lawn',0,207,951,{ay:.4});
    if(s.sunlight){
      const [x,y]=sun(s.sunlight.at);
      draw('rays',x,y,99,{rot:t*.12});draw('sun',x,y,66);
    }
    branch(g,draw,w,s,t);
    if(s.table)desk(draw,245-s.table*347);
    if(s.card)openCard(g,draw,apple,s.card.x,s.card.y,s.card.size,s.open);
    if(s.photos)album(g,draw,s,t);
  }
  const scene=(w,props={})=>LivingScene.places.scene([],{wide:680,span:450,age:0,picked:0,fall:0,
    sunlight:{at:0},outside:(g,draw,s,t)=>paint(w,g,draw,s,t),...props});
  const start=(api,props)=>LivingScene.places.start(api,[],scene(api.w,props));
  const cover=w=>scene(w,{age:flower,sunlight:{at:.6}});
  const show={parts:2,set(api){start(api);},
    async act(api,hand){
      const {w}=api,s=w.S,h=LivingScene.field(api).demo(hand,0,0);
      await Promise.all([h.go(...sun(0)),h.tell('I pull the *Sun* over my apple tree.')]);
      hand.hold(true);
      await h.go(...sun(1),3200,(x,y)=>{s.sunlight.at=s.age=w.clamp((w.toWorld(x,y).x+265)/530);});
      hand.hold(false);hand.bead();await h.tell('Look, a *flower* opens!');hand.bead();h.clear();
    }};
  async function day(api,n){
    const {w,c}=api,s=w.S;
    if(n){
      await w.tween(.94,k=>{s.sunlight.at=k<.5?1+k*.94:(k-1)*.94;});
    }
    c.write('*pull*');
    await LivingScene.stroke(api,{name:'Sun',line:'pull',point:k=>w.toPic(...sun(k)),offset:[76,0],
      set:k=>{s.sunlight.at=k;s.age=Math.max(s.age,n+k);},
      preview:k=>s.sunlight.at=k});
  }
  async function turn(api){
    const {w,c}=api,s=start(api,{photos:[],raise:0}),field=LivingScene.field(api);
    await day(api,0);await Promise.all([snap(api,0),field.say(facts[0])]);
    c.write('*tap*');
    const {u,v}=joint(w,s);
    const {spots,clear}=field.targets(Array.from({length:5},(_,i)=>{
      const a=i*1.25664+.56;
      return ['petal'+i,u+5+Math.sin(a)*46,v+10-Math.cos(a)*46,44,44];
    }));
    const cue=field.cue('tap');
    s.touched=await new Promise(done=>{
      spots.forEach((el,i)=>el.onclick=()=>done(i));c.ready('tap',()=>spots[0],null,()=>done(0));
    }).then(w.live(w.run));
    cue.remove();clear();
    await Promise.all([w.tween(1.74,k=>s.fall=k),field.say(facts[1])]);
    await snap(api,1);
    await day(api,1);await Promise.all([snap(api,2),field.say(facts[2])]);
    await day(api,2);await Promise.all([snap(api,3),field.say(facts[3])]);
    await pick(api);await Promise.all([snap(api,4),field.say(facts[4])]);
    await open(api,apple,0,9,k=>s.open=k);
    await Promise.all([snap(api,5),field.say(facts[5])]);
    await w.tween(.93,k=>{s.raise=k;s.card.x=522*k;});
    const ask='Petal. Fruit.';c.write(ask);
    await LivingScene.hang(api,{ask,order:[fruit,petal]},{wrong:t=>c.say(clues[t.name])},
      [[petal,photoX(0),72,154],[fruit,photoX(3),72,154]]);
    await c.say(ask);
  }
  const {rows:questions,go}=LivingScene.year.questions('orchard','fruit');
  return {title:'From flower to fruit',guided:true,outside:'orchard',questions,cover,show,turn};
})();
