const RiverScene=(()=>{
  const {data,page,at,pct,point,tags}=Rivers;
  const {piece,add,box,one,tween,bg}=WaterArt;
  const lines={
    "40": [
        "A river starts on high land. This is its source.",
        "I let the drop go. It runs downhill.",
        "More water joins. The river gets wider.",
        "The river ends here. This is its mouth.",
        "I eat with my mouth. A river's mouth is where it ends.",
        "I tap the source."
    ],
    "41": [
        "This is a big river.",
        "I follow the small river. It joins the big one.",
        "A small river that joins a bigger one is a tributary.",
        "The sides of a river are its banks.",
        "This bank keeps money. This bank is the side of a river.",
        "I tap the bank."
    ]
};
  function glow(d,cls=''){
    one('.river-glow')?.remove();
    const svg=add(Earth.svg('<path d="'+d+'" class="'+cls+'"/>'));
    svg.classList.add('river-glow');return svg;
  }
  function mark(q,k){
    const [x,y]=data(q)[k];
    glow('M'+(x-50)+' '+y+'a50,50 0 1,0 100,0a50,50 0 1,0 -100,0');
    tags(q,[k]);
  }
  function boat(q){
    const coords=data(q).small.map(p=>pct(point(q,p)));
    const node=add(piece('boat',...coords[0],11,15));
    return Cycle.follow(coords,node,t=>{
      const [x,y]=Cycle.location(coords,t);
      node.style.left=x+'%';node.style.top=y+'%';
    });
  }
  function launch(q,demo){
    const source=at(q,'source');
    const path=[[51,23],source];
    const node=add(Cycle.drop(...path[0]));
    add(box('',...source,10,15,'sky-hole'));
    const p=Cycle.follow(path,node,t=>{
      const [x,y]=Cycle.location(path,t);
      node.style.left=x+'%';node.style.top=y+'%';
    });
    delete p.trace;
    if(!demo)p.next='release';
    return p;
  }
  function prepare(kind,q,demo){
    // A one-name card may use Home, which has no tributary.
    if(kind==='stream'&&!data(q).small)q={...q,place:'waters',flip:false};
    if(kind==='release'){
      const node=one('.hero-drop');
      return {node,point:()=>point(q,data(q).source),trace:()=>1,paint(){},end:()=>flow(q,0,1)};
    }
    page(q);
    if(kind==='stream')return boat(q);
    return launch(q,demo);
  }
  async function flow(q,a,b){
    one('.sky-hole')?.remove();
    const route=data(q).line.map(p=>pct(point(q,p)));
    const node=one('.hero-drop'),sheet=one('.wb');
    sheet.append(node);
    sheet.style.scale='';
    sheet.firstChild.style.scale=q.flip?'-1 1':'';
    await Cycle.run({paint(t){
      const progress=a+t*(b-a),[x,y]=Cycle.location(route,progress);
      node.style.left=x+'%';node.style.top=y+'%';
      const z=Paper.still()?0:.88*Math.sin(Math.PI*progress);
      sheet.style.transform='translate('+((50-x)*z)+'%,'+((50-y)*z)+'%) scale('+(1+z)+')';
    }},(b-a)*6900);
  }
  function compare(q,k,icon){
    const [x,y]=at(q,k);
    page(q);
    const crop=box(bg(q.place),50,50,450,450);
    add(box(piece(icon,50,50,82,77),25,50,43,53,'river-twin')+
      box(crop,75,50,43,53,'river-twin'));
    const land=one('.river-twin .wa:not(.cut)');
    land.style.left=50+(50-x)*4.5+'%';land.style.top=50+(50-y)*4.5+'%';
  }
  async function start(q,i,s){
    if(i===1)mark(q,'source');
    if(i===2){await Hands.demo(s,'springDrop',q);await flow(q,0,.31);}
    if(i===3){
      const streams=add(Earth.svg('<path class="path" style="stroke:#55b6de" d="M542 581Q510 652 551 678M749 636Q689 681 713 750"/>'));
      await tween(streams,[{opacity:0},{opacity:1}],500);
      one('.wb').append(streams);await flow(q,.31,1);
    }
    if(i===4)mark(q,'mouth');
    if(i===5)compare(q,'mouth','lips');
    if(i===6){Rivers.draw(q);await s.tap(Field.el('source'));}
  }
  async function parts(q,i,s){
    const r=data(q);
    if(i===1)glow('M'+r.line.join(' L'));
    if(i===2){await Hands.demo(s,'stream',q);tags(q,['tributary']);}
    if(i===3)glow(r.branch,'branch');
    if(i===4){
      page(q);
      const edge=glow(r.banks,'banks');
      await tween(edge,[{translate:'0 0'},{translate:'0 -6px'},{translate:'0 0'}],1400);
      tags(q,['bank']);
    }
    if(i===5)compare(q,'bank','bank-building');
    if(i===6){
      Rivers.draw(q);
      const dot=add(box('',...at(q,'bank'),2,3));await s.tap(dot);
    }
  }
  Field.scenes[40]={lines,setup:page,act:start};
  Field.scenes[41]={lines,setup:page,act:parts};
  return {prepare,compare};
})();
