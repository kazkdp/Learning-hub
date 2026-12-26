// Practice boards, loose pieces and the child's turn from Hot and cold onwards.
const Boards = (() => {
  const $ = id => document.getElementById(id);
  const { img, disc } = Earth;
  const part=k=>Motion.part(k);
  const S = Seasons;
  const desk = $('desk'), answers = $('answers');
  const button = key => document.querySelector(`#answers [data-key="${key}"], #desk [data-key="${key}"]`);
  const skyKeys = ['sun','snow','rain','wind'];
  const seasons = ['spring','summer','autumn','winter'];
  function token(key) {
    return skyKeys.includes(key) ? Earth.tray(key) :
      `<span class="token">${seasons.includes(key) ? S.big(key) : img(key)}</span>`;
  }
  function tray(choices,garden=false) {
    answers.className = 'pp-tray';
    answers.innerHTML = choices.map(key =>
      `<button class="loose" data-key="${key}" aria-label="${key}">${garden?Garden.card(key):token(key)}</button>`).join('');
  }
  function lay(className, content) {
    $('paper').classList.add('muted');
    desk.className = className;
    desk.innerHTML = content;
  }
  function miniature(q, key) {
    const [x,y,w] = Earth.views[q.place];
    const evening = q.stage === 11;
    const dark = key === 'night' || key === 'winter', empty = evening || q.step === 2;
    const winter = evening && dark && q.step < 2;
    const box = (content,[cx,cy,width,height]) =>
      `<span class="piece" style="left:${cx/15.36}%;top:${cy/10.24}%;width:${width/15.36}%;height:${height/10.24}%">${content}</span>`;
    const stars = S.starPoints(q.place);
    const sun = q.place==='world'?[1330,150,190,190]:q.place==='hill'?[806,298,190,190]:[710,318,190,190];
    const sky = empty ? '' : dark ? box(img('moon'),sun) +
      stars.filter(([a,b]) => Math.hypot(a-sun[0],b-sun[1])>122).map(([a,b]) => box(img('star'),[a,b,44,44])).join('')
      : box(disc,sun);
    return `<span class="mini"><span class="mini-world" style="width:${153600/w}%;left:${-x*100/w}%;top:${-y*150/w}%">
      <img class="land" src="${Earth.art(winter ? 'world-winter' : 'world')}" alt="">
      <span class="piece" data-part="tree" style="left:21.48%;top:65.14%;width:9.76%;height:18.55%">${winter ? img('tree-winter') : Earth.tree()}</span>
      ${box(img('washing'),[475,758,120,84])}${box(img('boat'),[1370,738,150,160])}
      ${dark ? '<span class="night"></span>' : ''}${sky}</span>${evening ? Year.clock : ''}</span>`;
  }
  function pictures(q) {
    if(q.predict) { Year.noon(q); Year.cards(q); return; }
    const landscape = !q.garden && [5,11].includes(q.stage);
    lay('pictures '+(landscape ? 'landscapes' : 'count-'+q.choices.length),q.choices.map(key =>
      `<button class="pp-card" data-key="${key}" aria-label="${key}">${q.garden?Garden.card(key,q.stage===11&&key==='winter'):landscape ? miniature(q,key) : S.big(key)}</button>`).join(''));
  }
  function sort(q) {
    lay('sort',`<div class="loose" id="piece">${token(q.piece)}</div>`);
    answers.className = 'bins';
    answers.innerHTML = q.choices.map(key =>
      `<button class="pp-tray" data-key="${key}"><span class="pp-card">${key}</span><span class="slot"></span></button>`).join('');
  }
  function icePath() {
    lay('ice-path',`<svg class="trace" viewBox="0 0 1536 1024">
      <path d="M300 512H1250" class="path"/><path d="M485 485l30 27-30 27M1000 485l30 27-30 27" class="arrow"/></svg>
      <div class="hole pp-hole">${img('ice')}</div><div class="hole pp-hole next"></div><div class="hole pp-hole"></div>`);
  }
  async function draw(q) {
    $('ask').hidden = false;
    $('line').textContent = q.line;
    const { kind, choices } = q;
    if (kind === 'pick') return pictures(q);
    if (kind === 'sort') return sort(q);
    if (q.stage > 6) Year.draw(q);
    if(q.garden||q.piece&&q.kind==='word') {
      await Garden.draw(q);
      if($('line').textContent!==q.line)return;
    }
    if (q.press) { $('line').textContent='Press the storm cloud.'; return; }
    if (q.stage===4 && kind==='order') icePath();
    if (kind === 'word') {
      answers.innerHTML = choices.map(k => `<button class="pp-card" data-key="${k}">${k}</button>`).join('');
    }
    if (kind === 'make' || kind === 'order') tray(choices,q.garden);
  }

  async function carry(source, dest, copy, hand, lift) {
    if (hand) await hand.go(source,{low:.5});
    copy ||= lift(source);
    source.style.visibility = 'hidden';
    if (hand) {
      hand.hold(true);
      const box=copy.getBoundingClientRect(),to=dest.getBoundingClientRect();
      const grow=dest.dataset.part?.startsWith('land-')&&!Paper.still();
      const distance=Math.hypot(to.left+to.width/2-box.left-box.width/2,to.top+to.height/2-box.top-box.height/2);
      await hand.go(dest,{low:.5,ms:1100,move(x,y) {
        const dx=x-box.left-box.width/2,dy=y-box.top-box.height/2;
        const scale=grow?1+(to.width/box.width-1)*Math.min(1,Math.hypot(dx,dy)/distance):1;
        copy.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';
      }});
      hand.hold(false);
    } else await Paper.glide(copy,dest,{scale:dest.offsetWidth / copy.offsetWidth});
    copy.remove();
  }
  async function putIce(key, copy, ctx) {
    const source = button(key).firstChild;
    await carry(source,Motion.destination(key,ctx.q),copy,null,ctx.lift);
    if (!ctx.active()) return;
    await S.visit({weather:key==='snow'?'snowy':'sunny',ice:'ice',placed:true});
    if (key==='sun' && ctx.active()) {
      await S.melt('melting');
      if (ctx.active()) await S.melt('water');
    }
  }
  async function putInTray(key, copy, ctx) {
    const source = $('piece').firstChild, target = button(key).lastChild;
    await carry(source,target,copy,null,ctx.lift);
    target.innerHTML = source.outerHTML;
    target.firstChild.style.visibility = '';
  }
  async function placeNext(q,key,copy,ctx) {
    const slot = desk.querySelector('.next');
    await carry(button(key).firstChild,slot,copy,null,ctx.lift);
    slot.innerHTML = img(key);
    slot.classList.remove('next');
    slot.classList.add('is-right');
    slot.nextElementSibling?.classList.add('next');
    button(key).disabled = true;
    button(key).style.visibility = 'hidden';
  }
  // Paper.glide finishes with a transform. Anchor the copy at the end
  // of the outward journey before starting the return journey.
  async function back(copy,source) {
    const r = copy.getBoundingClientRect();
    Object.assign(copy.style,{ left:r.left+'px', top:r.top+'px', width:r.width+'px',
      height:r.height+'px', transform:'none' });
    await Paper.glide(copy,source,{scale:source.offsetWidth/r.width});
    copy.remove();
  }
  async function wrong(q,key,copy,ctx) {
    if (q.kind === 'order' || q.missing) {
      const source = button(key).firstChild;
      copy ||= ctx.lift(source);
      source.style.visibility = 'hidden';
      await Paper.glide(copy,q.missing ? q.garden?Garden.vacancy():part(q.missing) : desk.querySelector('.next'));
      await back(copy,source);
      source.style.visibility = '';
    } else if (q.kind === 'make') {
      if (q.stage === 7) return Skies.make(q,key,copy,ctx);
      await putIce(key,copy,ctx);
      if (!ctx.active()) return;
      await ctx.feedback(key === 'sun' ? 'The Sun melts the ice.' : 'It is cold. The ice stays hard.',2000);
      if (!ctx.active()) return;
      await ctx.returnPiece(key);
      if (ctx.active()) await S.visit({weather:q.example?'snowy':'still',ice:'ice'});
    } else if (q.kind === 'sort') {
      await Promise.all([putInTray(q.answer,copy,ctx),ctx.feedback(q.tip,1600)]);
    }
  }
  function resume(item,ctx) {
    if (!ctx.active()) return;
    item.busy = false;
    ctx.armIdle();
  }
  async function fix(item,key,ctx) {
    const {q} = item;
    if(q.garden) Garden.take(q); else await Year.take(key);
    if (!ctx.active()) return;
    await ctx.feedback(item.shown ? q.after.slice(5) : q.after,1850);
    if (!ctx.active()) return;
    q.missing = key;
    q.kind = 'make';
    q.choices = q.replacements;
    q.answer = q.wrong === q.choices[0] ? q.choices[1] :
      key === 'tree' ? q.season : q.choices[0];
    q.right = [q.answer];
    q.line = 'Put it right.';
    $('line').textContent = q.line;
    $('feedback').textContent = '';
    tray(q.choices);
    item.missed.clear();
    resume(item,ctx);
    ctx.read();
  }
  async function order(item,key,copy,ctx) {
    const {q} = item;
    const put = async (k,c) => q.stage === 9 ? Year.insert(q,k,c,ctx.lift) : placeNext(q,k,c,ctx);
    await put(key,copy);
    if (!ctx.active()) return;
    const next = q.sequence[q.sequence.indexOf(key)+1];
    if (next) {
      if (item.shown) {
        ctx.mark(q,next,'is-right');
        await put(next,null);
      } else {
        q.choices = q.choices.filter(k => k !== key);
        q.right = [next];
        q.answer = next;
        if (q.stage === 9) q.tip = (q.garden?Garden.next:Lessons.nextTip)[next];
        item.missed.clear();
        for (const k of q.choices) {
          button(k).disabled = false;
          button(k).classList.remove('is-off');
        }
        $('feedback').textContent = '';
        resume(item,ctx);
        return true;
      }
    }
  }
  async function makeRainbow(item,key,copy,ctx) {
    const {q} = item;
    await Skies.make(q,key,copy,ctx);
    if (!ctx.active()) return;
    if (q.up.length === 1) {
      q.right = [key === 'sun' ? 'rain' : 'sun'];
      q.answer = q.right[0];
      q.choices = q.choices.filter(k => k !== key);
      if (item.shown) {
        ctx.mark(q,q.answer,'is-right');
        await Skies.make(q,q.answer,null,ctx);
      } else {
        await ctx.feedback(key === 'sun' ? 'That is the Sun. What else?' : 'That is the rain. What else?',1800);
        resume(item,ctx);
        return true;
      }
    }
  }
  async function respond(item,key,copy,ctx) {
    const { q, missed } = item;
    ctx.q=q;
    if (q.press) {
      await Skies.strike(ctx.wait);
      if (!ctx.active()) return;
      q.press = false;
      S.clearTags();
      Motion.reset();
      await S.visit({});
      if (!ctx.active()) return;
      draw(q);
      resume(item,ctx);
      ctx.read();
      return;
    }
    const right = q.right.includes(key);
    if (!item.scored && !(right && q.up?.length === 0)) {
      ctx.score(item,right);
      item.scored = true;
    }
    if (!right) {
      item.hadMiss=true;
      missed.add(key);
      await wrong(q,key,copy,ctx);
      if (!ctx.active()) return;
      ctx.mark(q,key,'is-off');
      if (missed.size === 1 && q.kind !== 'sort') await ctx.feedback(q.tip,1600);
      if (!ctx.active()) return;
      if (missed.size === 2) {
        ctx.guard.noteHint();
        ctx.mark(q,q.answer,'is-hint');
      }
      const options = q.kind === 'find' && q.step === 2 ?
        q.targets : q.choices;
      if (missed.size < 4 && options.some(k => !missed.has(k) && !q.right.includes(k))) {
        resume(item,ctx);
        return;
      }
      if (missed.size === 2) await ctx.wait(850);
      item.shown = true;
      key = q.answer;
      copy = null;
    }
    if (!ctx.active()) return;
    ctx.mark(q,key,'is-right');
    if (!right && ['order','make','find'].includes(q.kind)) await ctx.wait(700);
    if (!ctx.active()) return;
    let spoken = false;
    if (q.kind === 'order') {
      if (await order(item,key,copy,ctx)) return;
    } else if (q.kind === 'sort' && right) await putInTray(key,copy,ctx);
    else if (q.kind === 'word') await ctx.pin(key);
    else if (q.kind === 'make') {
      if (q.stage === 4) await putIce(key,copy,ctx);
      if (q.stage === 7 && await makeRainbow(item,key,copy,ctx)) return;
      if (q.garden && q.missing) await Garden.replace(key,copy,ctx.lift);
      else if (q.missing) await Year.replace(q,key,copy,ctx.lift);
    } else if(q.predict) await Year.runDay(q);
    else if (q.stage === 12) return fix(item,key,ctx);
    else if (key === 'storm' && right) {
      if (!q.example) {
        await ctx.feedback(q.yes,1600);
        spoken = true;
      }
      if (ctx.active()) await Skies.strike(ctx.wait);
    }
    if (!ctx.active()) return;
    if (item.shown && q.kind === 'sort' && q.tip === q.shown) await ctx.wait(1150);
    else if (!spoken) await ctx.feedback(item.shown ? q.shown : q.yes,2100);
    if (ctx.active()) ctx.finish(item);
  }
  return { button, miniature, draw, pictures, tray, carry, back, respond, lay };
})();
