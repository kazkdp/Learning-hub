// The ground at the pond is y=114. Keep camera coordinates for the handles,
// the printed covers and the animals themselves in the same space.
LivingScene.places = (() => {
  const A = LivingScene.animals;
  function art() {
    const files = {hedgerow:'scene/hedgerow.svg',bank:'scene/bank.svg',screen:'scene/screen.svg'};
    for (const [animal,list] of Object.entries(A.pieces))
      for (const part of list.split(' ')) files[animal+'-'+part] = 'scene/'+animal+'-'+part+'.webp';
    for (const id of ['branch','pool','bush','torch']) files[id] = 'scene/'+id+'.webp';
    for (const id of ['berry','leaf','lizard','pigeon']) files[id] = 'reception/'+id+'.webp';
    for (const id of ['squirrel','hen']) files[id]='plants/'+id+'.webp';
    return files;
  }
  function garden(draw,pan=0) {
    draw('hedgerow',-pan*.22,-167,1100,{ay:0,sy:1.5});
    draw('bank',-pan*.54,-35,1100,{ay:0});
  }
  function trail(ctx,left,right,y) {
    ctx.lineCap = 'round';
    for (const [color,dy,line] of [['#728f83',3,10],['#d3e3db',0,10],['#fffbea',-2,2]]) {
      ctx.beginPath(); ctx.moveTo(left,y+dy);
      ctx.bezierCurveTo(left+30,y-4+dy,right-23,y+6+dy,right,y+dy);
      ctx.strokeStyle = color; ctx.lineWidth = line; ctx.stroke();
    }
  }
  function meadow(ctx,draw,s,time,width,height) {
    if (s.light?.lift===0) { s.front(ctx,draw,time,width,height); return; }
    garden(draw,s.pan);
    if (s.pool) draw('pool',s.poolX||0,s.poolY||106,s.pool,{sy:1.06});
    if (s.branch) draw('branch',100,-25,550,{ax:0,ay:.66});
    if (s.berry) draw('berry',245,-66,47);
    if (s.leaf) draw('leaf',208,129,116,{rot:.48});
    if (s.silver!=null) trail(ctx,-245,s.silver,s.trailY||124);
    s.behind?.(ctx,draw,time,width,height);
    for (const a of s.cast) A.paint(ctx,draw,a,time);
    s.front?.(ctx,draw,time,width,height);
  }
  function scene(cast=[],props={}) {
    return {outside:meadow,sun:0,night:0,y:0,span:420,wide:636,time:0,cast,...props};
  }
  function start({w},cast,props) {
    const s = Object.assign(w.S,scene(cast,props));
    w.look(s.y,s.wide,s.span); w.moveCam(0,true); return s;
  }
  return {art,start,scene,meadow,garden,trail};
})();
