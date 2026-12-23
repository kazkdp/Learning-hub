const Rivers=(()=>{
  const {add,el,spot,lessons}=Field;
  const {set,one,box,piece}=WaterArt,put=WaterArt.add;
  const parts=['source','mouth','tributary','bank'];
  const tips=['It is where the river starts.','It is where the river ends.','It joins a bigger river.','It is the side of the river.'];
  add(40,'mouth',1,'find','mouth','Tap the mouth of the river.','It is where the river ends.','Yes! The mouth.','source halfway');
  add(40,'source',1,'find','source','Tap the source.','It is on high land.','Yes! The source.','mouth halfway');
  add(40,'way',2,'back','downhill','Which way does the water go?', "Water can't climb.",'Yes! Water runs downhill.','uphill');
  add(40,'where',2,'word','on high land','Where does a river start?','Think of the source.','Yes! On high land.',['in the sea','on the beach']);
  add(40,'word',3,'word','source','Where a river starts. What is it called?','It is on high land.','Yes! The source.','mouth coast');
  add(41,'tributary',1,'find','tributary','Tap the tributary.','It is small. It joins the big river.','Yes! The tributary.','river sea');
  add(41,'bank',1,'find','bank','Tap the bank.','It is the side of the river.','Yes! The bank.','water hill');
  add(41,'label',2,'label','source','What is this called?',tips[0],'Yes! The source.',parts.slice(1));
  add(41,'all',3,'label','source','Put the names on the river.',tips[0],'Yes! You named the river.',parts.slice(1));
  function vary(q,shuffle,count){
    if(q.example)q.yes=q.stage===40?'Yes! The river starts here.':'Yes! The side of the river.';
    if(q.id==='s40-word'&&count%2)Object.assign(q,{answer:'mouth',line:'Where a river ends. What is it called?',
      tip:'It is often at the sea.',yes:'Yes! The mouth.',others:['source','coast']});
    if(q.id==='s41-label'){
      const i=count%4;q.answer=parts[i];q.tip=tips[i];q.others=parts.filter(k=>k!==q.answer);
      q.yes='Yes! The '+q.answer+'.';
    }
  }
  function deal(q){
    if(q.kind==='word')return;
    if(q.example){q.place=q.stage===40?'world':'waters';Water.save().cursors.lastRiver=Object.keys(Worlds.rivers).indexOf(q.place);return;}
    const branch=q.stage===41&&(q.id!=='s41-label'||parts.indexOf(q.answer)>1);
    const list=branch?'branches':'rivers',c=Water.save().cursors;
    const names=Object.keys(Worlds.rivers);
    q.place=Water.take(list);
    if(q.place===names[c.lastRiver])q.place=Water.take(list);
    // Alternate direction on each use of this picture, including after reload.
    const key='flip-'+q.place;
    q.flip=!!((c[key]||0)%2);c[key]=(c[key]||0)+1;
    c.lastRiver=names.indexOf(q.place);
  }
  const data=q=>Worlds.rivers[q.place];
  const point=(q,p)=>Worlds.point(p,q.flip);
  const pct=([x,y])=>[x/15.36,y/10.24];
  const at=(q,k)=>pct(point(q,data(q)[k]));
  function page(q){
    const sheet=set(q.place);sheet.style.scale=q.flip?'-1 1':'';
  }
  function spots(q){
    put(q.choices.map(k=>spot(k,at(q,k),'hit ring river-spot')).join(''));
  }
  function find(q){
    const r=data(q),bank=q.answer==='bank';
    const area=(key,d,cls='')=>'<path class="'+cls+'" d="'+d+'" '+(q.choices.includes(key)?
      'data-key="'+key+'" role="button" aria-label="'+key+'" tabindex="0"':'')+'/>';
    const svg=put(Earth.svg(bank?
      area('hill',r.hill)+area('bank',r.banks,'banks')+area('water',r.water,'water-mask'):
      area('sea',r.sea)+area('river',r.water)+area('tributary',r.branch,'small-water')));
    svg.classList.add('river-map');
    if(q.flip)svg.style.scale='-1 1';
  }
  function way(q){
    const r=data(q);
    const [a,b]=[point(q,r.high),point(q,r.source)];
    const [x,y]=pct(a.map((v,i)=>(v+b[i])/2));
    put(spot('uphill',pct(a),'hit ring river-spot')+spot('downhill',pct(b),'hit ring river-spot'));
    const token=put(box('<span>'+piece('drop',50,50,100,100)+'</span>',x,y,11,16,'loose hill-drop'));
    q.drop=Experiments.dropOnRing;
    q.reject=async(k,copy,c)=>{
      const src=token.firstChild;
      copy||=c.lift(src);src.style.visibility='hidden';
      await Boards.back(copy,src);src.style.visibility='';
    };
    q.accept=async(k,copy,c)=>{
      await Boards.carry(token.firstChild,el(k),copy,null,c.lift);
      put(Cycle.drop(...pct(b)));
    };
  }
  function tags(q,keys,empty=[]){
    one('.labels')?.remove();
    const size=Math.min(64,Math.max(45,16*1536/Field.$('frame').clientWidth));
    const svg=put(Earth.svg(keys.map(k=>Paper.label({id:k,word:empty.includes(k)?'':k,
      pin:point(q,data(q)[k]),at:point(q,data(q).at[k]),size,width:Paper.widest(parts,size),state:empty.includes(k)?'is-empty':''})).join('')));
    svg.classList.add('labels');
    svg.prepend(...svg.querySelectorAll('.pp-thread'));
    if(q.sequence)for(const node of svg.querySelectorAll('.is-empty .pp-tag')){
      node.dataset.key='slot-'+node.parentNode.dataset.id;
      node.setAttribute('tabindex','0');node.setAttribute('role','button');
    }
  }
  function labels(q){
    const all=q.id==='s41-all',keys=all?parts:[q.answer];
    if(all)q.sequence=parts.slice();
    tags(q,keys,keys);
    const goal=k=>one('[data-id="'+k+'"] .pp-tag');
    if(all){
      // A tap can start on either half of a pair. Only the completed
      // pair goes to the tap guard. A drag selects both together.
      const misses=new Map();
      q.pair=(item,key,copy)=>{
        if(copy){q.name=key;q.slot=copy.slot;}
        else if(key.startsWith('slot-'))q.slot=key.slice(5);
        else q.name=key;
        for(const b of document.querySelectorAll('main .pairing'))b.classList.remove('pairing');
        if(!q.name||!q.slot){
          (q.slot?goal(q.slot):el(q.name)).classList.add('pairing');
          return;
        }
        const name=q.name;
        q.answer=q.slot;q.right=[q.slot];q.name=q.slot=null;
        q.tip=tips[parts.indexOf(q.answer)];
        if(!misses.has(q.answer))misses.set(q.answer,new Set());
        item.missed=misses.get(q.answer);
        return name;
      };
      q.drop=(btn,copy,e,choose)=>{
        const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pp-tag[data-key]');
        if(!slot)return Boards.back(copy,btn.firstChild);
        copy.slot=slot.dataset.key.slice(5);
        choose(btn.dataset.key,copy);
      };
      q.reject=async(k,copy,c)=>{
        const src=el(k).firstChild;
        copy||=c.lift(src);
        await Paper.glide(copy,goal(q.answer));await Boards.back(copy,src);
      };
    }
    q.accept=async(k,copy,c)=>{
      const btn=el(k),src=btn.firstChild;
      copy||=c.lift(src);src.style.visibility='hidden';
      await Paper.glide(copy,goal(k));copy.remove();
      if(!c.active())return;
      btn.disabled=true;btn.style.visibility='hidden';
      if(all){
        q.sequence=q.sequence.filter(x=>x!==k);
        q.choices=q.choices.filter(x=>x!==k);
        for(const key of q.choices)el(key).classList.remove('is-hint');
      }
      tags(q,keys,q.sequence||[]);
      if(q.sequence?.length){
        q.answer=q.sequence[0];q.right=[q.answer];return true;
      }
    };
  }
  function draw(q){
    page(q);
    if(q.kind==='find')return q.stage===40?spots(q):find(q);
    if(q.kind==='back')return way(q);
    if(q.kind==='label')labels(q);
  }
  lessons[40]=lessons[41]={vary,deal,draw};
  return {page,pct,point,data,at,tags,draw};
})();
