// Slice the actual paper at fixed intervals. Each column keeps its neighbours'
// texture coordinates when the strata buckle or the surface slides.
const Blocks=(()=>{
  const {put,pic,bg,set,one,add,tween,run,repeat,teach,button,desk}=YearFive;
  const {bar,hit}=Interior;
  const count=72;
  function height(x){
    return (1-x*x)**2*(.69+.31*Math.cos(11*x));
  }
  function pose(j,slip,t,left=false){
    const x=(j+.5)*2/count-1;
    const side=Math.sign(x),moving=left?-1:1;
    if(slip){
      const bend=t<1?Math.sin(Math.min(1,Math.abs(x)*1.7)*Math.PI/2):1;
      return [0,side*bend*t*14];
    }
    const dx=side===moving?moving*(t<0?-13*t:-15*t*Math.abs(x)):0;
    return [dx,-height(x)*35*Math.max(0,t)];
  }
  // Deeper rock fills the space under the folds.
  const rise=(j,slip,t,left)=>slip?'0%':Math.max(0,-pose(j,slip,t,left)[1])+3+'%';
  function transform(j,slip,t,left){
    const [dx,dy]=pose(j,slip,t,left);
    const narrow=j===count/2-1||j===count-1;
    const slope=slip?0:(pose(j+.5,slip,t,left)[1]-pose(j-.5,slip,t,left)[1])*count/132;
    return 'translate('+dx*count/(narrow?1:1.55)+'%,'+dy+'%) skewY('+Math.atan(slope)+'rad)';
  }
  function block(i=0,slip=false,t=0,left=false){
    const strips=repeat(count,j=>{
      const texture=(k,h)=>'<img class="'+h+'" src="'+Earth.art(k+i)+'" style="left:'+(-100*j/1.55)+'%" alt="">';
      return '<span class="rock-strip" style="left:'+j*100/count+'%;transform:'+transform(j,slip,t,left)+';--rise:'+rise(j,slip,t,left)+'">'+
        texture('strata','wall')+(slip?texture('crossing','across'):'<i class="deeper"></i>')+'</span>';
    });
    return put(strips,75,50,132,100,'rock-block'+(slip?' fault':''));
  }
  function painter(root,slip,left){
    const strips=[...root.querySelectorAll('.rock-strip')];
    return t=>strips.forEach((node,j)=>{
      node.style.transform=transform(j,slip,t,left);
      node.style.setProperty('--rise',rise(j,slip,t,left));
    });
  }
  function handle(left,slip,key=''){
    const x=left?23:127,y=slip?56:68;
    return put('',x,y,16,20,'rock-grip'+(slip?' vertical':''))+(key?button(key,x,y,18,23,'grip-tap'):'');
  }
  const grips=slip=>handle(true,slip)+handle(false,slip);
  async function waves(){
    const rings=add(repeat(3,i=>put('',75,37,16,16,'quake-wave').replace('style="','style="animation-delay:'+i*.38+'s;')));
    await new Promise(r=>setTimeout(r,1800));
    desk.querySelectorAll('.quake-wave').forEach(el=>el.remove());
  }
  async function shake(){
    if(Paper.still())return waves();
    await tween(one('.rock-block'),[0,2,-2,2,-1,1,0].map(x=>({transform:'translateX('+x+'px)'})),900);
  }
  async function move(t=1,slip=false,from=0,left=false,ms=1450){
    const root=one('.rock-block'),paint=painter(root,slip,left);
    if(!slip&&t>0&&!one('.deep-time'))add(bar());
    await run(root.parentElement,ms,v=>paint(from+(t-from)*v),3);
    if(slip&&t===1&&root.isConnected)await shake();
  }
  function path(q,demo){
    const slip=q.stage===59;
    set(block(demo?0:q.style,slip)+grips(slip));
    const handles=desk.querySelectorAll('.rock-grip');
    let left=false,paint=painter(desk,slip,false);
    if(!slip)add(bar());
    return {node:handles[1],point:t=>YearFive.point(slip?[127,56+t*14]:[127-t*18,68]),
      grip(x){
        const r=desk.getBoundingClientRect();
        left=x<r.left+r.width/2;
        this.node=handles[left?0:1];
        paint=painter(desk,slip,left);
      },
      trace(start,dx,dy){
        const value=start.from+(left?-1:1)*(slip?dy/235:-dx/285);
        this.pulling=!slip&&value<0;
        if(this.pulling&&!Paper.still())paint(Math.max(-1,value));
        return value;
      },
      paint(t){
        if(Paper.still()||this.pulling)return;
        paint(slip?t*.96:t);
        handles.forEach((g,i)=>{
          if(slip)g.style.transform='translateY('+(i?1:-1)*t*70+'%)';
          else g.style.transform='translateX('+(i===Number(!left)?(left?1:-1)*t*89:0)+'%)';
        });
      },
      end:async()=>{
        handles.forEach(g=>g.remove());
        if(Paper.still())await move(1,slip,0,left);
        else if(slip){paint(1);await shake();}
      }};
  }
  teach(56,['folded','long','how'],'Push the plates together.','The rock folds up. It makes mountains.',path);
  teach(59,['slipped','stuck','order','most'],'Push until they slip.','They slipped. The ground shook.',path);
  function make(q){
    const root=set(block(q.style)+handle(q.left,false,'push')+handle(!q.left,false,'push'));
    let node=one('.grip-tap'),grip=one('.rock-grip'),paint=painter(root,false,q.left);
    node.previousElementSibling.classList.add('turn-grip');
    let start,amount=0,delta=0,previous=0;
    for(const handle of root.querySelectorAll('.grip-tap')){
      handle.onpointerdown=e=>{
        if(e.button!==0||q.locked)return;
        if(node!==handle){amount=0;grip.style.transform='';}
        previous=amount;
        node=handle;grip=node.previousElementSibling;
        q.left=parseFloat(node.style.left)<50;
        paint=painter(root,false,q.left);
        start=e.clientX;node.setPointerCapture(e.pointerId);
      };
      handle.onpointermove=e=>{
        if(start==null)return;
        delta=(q.left?1:-1)*(e.clientX-start)/(desk.clientWidth*.26);
        amount=Math.max(-1,Math.min(1,previous+delta));
        if(!Paper.still()){
          paint(amount);
          grip.style.transform='translateX('+(q.left?1:-1)*amount*89+'%)';
        }
      };
      // A short drag can be continued. A tap or a push beyond halfway completes.
      handle.onpointerup=()=>{
        if(start==null)return;
        start=null;
        node.dataset.key=amount<=-.5?'pull':'push';
        if(Math.abs(delta)>.06&&Math.abs(amount)<.5){
          node.addEventListener('click',e=>e.stopPropagation(),{once:true});
          node.style.transform=grip.style.transform;
        }
        delta=0;
      };
      handle.onpointercancel=()=>{start=null;amount=delta=0;paint(0);grip.style.transform='';};
    }
    q.reject=async()=>{
      q.locked=true;
      await move(-1,false,amount,q.left,640);
      if(!root.isConnected)return;
      await move(0,false,-1,q.left,650);
      node.dataset.key='push';amount=0;grip.style.transform='';
    };
    q.accept=async()=>{
      q.locked=true;
      root.querySelectorAll('.rock-grip,.grip-tap').forEach(n=>n.remove());
      await move(1,false,amount,q.left);
    };
  }
  function card(i,k){
    if(k==='solid')return pic('material0',75,50,196,196);
    if(k==='high')return bg('fold-range');
    // Centre each shape and fill the card with it.
    const [t,x,y,size]={flat:[0,75,31,1.14],small:[.4,80,38,1.21]}[k]||[1,88,51,1.34];
    return put(block(i,false,t),x,y,150*size,100*size,'rock-close');
  }
  const fossil=()=>pic('fossil',65,23,21,19,'mountain-shell');
  function draw(q){
    const {style:i,kind,id}=q;
    const slip=q.stage===59;
    if(kind==='make')return make(q);
    if(kind==='order')return YearFive.order(q,k=>slip?block(i,true,{straight:0,bent:.84,broken:1}[k]):card(i,k));
    if(kind==='pick'){
      set('');
      YearFive.cards(q,k=>slip?block(q.example?0:(i+q.choices.indexOf(k))%3,true,{straight:0,bent:.87,broken:1}[k]):card(i,k));
    }else if(!slip)set(bg(q.range||'fold-range')+(id==='s56-shell'?fossil():''));
    else if(kind==='word'){
      set(block(i,true,.7));
      YearFive.replay(q,()=>move(1,true,.7));
    }else set(block(i,true,1)+hit('near',[75,36])+hit('halfway',[103,51])+hit('far',[18,20]));
  }
  return {block,grips,painter,move,shake,waves,card,fossil,draw};
})();
