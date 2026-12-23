// Optional play. Its turns have neither a guard timer nor a lesson result.
const Dress = (() => {
  const $ = id => document.getElementById(id);
  const choices = ['green','orange','blossom','heap'];
  const pieces = {summer:'green',autumn:'orange',spring:'blossom',winter:'heap'};
  const spots = [[50,12],[26,25],[74,25],[14,46],[50,40],[86,46]];
  const offer = '<button class="pp-key dress">'+Seasons.big('summer')+'Dress the tree</button>';
  function start() {
    const other = ['summer','spring','winter'];
    const seasons = ['autumn'];
    while (seasons.length < 3) seasons.push(...other.splice(Math.floor(Math.random()*other.length),1));
    return { game:true, dressing:true, seasons, choices };
  }
  async function tree(q) {
    q.season = q.seasons.shift();
    q.answer = pieces[q.season];
    q.line = q.season === 'winter' ? 'Make it a snowy winter.' : 'Make it '+q.season+'.';
    q.tip = q.season === 'winter' ? 'We need snow.' : 'We need '+
      (q.answer === 'blossom' ? 'blossom' : q.answer+' leaves')+' for '+q.season+'.';
    q.filled = q.misses = 0;
    $('line').textContent = q.line;
    $('feedback').textContent = '';
    $('ask').hidden = false;
    Motion.reset(); Seasons.reset(); q.epoch=Motion.epoch;
    await Seasons.visit({place:'hill',noLine:true,season:'winter',muted:true});
    if (q.epoch!==Motion.epoch) return;
    Motion.part('tree').style.visibility='hidden';
    Boards.lay('dressing',`<div id="bare">${Seasons.big('winter')}${spots.map(([x,y]) =>
      `<div class="branch" style="left:${x}%;top:${y}%"></div>`).join('')}</div>`);
    Boards.tray(choices);
  }
  async function play(item,key,copy,ctx) {
    const q = item.q;
    const ring = $('bare').querySelectorAll('.branch')[q.filled];
    const source = Boards.button(key).firstChild;
    item.busy = true;
    Kit.stopSpeaking();
    $('feedback').textContent = '';
    copy ||= ctx.lift(source);
    copy.style.pointerEvents='none';
    await Paper.glide(copy,ring,{scale:ring.offsetWidth/copy.offsetWidth});
    if (!ctx.active()) return;
    if (key !== q.answer) {
      await Boards.back(copy,source);
      if (!ctx.active()) return;
      if (++q.misses >= 2) Boards.button(q.answer).classList.add('is-hint');
      await ctx.feedback(q.tip,1300);
      item.busy = false;
      return;
    }
    copy.remove();
    Skies.paperSound();
    ring.innerHTML = Earth.img(key);
    ring.classList.add('dressed');
    if (++q.filled < 6) {
      item.busy = false;
      return;
    }
    $('paper').classList.remove('muted');
    if (q.season === 'winter') {
      await Seasons.visit({weather:'snowy',noLine:true,season:'winter'});
      await ctx.wait(1400);
    } else Seasons.season(q.season);
    if (!ctx.active()) return;
    const el = $('bare');
    if (q.season === 'autumn') Seasons.leaves(3,true);
    await Promise.all([Seasons.animate(el,[{rotate:'0deg'},{rotate:'-5deg'},{rotate:'4deg'},{rotate:'0deg'}],1900),
      ctx.feedback('It is '+q.season+'!',2800)]);
    if (!ctx.active()) return;
    if (q.seasons.length) {
      await tree(q);
      if (!ctx.active()) return;
      item.busy = false;
      await ctx.say(q.line);
    } else ctx.end();
  }
  return { start, tree, offer, play };
})();
