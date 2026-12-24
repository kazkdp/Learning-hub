// The same plant at each camera distance. Joints are measured on the full-size garden painting.
const Bean = (() => {
  const {motion,wait,views}=Garden;
  function rect(view,[x,y,w,h=w]){
    const [a,b,c,d]=views[view];
    return [(x-a)*900/c,(y-b)*600/d,w*900/c,h*600/d];
  }
  // The leaf stalk, rather than the centre of a leaf, is pinned to the vine.
  const leaves=[[659,680,-69,168],[705,584,57,175],[640,456,-56,178],[677,357,62,162],[634,232,-54,146]];
  const flower=[634,196,144,248];
  function parts(view,stage='flower',dry=false){
    const all=[];
    const add=(id,at,art=id,style)=>all.push({id,at:rect(view,at),art,style});
    add('bed',[723,779,146,86],dry?'dry':'wet');
    const small=stage==='shoot'||stage==='pair';
    add('root',small?[723,882,186]:[723,896,216]);
    if(small) add(stage,[723,stage==='shoot'?703:692,stage==='shoot'?75:226,stage==='shoot'?157:174],stage==='shoot'?'shoot':'seedling');
    else {
      add('vine',[664,458,78,646],'vine',{objectFit:'fill',transform:'skewX(7deg)'});
      leaves.forEach(([x,y,r,w],i)=>add('trio'+i,[x,y-w*.42,w,w*.84],'trio',{transformOrigin:'bottom',rotate:r+'deg'}));
      if(stage==='flower'||stage==='bee') add('flower',flower,'flower',{transformOrigin:'bottom'});
      if(stage==='bee') add('bee',[716,204,96],'drink');
    }
    add('seed',[723,779,61]);
    return all;
  }
  function cover(w,stage='bee'){
    parts('garden',stage).forEach(p=>Object.assign(w.piece(p.id,p.at,p.art).style,p.style));
  }
  async function pair(b,sunflower=false){
    const shoot=b.world.get('shoot');
    const el=b.add('pair',[500,174,296,225],sunflower?'sunLeaves':'seedling');
    el.style.transformOrigin='bottom';
    await Promise.all([
      motion(shoot,[{scale:'1'},{scale:'.66 1.05',rotate:'4deg'},{scale:'.16 1.12',opacity:0},{opacity:0}],1500),
      motion(el,[{scale:'.035 .73'},{scale:'.09 1.08'},{scale:'.4 1.14',rotate:'-3deg'},{scale:'.9 1.03'},{scale:'1.04 .96'},{scale:'1'}],2600)
    ]);
    shoot?.remove();
  }
  async function climb(b){
    const w=b.world, v=w.view;
    const plant=parts(v,'tall');
    const put=p=>{const el=b.add(p.id,p.at,p.art);Object.assign(el.style,p.style);return el;};
    const vine=put(plant.find(p=>p.id==='vine'));
    const pair=w.get('pair');
    const root=w.get('root');
    root.style.transformOrigin='top';
    root.style.scale='1.16';
    const camera=async()=>{
      await wait(700);
      await Nature.camera(w,'top',4700);
    };
    await Promise.all([
      camera(),motion(root,[{scale:'1'},{scale:'1.16'}],1300),
      motion(vine,[{clipPath:'inset(99% 0 0)'},{clipPath:'inset(0% 0 0)'}],5300),
      ...leaves.map(async ([,,angle],i)=>{
        await wait(1500+i*745);
        const el=put(plant.find(p=>p.id==='trio'+i));
        await motion(el,[{scale:'0',rotate:'0deg'},{scale:'.26 .67',rotate:angle*.4+'deg'},{scale:'.94 1.02',rotate:angle*1.08+'deg'},{scale:'1',rotate:angle+'deg'}],1700);
      })
    ]);
    pair?.remove();
    w.pieces.style.transform='';
    w.home='';
    w.pieces.replaceChildren();
    parts('top','tall').forEach(put);
  }
  async function bloom(b){
    const at=rect('top',flower);
    await b.grow('bud',[at[0],at[1]+85,90,168],{ms:950});
    const bud=b.world.get('bud');
    const el=b.add('flower',at);
    el.style.transformOrigin='bottom';
    await Promise.all([
      motion(bud,[{scale:'1'},{scale:'.54 1.05'},{scale:'0 1'}],1250).then(()=>bud.remove()),
      motion(el,[{scale:'.08 .38'},{scale:'.28 .85',rotate:'-5deg'},{scale:'.86 1.03',rotate:'2deg'},{scale:'1'}],2450),
      ...[[452,250,-60],[452,250,-14],[452,250,36],[452,250,92]].map(async ([x,y,r],i)=>{
        await wait(1550+i*175);
        const petal=b.add('petal'+i,[x+25,y-22,67,55],'petal');
        petal.style.transformOrigin='14% 87%';
        await motion(petal,[{scale:'.08',rotate:'0deg'},{scale:'1',rotate:r+'deg'},{scale:'.5',rotate:r+'deg',opacity:0}],930);
        petal.remove();
      })
    ]);
  }
  return {parts,rect,cover,pair,climb,bloom};
})();
