// Only a press starts a storm. Keep one flash budget across repeats and lessons.
const Skies = (() => {
  const { add, part, tag, img, paint, disc } = Earth;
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
  function fog(out = false) {
    const el = out ? part('fog') : add('fog',img('fog-a')+img('fog-b')+img('fog-a'),[768,510,1536,360]);
    if (out) return S.animate(el,[{left:'50%'},{left:'-60%'}],3500).then(() => el.remove());
    return S.animate(el,[{left:'-60%'},{left:'50%'}],4200);
  }
  function storm() {
    const box = [...Earth.boxes.cloud.slice(0,2),360,228];
    add('storm',img('storm'),box);
    return box;
  }
  function stormTag(word) {
    const [x,y] = Earth.boxes.cloud, right = x < 950;
    const offset = x < 600 ? 244 : x > 1000 ? -273 : right ? 398 : -398;
    tag({ word, pin:[x,y+(word === 'lightning' ? 173 : 0)],at:[x+offset,y+(word === 'lightning' ? 130 : 0)] });
  }
  async function strike(wait, thunder) {
    ready();
    const cloud = part('storm');
    if (!cloud) return;
    const [x,y] = Earth.boxes.cloud;
    const bolt = add('bolt',img('lightning'),[x,y+192,116,210]);

    if (!Paper.calm() && performance.now()-lastFlash >= 4000) {
      lastFlash = performance.now();
      const flash = add('flash','',[768,289,1536,578]);
      S.animate(flash,[{opacity:0},{opacity:.19,offset:.22},{opacity:0}],600).then(() => flash.remove());
    }
    stormTag('lightning');
    await wait(1500);
    bolt.remove();
    if (!cloud.isConnected) return;
    tag();
    await wait(500);
    if (!cloud.isConnected) return;
    stormTag('thunder');
    paperSound(true);
    await Promise.all([wait(2000),thunder?.()]);
  }

  // The arc is painted from left to right behind the skyline.
  function rainbow(draw = false) {
    const el = add('rainbow',`<svg viewBox="0 0 620 333">
      <defs>
        <clipPath id="hills"><path d="M0 0H620V333H575L511 301Q426 304 374 282Q310 253 256 269
          Q202 283 120 284L38 251L0 238Z"/></clipPath>
        <mask id="arc"><path fill="none" stroke="white" stroke-width="203" pathLength="1"
          d="M48 333 A262 262 0 0 1 572 333" stroke-dasharray="1 1"/></mask>
      </defs>
      <image width="620" height="333" href="${Earth.art('rainbow')}" clip-path="url(#hills)" mask="url(#arc)"/>
    </svg>`,[940,410.5,620,333]);
    if (draw) return S.animate(el.querySelector('mask path'),[{strokeDashoffset:1},{strokeDashoffset:0}],2900);
  }
  function wet(pieces, bright, instant = true) {
    paint(pieces.includes('rain') ? 'rainy' : 'still',{alternate:true,bright,instant});
    Earth.boxes.sun = [0,157,190,190];
    if (pieces.includes('sun')) add('sun',disc);
  }
  function draw(q) {
    const bright = q.step < 2 && !q.example && q.kind === 'find' ? q.choices : null;
    paint('still',{bright,instant:true});
    q.extra = {};
    if (q.answer === 'rainbow') {
      wet(['sun','rain'],bright);
      rainbow();
      q.extra.rainbow = [940,331,440,135];
    } else if (q.kind === 'find' && q.answer === 'fog') {
      add('fog',img('fog-a')+img('fog-b')+img('fog-a'),[768,510,1536,360]);
      q.extra.fog = [768,510,1536,360];
    } else if (q.answer === 'storm' || q.press) {
      q.extra.storm = storm();
      if (!q.example && !q.press) {
        Earth.boxes['cloud-a'] = Earth.boxes.sun.slice(0,2).concat([280,163]);
        add('cloud-a',img('cloud-a'));
      }
      if (q.press) {
        document.getElementById('line').textContent = 'Press the storm cloud.';
        Earth.targets({...q,choices:['storm'],only:['storm']});
        return;
      }
    } else if (q.kind === 'make') {
      q.up = [];
      wet(q.up);
    }
    if (q.kind === 'find') Earth.targets(q);
  }
  async function make(q,key,copy,ctx) {
    const source = Boards.button(key).firstChild;
    await Boards.carry(source,Earth.destination(key),copy,null,ctx.lift);
    if (!ctx.active()) return;
    if (key === 'snow' || key === 'wind') {
      paint(key === 'wind' ? 'windy' : 'snowy',{alternate:true});
      await ctx.feedback(Weather.effect(key),2000);
      if (!ctx.active()) return;
      await ctx.returnPiece(key);
      if (ctx.active()) wet(q.up);
      return;
    }
    Boards.button(key).disabled = true;
    Boards.button(key).style.visibility = 'hidden';
    q.up.push(key);
    wet(q.up);
    if (q.up.length === 2) await rainbow(true);
  }
  return { fog, storm, stormTag, strike, draw, rainbow, wet, make, paperSound, ready, stop };
})();
