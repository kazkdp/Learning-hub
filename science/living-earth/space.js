const Space=(()=>{
  const {choose,cycle,variant,desk,button,put,pic,tag,bg,svg,one,add,set,cards,order,sort,replay,run,tween,el}=YearFive;
  const {paper,ball,sun,pose,local,phases,ground,sky,table,control,clock,tick,strip,fill}=Orbit;
  const {add:ask}=Field;
  const names=['Sun','Moon','Earth'],tips=['It is the biggest.','It is grey and near the Earth.','It is blue and green.'];
  ask(42,'find',1,'find','Sun','','','');
  ask(42,'shape',1,'pick','ball','What shape is the Earth?','Think of the globe. It is round on every side.','Yes! The Earth is like a ball.','plate box');
  ask(42,'star',2,'pick','Sun','Which one is a star?','It gives us light.','Yes! The Sun is a star.','Earth Moon');
  ask(42,'size',2,'pick','Sun','','','');
  ask(42,'label',3,'label','Sun','What is this called?','','');
  ask(42,'order',3,'order','Moon','Put them in order. Start with the smallest.','Start with the Moon.','Yes! Moon, Earth, Sun.');
  ask(43,'night',1,'make','night','Make it night at our house.','Turn it away from the Sun.','Yes! Away from the Sun, it is night.','day');
  ask(43,'day',1,'make','day','Make it day at our house.','Turn it to the Sun.','Yes! It faces the Sun. It is day.','night');
  ask(43,'which',1,'word','day','Is it day or night at our house?','Is the house in the light?','');
  ask(43,'window',2,'pick','day','What do we see from our house now?','Look where the house is.','');
  ask(43,'turn',2,'word','24 hours','How long does one whole turn take?','The clock goes all the way round, two times.','Yes! 24 hours.',['1 hour','1 week']);
  ask(43,'other',3,'word','day','','It is on the other side.','');
  ask(43,'why',3,'word','Our side has turned away from the Sun.','Why does it get dark at our house?','Think of turning the Earth.','Yes! Our side turned away from the Sun.',['The Sun has gone out.','The Moon has come.']);
  ask(44,'up',1,'make','morning','Make the Sun come up.','Turn our house just into the light.','Yes! The Sun comes up.','night evening');
  ask(44,'high',1,'make','high','Make the Sun high.','Our house must face the Sun.','Yes! It is midday.','evening night');
  ask(44,'down',1,'make','evening','Make the Sun go down.','Turn our house to the edge of the dark.','Yes! The Sun goes down.','high morning');
  ask(44,'really',1,'word','the Earth','What is really moving?','We are on it.','');
  ask(44,'seems',2,'word','the Sun','What only seems to move?', "It looks like it moves. It doesn't.",'');
  ask(44,'match',2,'pick','high','What do we see from our house now?','Look where the house is.','');
  ask(44,'when',3,'word','morning','Is it morning or evening at our house?','','');
  ask(45,'year',1,'make','year','Make one year go by.','It goes all the way round the Sun.','Yes! One year has gone by.','day');
  ask(45,'day',1,'make','day','Make one whole day go by.','The Earth turns once.','Yes! One day has gone by.','year');
  ask(45,'long',1,'word','one day','How long does this take?','','');
  ask(45,'sort',2,'sort','one day','How long does it take?','','');
  ask(45,'middle',2,'word','the Sun','What does the Earth go round?','It is in the middle.','Yes! The Earth goes round the Sun.',['the Moon','the other stars']);
  ask(45,'months',3,'word','12','How many months are in one year?','January is the first. December is the last.','Yes! 12 months.',['7','24']);
  ask(45,'days',3,'word','365','About how many days are in one year?','It is a big number.','Yes! About 365 days.',['24','12']);
  ask(46,'round',1,'find','Moon','','','');
  ask(46,'long',1,'word','about four weeks','How long does the Moon take to go round the Earth?','The weeks filled up, one by one.','Yes! About four weeks.',['one day','one year']);
  ask(46,'light',1,'word','the Sun',"What makes the Moon's light?",'The Moon makes no light of its own.','Yes! The Sun shines on the Moon.',['the Moon','the Earth']);
  ask(46,'see',2,'word','at night, and sometimes in the day','When can we see the Moon?','Think of the blue sky.','Yes! Sometimes in the day too.',['only at night','only in the day']);
  const times=['one day','about four weeks','one year'];
  ask(46,'times',3,'label',times[0],'How long does it take?','','',times.slice(1));
  function vary(q,shuffle,i,counts){
    q.place='space';
    q.light=[180,0,90][cycle(q,counts,'space-layout',3)];
    const flip=i%2,day=flip?'night':'day',other=flip?'day':'night';
    function body(k,tip,yes,line){variant(q,k,names.filter(n=>n!==k),tip,yes,line);}
    switch(q.id){
      case 's42-find':case 's42-label':{
        const j=q.example?2:q.fixed?0:i%3,k=names[j];
        body(k,tips[j],q.example?'We live on the Earth.':'The '+k+'.',q.line||'Tap the '+k+'.');break;
      }
      case 's42-size':body(flip?'Moon':'Sun',flip?'It is smaller than the Earth.':'About 100 Earths fit across it.',
        flip?'The Moon is the smallest.':'The Sun is the biggest.',flip?'Which is really the smallest?':'Which is really the biggest?');break;
      case 's42-order':q.sequence=['Moon','Earth','Sun'];q.choices=q.sequence.slice();break;
      case 's43-night':if(q.example){q.line='Turn the Earth. Make it night at our house.';q.yes='Yes! Now it is night.';}break;
      case 's43-which':variant(q,day,[other],q.tip,'It is '+day+'.');q.offset=[-26,0,24][Math.floor(i/2)%3];break;
      case 's43-window':variant(q,day,[other,'morning'],q.tip,'It is '+day+' at our house.');break;
      case 's43-other':variant(q,other,[day],q.tip,'It is '+other+' there.','It is '+day+' at our house. What is it at the tent?');break;
      case 's44-up':if(q.example){q.line='Turn the Earth. Make the Sun come up.';q.yes='Yes! The Earth turns, and the Sun comes up.';}break;
      case 's44-really':case 's44-seems':{
        q.boat=!!flip;
        const real=q.id==='s44-really',a=flip?'the boat':'the Earth',b=flip?'the trees':'the Sun';
        variant(q,real?a:b,[real?b:a],q.tip,real?(flip?'The boat is moving.':'The Earth is turning.'):
          (flip?'The trees only seem to move.':'The Sun only seems to move.'));break;
      }
      case 's44-match':variant(q,flip?'night':'high',['morning',flip?'high':'night'],q.tip,flip?'It is dark.':'The Sun is high.');break;
      case 's44-when':variant(q,flip?'evening':'morning',[flip?'morning':'evening'],
        'It is turning into the '+(flip?'dark.':'light.'),flip?'It is evening.':'It is morning.');break;
      case 's45-year':if(q.example)q.yes='Yes! Once round the Sun is one year.';break;
      case 's45-sort':case 's45-long':{
        const sort=q.kind==='sort',year=!q.fixed&&flip;
        q.study=sort?['sunrise','spring','clock','months','day','year'][i%6]:year?'year':'day';
        variant(q,year?'one year':'one day',[year?'one day':'one year',...sort?[]:['one week']],
          sort?(year?'Think of once round the Sun.':'Think of one turn of the Earth.'):
          (year?'It goes all the way round the Sun.':'It turns once.'),year?'One year.':'One day.');break;
      }
      case 's46-round':{
        const earth=flip&&!q.example&&!q.fixed;
        body(earth?'Sun':'Moon',earth?'It is a star.':'It is the smallest.',earth?'The Earth goes round the Sun.':'The Moon goes round the Earth.',
          earth?'Tap what the Earth goes round.':'Tap what goes round the Earth.');break;
      }
      case 's46-times':q.sequence=times.slice();timeLine(q);break;
    }
    if(q.stage===44&&q.kind==='make')q.choices=[q.answer,...q.others.slice(0,q.step+1)];
  }
  function timeLine(q){
    const i=times.indexOf(q.sequence[0]);
    q.answer=times[i];q.right=[q.answer];
    q.tip=['The Earth turns once.','The Moon goes round the Earth.','The Earth goes round the Sun.'][i];
    q.yes='Yes! '+['One day.','About four weeks.','One year.'][i];q.shown=q.yes.slice(5);
  }
  function trio(a,keys=[],focus=''){
    const coords=a===180?[[34,50,56],[128,29,17],[94,56,35]]:a===0?[[116,50,56],[22,28,17],[56,56,35]]:
      [[75,26,47],[114,71,16],[67,76,34]];
    const root=paper(names.map((k,i)=>{
      const [x,y,d]=coords[i];
      return (i?ball(k,[x,y],d):sun([x,y],d))+(keys.includes(k)?button(k,x,y,d):'')+
        (k===focus?put('',x,y,d+5,d+5,'y-focus'):'');
    }).join(''));
    names.slice(1).forEach((k,i)=>pose(one('.'+k),Orbit.angle(coords[i+1],coords[0])));
    return root;
  }
  function icon(k){
    if(k==='box')return svg('<path fill="#da9654" d="M34 25L75 6L116 25V74L75 94L34 74Z"/><path fill="#f5cb8c" d="M34 25L75 6L116 25L75 45Z"/><path fill="#a66639" d="M75 45L116 25V74L75 94Z"/>');
    return pic(k==='Earth'?'earth-top':k.toLowerCase(),75,50,118,81);
  }
  async function sizes(){
    await Promise.all(['Moon','Earth','Sun'].map(async(k,i)=>{
      const node=one('.y-slot:nth-child('+(i+1)+') .cut')||el(k)?.querySelector('.cut');
      if(node){node.style.scale=[.33,.64,1][i];await tween(node,[{scale:1},{scale:node.style.scale}],780);}
    }));
  }
  function boat(close){
    const node=set(bg('world')+pic('boat',67,68,9,9,'boat-paper'));
    node.style.transformOrigin='47% 72%';
    node.style.scale=close?4:1;
    return node;
  }
  async function sailing(node,back=false){
    const vessel=node.querySelector('.boat-paper');
    await run(node,2600,t=>{
      const f=back?t:0;
      node.style.scale=4-f*2;
      const [x,y]=Cycle.location(Worlds.rivers.world.line,back?.6+.31*t:.35+.25*t);
      node.style.translate=back?'0':(69-x/10.24)*4/1.5+'% '+(720-y)*.33+'%';
      Orbit.move(vessel,[x/10.24,y/10.24-3.4]);
    });
  }
  function twin(){
    const root=set(put(ground(false,true),38,50,68,69,'hill-view')+put(ground(false,true),112,50,68,69,'hill-view'));
    root.querySelectorAll('.y-ground').forEach((node,i)=>sky(node,i?180:0));
  }
  function sortTime(q){
    const k=q.study;
    if(k==='day'||k==='year'){
      const t=table('year',q.light,{arrows:false});
      sort(q,t.root);
      replay(q,()=>t.action(k));return;
    }
    const seasons=['spring','summer','autumn','winter','spring'],met=seasons.every(s=>Garden.save().includes(s));
    sort(q,k==='spring'?seasons.map((s,i)=>put(met?bg('garden-'+s):Earth.tree(s),15+i*30,50,29,45,'y-season')).join(''):
      k==='clock'?clock(75,50,81):k==='months'?strip():ground());
    if(k==='spring')return;
    if(k==='months'){fill(desk,1);return;}
    replay(q,()=>run(one('.y-sort'),3600,t=>k==='clock'?tick(desk,t):sky(one('.y-ground'),272+t*360),4));
  }
  function draw(q){
    const {stage:n,id,answer:k,choices}=q;
    if(n===42){
      if(q.kind==='find')trio(q.light,choices);
      else if(q.kind==='label'){
        trio(q.light,[],k);
        q.accept=async(key,copy)=>{copy?.remove();add(tag(key,75,q.light===90?56:12));};
      }else if(q.sequence)order(q,icon,sizes);
      else{set('');cards(q,icon);if(id==='s42-size')q.accept=sizes;}
    }else if(n<=44){
      if(q.boat){
        const node=boat(false);
        replay(q,async()=>{await sailing(node);await sailing(node,true);});return;
      }
      if(id==='s43-why')q.light=180;
      const make=q.kind==='make',split=n===44&&id!=='s44-match',tent=id==='s43-other';
      const phase=make?(id==='s44-down'?272:k==='night'?0:180):tent?phases[q.others[0]]:phases[k]??(n===44?180:0);
      const t=local(q,{split,phase:phase+(q.offset||0),tent,hide:make});
      // The answer card hangs clear of the Earth and its arrow.
      desk.classList.add('pin-left');
      if(tent){
        add(put(Orbit.cover,...Orbit.polar(t.p,t.d*.22,t.a+phase+171),t.d*.5,t.d*.57,'sky-hole-view tent-cover'),t.root);
        q.accept=()=>Orbit.lift(t.root);
      }
      if(make){
        const stop=Orbit.dial(t,choices);
        q.accept=async key=>{await stop(key);await Orbit.lift(t.root);};
        q.reject=async(key,copy,c)=>{
          await q.accept(key);await c.wait(850);
          if(!c.active())return;
          if(split)add(Orbit.cover,one('.hill-view'));
          if(Orbit.mod(t.phase)!==phase)await t.turn(phase,850);
        };
      }
      if(q.kind==='pick'){
        cards(q,()=>put(ground(n===44),75,50,93,93,'sky-hole-view'),true);
        for(const key of choices)sky(el(key).querySelector('.y-ground'),phases[key]);
      }
      if(['s44-really','s44-seems','s44-when'].includes(id))
        replay(q,()=>{t.paint(id==='s44-when'?phase-47:180);return t.turn(id==='s44-when'?phase:90,2900);});
    }else if(n===45){
      if(q.study&&q.kind==='sort')return sortTime(q);
      if(q.kind==='word'&&!q.study)return paper(pic('earth-top',75,50,49));
      const t=table('year',q.light,{bars:!q.study,arrows:!q.study});
      if(q.study)return replay(q,()=>t.action(q.study));
      for(const key of choices)control(t,key,t.spots[key]);
      control(t,'year',t.ep,17);
      // The finger spots stay behind when the Earth moves off.
      q.accept=key=>{t.root.querySelectorAll('.spin-pad').forEach(n=>n.style.opacity=0);return t.action(key);};
      q.reject=async(key,copy,c)=>{await t.action(key);if(c.active())await c.feedback('That was one '+key+'.',1350);};
    }else if(q.kind==='find'){
      trio(q.light,choices);
      q.accept=async key=>{
        const mode=key==='Moon'?'month':'year';
        await table(mode,q.light,{arrows:false}).action(mode);
      };
    }else if(id==='s46-see'){
      set(put(bg('world'),0,245,450,490,'plain-sky'));q.accept=twin;
    }else if(id==='s46-times'){
      const t=table('both',180);
      const spots=[[132,36],[121,86],[22,48]];
      spots.forEach(([x,y],i)=>{
        const end=[Orbit.polar(t.ep,11,-10),[109,64],[47,50]][i];
        add(svg('<path d="M'+x+' '+y+' L'+end.join(' ')+'" stroke="#fff5ce" stroke-width=".65"/>'));
        add(put('',x,y,i===1?47:31,13,'y-label'+(i?'':' next')));
      });
      q.accept=async(key,copy,c,item)=>{
        copy?.remove();
        const target=one('.next');target.classList.replace('next','done');target.textContent=key;
        el(key).style.visibility='hidden';q.sequence.shift();
        if(!q.sequence.length)return;
        await c.feedback(item.shown?q.shown:q.yes,1200);
        if(!c.active())return;
        item.shown=false;
        q.choices=q.choices.filter(k=>k!==key);timeLine(q);
        one('.y-label:not(.done)').classList.add('next');
        for(const k of q.choices){el(k).disabled=false;el(k).classList.remove('is-off','is-hint');}
        return true;
      };
    }else table('month',q.light,{arrows:false});
  }
  for(let n=42;n<=46;n++){
    Field.lessons[n]={choose,vary,draw};
    YearFive.assets[n]='sun moon house-pin earth-top '+({42:'plate globe ball',43:'globe tent-pin cloud-a',44:'boat cloud-a',45:'',46:''})[n];
  }
  return {trio,boat,sailing,twin};
})();
