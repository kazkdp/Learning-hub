// Constructors for the board's plain question data. Arrays are always centred on the 900 × 600 window.
const Book = (() => {
  const piece = (id,at,art=id,style) => ({id,at,art,style});
  const tag = (x,y,u,v) => ({shape:'tag',pin:[x,y],at:[u,v]});
  const spot = at => Array.isArray(at) ? {at,shape:'ring'} : at;
  const map = (o,f) => Object.fromEntries(Object.entries(o).map(([k,v],i)=>[k,f(v,k,i)]));
  const put = (scene,put,spots,wrong=[],extra={}) => ({
    scene,put,spots:map(spots,spot),tray:[...Object.keys(put),...wrong],...extra
  });
  const names = (scene,all,words=Object.keys(all),other=[],extra={}) =>
    put(scene,Object.fromEntries(words.map(w=>[w,w])),all,other,{kind:'tag',...extra});
  const tap = (scene,right,places,extra={}) => ({scene,right,tap:map(places,spot),...extra});
  const build = (scene,parts,extra={}) => put(scene,map(parts,(_,k)=>k),map(parts,(at,art)=>({at,art,shape:'part'})),[],extra);
  // order: little cards that the lesson composes (its `cards`). row: whole pictures, such as '@egg'.
  // In a row each picture stays inside its own numbered place, however wide its picture is. Because it has its
  // own land, a lesson's drop (what the hen does in her nest) never fires here.
  async function inRow(b,id,spot) {
    spot.el.replaceChildren();
    spot.el.classList.add('is-full');
    const [x,y] = spot.at, el = b.add('row'+spot.id,[x,y,262,230],id);
    el.style.objectFit = 'contain';
    await Garden.motion(el,[{scale:'1.12',rotate:'-4deg'},{scale:'.95',rotate:'2deg'},{scale:'1',rotate:'0deg'}],480);
  }
  const order = (...cards) => put([],Object.fromEntries(cards.map((c,i)=>[c,String(i)])),cards.map((_,i)=>({at:[165+i*285,315,254],shape:'slot',n:i+1})));
  const row = (...pictures) => ({...order(...pictures),land:inRow});
  const handle = (move,a,z,options={}) => ({move,rail:[a,z],...options});
  const open = (scene,open,extra={}) => ({scene,open,...extra});
  const free = (ask,task) => ({ask,...task});
  const show = (parts,view,scene,act,painting='garden') => ({parts,set:b=>b.scene(view,painting,scene,0),act});
  async function name(o,b,word,place,line,keep=false) {
    b.setSpots({[word]:place},keep);
    b.setTray([word],'tag');
    await o.wait(240);
    await o.put(word,word,'tag');
    if(line) await o.say(line);
    await o.rest();
  }
  async function give(o,b,id,at,line) {
    b.setSpots({target:spot(at)});
    b.setTray([id]);
    if(line) await o.say(line);
    await o.put(id,'target');
    b.clearSpots();
    b.setTray([]);
  }
  function register(id,lines,lesson,tasks) {
    const questions=lines.map(([key,step,kind,ask,tip,yes])=>{
      const task=tasks[key];
      if(!task) throw Error(key);
      // Clues in the scripts use the names a child hears. Tray ids may use an art file name.
      if(typeof tip==='object'){
        const ids=task.tap ? Object.keys(task.tap).filter(k=>k!==task.right) : task.tray;
        const keys=Object.keys(tip);
        const choices=ids.filter(k=>!(k in (task.put||{})));
        const match=choices.length===keys.length?choices:ids;
        tip=map(Object.fromEntries(match.map((k,i)=>[k,tip[k] || tip[keys[i]] || tip[keys[0]]])),v=>v);
        Object.assign(tip,task.clues);
        tip.all ||= Object.values(tip)[0];
      }
      return {id:key,step,kind,ask,tip,yes,view:lesson.view||'garden',...task};
    });
    Lessons.board[id]={known:[],view:'garden',painting:'garden',scene:s=>s,questions,...lesson};
    Lessons.questions[id]=questions.map(Board.normal);
  }
  return {piece,tag,put,names,tap,build,order,row,handle,open,free,show,name,give,register};
})();

// Fold a painted cover along its seam. Slide two pieces of a fruit apart to see the cut face.
const Cut = (() => {
  const {piece,handle}=Book;
  const fill={objectFit:'fill'};
  function pod(x=450,y=300,w=800,outer='pod',inside='open'){
    const scene=[piece('row',[x,y,w,w*.32],inside,{...fill,visibility:'hidden'}),piece('lid',[x,y+w*.079,w,w*.165],outer,fill)];
    const tab=handle('flap',[x+w*.27,y+w*.12],[x+w*.27,y-w*.16],{
      paint(b,n){
        const el=b.world.get('lid'), row=b.world.get('row');
        el.style.transformOrigin='top';
        el.style.transform='perspective(850px) rotateX('+160*n+'deg)';
        el.style.opacity=Math.max(0,1-n*1.2);
        row.style.visibility='';
        row.style.clipPath='inset('+(1-n)*53+'% 0 0)';
        row.style.opacity=Math.min(1,n*7);
      }
    });
    return {scene,tab};
  }
  function halves(x=450,y=300,w=394,outer='apple',inside='half'){
    const scene=[piece('inside',[x,y,w],inside),...['leftSide','rightSide'].map((id,i)=>piece(id,[x,y,w],outer,{clipPath:i?'inset(0 0 0 50%)':'inset(0 50% 0 0)'}))];
    const tab=handle('halves',[x+w*.15,y+w*.24],[x+w*.62,y+w*.24],{
      layers:['leftSide','rightSide'],travel:54,paint(b,n){
        const el=b.world.get('inside');
        el.style.clipPath='inset(0 '+(50-n*50)+'%)';
      }
    });
    return {scene,tab};
  }
  return {pod,halves};
})();

const Field = (() => {
  const {motion,wait}=Garden;
  const {piece,put}=Book;
  const plant=(id,at,key=id,style)=>piece(id,at,'@'+key,style);
  const bin=(x,y,w,h,sign,icon,holds=2)=>({shape:'bin',at:[x,y,w,h],sign,icon,holds});
  function sort(putMap,signs,icons,land,extra={}){
    const keys=Object.keys(signs),step=900/keys.length;
    const scene=[],places={};
    keys.forEach((key,i)=>{
      const x=(i+.5)*step;
      scene.push(plant('tray'+i,[x,408,step-12,236],i?'tray2':'tray',{objectFit:'fill'}));
      places[key]=bin(x,349,step-58,231,signs[key],icons[i],Object.values(putMap).filter(v=>v===key).length);
    });
    return put(scene,putMap,places,[],{land,...extra});
  }
  async function light(el){
    await motion(el,[{filter:'brightness(1)'},{filter:'brightness(1.32) drop-shadow(0 0 6px #ffe398)'},{filter:'brightness(1)'}],1090);
  }
  async function wind(el){
    el.style.transformOrigin='bottom';
    await motion(el,[0,16,7,19,-4,2,0].map(r=>({rotate:r+'deg'})),2460);
  }
  async function grow(b,id,s){await b.grow(id,s.holds?b.seat(s):s.at,{ms:1240});}
  function spotlight(b,at){
    const light=Garden.box(document.createElement('div'),at);
    light.className='shine';b.world.pieces.append(light);
    return motion(light,[{opacity:0},{opacity:1},{opacity:0}],640).then(()=>light.remove());
  }
  // Punch the holes with the very same paper pieces used in the tray.
  function missing({id,at:[x,y,w,h],art},parts){
    const masks=parts.map(({art,at:[u,v,a,d]})=>{
      const left=(u-a/2-x+w/2)/(w-a)*100,top=(v-d/2-y+h/2)/(h-d)*100;
      return 'url('+Garden.url(art)+') '+left+'% '+top+'% / '+a/w*100+'% '+d/h*100+'% no-repeat';
    });
    return piece(id,[x,y,w,h],art,{mask:'linear-gradient(black,black),'+masks.join(','),maskComposite:'subtract, add, add'});
  }
  return {missing,plant,sort,light,wind,grow,spotlight};
})();

// The three cuts of each painting share their original scale. All the stems
// pivot on the soil line, including the flower attached to the far end.
const Specimen = (() => {
  const {motion}=Garden;
  const {plant}=Field;
  const cuts={
    sunPlant:[332,605,203,406],poppy:[216,592,176,422],
    dandy:[400,599,154,337],appleTree:[385,603,287,412]
  };
  const style={objectFit:'fill'};
  function parts(key,x=450){
    const [w,h,a,z]=cuts[key],k=Math.min(347/z,215/(h-z));
    return ['Roots','Middle','Top'].map((name,i)=>{
      const bottom=[h,z,a][i],top=[z,a,0][i];
      return plant('@'+key+name,[x,371+((top+bottom)/2-z)*k,w*k,(bottom-top)*k+2],key+name,style);
    });
  }
  function assemble(list,extra={}){
    const task=Book.build([],Object.fromEntries(list.map(p=>[p.id,p.at])),extra);
    for(const s of Object.values(task.spots))s.style=style;
    return task;
  }
  function flap(key,x=450,width=529){
    const id='cover'+x;
    return Book.open([...parts(key,x),plant(id,[x,483,width,247],'soil',style)],{
      [id]:Book.handle('flap',[x+width*.28,404],[x+width*.28,537])
    });
  }
  async function bend(b,key='sunPlant',fall=false){
    const frames=(fall?[0,18,29,55,75,70,73]:[0,19,13,34,20,-7,4,0]).map(r=>({rotate:r+'deg'}));
    await Promise.all(parts(key).slice(1).map(p=>{
      const el=b.world.get(p.id);
      el.style.transformOrigin='50% '+(50+100*(371-p.at[1])/p.at[3])+'%';
      el.style.rotate=frames.at(-1).rotate;
      return motion(el,frames,2340);
    }));
  }
  async function together(o,b,task,line){
    b.setTray(task.tray);
    b.setSpots(task.spots);
    await o.say(line);
    for(const id of task.tray){
      await o.put(id,id,'build');
      b.world.targets.querySelector('[data-choice="'+id+'"]').classList.add('is-done');
    }
    b.clearSpots();b.setTray([]);
  }
  return {parts,assemble,flap,bend,together};
})();
