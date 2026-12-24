// The scheduler is pure apart from the supplied history. Save the chosen order
// with the pending question so reloading can't change an answer.
const LessonPlayer = (() => {
 function pick(list,step,state,first=false){
   const {history=[],met=[],counts={}}=state;
   const last=history.at(-1), prior=history.at(-2);
   const allowed=(key,value)=>last?.[key]!==value||prior?.[key]!==value;
   const options=[];
   for(const q of list){
     const missing=q.needs.filter(n=>!met.includes(n));
     if(q.step>step||missing.length>1||q.id===last?.id||!allowed('kind',q.kind))continue;
     const order=q.choices.slice();
     if(q.cards){
       const slots=order.map((_,i)=>i).filter(i=>allowed('place','card'+i));
       order.shift();order.splice(slots[Math.floor(Math.random()*slots.length)],0,q.choices[0]);
     }
     const place=q.cards?'card'+order.indexOf(q.choices[0]):q.place;
     if(!allowed('place',place))continue;
     const score=(q.step===step?0:1000)+(counts[q.id]||0)*5+(last?.view===q.view?0:1)+Math.random();
     options.push({id:q.id,kind:q.kind,view:q.view,place,order,arrival:missing[0],score});
   }
   return first?options.find(o=>o.id===list[0].id):options.sort((a,b)=>a.score-b.score)[0];
 }
 function remember(state,item){
   state.history=[...(state.history||[]).slice(-1),item];
   state.counts||={};state.counts[item.id]=(state.counts[item.id]||0)+1;
 }
 function create(world,strip,guard){
   const $=id=>document.getElementById(id), actions=$('actions');
   const {wait,motion,box}=Garden;
   const live=()=>!document.hidden&&!$('adults').open;
   let serial=0,timer;
   function stop(){serial++;clearTimeout(timer);Kit.stopSpeaking();strip.clear();actions.replaceChildren();$('again').replaceChildren()}
   async function rest(ms){
     await wait(ms);while(!live())await wait(200);
   }
   async function say(line){
     $('line').textContent=line;
     if(!line)return;
     const time=1100+line.split(' ').length*310;
     await Promise.all([rest(time),Kit.setting('voice')===false?null:Kit.speakThen(line,12000)]);
   }
   function key(text,fn,host=actions){
     const b=document.createElement('button');b.className='pp-key';b.textContent=text;b.onclick=fn;host.append(b);return b;
   }
   async function scene(beats){
     stop();const token=serial;
     $('room').dataset.screen='story';
     for(const beat of beats){
       if(token!==serial)return false;
       world.tick();
       if(beat.view&&beat.view!==world.view)world.pieces.replaceChildren();
       if(beat.view)await world.look(beat.view,beat.paint);
       if(token!==serial)return false;
       if(beat.before)await beat.before(world);
       if(beat.tag)world.tag(...beat.tag);
       await Promise.all([say(beat.line),beat.act?.(world)]);
       await rest(600);
     }
     return token===serial;
   }
   function drag(handle,art,drop,anywhere=false){
     handle.onpointerdown=e=>{
       if(e.button!==0)return;
       handle.setPointerCapture(e.pointerId);
       const r=art.getBoundingClientRect();
       const near=Feel.near('[data-choice]:not(:disabled)');
       let moved=false,over;
       handle.onpointermove=ev=>{
         if(!moved&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<8)return;
         moved=true;over=near(ev.clientX,ev.clientY);
         const x=over?.x??ev.clientX,y=over?.y??ev.clientY;
         art.style.transform='translate('+(x-r.x-r.width/2)+'px,'+(y-r.y-r.height/2)+'px) scale('+(over?.w?0.88:1.08)+')';
         art.style.zIndex=8;
       };
       handle.onpointerup=handle.onpointercancel=ev=>{
         handle.onpointermove=handle.onpointerup=handle.onpointercancel=null;
         art.style.transform=art.style.zIndex='';
         if(!moved||ev.type==='pointercancel')return;
         handle.addEventListener('click',e=>e.stopImmediatePropagation(),{once:true,capture:true});
         if(anywhere)drop();else if(over)drop(document.elementFromPoint(over.x,over.y)?.closest('[data-choice]'));
       };
     };
   }
   async function question(q,setup,done,replay){
     stop();const token=serial;
     const active=()=>token===serial;
     const task=await setup(world,q);
     if(!active())return;
     $('room').dataset.screen='question';
     const right=q.choices[0], buttons=[],sources=[];
     let busy=false,selected,misses=q.misses||0,prompted=q.prompted||false;
     const zones=task.zones||{};
     function hit(id,r){
       const b=box(document.createElement('button'),r);
       b.style.left=r[0]/9+'%';b.style.top=r[1]/6+'%';b.style.translate='-50% -50%';
       b.setAttribute('aria-label',id);world.targets.append(b);return b;
     }
     const rects=id=>Array.isArray(zones[id]?.[0])?zones[id]:[zones[id]];
     const rectsAll=q.choices.flatMap(rects);
     if(!q.cards&&q.step<3&&!q.free)world.shade([...rectsAll,...(task.source?[task.source]:[])]);
     if(q.free){const pad=document.createElement('strong');pad.textContent='Your turn';actions.append(pad)}
     function source(id,b,art){
       sources.push(b);b.classList.add('source');
       function choose(){
         selected=id;sources.forEach(s=>s.classList.toggle('selected',s===b));
         if(q.kind==='tag'&&Kit.setting('voice')!==false)Kit.speak(id);
       }
       b.onclick=choose;
       drag(b,art,target=>{if(target){choose();target.click()}});
     }
     if(q.kind==='tag')source(q.word,key(q.word),actions.lastChild);
     else if(task.source)source(q.source,hit(q.source,task.source),world.get(q.source));
     const order=q.order||q.choices;
     function card(id){
       const b=key('');b.classList.add('option');b.setAttribute('aria-label',id);
       b.append(task.card(id));return b;
     }
     for(const id of order){
       const nodes=q.cards?[card(id)]:rects(id).map(r=>hit(id,r));
       for(const b of nodes){
         buttons.push(b);b.dataset.choice=id;
         b.onclick=()=>answer(id,b);
         if(task.dragEach)drag(b,world.get(id),()=>answer(id,b),true);
         if(task.swipe)b.onpointerup=()=>answer(id,b);
         if(q.used?.includes(id)){b.disabled=true;b.classList.add('used')}
       }
     }
     const target=buttons.find(b=>b.dataset.choice===right);
     const hint=()=>target.classList.add('hint');
     if(misses>=2)hint();
     async function help(){
       if(!active()||busy)return;
       prompted=q.prompted=true;guard.noteHint();q.save?.();
       if(task.repeat)await task.repeat();
       if(!active())return;
       say(q.ask);
       if(!Paper.calm())buttons.forEach(b=>motion(b,[{opacity:1},{opacity:.5,background:'#fff8dd88'},{opacity:1}]));
       if(q.free)timer=setTimeout(()=>live()?finish(true,target):help(),12000);
     }
     if(replay)key('Show me again',()=>{if(!busy){guard.noteHint();q.prompted=true;replay()}},$('again'));
     say(q.ask);guard.startItem();
     timer=setTimeout(()=>live()?help():timer=setTimeout(help,12000),12000);
     async function answer(id,b){
       if(!active()||busy||!live()||(sources.length&&!selected)||(!q.free&&!guard.checkTap(order.indexOf(id)).allow))return;
       clearTimeout(timer);
       if(id===right)return finish(false,b);
       if(q.free)return;
       busy=true;guard.recordMiss(order.indexOf(id));guard.noteHint();
       q.misses=++misses;(q.used||=[]).push(id);q.save?.();
       buttons.filter(n=>n.dataset.choice===id).forEach(n=>{n.disabled=true;n.classList.add('used')});
       await task.wrong?.(id);
       if(!active())return;
       if(misses>=2)hint();
       const show=misses>=4||order.every(k=>k===right||q.used.includes(k));
       strip.put(show?'look':'miss',q.tip,()=>task.repeat?.());
       if(Kit.setting('voice')!==false)Kit.speak(q.tip);
       if(show){await rest(2600);if(active())await finish(true,target)}
       else busy=false;
     }
     async function finish(shown,b){
       if(!active())return;
       busy=true;clearTimeout(timer);strip.clear();
       const stats=guard.finishItem(!shown&&!misses);
       buttons.concat(sources).forEach(n=>n.disabled=true);
       $('again').replaceChildren();
       if(shown){
         const r=b.getBoundingClientRect(),f=world.frame.getBoundingClientRect();
         const x=(r.x+r.width/2-f.x)*900/f.width,y=(r.y+r.height/2-f.y)*600/f.height;
         world.piece('hand',[800,520,120]);await world.move('hand',[x,y+42,120],1200);world.remove('hand');
       }
       if(!active())return;
       world.targets.replaceChildren();
       if(q.kind==='tag')world.tag(q.word,zones[right][0] instanceof Array?zones[right][0]:zones[right]);
       if(sources.length)Feel.snap();
       await task.win?.(b);
       if(!active())return;
       if(!q.free)q.record(!misses&&!shown,{...stats,support:shown?'assisted':prompted||misses?'prompted':'none'});
       const line=shown?q.yes.replace(/^Yes! /,''):q.yes;
       if(q.free){actions.replaceChildren();await say(line);await rest(600);if(active())done();return}
       const next=()=>{if(active()){stop();done()}};
       strip.put(shown?'clue':'yes',line,next);say(line);
       timer=setTimeout(async()=>{await rest(0);next()},5000);
     }
   }
   return {scene,question,stop,say,key};
 }
 return {create,pick,remember};
})();
