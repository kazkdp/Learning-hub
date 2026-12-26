// Only a press starts a storm. Keep one flash budget across repeats and lessons.
const Skies = (() => {
  const { img }=Earth;
  const {tag}=Seasons;
  const part=k=>Motion.part(k);
  const S = Seasons;
  let audio, playing, lastFlash = -Infinity;
  function stop() {
    playing?.stop();
    playing = null;
  }
  function ready() {
    if (!Kit.soundsOn()) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {}
  }
  function paperSound(thunder = false) {
    if (!Kit.soundsOn()) return;
    ready();
    if (!audio || audio.state !== 'running') return;
    const duration = thunder ? 2 : .16, t = audio.currentTime;
    const buffer = audio.createBuffer(1,Math.ceil(duration*audio.sampleRate),audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i] = Math.random()*2-1;
    const source = audio.createBufferSource(), gain = audio.createGain(), filter = audio.createBiquadFilter();
    filter.type = thunder ? 'lowpass' : 'bandpass';
    filter.frequency.value = thunder ? 155 : 1080;
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(audio.destination);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(thunder ? .54 : .14,t+duration*.12);
    gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    source.start();
    playing = source;
  }
  function stormTag(word) {
    const storm=Motion.pieces.storm;
    const [x]=Motion.project(storm.x,storm.y,storm.home.depth);
    tag({word,key:'storm',offset:word==='lightning'?173:0,at:[x>768?454:1098,word==='lightning'?430:177]});
  }
  const add=(k,html,box)=>S.add(k,html,box,Motion.layers.air.sheet);
  async function strike(wait, thunder) {
    ready();
    const cloud = part('storm');
    if (!cloud) return;
    const {x,y}=Motion.pieces.storm;
    const bolt = add('bolt',img('lightning'),[x,y+192,116,210]);

    if (!Paper.still() && performance.now()-lastFlash >= 4000) {
      lastFlash = performance.now();
      const flash = add('flash','',[768,289,1536,578]);
      S.animate(flash,[{opacity:0},{opacity:.19,offset:.22},{opacity:0}],600).then(() => flash.remove());
    }
    stormTag('lightning');
    await wait(1500);
    bolt.hidden=true;
    if (!bolt.isConnected) return;
    tag();
    await wait(500);
    if (!bolt.isConnected) return;
    bolt.remove();
    stormTag('thunder');
    paperSound(true);
    await Promise.all([wait(2000),thunder?.()]);
  }

  function rainbow() {
    const node=part('rainbow');
    node.innerHTML=`<svg viewBox="0 0 620 333">
      <defs><mask id="arc"><path fill="none" stroke="white" stroke-width="203" pathLength="1"
          d="M48 333 A262 262 0 0 1 572 333" stroke-dasharray="1 1"/></mask></defs>
      <image width="620" height="333" href="${Earth.art('rainbow')}" mask="url(#arc)"/>
    </svg>`;
    S.show('rainbow',true);
    return S.animate(node.querySelector('mask path'),[{strokeDashoffset:1},{strokeDashoffset:0}],2900);
  }
  const sky={sun:[0,157],cloud:[1130,190]};
  function plan(q) {
    if (q.answer==='rainbow') Object.assign(q,{sky,weather:'sun-rain',rainbow:true});
    else if (q.kind==='find' && q.answer==='fog') q.fog=true;
    else if (q.answer==='storm'||q.press) {
      q.storm=true; q.solo=q.example; q.white=!q.example&&!q.press;
    } else if (q.kind==='make') {q.up=[];q.sky=sky;}
  }
  function wet(up) {
    const weather=up.length===2?'sun-rain':up.includes('sun')?'sunny':up.length?'rainy':'still';
    return S.visit({sky,weather,placed:true});
  }
  async function make(q,key,copy,ctx) {
    const source = Boards.button(key).firstChild;
    await Boards.carry(source,Motion.destination(key,q),copy,null,ctx.lift);
    if (!ctx.active()) return;
    if (key === 'snow' || key === 'wind') {
      await S.visit({weather:key==='wind'?'windy':'snowy',sky,placed:true});
      if (!ctx.active()) return;
      await ctx.feedback(Weather.effect(key),2000);
      if (!ctx.active()) return;
      await ctx.returnPiece(key);
      if (ctx.active()) await wet(q.up);
      return;
    }
    Boards.button(key).disabled = true;
    Boards.button(key).style.visibility = 'hidden';
    q.up.push(key);
    await wet(q.up);
    if (ctx.active() && q.up.length===2) await rainbow();
  }
  function wipe() {
    const fog=part('fog'),holder=Motion.layers.air.sheet;
    const mask=S.add('rub','<svg width="0" height="0"><defs><mask id="rub" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="white"/><path transform="scale(.00065104167 .00277777778)" fill="none" stroke="black" stroke-linecap="round" stroke-linejoin="round" stroke-width="335"/></mask></defs></svg>',[0,0,1,1],holder);
    fog.style.mask='url(#rub)';
    const line=mask.querySelector('path');
    let d='';
    function rub(x,y,start) {
      const [a,b,k]=Motion.project(0,330,1.05);
      d+=(start||!d?'M':'L')+Math.round((x-a)/k)+' '+Math.round((y-b)/k)+' ';
      line.setAttribute('d',d);
    }
    return {node:fog,rub,point:t=>[120+1300*t,508-68*Math.sin(2*Math.PI*t)],
      paint(t){ if (this.auto&&!Paper.still()) rub(...this.point(t),t===0); }};
  }
  function daylight(up) {
    const {pieces:p}=Motion;
    const point=t=>[1100,155+(up?1-t:t)*(up?425:530)];
    function paint(t) {
      const shade=up?1-t:t;
      const y=point(t)[1];
      p.sun.y=y; p.sun.x=1100;
      S.dark(shade);
      if (up) {
        p.moon.opacity=Math.max(0,1-t*3);
        for (const star of S.stars) star.opacity=p.moon.opacity;
        if (y<448 && !Paper.still() && p.sun.node.parentNode!==Motion.out) Motion.lift(true,p.sun);
      }
    }
    return {node:p.sun.node,point,paint};
  }
  function arc(summer) {
    const span=summer?1210:680, height=summer?409:175;
    const point=t=>[768+span*(t-.5),547-4*height*t*(1-t)];
    const path=Earth.svg('<path d="M'+point(0).join(' ')+' Q768 '+(547-2*height)+' '+point(1).join(' ')+'" class="path"/>');
    const guide=S.add('arc',path,[768,512,1536,1024],Motion.layers.stars.sheet);
    const [x,y,k]=Motion.project(0,0,.55);
    guide.style.transform='translate('+(-x/k/15.36)+'%,'+(-y/k/10.24)+'%) scale('+1/k+')';
    guide.style.transformOrigin='0 0';
    guide.after(part('sun'));
    const sun=Motion.pieces.sun;
    function paint(t) {
      const [a,b]=point(t);
      sun.x=(a-x)/k; sun.y=(b-y)/k;
      sun.opacity=summer?1:Math.min(1,(1-t)*6);
      S.dark(summer?0:Math.max(0,1-5*t,(t-.7)/.3));
    }
    return {node:sun.node,point,paint};
  }
  return { arc, daylight, wipe, sky, plan, stormTag, strike, rainbow, wet, make, paperSound, ready, stop };
})();
