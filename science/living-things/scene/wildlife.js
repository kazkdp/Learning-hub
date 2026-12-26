// Shared field work. Keep the demonstration hand on a spare tag in the sky.
LivingScene.wild=(()=>{
  const A=LivingScene.animals,L=LivingScene.glass;
  function cue(api,word){
    const el=LivingScene.field(api).cue(word);el.style.left=api.w.S.cueLeft||'78%';return el;
  }
  function targets(api,rows,style){
    // A cream card already shows its edges. Keep its hit area (or the
    // dashed ring around a place) with the picture when the tablet turns.
    const group=LivingScene.field(api).targets(rows,style==='card'?'':'ring');
    if(style)fit(api,[],group.spots);
    return group;
  }
  async function touch(api,q,result,rows,style){
    const {spots,clear}=targets(api,rows,style),help=cue(api,'tap');
    const items=spots.map(el=>{
      el.dataset.item=el.dataset.part;
      const t={name:el.dataset.part,el};el.onclick=()=>t.tap();return t;
    });
    const a=await api.choose(items,q,result);
    clear();help.remove();return a.name;
  }
  async function findAll(api,q,result,spots,belongs,selected){
    // A shared answer lets him pick the group in any order. The guard still
    // sees the individual position of every tap.
    const items=spots.map(el=>{
      const key=el.dataset.item=el.dataset.part;
      const t={el,key,name:belongs(key)?q.choices[0]:key};
      el.onclick=()=>t.tap();return t;
    });
    while(selected.size<q.choices.filter(belongs).length){
      const t=await api.choose(items.filter(v=>!v.locked),q,{
        ...result,allow:item=>result.allow({name:item.key}),get misses(){return result.misses;}
      });
      t.el.disabled=true;selected.add(t.key);
    }
  }
  function print(api,name,size,paint,action){
    const t=api.c.thing(name,size,size,'',{action});
    const canvas=api.add(t.el,'field-print','canvas');
    canvas.width=canvas.height=320;
    const g=canvas.getContext('2d');g.translate(160,160);
    paint(g,api.w.stamp(g),name);return t;
  }
  function size(api,count){
    const {tray}=api;
    const cols=count>3?Math.ceil(count/2):count;
    return Math.min(146,(tray.clientWidth-35)/cols-16,(tray.clientHeight-25)/Math.ceil(count/cols)-34);
  }
  // Keep tray homes, floating buttons and their drop areas in the same
  // coordinate system across a rotation (the buttons live outside the tray).
  function fit(api,items,spots){
    const {w}=api,layout=w.frame.layout,base=w.cam.s;
    const sizes=spots.map(el=>[parseFloat(el.style.width),parseFloat(el.style.height)]);
    let scale;
    w.frame.layout=()=>{
      layout?.();
      if(scale===w.cam.s)return;
      scale=w.cam.s;
      const side=items.length&&size(api,items.length);
      for(const t of items){
        t.w=t.h=side;
        for(const el of [t.el,t.home])el.style.width=el.style.height=side+'px';
      }
      spots.forEach((el,i)=>{
        el.style.width=sizes[i][0]*scale/base+'px';
        el.style.height=sizes[i][1]*scale/base+'px';
      });
    };
  }
  async function words(api,q,result){
    const help=cue(api,'tap');
    const items=q.order.map(name=>api.c.thing(name,155,54,name,{tag:true,action:'tap'}));
    await api.choose(items,q,result);help.remove();api.c.clearTray();
  }
  function labels(api,q,result,tags){
    const filtered=Object.fromEntries(q.order.map(n=>[n,tags[n]]));
    const hand=cue(api,'drag');hand.style.left='8%';
    return LivingScene.labels(api,q,result,filtered).then(()=>{hand.remove();return api.w.wait(.68);});
  }
  function close(g,draw,key,x,y,r,t){
    L.closeup(g,draw,key,x,y,r,t);draw('porthole',x,y,r*2.34);
  }
  async function compare(api,q,result,keys){
    const rows=q.order.map((n,i)=>[n,i?144:-144,16,214,214]);
    api.w.S.overlay=(g,draw,t)=>{
      for(const [n,x,y] of rows)close(g,draw,keys[n],x,y,90,t);
    };
    await touch(api,q,result,rows);
    const x=rows.find(r=>r[0]===q.choices[0])[1];
    await api.w.tween(.74,k=>api.w.S.overlay=(g,d,t)=>close(g,d,keys[q.choices[0]],x*(1-k),16,90+k*36,t));
  }
  function row(names,y=37,width=596){
    const span=width/names.length;
    return names.map((name,i)=>[name,(i-(names.length-1)/2)*span,y,span-14,155]);
  }
  // The paper and its touch area use the same edges, even after a shuffle.
  function cards(g,rows){
    for(const [,x,y,b,h] of rows){
      const paper=g.createLinearGradient(0,y-h/2,0,y+h/2);
      paper.addColorStop(0,'#fffdf1');paper.addColorStop(1,'#fff3cf');
      for(const [dy,colour] of [[6,'#412c1633'],[3,'#d9bc86'],[0,paper]]){
        g.fillStyle=colour;g.beginPath();g.roundRect(x-b/2,y-h/2+dy,b,h,22);g.fill();
      }
    }
  }
  function centred(n,x,y,scale){
    const h={heron:119,duck:66,robin:82,pigeon:74,fish:40,trout:40,goldfish:44,tortoise:53,
      penguin:35,swan:78,snail:51,frog:65,newt:48};
    // The snail's shell is set behind its foot, so centre the whole silhouette.
    if(n==='snail'){scale*=.86;x+=12;}
    return A.animal(n,x,y+(h[n]??50)*scale,scale);
  }
  function creature(g,d,n,x,y,scale,t){
    A.paint(g,d,centred(n,x,y,scale),t);
  }
  // Both sorts keep their subjects on the cards after a successful drop.
  async function sort(api,q,result,groups,paint,skins){
    const {w}=api,field=LivingScene.field(api);
    const letters='700 21px '+getComputedStyle(api.pic).fontFamily;
    const bins=Object.keys(groups),rows=bins.map((n,i)=>[n,i?149:-149,101,274,171]);
    const {spots,clear}=field.targets(rows,'socket'),placed=[[],[]];
    for(const el of spots)el.style.background='transparent';
    const items=q.order.map(n=>print(api,n,size(api,4),(g,d)=>paint(g,d,n,0,0,1.29,0)));
    fit(api,items,spots);
    w.S.overlay=(g,d,t)=>{
      for(const [i,[name,x,y]] of rows.entries()){
        g.fillStyle='#fff7d9';g.beginPath();g.roundRect(x-137,y-85,274,170,22);g.fill();
        if(skins){
          close(g,d,skins[name],x-83,60,30,t);
          g.font=letters;g.fillStyle='#413926';g.fillText(name,x-39,68);
        }else d(name==='bird'?'feather':'sideFin',x,55,65);
        placed[i].forEach((n,j)=>paint(g,d,n,x-60+j*120,136,n==='heron'?.37:.5,t));
      }
    };
    const help=cue(api,'drag');
    let lens;
    if(skins){
      items.forEach(t=>t.home.classList.add("skin-tile"));
      const layout=w.frame.layout;
      lens=L.mount(api,[],null,items.map(item=>({item,key:skins[item.name]||skins[bins.find(n=>groups[n].includes(item.name))]})));
      w.frame.layout=()=>{layout();lens.layout();};
    }
    await api.match(items,spots,(t,el)=>groups[el.dataset.part].includes(t.name),q.ask,{
      ...result,reuse:true,get misses(){return result.misses;},
      land(t,el){placed[spots.indexOf(el)].push(t.name);}
    });
    lens?.clear();clear();help.remove();await w.wait(.6);
  }
  return {cue,targets,touch,findAll,fit,print,size,words,labels,close,compare,row,cards,centred,creature,sort};
})();
