// Measured anticlockwise from the right. Phase zero faces the Sun.
// Keep the map, the UK, the tent and the terminator in separate frames.
const Orbit=(()=>{
  const {put,pic,bg,svg,repeat,button,set,one,add,desk,run,glow,point}=YearFive;
  const deg=Math.PI/180,mod=a=>(a%360+360)%360;
  const polar=([x,y],r,a)=>[x+r*Math.cos(a*deg),y-r*Math.sin(a*deg)];
  const angle=([x,y],[u,v])=>Math.atan2(y-v,u-x)/deg;
  const phases={day:0,high:0,evening:88,night:180,morning:272};
  const stars='<span class="y-stars">'+repeat(56,i=>'<i style="left:'+(i*37.41%99)+'%;top:'+(i*67.23%98)+'%"></i>')+'</span>';
  const paper=html=>set(stars+html,'night-paper');
  const sun=(p,d)=>pic('sun',...p,d,d,'sun-disc');
  function ball(name,p,d,tent=false,pin=true){
    const earth=name==='Earth';
    const img=(key,cls)=>'<img src="'+Earth.art(key)+'" class="'+cls+'" alt="">';
    return put(img(earth?'earth-top':'moon','space-map')+'<span class="planet-shade"></span>'+
      (earth&&pin?img('house-pin','home-pin'):'')+(tent?img('tent-pin','blue-pin'):''),
      ...p,d,d,'planet-ball '+name);
  }
  function pose(node,a,phase=0){
    if(!node)return;
    node.querySelector('.planet-shade').style.rotate=180-a+'deg';
    const t=a+phase;
    node.querySelector('.space-map').style.rotate=270-t-2+'deg';
    function pin(cls,offset,r){
      const img=node.querySelector(cls);
      if(!img)return;
      const [x,y]=polar([50,50],r,t+offset);
      img.style.left=x+'%';img.style.top=y+'%';
    }
    pin('.home-pin',0,30);pin('.blue-pin',171,20);
  }
  function move(node,p){
    node.style.left=p[0]/1.5+'%';node.style.top=p[1]+'%';
  }
  const ring=(p,r)=>put('',...p,2*r,2*r,'orbit-ring');
  function arrow(p,r,start,cls=''){
    const at=a=>polar(p,r,a).join(' ');
    const end=start+65;
    const head=polar(p,r,end);
    const path='<path d="M'+at(start)+' A'+r+' '+r+' 0 0 0 '+at(end)+
      '" stroke="#fff4cd" stroke-width="1.65" stroke-linecap="round" fill="none"/>'+
      '<path d="M-3 -2.6 L2.5 0 L-3 2.6Z" fill="#fff4cd" transform="translate('+head.join(' ')+') rotate('+(-90-end)+')"/>';
    return '<span class="y-fill turn-sign '+cls+'">'+svg(path)+'</span>';
  }
  function ground(hill=false,moon=false){
    return '<span class="y-fill y-ground '+(hill?'hill':'')+'">'+bg('world')+
      '<i class="y-fill ground-dark"></i>'+pic('Sun',50,21,37,37,'ground-sun')+
      (moon?pic('moon',53,16,16,22,'ground-moon'):'')+'</span>';
  }
  function sky(root,t){
    if(!root)return;
    const daylight=Math.cos(deg*t);
    root.querySelector('.ground-dark').style.opacity=Math.max(0,Math.min(.92,.38-daylight*2.1));
    const sun=root.querySelector('.ground-sun');
    const side=Math.sin(deg*t);
    move(sun,[root.querySelector('.ground-moon')?120:75+57*side,39-19*daylight]);
    sun.style.opacity=Math.min(1,Math.max(0,1+daylight*5));
    const moon=root.querySelector('.ground-moon');
    if(moon){
      moon.style.clipPath=daylight>0?'inset(0 0 0 50%)':'';
      moon.style.opacity=daylight>0?.77:1;
    }
  }
  const clock=(x,y,d)=>put('<b></b><span>0</span>',x,y,d,d,'y-clock');
  function tick(root,t){
    const el=root.querySelector('.y-clock');
    if(!el)return;
    el.firstChild.style.rotate=t*720+'deg';
    el.lastChild.textContent=Math.floor(t*24);
    el.style.background=t>.25&&t<.75?'#aeb9d6':'#fff9e8';
  }
  const cover='<span class="y-veil">'+Earth.img('cloud-a')+'</span>';
  async function lift(root){
    const v=root.querySelector('.y-veil');
    if(!v)return;
    await YearFive.tween(v,[{opacity:1},{translate:'0 -90%',opacity:0}],680);
    if(v.parentElement.classList.contains('tent-cover'))v.parentElement.remove();else v.remove();
  }
  function local(q,{split=false,phase=0,window=false,tent=false,hide=false,small=false}={}){
    const a=q.light??180,top=a===90;
    const p=split?[top?111:a===180?117:101,top?62:51]:top?[75,62]:[a===180?94:56,50];
    const d=split?47:top?56:70;
    const s=polar(p,split?37:top?50:72,a);
    const size=split?17:top?22:36;
    const left=split?put(ground(true)+(hide?cover:''),36,50,65,83,'hill-view'):
      window?put(ground(),a===0?128:22,81,30,30,'sky-hole-view'):'';
    const ray=svg([-6,0,6].map(i=>'<path d="M'+polar(s,11,a+180+i).join(' ')+' L'+polar(p,d/2,a-i*3).join(' ')+'" stroke="#ffe296" stroke-width="1.8" opacity=".6"/>').join(''));
    const html=ray+sun(s,size)+ball('Earth',p,d,tent)+arrow(p,d*.61,260)+left;
    const root=small?add(put(stars+html,36,22,63,42,'night-paper spin-pad')):paper(html);
    const earth=root.querySelector('.Earth');
    function paint(t){
      phase=t;pose(earth,a,t);sky(root.querySelector('.y-ground'),t);
      tick(root,mod(t)/360);
    }
    paint(phase);
    function turn(to,ms=1650){
      const from=phase,delta=mod(to-from)||360;
      return run(root,ms,t=>paint(from+t*delta));
    }
    return {root,p,d,a,earth,paint,turn,get phase(){return phase;}};
  }
  // Follow a dial only forwards. The first few degrees past a stop belong to it.
  function dial(table,keys){
    const {root,p,d,a,earth,paint}=table;
    const stops=keys.map(k=>{
      const spot=polar(p,d*.30,a+phases[k]);
      const node=add(button(k,...spot,d*.27,d*.27,'turn-stop'),root);
      return {k,node,t:phases[k]};
    });
    earth.classList.add('spin-pad');
    let drag;
    const pointer=e=>{
      const r=earth.getBoundingClientRect();
      return angle([r.x+r.width/2,r.y+r.height/2],[e.clientX,e.clientY]);
    };
    root.onpointerdown=e=>{
      if(e.button||drag||!e.target.closest('.spin-pad,.turn-stop'))return;
      drag={id:e.pointerId,last:pointer(e),start:table.phase,angle:table.phase,btn:e.target.closest('button')};
      root.setPointerCapture(e.pointerId);
    };
    root.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const now=pointer(e),diff=mod(now-drag.last+180)-180;
      if(Math.abs(diff)<2)return;
      drag.last=now;
      if(diff<0){
        if(!drag.pulsed)glow(root.querySelector('.turn-sign'));
        drag.pulsed=true;return;
      }
      drag.angle+=diff;
      if(!Paper.still())paint(drag.angle);
      drag.moved=true;
    };
    root.onpointercancel=()=>{if(drag)paint(drag.start);drag=null;};
    root.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const {btn,moved,pulsed,angle,start}=drag;drag=null;
      if(!moved){if(!pulsed)btn?.click();return;}
      // A short pull away from the starting stop should advance to the next one.
      const slack=Math.min(12,(angle-start)*.5);
      const distance=t=>mod(t-angle+slack);
      const next=stops.filter(s=>!s.node.disabled).sort((x,y)=>distance(x.t)-distance(y.t))[0];
      if(next){
        if(!Paper.still()&&distance(next.t)<slack)paint(next.t);
        next.node.click();
      }
    };
    // Captured pointerup targets the table. Only explicit stop clicks score.
    return async key=>{
      const end=phases[key],diff=mod(end-table.phase);
      if(diff>.01)await table.turn(end,450+diff*4);
    };
  }
  const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  function strip(weeks=false){
    return '<span class="y-strip '+(weeks?'weeks':'')+'">'+repeat(weeks?28:12,i=>'<i>'+(weeks?'':months[i])+'</i>')+'</span>';
  }
  function fill(root,t){
    const strip=root.querySelector('.y-strip');
    if(strip)[...strip.children].forEach((el,i)=>el.classList.toggle('filled',i<t*strip.children.length));
  }
  function table(mode,a=180,{bars=false,arrows=true,game=false}={}){
    const year=mode==='year',lunar=mode==='month',both=mode==='both';
    const c=[75,bars?45:50],r=year?29:28,m=lunar?33:15,d=year?20:lunar?37:16;
    const s=lunar?(a===90?[18,14]:[a===180?13:137,46]):c;
    const initial=lunar?c:polar(c,r,a+180);
    const ep=[0,0],mp=[0,0];
    const root=paper((!lunar?ring(c,r):'')+sun(s,year?28:lunar?23:19)+
      (!year?ring(initial,m):'')+ball('Earth',initial,d)+(!year?ball('Moon',initial,lunar?13:8):'')+
      (bars?strip(lunar):'')+(game?put(ground(),20,78,34,34,'sky-hole-view'):''));
    root.classList.add('orbit-table');
    const earth=root.querySelector('.Earth'),moon=root.querySelector('.Moon');
    const path=root.querySelectorAll('.orbit-ring');
    const big=mod(a+180+115),little=mod(a+180-35);
    if(arrows&&!lunar){
      add(arrow(c,r,big-32,'annual'),root);
      add(arrow(initial,d/2+3,little-32,'daily'),root);
    }
    let phase=0;
    function paint(turn=0,orbit=0,month=0){
      const p=lunar?c:polar(c,r,a+180+360*orbit);
      const light=angle(p,s);
      ep.splice(0,2,...p);
      move(earth,p);pose(earth,light,turn);phase=turn;
      if(moon){
        const b=polar(p,m,a-90+month*360);
        mp.splice(0,2,...b);
        move(moon,b);pose(moon,angle(b,s));
        move(path[path.length-1],p);
      }
      const sign=root.querySelector('.daily');
      if(sign)sign.style.transform='translate('+((p[0]-initial[0])/1.5)+'%,'+(p[1]-initial[1])+'%)';
      sky(root.querySelector('.y-ground'),turn);
      fill(root,lunar?month:orbit);
    }
    paint();
    const spots={year:polar(c,r,big),day:polar(initial,d/2+3,little),month:mp};
    const route=(key,t)=>key==='year'?polar(c,r,a+180+360*t):key==='month'?polar(initial,m,a-90+360*t):polar(initial,d*.34,a+360*t);
    function action(key,ms=key==='day'?2200:3800){
      const start=phase;
      return run(root,ms,t=>{
        if(key!=='day'&&key in phases)paint(start+(mod(phases[key]-start)||360)*t);
        else if(key==='day')paint(start+t*360);
        else if(key==='month')paint(start,0,t);
        else paint(start+(key==='all'?t*1080:0),t,both?t*3:0);
      },key==='year'||key==='all'||key==='month'?4:1);
    }
    return {root,earth,moon,ep,mp,c,r,m,d,spots,paint,route,action,get phase(){return phase;}};
  }
  function control(table,key,p,size=17){
    const node=add(button(key,...p,size,size,'spin-pad'),table.root);
    let pull;
    node.onpointerdown=e=>{
      if(e.button)return;
      node.setPointerCapture(e.pointerId);
      pull={x:e.clientX,y:e.clientY,id:e.pointerId};
    };
    node.onpointermove=e=>{
      if(pull?.id!==e.pointerId||Math.hypot(e.clientX-pull.x,e.clientY-pull.y)<14)return;
      pull.used=true;
      // Pull a short way, then let the orbit complete on its own.
      pull.id=null;
      node.click();
    };
    node.onclick=e=>{if(e.detail&&pull?.used)e.stopPropagation();};
    node.onpointercancel=()=>{pull=null;};
    return node;
  }
  function follow(node,route,paint,end){
    const at=t=>point(route(t));
    return {node,point:at,paint,end,segments:24,trace(start,dx,dy){
      const last=this.progress||0;
      let best=last,distance=Infinity;
      for(let i=0;i<=24;i++){
        const t=Math.min(1,last+i/120),[x,y]=at(t);
        const d=Math.hypot(x-start.x-dx,y-start.y-dy);
        if(d<distance){best=t;distance=d;}
      }
      return best;
    }};
  }
  return {mod,polar,angle,phases,stars,paper,sun,ball,pose,move,ring,arrow,ground,sky,clock,tick,cover,lift,local,dial,strip,fill,table,control,follow};
})();
