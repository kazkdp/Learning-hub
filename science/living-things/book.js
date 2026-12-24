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
  const order = (...cards) => put([],Object.fromEntries(cards.map((c,i)=>[c,String(i)])),cards.map((_,i)=>({at:[165+i*285,315,254],shape:'slot',n:i+1})));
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
  return {piece,tag,put,names,tap,build,order,handle,open,free,show,name,give,register};
})();
