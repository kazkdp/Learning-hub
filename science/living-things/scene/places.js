// The ground at the pond is y=114. Keep camera coordinates for the handles,
// the printed covers and the animals themselves in the same space.
LivingScene.places = (() => {
  const A = LivingScene.animals;
  function art() {
    const files = {hedgerow:'scene/hedgerow.svg',bank:'scene/bank.svg',screen:'scene/screen.svg'};
    for (const key of ['sea-band','shore-sand','surf','sky']) files['view-'+key]='scene/'+key+'.svg';
    for (const [animal,list] of Object.entries(A.pieces))
      for (const part of list.split(' ')) files[animal+'-'+part] = A.file(animal,part);
    for (const id of ['branch','pool','bush','torch','wrack','stones','fence']) files[id] = 'scene/'+id+'.webp';
    for (const id of ['bee','berry','leaf','lizard','pigeon','grass','sand','sea','flower','sunflower','ladybird','seaweed']) files[id] = 'reception/'+id+'.webp';
    for (const id of ['squirrel','hen','oak','greenTree','hedgehog','soil']) files[id]='plants/'+id+'.webp';
    files.earth=files.soil; delete files.soil;
    return files;
  }
  function garden(draw) {
    draw('hedgerow',0,-167,1100,{ay:0,sy:1.5});
    draw('bank',0,-35,1100,{ay:0});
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
    garden(draw);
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

// The same two rectangles position the paintings and their drop targets.
LivingScene.windows = (() => {
  const A=LivingScene.animals;
  const frame=i=>({x:i?161:-161,y:0,width:309,height:410,scale:.76});
  const box=(_,i)=>frame(i);
  function weed(draw,x,y,scale,t,sway=0) {
    for (let i=0;i<8;i++) {
      const side=i%2?1:-1, row=Math.floor(i/2);
      const wave=Math.sin(t*1.9+i*.8);
      draw('wrack',x+side*(row*6-16)*scale,y-(11+row*14+sway*9)*scale,
        (130-row*13)*scale,{sx:side,ax:.09,ay:.57,rot:side*(.2-row*.19+.08*wave+.28*sway),sy:1.94});
    }
  }
  function ground(ctx,draw,name,r,t,s) {
    const {width:W,height:H,scale:k}=r;
    const layer=(id,y,margin,h,ratio=1,drift=0)=>{
      const width=Math.max(W+margin*660+120,705);
      draw('view-'+id,drift,y*H,width,{ay:0,sy:h*H/(width*ratio)});
    };
    layer('sky',-.55,.04,1.15,.633);
    const sunX=-W*.34, sunY=-H*.354;
    const sunScale=Math.min(k,H/425);
    const pulse=name=>s.pulse?.name===name?s.pulse.k:0;
    draw('rays',sunX,sunY,(102+33*pulse('Sun'))*sunScale,{rot:t*.05}); draw('sun',sunX,sunY,(70+17*pulse('Sun'))*sunScale);
    if (name==='seashore') {
      layer('sea-band',-.228,.15,.5,.254);
      layer('shore-sand',-.09-.066*pulse('sand'),.59,.64,.254);
      // A thin leading edge runs further up the sand than the following swell.
      const phase=t*1.48+((s.surge||0)+pulse('sea'))*1.5;
      layer('surf',-.158+.023*Math.sin(phase-.92),.24,.27,.147,12*Math.cos(phase));
      layer('surf',-.111+.034*Math.sin(phase),.39,.313,.147,16*Math.cos(phase+.55));
      if (s.other) {
        draw('stones',W*.4,-.048*H,177*k,{ay:.82});
        draw('stones',-W*.45,H*.4,159*k,{ay:.68});
      }
    } else {
      const wood=name==='wood';
      draw('hedgerow',0,-.37*H,1050,{ay:0,sy:H/340});
      if (wood) for (let i=-2;i<=2;i++)
        draw(i%2?'oak':'greenTree',i*W/4,-.01*H,H*(.39+.07*Math.cos(i*4)),{ay:1});
      if (s.other && name==='garden') {
        draw('fence',-W*.19,.048*H,W*.74,{ay:1});
        draw('oak',W*.33,.095*H,H*.54,{ay:1});
      }
      draw('bank',0,-H*.06,1180,{ay:0,sy:H/478});
      if (name==='pond') draw('pool',0,H*(.219-.04*pulse('water')),W*1.11,{sy:1.67,ay:.46});
      else {
        draw('grass',-W*.45,H*.42,94*k,{ay:1});
        draw('grass',W*.47,H*.43,116*k,{ay:1});
      }
    }
  }
  function item(ctx,draw,a,t) {
    if (a.name==='seaweed') weed(draw,a.x,a.y,a.size,t,a.sway);
    else if (a.name==='ladybird') LivingScene.drawLady(ctx,draw,{angle:1.12,stride:a.stride,wings:0},{x:a.x,y:a.y-44*a.size},79*a.size);
    else if (['bee','leaf','flower','sunflower','rock','grass','acorn','soil'].includes(a.name)) {
      const width={bee:112,leaf:130,flower:96,sunflower:154,rock:158,grass:80,acorn:78,soil:221}[a.name];
      draw(({rock:'stones',soil:'earth'})[a.name]||a.name,a.x,a.y,width*a.size,{ay:1,rot:a.wiggle*.12});
    } else A.paint(ctx,draw,a,t);
  }
  function landscape(ctx,draw,s,t,width,height) {
    const {views}=s;
    function windowAt(name,r) {
      const {x,y,width:W,height:H,scale:k}=r;
      ctx.save(); ctx.translate(x,y);
      ctx.beginPath(); ctx.roundRect(-W/2,-H/2,W,H,18); ctx.clip();
      ground(ctx,draw,name,r,t,s);
      if(s.lightPlace===name&&s.glow){
        ctx.fillStyle='rgba(255,235,106,'+s.glow*.27+')';ctx.fillRect(-W/2,-H/2,W,H);
      }
      ctx.scale(k,k);
      for (const a of s.cast) if (name===a.home) {
        ctx.save(); ctx.translate((a.u||0)*W/k,(a.v||0)*H/k);
        if (a.name==='soil' && s.pulse) ctx.translate(0,-26*s.pulse.k);
        item(ctx,draw,a,t); ctx.restore();
      }
      ctx.restore();
    }
    ctx.fillStyle='#fff5d6';ctx.fillRect(-width/2,-height/2,width,height);
    views.forEach((name,i)=>windowAt(name,frame(i)));
  }
  function picture(views,cast,props={}) {
    return LivingScene.places.scene(cast,{outside:landscape,views,...props});
  }
  function set(api,views,cast=[],props={}) {
    return LivingScene.places.start(api,cast,picture(views,cast,props));
  }
  function resident(name,home,u,v,size=1) { return {...A.animal(name,0,0,size),home,u,v}; }
  return {box,resident,picture,set};
})();
