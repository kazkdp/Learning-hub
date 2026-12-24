// Shared turns for the land, weather maps and investigations.
const Field = (() => {
  const $ = id => document.getElementById(id);
  const desk = $('desk'), answers = $('answers');
  const games = [{ stage:8, id:'dress', name:'Dress the tree', place:'hill', ...Dress }];
  const lessons = {}, tasks = {}, scenes = {};
  const found = [];
  const split = list => Array.isArray(list) ? list : list.split(' ');
  const capital = word => word[0].toUpperCase()+word.slice(1);
  function add(stage,id,from,kind,answer,line,tip,yes,others=[],extra={}) {
    (tasks[stage] ||= []).push({stage,id:'s'+stage+'-'+id,from,kind,answer,line,tip,yes,others:split(others),...extra});
  }
  function question(stage,step,fixed,example,history,counts,shuffle) {
    const info = STAGE_LIST[stage-1], last = history.at(-1);
    const first = 's'+stage+'-'+(example ? info.example : info.opening);
    let list = tasks[stage].filter(t => example || fixed ? t.id === first : t.from && t.from <= step+1);
    if(stage===35&&!example&&history.length>=2&&
        history.slice(-2).every(h=>h.id?.startsWith('s35-')&&h.kind==='make')){
      list=step&&!fixed?list.filter(t=>t.kind!=='make'):tasks[35].filter(t=>t.id==='s35-word');
    }
    const select=lessons[stage].choose;
    const pool=select?[select(list.map(t=>({...t,step,example,fixed})),history,counts,shuffle)]:shuffle(list);
    const candidates = pool.map(t => {
      const q = {place:'world',...t,step,example,fixed};
      const count = counts[q.id] || 0;
      lessons[stage].vary(q,shuffle,count,counts,history);
      q.rank = count + (q.id === last?.id ? 500 : 0) +
        (history.some(h => h.id === q.id && h.place === q.place) ? 200 : 0) +
        (q.answer === last?.answer ? history.at(-2)?.answer === q.answer ? 10000 : 2 : 0);
      return q;
    });
    const q = candidates.sort((a,b) => a.rank-b.rank)[0];
    q.right ||= [q.answer];
    q.shown = q.yes.replace(/^Yes! /,'');
    if (!q.choices) {
      let others = example ? q.others : shuffle(q.others);
      q.choices = [q.answer,...others.slice(0,step === 2 ? undefined : step+1)];
    }
    if (!example && !q.ordered) {
      q.choices = shuffle(q.choices);
      if (q.choices.indexOf(q.answer) === last?.slot) q.choices.push(q.choices.shift());
    }
    lessons[stage].deal?.(q,counts);
    return q;
  }
  // A game opens once its own lesson, and any others that it asks about (needs), are passed.
  function offers(el,ladder,open,rotate=false) {
    const unlocked = games.filter(g => {
      if (rotate && g.id==='dress') return false; // Already in the lessons.
      return Topics.passed([g.stage,...g.needs||[]]);
    });
    if (!unlocked.length) return;
    if (rotate) {
      const i = Weather.turn % unlocked.length;
      Weather.turn = i+1;
      ladder.save();
      unlocked.splice(0,i);
      unlocked.length = 1;
    }
    for (const g of unlocked) {
      el.insertAdjacentHTML('beforeend',g.offer || '<button class="pp-key dress">'+Earth.img(g.icon)+g.name+'</button>');
      el.lastElementChild.onclick = () => open(g);
    }
  }
  function ask(q) {
    $('ask').hidden = false;
    $('line').textContent = q.line;
  }
  function words(q) {
    const loose = q.kind === 'label';
    answers.className = loose ? 'pp-tray names' : 'words';
    answers.innerHTML = q.choices.map(key =>
      `<button class="pp-card${loose?' loose':''}" data-key="${key}"><span>${key}</span></button>`).join('');
  }
  function tray(keys,picture) {
    answers.className = 'pp-tray objects';
    answers.innerHTML = keys.map(k => `<button class="loose" data-key="${k}" aria-label="${k}"><span class="token">${picture(k)}</span></button>`).join('');
  }
  let outgoing;
  const onBoard=q=>q.stage>=20&&q.stage<=30&&!(q.stage===22&&q.kind==='make')||q.stage===32&&q.kind==='pick';
  function view(q,demo=false) {
    if(q.stage>=33){
      if(outgoing){outgoing.classList.add('stay');outgoing.style.zIndex=5;}
      return Worlds.yearView(q);
    }
    const map=q.stage===18&&!q.slide&&!q.example&&q.answer!=='from the side'||q.stage===20&&!q.sign;
    const globe=q.stage===23||q.stage===24&&['word','back'].includes(q.kind);
    if (outgoing && !demo) {
      const shared=outgoing.querySelector(map?'.map':globe?'.planet':'.bottom > .land');
      if (shared && (map||globe||q.stage===29&&q.kind==='word') && shared.style.opacity!=='0') {
        outgoing.replaceChildren(shared);
        outgoing.classList.add('stay');
      }
    }
    // From one board to the next, the last board stays up over the pale world
    // until the new one is ready. The whole picture never flashes back.
    const muted=!demo && onBoard(q) && !!outgoing;
    if (muted) {
      if (outgoing.board && !outgoing.classList.contains('stay')) outgoing.classList.add('stay','cross');
      $('paper').classList.add('muted');
    }
    const place=demo && q.stage===15?'world':q.stage===29?'coast':q.place;
    if (q.stage>=31) return {...Shadows.view(q,demo),muted};
    return {place,muted,weather:'still',puzzle:q.stage===17,noBoat:!demo&&q.stage!==18&&q.kind==='find'&&q.choices.includes('sea')};
  }
  function leave() {
    // Keep the outgoing paper over the moving world until its ink fades.
    outgoing?.remove(); outgoing=null;
    if ($('paper').hidden || !desk.children.length) return;
    const old=outgoing=desk.cloneNode(false);
    old.append(...desk.childNodes);
    old.removeAttribute('id');
    old.board=$('paper').classList.contains('muted')||old.matches('.digger,.bottom')||!!old.querySelector('.map');
    old.classList.add('last-desk');
    old.inert=true;
    old.querySelectorAll('path[data-key]').forEach(n=>{n.style.fill='transparent';});
    old.querySelectorAll('button[id],[data-key]').forEach(n=>{n.removeAttribute('id');delete n.dataset.key;});
    desk.before(old);
    if(old.dataset.place==='table')old.style.transformOrigin='66% 94%';
    delete desk.dataset.place;
    queueMicrotask(()=>{
      if (!old.classList.contains('stay')) old.animate({opacity:[1,0]},460).finished.then(()=>old.remove());
    });
  }
  async function draw(q) {
    const epoch=Motion.epoch;
    if (outgoing?.classList.contains('cross')) outgoing.animate({opacity:[1,0]},{duration:460,fill:'forwards'});
    await lessons[q.stage].draw(q);
    if (epoch!==Motion.epoch) return;
    desk.cleanup=q.cleanup;
    if (q.stage===18 && q.example) q.movement='tip';
    if (q.id==='s25-dig') q.movement='dig';
    if (q.id==='s29-cover') q.movement='mud';
    if (q.stage===32 && q.example) q.movement='short';
    if(q.stage>=33){
      await Worlds.loadArt(document.querySelectorAll('#desk img,#answers img'));
      if(epoch!==Motion.epoch)return;
      if(outgoing)outgoing.style.zIndex=5;
      await Worlds.join(q,outgoing);
    }else if (desk.children.length && !q.slide && !(q.stage===24&&q.kind==='word')) {
      await desk.animate({opacity:[0,1]},480).finished;
    }
    if (epoch!==Motion.epoch) return;
    outgoing?.remove(); outgoing=null;
    ask(q);
    await q.ready?.();
    if (!q.before && ['word','label'].includes(q.kind)) words(q);
  }
  function reset() {
    desk.cleanup?.();
    desk.cleanup=null;
    $('paper').classList.remove('tools-view');
    $('frame').classList.remove('bird');
    $('page').querySelector('.track')?.remove();
  }

  async function scene(s,q,beat,lift) {
    const {lines,act,setup} = scenes[q.stage];
    await Worlds.travel(q,view(q,true),beat);
    await s.wait(0);
    setup?.(q);
    if(q.stage>=33){
      await Worlds.loadArt(desk.querySelectorAll('img'));
      await Worlds.join(q,outgoing);
      outgoing=null;
    }
    for (const [index,line] of lines[q.stage].entries()) {
      await beat(line, Math.max(3200,950+line.length*61), () => act(q,index+1,s,lift));
    }
  }
  function spot(key,[x,y],cls='hit',name=key) {
    return `<button class="${cls}" data-key="${key}" aria-label="${name}" style="left:${x}%;top:${y}%"></button>`;
  }
  const el = k => document.querySelector(`main [data-key="${k}"]`);
  function rings(q,positions,content) {
    desk.insertAdjacentHTML('beforeend',q.choices.map(k=>spot(k,positions[k],'hit ring')).join(''));
    answers.className = 'pp-tray objects single';
    answers.innerHTML = '<div class="loose"><span class="token">'+content+'</span></div>';
    q.drop = (btn,copy,e,choose) => {
      const ring = document.elementFromPoint(e.clientX,e.clientY)?.closest('.ring');
      if (ring) choose(ring.dataset.key,copy);
      else Boards.back(copy,btn.firstChild);
    };
  }
  function mark(key,state) {
    if (state === 'is-right') Feel.fits = true;
    for (const node of document.querySelectorAll(`main [data-key="${key}"]`)) {
      node.classList.remove('is-hint');
      node.classList.add(state);
      if (state === 'is-off') node.disabled = true;
    }
  }
  async function respond(item,key,copy,c) {
    const {q,missed} = item;
    function resume(read=false) {
      if (!c.active()) return;
      item.busy = false;
      if (read) {
        if(q.pair)item.missed=new Set();else missed.clear();
        $('feedback').textContent = '';
        ask(q);
        c.guard.startItem();
        c.read();
      }
      c.armIdle();
    }
    if (q.before) {
      await q.before(key,c);
      resume(true);
      return;
    }
    const right = q.right.includes(key);
    if (!item.scored && (q.stage<33 || !q.sequence || !right || q.sequence.length===1)) {
      c.score(item,right);
      item.scored = true;
    }
    if (!right) {
      item.hadMiss=true;
      missed.add(key);
      if (q.reject) await q.reject(key,copy,c);
      else if (copy || q.kind === 'back' || q.kind === 'label' || q.kind === 'order') {
        const src = q.kind === 'back' ? answers.querySelector('.token') : el(key).firstChild;
        copy ||= c.lift(src);
        src.style.visibility = 'hidden';
        if (q.kind === 'back') await Paper.glide(copy,el(key));
        if (q.kind === 'order') await Paper.glide(copy,desk.querySelector('.next'));
        await Boards.back(copy,src);
        src.style.visibility = '';
      }
      if (!c.active()) return;
      if(!q.pair)mark(key,'is-off');
      if (missed.size === 1) await c.feedback(q.tip,1600);
      if (!c.active()) return;
      if (missed.size === 2) {
        c.guard.noteHint();
        mark(q.answer,'is-hint');
      }
      if (missed.size < 4 && q.choices.some(k=>!missed.has(k) && !q.right.includes(k))) return resume();
      if (missed.size === 2) await c.wait(850);
      key = q.answer;
      item.shown = true;
      copy = null;
    }
    if (!c.active()) return;
    mark(key,'is-right');
    if (!right) await c.wait(650);
    if (!c.active()) return;
    if (q.accept) {
      if (await q.accept(key,copy,c,item)) return resume(true);
    } else if (q.kind === 'word' && q.stage < 53) await c.pin(key);
    // Year 6 keeps the selected card in the tray so maps and year strips stay clear.
    if (!c.active()) return;
    await c.feedback(item.shown ? q.shown : q.yes,2100);
    if (c.active()) c.finish(item);
  }
  return { $,desk,answers,el,spot,rings,mark,words,tray,add,capital,lessons,scenes,games,found,ask,draw,
    leave,view,scene,question,respond,offers,reset,newSitting() { found.length = 0; } };
})();
