// How pressing and answering feel (Kas, 23 Dec 2026), the same style as My Body.
// press / snap: the small knock under a key, and a piece clicking into its place.
// The strip along the bottom holds #feedback, so whatever a lesson writes there shows
// on it: green with a tick after a right answer, yellow with the hand and Try again
// after a miss, plain card for anything else. Its place is kept free in lessons.
const Feel = (() => {
  const $=id=>document.getElementById(id);
  const box=$('strip'), head=$('stripHead'), text=$('feedback'), btn=$('stripBtn');
  let audio, mode='', pressed=null, open=false;
  // A burst of noise for the edge of the knock and a low tone for its weight.
  function knock(at,freq,vol) {
    const t=audio.currentTime+at, n=Math.floor(audio.sampleRate*.018);
    const buffer=audio.createBuffer(1,n,audio.sampleRate), d=buffer.getChannelData(0);
    for (let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
    const src=audio.createBufferSource(), f=audio.createBiquadFilter(), g=audio.createGain();
    src.buffer=buffer; f.type='lowpass'; f.frequency.value=freq*9; g.gain.value=vol;
    src.connect(f).connect(g).connect(audio.destination); src.start(t);
    const o=audio.createOscillator(), h=audio.createGain();
    o.type='triangle';
    o.frequency.setValueAtTime(freq*1.5,t); o.frequency.exponentialRampToValueAtTime(freq,t+.03);
    h.gain.setValueAtTime(vol*.9,t); h.gain.exponentialRampToValueAtTime(.0001,t+.06);
    o.connect(h).connect(audio.destination); o.start(t); o.stop(t+.08);
  }
  function play(...list) {
    if (!Kit.soundsOn() || !window.AudioContext) return;
    audio ||= new AudioContext();
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    for (const k of list) knock(...k);
  }
  const press=()=>play([0,190,.1]);
  const snap=()=>play([0,330,.09],[.055,210,.13]);
  document.addEventListener('pointerdown',e=>{
    const key=e.target.closest?.('.pp-key,button.pp-card,.loose');
    if (key && !key.disabled && !(key.closest('main') && api.busy())) press();
  },true);
  // Without a touch listener an iPad never shows a key going down.
  document.addEventListener('touchstart',()=>{},{passive:true});

  // Every piece reaches its place through Paper.glide. When it belongs there it is
  // pushed in with a click. One that he dropped on the spot doesn't lift off again.
  const slide=Paper.glide;
  Paper.glide=async(el,target,o={})=>{
    if (!api.fits || target.closest?.('#answers .loose')) return slide(el,target,o);
    const a=el.getBoundingClientRect(), b=target.getBoundingClientRect(), k=o.scale||1;
    const dx=b.left+b.width/2-a.left-a.width/2, dy=b.top+b.height/2-a.top-a.height/2;
    if (Math.hypot(dx,dy)<10) el.style.transform=`translate(${dx}px,${dy}px) scale(${k})`;
    else await slide(el,target,o);
    snap();
    const there=el.style.transform;
    if (Paper.calm() || !el.isConnected) return;
    await el.animate([{transform:there},{transform:there+' scale(.9)',offset:.45},{transform:there}],190).finished.catch(()=>{});
  };

  // A place close to the finger draws the piece in, whether or not it is the right one.
  function place(x,y) {
    let found, near=Infinity;
    for (const node of document.querySelectorAll('main :is(.ring,.story-gap,.next,.bins button,.is-empty .pp-tag)')) {
      const r=(node.querySelector('.slot')||node).getBoundingClientRect(), hit=node.getBoundingClientRect();
      if (!r.width || x<hit.left-18 || x>hit.right+18 || y<hit.top-18 || y>hit.bottom+18) continue;
      const cx=r.left+r.width/2, cy=r.top+r.height/2, d=Math.hypot(x-cx,y-cy);
      if (d<near) { near=d; found={x:cx,y:cy,w:node.matches('.ring,g')?0:r.width,h:r.height}; }
    }
    return found;
  }

  function draw() {
    const words=text.textContent.trim();
    if (!words && mode!=='miss') mode='';
    const show=!!words||mode==='miss';
    box.className='strip is-'+(mode||'clue');
    head.textContent=mode==='miss'?'Have another look.':'';
    btn.hidden=!(mode==='miss'||pressed);
    btn.textContent=mode==='miss'?'Try again':'Next';
    box.hidden=!show;
    if (show && !open && !Paper.calm())
      box.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'});
    open=show;
  }
  new MutationObserver(draw).observe(text,{childList:true,characterData:true,subtree:true});
  // next: called when he presses Next or Try again.
  function put(kind,words,next=null) {
    mode=kind; pressed=next;
    if (words!==undefined) text.textContent=words;
    draw();
  }
  const clear=()=>put('','');
  btn.onclick=()=>{
    const go=pressed;
    clear(); go?.();
  };
  const api={ press,snap,place,put,clear,fits:false,busy:()=>false };
  return api;
})();
