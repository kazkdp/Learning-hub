// Practice boards, loose pieces and the child's turn from Hot and cold onwards.
const Boards = (() => {
  const $ = id => document.getElementById(id);
  const { img, paint, part, add, disc } = Earth;
  const S = Seasons;
  const desk = $('desk'), answers = $('answers');
  const button = key => document.querySelector(`#answers [data-key="${key}"], #desk [data-key="${key}"]`);
  const skyKeys = ['sun','snow','rain','wind'];
  const seasons = ['spring','summer','autumn','winter'];
  function token(key) {
    return skyKeys.includes(key) ? Earth.tray(key) :
      `<span class="token">${seasons.includes(key) ? S.big(key) : img(key)}</span>`;
  }
  function tray(choices) {
    answers.className = 'pp-tray';
    answers.innerHTML = choices.map(key =>
      `<button class="loose" data-key="${key}" aria-label="${key}">${token(key)}</button>`).join('');
  }
  function lay(className, content) {
    $('world').classList.add('muted');
    desk.className = className;
    desk.innerHTML = content;
  }
  function miniature(q, key) {
    const [x,y,w] = Earth.views[q.place];
    const dark = key === 'night', empty = q.step === 2;
    const box = (content,[cx,cy,width,height]) =>
      `<span class="piece" style="left:${cx/15.36}%;top:${cy/10.24}%;width:${width/15.36}%;height:${height/10.24}%">${content}</span>`;
    const stars = S.starPoints(q.place);
    const sun = Earth.boxes.sun;
    const sky = empty ? '' : dark ? box(img('moon'),sun) +
      stars.filter(([a,b]) => Math.hypot(a-sun[0],b-sun[1])>122).map(([a,b]) => box(img('star'),[a,b,44,44])).join('')
      : box(disc,sun);
    return `<span class="mini"><span class="mini-world" style="width:${153600/w}%;left:${-x*100/w}%;top:${-y*150/w}%">
      <img class="land" src="${Earth.art('world')}" alt="">
      <span class="piece" data-part="tree" style="left:21.48%;top:65.14%;width:9.76%;height:18.55%">${img('tree')}</span>
      ${box(img('washing'),Earth.boxes.washing)}${box(img('boat'),Earth.boxes.boat)}
      ${dark ? '<span class="night"></span>' : ''}${sky}</span></span>`;
  }
  function pictures(q) {
    lay('pictures '+(q.stage === 5 ? 'landscapes' : ''),q.choices.map(key =>
      `<button class="pp-card" data-key="${key}" aria-label="${key}">${q.stage === 5 ? miniature(q,key) : S.big(key)}</button>`).join(''));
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
  function draw(q) {
    $('ask').hidden = false;
    $('line').textContent = q.line;
    const { kind, choices } = q;
    paint('still',{instant:true});
    if (kind === 'pick') return pictures(q);
    if (kind === 'sort') return sort(q);
    if (q.stage === 4) {
      if (kind === 'order') icePath();
      else S.ice(q.example);
    }
    if (q.stage === 5) S.sky(q);
    if (q.stage === 6) S.season(q.answer,true);
    if (kind === 'find') Earth.targets(q);
    if (kind === 'word') {
      answers.innerHTML = choices.map(k => `<button class="pp-card" data-key="${k}">${k}</button>`).join('');
    }
    if (kind === 'make' || kind === 'order') tray(choices);
  }

  async function carry(source, dest, copy, hand, lift) {
    if (hand) await hand.go(source,{low:.5});
    copy ||= lift(source);
    source.style.visibility = 'hidden';
    if (hand) {
      hand.hold(true);
      await hand.go(dest,{low:.5,ms:1100,move(x,y) {
        copy.style.left = x-copy.offsetWidth/2+'px';
        copy.style.top = y-copy.offsetHeight/2+'px';
      }});
      hand.hold(false);
    } else await Paper.glide(copy,dest,{scale:dest.offsetWidth / copy.offsetWidth});
    copy.remove();
  }
  async function putIce(key, copy, ctx) {
    const source = button(key).firstChild;
    await carry(source,Earth.destination(key),copy,null,ctx.lift);
    if (!ctx.active()) return;
    if (key === 'snow') S.ice(true,false);
    else {
      paint('sunny',{hideLine:true});
      S.object('ice');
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
  async function wrong(q,key,copy,ctx) {
    if (q.kind === 'order') {
      const source = button(key).firstChild;
      copy ||= ctx.lift(source);
      source.style.visibility = 'hidden';
      await Paper.glide(copy,desk.querySelector('.next'));
      await Paper.glide(copy,source);
      copy.remove();
      source.style.visibility = '';
    } else if (q.kind === 'make') {
      await putIce(key,copy,ctx);
      if (!ctx.active()) return;
      await ctx.feedback(key === 'sun' ? 'The Sun melts the ice.' : 'It is cold. The ice stays hard.',2000);
      if (!ctx.active()) return;
      await ctx.returnPiece(key);
      if (ctx.active()) S.ice(q.example);
    } else if (q.kind === 'sort') {
      await Promise.all([putInTray(q.answer,copy,ctx),ctx.feedback(q.tip,1600)]);
    }
  }
  async function respond(item,key,copy,ctx) {
    const { q, missed } = item;
    const right = q.right.includes(key);
    if (!item.scored) {
      ctx.score(item,right);
      item.scored = true;
    }
    if (!right) {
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
        Array.from($('layers').querySelectorAll('button'),b => b.dataset.key) : q.choices;
      if (missed.size < 4 && options.some(k => !missed.has(k) && !q.right.includes(k))) {
        item.busy = false;
        return;
      }
      if (missed.size === 2) await ctx.wait(850);
      key = q.answer;
      copy = null;
    }
    if (!ctx.active()) return;
    ctx.mark(q,key,'is-right');
    if (q.kind === 'order') {
      await placeNext(q,key,copy,ctx);
      if (!ctx.active()) return;
      if (!right) {
        ctx.mark(q,'water','is-right');
        await placeNext(q,'water',null,ctx);
      } else if (key === 'melting') {
        q.choices = q.right = ['water'];
        q.answer = 'water';
        item.busy = false;
        return;
      }
    } else if (q.kind === 'sort' && right) await putInTray(key,copy,ctx);
    else if (q.kind === 'word') await ctx.pin(key);
    else if (q.kind === 'make') {
      if (!right) await ctx.wait(700);
      if (ctx.active()) await putIce(key,copy,ctx);
    } else if (q.example && q.stage === 5) {
      $('layers').querySelectorAll('.hit').forEach(el => el.remove());
      await S.sunset();
      if (!ctx.active()) return;
      await S.night();
      if (!ctx.active()) return;
      S.moon('world');
      S.stars('world');
    }
    if (!ctx.active()) return;
    await ctx.feedback(right ? q.yes : q.shown,2100);
    if (ctx.active()) ctx.finish(item);
  }
  return { button, draw, pictures, tray, carry, respond };
})();
