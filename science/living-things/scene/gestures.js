// Points and handles stay attached in picture coordinates while the camera moves.
LivingScene.gestures = function({w,c,pic,add}) {
  const {clamp,frame,tween} = w;
  const marks = new Map();
  function mark(name,where,style = '') {
    const el = add(pic,'joint '+style,'button');
    el.setAttribute('aria-label',name);
    marks.set(el,where); layout();
    return el;
  }
  function layout() {
    for (const [el,where] of marks) {
      const p = where();
      el.style.left = p.x+'px'; el.style.top = p.y+'px';
    }
  }
  function remove(el) { marks.delete(el); el.remove(); }
  // The hand moves the real piece out and back. A child can take over at any time.
  function cue(word,from,to,preview,offset = [77,0]) {
    const tag = mark(word,() => {
      const p = from();
      const x = clamp(p.x+offset[0],49,pic.clientWidth-49), y = clamp(p.y+offset[1],25,pic.clientHeight-25);
      return {x,y};
    },'flip-tag paper-cue');
    tag.innerHTML = '<b>'+word+'</b><i></i>';
    const update = marks.get(tag);
    marks.set(tag,() => {
      const a = from(), b = to();
      tag.style.setProperty('--direction',Math.atan2(b.y-a.y,b.x-a.x)+'rad');
      return update();
    });
    const hand = add(document.body,'scene-hand','img');
    hand.alt = ''; hand.src = '../kit/art/turn/hand.webp';
    function finish() {
      if (!hand.isConnected) return;
      hand.remove(); preview(0);
    }
    tween(1.65,k => {
      if (!hand.isConnected) return;
      preview(Math.sin(Math.PI*k)**2);
      const a = c.inPage(from());
      hand.style.left = a.x-28+'px'; hand.style.top = a.y-8+'px';
    },t=>t).then(finish);
    return {tag,finish,clear(){finish(); remove(tag);}};
  }
  function clear() {
    c.quiet(); for (const el of marks.keys()) remove(el);
    if (frame.layout === layout) frame.layout = null;
    pic.onpointerdown = pic.onpointermove = pic.onpointerup = pic.onpointercancel = null;
  }
  frame.layout = layout;
  return {mark,cue,remove,clear};
};
