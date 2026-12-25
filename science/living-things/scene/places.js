// The ground at the pond is y=114. Keep camera coordinates for the handles,
// the printed covers and the animals themselves in the same space.
LivingScene.places = (() => {
  const A = LivingScene.animals;
  function art() {
    const files = {hedgerow:'scene/hedgerow.svg',bank:'scene/bank.svg',screen:'scene/screen.svg'};
    for (const key of ['sea-band','shore-sand','surf','sky']) files['view-'+key]='scene/'+key+'.svg';
    for (const [animal,list] of Object.entries(A.pieces))
      for (const part of list.split(' ')) files[animal+'-'+part] = 'scene/'+animal+'-'+part+'.webp';
    for (const id of ['branch','pool','bush','torch','wrack','stones','fence']) files[id] = 'scene/'+id+'.webp';
    for (const id of ['berry','leaf','lizard','pigeon','grass','sand','sea','flower','sunflower','ladybird','seaweed']) files[id] = 'reception/'+id+'.webp';
    for (const id of ['squirrel','hen','oak','greenTree','hedgehog','soil']) files[id]='plants/'+id+'.webp';
    files.earth=files.soil; delete files.soil;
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

// The same landscape fills a page or a pair of smaller windows. Each plane
// has its own travel. The hit areas use the very same window rectangles.
LivingScene.windows = (() => {
  const A=LivingScene.animals;
  function frame(index,count,phone) {
    if (count===1) return {x:0,y:0,width:636,height:420,scale:1};
    return phone?{x:0,y:index?108:-108,width:628,height:200,scale:.74}:
      {x:index?161:-161,y:0,width:309,height:410,scale:.76};
  }
  const box=(api,i)=>frame(i,api.w.S.views.length,api.w.width<500);
  function weed(draw,x,y,scale,t,raised=0) {
    for (let i=0;i<8;i++) {
      const side=i%2?1:-1, row=Math.floor(i/2);
      const wave=Math.sin(t*1.9+i*.8);
      draw('wrack',x+side*(row*6-16)*scale,y-(11+row*14+raised*89)*scale,
        (130-row*13)*scale,{sx:side,ax:.09,ay:.57,rot:side*(.2-row*.19+.08*wave+.34*raised),sy:1.94});
    }
  }
  function ground(ctx,draw,name,r,pan,t,s) {
    const {width:W,height:H,scale:k}=r;
    const layer=(id,y,speed,h,ratio=1,drift=0)=>{
      const width=Math.max(W+Math.abs(speed)*660+120,705);
      draw('view-'+id,-pan*speed+drift,y*H,width,{ay:0,sy:h*H/(width*ratio)});
    };
    layer('sky',-.55,.04,1.15,.633);
    const sunX=-W*.34-pan*.085, sunY=-H*.354;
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
        draw('stones',W*.4-pan*.6,-.048*H,177*k,{ay:.82});
        draw('stones',-W*.45-pan*.91,H*.4,159*k,{ay:.68});
      }
      if (s.coast) draw('stones',W*.44-pan*.95,H*.37,114*k);
    } else {
      const wood=name==='wood';
      draw('hedgerow',-pan*.23,-.37*H,1050,{ay:0,sy:H/340});
      if (wood) for (let i=-2;i<=2;i++)
        draw(i%2?'oak':'greenTree',i*W/4-pan*.38,-.01*H,H*(.39+.07*Math.cos(i*4)),{ay:1});
      if (s.other && name==='garden') {
        draw('fence',-W*.19-pan*.51,.048*H,W*.74,{ay:1});
        draw('oak',W*.33-pan*.48,.095*H,H*.54,{ay:1});
      }
      draw('bank',-pan*.65,-H*.06,1180,{ay:0,sy:H/478});
      if (name==='pond') draw('pool',-pan*.72,H*(.219-.04*pulse('water')),W*1.11,{sy:1.67,ay:.46});
      else {
        draw('grass',-W*.45-pan*.92,H*.42,94*k,{ay:1});
        draw('grass',W*.47-pan*.95,H*.43,116*k,{ay:1});
      }
    }
  }
  function item(ctx,draw,a,t) {
    if (a.name==='seaweed') weed(draw,a.x,a.y,a.size,t,a.raised);
    else if (a.name==='ladybird') LivingScene.drawLady(ctx,draw,{angle:1.12,stride:a.stride,wings:0},{x:a.x,y:a.y-44*a.size},79*a.size);
    else if (['flower','sunflower','rock','grass','acorn','soil'].includes(a.name)) {
      const width={flower:96,sunflower:154,rock:158,grass:80,acorn:78,soil:221}[a.name];
      draw(({rock:'stones',soil:'earth'})[a.name]||a.name,a.x,a.y,width*a.size,{ay:1,rot:a.wiggle*.12});
    } else A.paint(ctx,draw,a,t);
  }
  function landscape(ctx,draw,s,t,width,height) {
    const {views}=s, phone=s.stacked;
    function windowAt(name,i,r,pan) {
      const {x,y,width:W,height:H,scale:k}=r;
      ctx.save(); ctx.translate(x,y);
      ctx.beginPath(); ctx.roundRect(-W/2,-H/2,W,H,views.length===1?0:18); ctx.clip();
      ground(ctx,draw,name,r,pan,t,s);
      ctx.scale(k,k);
      for (const a of s.cast) if (name===a.home) {
        ctx.save(); ctx.translate((a.u||0)*W/k-pan*(a.depth??1),(a.v||0)*H/k);
        if (a.name==='soil' && s.pulse) ctx.translate(0,-26*s.pulse.k);
        item(ctx,draw,a,t); ctx.restore();
      }
      ctx.restore();
    }
    if (views.length>1) { ctx.fillStyle='#fff5d6'; ctx.fillRect(-width/2,-height/2,width,height); }
    const full={x:0,y:0,width,height,scale:1};
    if (s.doors!=null) {
      if (s.doors>0) windowAt('seashore',0,full,s.coastPan||0);
      for (const d of [-1,1]) {
        if (s.doors>=1) break;
        ctx.save(); ctx.translate(d*width/2,0); ctx.scale(Math.cos(s.doors*Math.PI/2),1); ctx.translate(-d*width/2,0);
        ctx.beginPath(); ctx.rect(d<0?-width/2:0,-height/2,width/2,height); ctx.clip();
        windowAt('garden',0,full,s.pan);
        ctx.fillStyle='#fff0c0'; ctx.fillRect(-4,-height/2,8,height);
        ctx.restore();
      }
    } else views.forEach((name,i)=>windowAt(name,i,views.length===1?full:frame(i,views.length,phone),s.pan||0));
  }
  function picture(views,cast,props={}) {
    return LivingScene.places.scene(cast,{outside:landscape,views,pan:0,...props});
  }
  function set(api,views,cast=[],props={}) {
    const s=LivingScene.places.start(api,cast,picture(views,cast,props));
    Object.defineProperty(s,'stacked',{configurable:true,enumerable:true,get:()=>api.w.width<500});
    return s;
  }
  function resident(name,home,u,v,size=1) { return {...A.animal(name,0,0,size),home,u,v}; }
  return {box,weed,item,resident,picture,set};
})();
