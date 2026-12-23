// Stages 47–52. Use the shared question history for pictures as well as
// prompts. The scene and first go do not spend a turn in the scored list.
const Valley=(()=>{
  const {add:ask}=Field;
  const {cycle,variant}=YearFive;
  ask(47,'which',1,'pick','water','It is a freezing night. Which rock will the ice break?','Look for the water.','Yes! The water freezes and pushes.','solid dry');
  ask(47,'crack',1,'pick','wider','The water freezes. What happens to the crack?','Ice needs more room.','Yes! The crack gets wider.','same solid');
  ask(47,'order',2,'order','water','What happens first?','First, rain runs in.','Yes! Water, ice, broken rock.','ice split');
  ask(47,'time',2,'word','many winters','How long does it take to break a big rock?','The crack grows a little each time.','Yes! Many winters.',['one night','one week']);
  ask(47,'why',3,'word','The ice pushed it apart.','Why did the rock break?','Think of the crack.','Yes! The ice pushed it apart.',['The rain made it soft.','The wind blew it over.']);
  ask(47,'word',3,'word','weathering','Rain and ice slowly break rock. What is this called?','It sounds like weather.','Yes! Weathering.','evaporation condensation');
  ask(48,'stop',1,'find','flat','Where will the sand stop?','Slow water drops it.','Yes! The slow water drops the sand.','steep top');
  ask(48,'fast',1,'find','steep','Where is the water fastest?','Look for steep land.','Yes! It runs fast on steep land.','flat end');
  ask(48,'far',1,'pick','mud','Which one will the river carry the farthest?','Small bits go a long way.','Yes! The mud goes the farthest.','boulder stone');
  ask(48,'order',2,'order','loose','What happens first?','First, the bits come loose.','Yes! Loose, carried, dropped.','carried dropped');
  ask(48,'sort',2,'sort','weathering','Which is it?','The ice breaks it. The bits stay there.','Yes! Weathering.','erosion');
  ask(48,'word',3,'word','erosion','Water wears the land away and carries the bits. What is this called?','It carries the bits away.','Yes! Erosion.','weathering evaporation');
  ask(49,'rock',1,'find','hard','Tap the hard rock.','It has big blocks.','Yes! The hard rock.','soft water');
  ask(49,'faster',1,'find','soft','Which rock will wear away faster?','The coin took bits off it.','Yes! Watch the soft rock.','hard');
  ask(49,'order',1,'order','flat','What happens first?','First, there is no step.','Yes! The step gets bigger.','step tall');
  ask(49,'next',2,'pick','break','What will happen to the hard rock?','Nothing holds it up.','Yes! It breaks off.','grow longer');
  ask(49,'can',3,'pick','both','Which river will make a waterfall like this?','It needs both kinds of rock.','Yes! Hard rock on top of soft rock.','hard soft');
  ask(49,'time',3,'word','thousands of years','How long does it take?','Rock wears away very slowly.','Yes! Thousands of years.',['one day','one year']);
  ask(50,'bend',1,'find','bend','Tap a meander.','Look for a bend.','Yes! A meander.','straight mouth');
  ask(50,'side',1,'find','outside','Tap the outside of the bend.','It is the long way round.','Yes! The outside.','inside straight');
  ask(50,'wear',2,'find','outside','Where does the river wear the bank away?','The fast water does it.','Yes! On the outside.','inside straight');
  ask(50,'later',2,'pick','bigger','Many years go by. What will the bend look like?','The outside wears away.','Yes! The bend gets bigger.','straight dry');
  ask(50,'word',3,'word','meander','A bend in a river. What is it called?','Think of the river from above.','Yes! A meander.','tributary mouth');
  ask(51,'make',1,'make','rain','Make the river flood.','It needs more water.','Yes! Too much rain.','white Sun');
  ask(51,'is',1,'pick','flood','Which one is a flood?','The water is over the banks.','Yes! It is a flood.','low full');
  ask(51,'first',1,'find','field','Where will the water go first?','Water runs to low land.','Yes! The low land floods first.','hill mountains');
  ask(51,'order',2,'order','low','What happens first?','Start with the river low.','Yes! It gets higher and higher.','full flood');
  ask(51,'why',2,'word','Lots of rain fell.','Why did the river flood?','Think of the clouds.','Yes! Lots of rain fell.',['The Sun was hot.','The river dried up.']);
  ask(51,'after',3,'word','It slowly goes down.','The rain stops. What does the flood do?','The river carries the water away.','Yes! It slowly goes down.',['It stays for ever.','It turns to rock.']);
  const gaps=['source','waterfall','meander','flat land','mouth'];
  const tips=['The river starts here.','The land is steep here.','The river bends here.','The land is flat and wide here.','The river ends here.'];
  const avoid=[[1],[0,2],[1,3],[2],[]];
  const ambiguous=(gap,k)=>avoid[gaps.indexOf(gap)].includes(gaps.indexOf(k));
  ask(52,'put',1,'back','waterfall','What goes here?',tips[1],'Yes! The waterfall.');
  ask(52,'high',1,'sort','low land','Where is it?','It is near the sea.','Yes! On low land.',['high land']);
  ask(52,'made',2,'word','','How was it made?','','');
  ask(52,'all',3,'back','source','Put the river back together.',tips[0],'Yes! From the source to the sea.');
  function vary(q,shuffle,count,counts){
    const n=q.stage,odd=count%2,i=cycle(q,counts,'view-'+n,4);
    const first=q.fixed||q.example;
    if(n===47){
      q.rock=cycle(q,counts,'rock-shape',3);q.place='high-rock';
      if(q.example){q.line='Which rock will the ice break?';q.yes='Yes! The water in the crack freezes.';}
      if(q.id==='s47-word'){q.readAll=true;q.firstWord=!count;}
    }
    if(n===48){
      q.place='slope';q.flip=!!(i%2);
      if(q.example){q.line='Tap where the sand will stop.';q.yes='Yes! The slow water drops it.';}
      if(q.kind==='sort'){
        q.study=count%6;
        if(odd)variant(q,'erosion',['weathering'],'The water carries the bits away.','Erosion.');
      }
    }
    if(n===49){
      q.place='falls';q.pale=q.example||!!(i%2);q.flip=i>=2;
      if(q.example){q.line='Tap the rock that wears away faster.';q.yes='Yes! The soft rock.';}
      if(q.id==='s49-rock'){
        if(!q.step)q.choices=['hard','soft'];
        q.reverse=!!(Math.floor(count/2)%2);
        if(odd)variant(q,'soft',['hard','water'],'It has thin layers.','The soft rock.','Tap the soft rock.');
      }
      if(!q.step&&q.kind==='order')q.others=['tall'];
    }
    if(n===50){
      const bend=q.id==='s50-bend';
      q.bend=q.example?1:cycle(q,counts,'bend-direction',3);
      q.place=bend?['meadow-above','forest-river','meadow-above','waters','meadow-above'][count%5]:'meadow-above';
      if(q.id==='s50-side'&&odd&&!first)variant(q,'inside',['outside','straight'],'It is the short way round.','The inside.','Tap the inside of the bend.');
      if(q.id==='s50-wear'&&odd)variant(q,'inside',['outside','straight'],'The slow water does it.','On the inside.','Where does the river drop its sand?');
      if(!q.step&&q.id==='s50-side')q.choices=['outside','inside'];
    }
    if(n===51){
      q.place=i%2?'flood-wood':'flood-land';q.flip=i>=2;
      if(q.example)q.choices=['rain','white'];
    }
    if(n===52){
      q.place=(i===1||i===2)?'long-river-2':'long-river';q.flip=i>=2;
      if(q.id==='s52-put'){
        const index=q.example?1:count%5,k=gaps[index];
        variant(q,k,gaps.filter(x=>x!==k&&!ambiguous(k,x)),tips[index],'The '+k+'.');
        if(q.example){q.line='Put it back.';q.choices=[k,'mouth'];q.yes='Yes! On the steep land.';}
      }
      if(q.kind==='sort'){
        q.part=gaps[q.fixed?4:[4,0,3,1][count%4]];
        if(gaps.indexOf(q.part)<2)variant(q,'high land',['low land'],'It is near the top.','On high land.');
      }
      if(q.id==='s52-made'){
        const j=count%3;
        q.part=gaps[1+j];
        const reasons=['The soft rock wore away.','The outside of the bend wore away.','Too much rain fell.'];
        variant(q,reasons[j],reasons.filter((k,i)=>i!==j),['Think of hard and soft rock.','Think of the fast water.','Think of the clouds.'][j],
          [reasons[0],'The outside wore away.',reasons[2]][j]);
      }
      if(q.id==='s52-all'){q.sequence=gaps.slice();q.choices=gaps.slice();}
    }
    if(q.kind==='order'){q.sequence=[q.answer,...q.others];q.choices=q.sequence.slice();}
  }
  function choose(pool,h,counts,shuffle){
    if(pool.length>1&&pool[0].stage===52&&pool[0].step===2)
      pool=pool.filter(t=>['s52-made','s52-all'].includes(t.id));
    return YearFive.choose(pool,h,counts,shuffle);
  }
  const assets=['high-rock boulder ledge block house-pin earth-top drop','slope sand mud boulder stone shore ledge block high-rock',
    'falls hard-dark hard-pale soft-dark soft-pale coin','meadow-above forest-river waters table','flood-land flood-wood flood-land-front flood-wood-front cloud cloud-a drop',
    'long-river long-river-2 leaf mud tree'];
  for(let n=47;n<=52;n++){
    YearFive.assets[n]=assets[n-47];
    Field.lessons[n]={choose,vary,draw(q){
      return [Freeze,Slope,Falls,Bends,Flood,Story][n-47].draw(q);
    }};
  }
  return {gaps,tips,ambiguous};
})();
