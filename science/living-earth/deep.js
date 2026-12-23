// One bank of turns per stage. Cycle the subject independently of the painting.
const Deep=(()=>{
  const {add,capital}=Field;
  const {cycle,variant}=YearFive;
  const layers=['crust','mantle','outer core','inner core'],parts=['magma','vent','crater','lava'];
  const tips=['It is the thin outside.','It is the thickest layer.','It goes round the inner core.','It is right in the middle.'];
  const clues=['It is under the ground.','It is the pipe in the middle.','It is the hole at the top.','It is outside, on the side.'];
  const solid=['We stand on it.','It is hot, but it only creeps.','It swirls.','It is squeezed very hard.'];
  const properties=['solid rock','solid rock','liquid metal','solid metal'];
  const other=(list,k)=>list.filter(v=>v!==k);
  function ask(n,id,step,kind,line,answer='',others=[],tip='',yes=''){
    add(n,id,step,kind,answer,line,tip,'Yes! '+yes,others);
  }
  function order(n,sequence,tip,yes,line='Put them in order. Start at the beginning.',from=2){
    ask(n,'order',from,'order',line,sequence[0],sequence.slice(1),tip,yes);
  }
  function labelLine(q){
    q.answer=q.sequence[0];q.right=[q.answer];
    q.tip=q.tips[q.names.indexOf(q.answer)];
    q.shown='The '+q.answer+(q.stage===62?' zone':'')+'.';q.yes='Yes! '+q.shown;
  }
  function label(q,names,tips,shuffle){
    q.names=names;q.tips=tips;q.choices=names.slice();q.sequence=shuffle(names.slice());
    labelLine(q);
  }
  for(const n of [53,57]){
    ask(n,'find',1,'find','');
    ask(n,'label',3,'label','Put the names on.');
  }
  ask(53,'live',1,'word','Which layer do we live on?','the crust',['the mantle','the inner core'],'It is on the outside.','We live on the crust.');
  ask(53,'hot',2,'find','Which place is the hottest?','inner core',['crust','mantle'],'It gets hotter as you go down.','Deeper is hotter.');
  ask(53,'next',2,'word','What comes next, going down?');
  ask(54,'sort',1,'sort','What is this layer made of?');
  ask(54,'liquid',1,'find','Tap the layer that is liquid.','outer core',['crust','inner core','mantle'],tips[2],'The outer core is liquid metal.');
  ask(54,'solid',2,'word','Is this layer solid or liquid?');
  ask(54,'what',3,'word','What is this layer like?');
  ask(55,'edge',1,'find','Tap a plate edge.','','','Two plates meet there.','Two plates meet here.');
  ask(55,'name',1,'word','What is this piece called?','a plate',['a layer','a zone'],"The Earth's outside is broken into these.",'A plate.');
  ask(55,'fast',1,'pick','How fast do plates move?','thumb','leaf car','They are very, very slow.','As slow as a fingernail grows.');
  ask(55,'year',2,'word','How far does a plate move in one year?','a few centimetres',['a few metres','a few kilometres'],'Think of a fingernail.','Only a few centimetres.');
  ask(55,'on',2,'word','What is on this plate?','land and sea',['only land','only sea'],'Look at the whole piece.','Land and sea.');
  order(55,['joined','narrow','wide'],'Long ago the two lands were together.','They moved apart.','Put them in order. Start with the oldest.',3);
  ask(56,'make',1,'make','Make the rock fold.','push','pull','Push them against each other.','The rock folded up.');
  ask(56,'folded',1,'pick','Which rock was pushed and folded?','bent','flat solid','Look for the bends.','These layers are folded.');
  order(56,['flat','small','high'],'First the layers are flat.','The rock folded higher and higher.');
  ask(56,'how',2,'word','How were these mountains made?','Two plates pushed together.',['Two plates moved apart.','The wind blew.'],'Look at the folds.','Two plates pushed together.');
  ask(56,'long',2,'word','How long does it take to make mountains like these?','millions of years',['one year','one hundred years'],'Plates are as slow as fingernails.','Millions of years.');
  ask(56,'shell',3,'word','Why is there a seashell fossil up here?','The rock was once under the sea.',['Seashells grow on mountains.','The wind made it.'],'The rock was pushed up.','It was once under the sea.');
  ask(57,'inout',1,'word','What is the melted rock called here?');
  ask(57,'which',2,'pick','Which one is a volcano?','volcano','fold solid','Look for a vent inside.','It has a vent and magma.');
  ask(57,'from',3,'find','Where does magma come from?','mantle',['outer core','inner core'],"It isn't from the core.",'Near the top of the mantle.');
  ask(58,'next',1,'pick','');
  ask(58,'word',1,'word','What is this called?','an eruption',['an earthquake','a climate'],'The volcano erupts.','An eruption.');
  order(58,['rise','flow','cool'],'It starts under the ground.','Up, out, then cool.');
  ask(58,'cool',2,'word','The lava has cooled. What is it now?','solid rock',['liquid rock','water'],'It has stopped flowing.','It is solid rock.');
  ask(58,'made',3,'word','What is this volcano made of?','layers of old lava and ash',['layers of folded rock','a heap of sand'],'It grew each time it erupted.','Old lava and ash.');
  ask(59,'slipped',1,'pick','Which plates have slipped?','broken','bent straight','Look for the break.','They have slipped.');
  ask(59,'stuck',1,'pick','Which plates are pushing, but are still stuck?','bent','broken straight','Look for the bend.','They are pushing, but stuck.');
  ask(59,'word',1,'word','The ground shakes. What is it called?','an earthquake',['an eruption','a storm'],'Two plates slipped.','An earthquake.');
  order(59,['straight','bent','broken'],'First the path is straight.','Push, stick, slip.');
  ask(59,'why',2,'word','Why did the ground shake?','The plates slipped.',['It rained a lot.','The wind was strong.'],'Look at the broken path.','The plates slipped.');
  ask(59,'most',3,'find','Where does the ground shake the most?','near','halfway far','The rings get weaker as they spread.','It shakes most near the slip.');
  ask(60,'more',1,'find','Where are there more big earthquakes?','','','Look for a plate edge.','Near a plate edge.');
  ask(60,'near',1,'word','Is this place near a plate edge?');
  ask(60,'hidden',2,'find','Where is a plate edge?','','','Follow the dots.','The dots show the edge.');
  ask(60,'uk',2,'word','Why does the UK have so few big earthquakes?','It is far from a plate edge.',['It is an island.','It rains a lot.'],'Look for the nearest line.','It is far from a plate edge.');
  ask(60,'volcano',3,'word','Where are most volcanoes?','near plate edges',['in the middle of plates','near the Poles'],'Look at the triangles and the lines.','Most are near plate edges.');
  function choose(pool,h,counts,shuffle){
    if(pool.length===1)return pool[0];
    if(h.at(-1)?.id==='s56-make'&&pool[0].stage===56)return pool.find(t=>t.id==='s56-folded');
    return YearFive.choose(pool,h,counts,shuffle);
  }
  function vary(q,shuffle,count,counts){
    const {stage:n,step,id,example,fixed}=q;
    const first=example||fixed;
    q.place='deep';
    if(n<55||id==='s57-from')q.model=cycle(q,counts,'cut-view',6);
    if(q.kind==='label')label(q,n===53?layers:parts,n===53?tips:clues,shuffle);
    if(id==='s53-find'||id==='s57-find'){
      const names=n===53?layers:parts;
      const i=first?0:n===53&&!step?[0,1,3][count%3]:count%4;
      let wrong=other(names,names[i]);
      if(n===53&&!step)wrong=i===3?['mantle','crust']:['inner core'];
      variant(q,names[i],wrong,(n===53?tips:clues)[i],'The '+names[i]+'.','Tap the '+names[i]+'.');
      if(example){
        q.choices=[q.answer,n===53?'inner core':'crater'];
        q.yes=n===53?'Yes! We live on the crust.':'Yes! Magma is under the ground.';
      }
    }
    if(id==='s53-hot'){
      const i=count%2?2:3;
      q.answer=layers[i];q.others=layers.slice(0,i);
      q.choices=[q.answer,...shuffle(q.others).slice(0,step)];
    }
    if(id==='s53-next'){
      q.start=count%3;
      const list=layers.map(k=>'the '+k);
      variant(q,list[q.start+1],list.filter((_,i)=>i!==q.start&&i!==q.start+1),
        [tips[1],'It goes round the middle.',tips[3]][q.start],'The '+layers[q.start+1]+'.');
    }
    if(n===54){
      const i=q.layer=example?0:fixed?3:q.kind==='sort'?[3,0,2,1][count%4]:
        id==='s54-solid'?[1,2,3,2,0,2][count%6]:1+count%3;
      if(q.kind==='sort'){
        variant(q,i<2?'rock':'metal',[i<2?'metal':'rock'],i<2?'It is one of the two outside layers.':'It is part of the core.',
          'The '+layers[i]+' is '+(i<2?'rock':'metal')+'.');
        if(example)q.line='Is it rock or metal?';
      }
      if(id==='s54-liquid'){q.layer=2;q.choices=[q.answer,...q.others.slice(0,step+1)];}
      if(id==='s54-solid')variant(q,i===2?'liquid':'solid',[i===2?'solid':'liquid'],solid[i],'The '+layers[i]+' is '+properties[i]+'.');
      if(id==='s54-what'){
        const k='hot, '+properties[i];
        variant(q,k,other(properties.slice(1).map(p=>'hot, '+p),k),solid[i],capital(k)+'.');
      }
    }
    if(n===55||n===60)Atlas.vary(q,count,counts,shuffle);
    if(n===56||n===59){
      q.style=cycle(q,counts,'block'+n,3);q.left=!!(count%2);
      if(example){
        if(n===56)q.line='Make mountains.';
        else {q.choices=['broken','bent'];q.yes='Yes! The path is broken here.';}
      }
      if(id==='s56-long')q.range=['uplands','high-rock','fold-range'][count%3];
      if(id==='s59-order'||id==='s59-why')q.style=0;
    }
    if(n===57||n===58){
      q.cone=cycle(q,counts,'cone'+n,n===57?3:2);
      q.close=n===58&&count%2===1;
      if(id==='s57-inout'){
        const out=count%2;
        variant(q,out?'lava':'magma',[out?'magma':'lava'],out?'It has come out.':'It is still under the ground.',
          out?'Outside it is lava.':'Under the ground it is magma.');
      }
      if(id==='s58-next'){
        const i=example?0:fixed?1:(count+1)%3;
        q.beforeStep=['quiet','rise','flow'][i];
        variant(q,['rise','flow','cool'][i],[['flow','cool'],['quiet','cool'],['back','water']][i],
          ['It comes up from below.','It gets to the top.','Hot things cool down.'][i],
          ['The magma rises.','Lava comes out.','It cools into rock.'][i],
          ['The eruption starts. What happens first?','What happens next in this eruption?','The lava stops. What happens to it?'][i]);
        if(example){q.line='What happens first?';q.yes='Yes! First the magma rises.';q.choices=['rise','flow'];}
      }
    }
    if(q.kind==='order'){q.sequence=[q.answer,...q.others];q.choices=q.sequence.slice();}
  }
  const cut='earth-cut earth-cut1 earth-half earth-half1 earth-slice earth-slice1';
  const cones='volcano-a volcano-b volcano-a-open volcano-b-open';
  const rock='strata0 strata1 strata2',map='earth-flat earth-west earth-east earth-flat-lines earth-west-lines earth-east-lines';
  const assets=[cut+' globe',cut+' material0 material1 material2 material3',map+' thumb car leaf south-plate africa south-america',
    rock+' fold-range high-rock uplands fossil',cones+' '+cut+' fold-range high-rock',cones+' earth-flat',rock+' crossing0 crossing1 crossing2',map+' earth-flat-dots earth-flat-marks'];
  for(let n=53;n<=60;n++){
    YearFive.assets[n]=assets[n-53]+' house-pin';
    Field.lessons[n]={choose,vary,draw(q){
      return [Interior,Interior,Atlas,Blocks,Volcano,Volcano,Blocks,Atlas][n-53].draw(q);
    }};
  }
  return {layers,parts,label,labelLine,ask,other};
})();
