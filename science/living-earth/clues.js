// Six distinct answers. The game's clock never advances during a panel visit.
const ClueGame=(()=>{
  const rows=[
    ["ice","It is a solid.","It is very cold.","The Sun melts it.","a stone, water"],
    ["a cloud","It is high up.","It is made of tiny drops.","Rain falls from it.","the Sun, the mountain"],
    ["a river","It is water.","It runs downhill.","It has two banks.","a lake, the sea"],
    ["a lake","It is water.","It isn't salty.","It has land all round it.","the sea, a river"],
    ["the sea","It is water.","It is very big.","It is salty.","a lake, a river"],
    ["an island","It is land.","It is out in the sea.","It has water all round it.","the mountain, the cliff"],
    ["chalk","It is a rock.","It is white.","It is soft.","granite, slate"],
    ["slate","It is a rock.","Water runs off it.","It splits into flat sheets.","granite, chalk"],
    ["a fossil","It is very, very old.","It is in a rock.","It has the shape of a shell.","a seashell, granite"],
    ["a shadow","It is dark.","It is on the ground.","It is on the other side from the Sun.","a puddle, the tree"]
  ];
  const {set,cards,piece,picture,tween,bg,box}=WaterArt;
  function draw(name){
    const k=name.replace(/^(a|the|an) /,'');
    if(k==='cliff')return bg('world','cliff-cut');
    if(k==='river')return bg('waters','bend-cut');
    if(k==='shadow')return box('',51,58,73,21,'tree-shadow')+piece('Sun',83,16,31,25)+piece('tree-summer-big',72,43,46,48);
    if(k==='puddle')return piece('water',50,63,82,39);
    if(k==='sea')return bg('world','open-sea');
    return picture(({water:'cup',mountain:'land-mountain',tree:'tree-summer-big',island:'land-island',lake:'land-lake'})[k]||k);
  }
  function shuffle(array){
    const result=array.slice();
    for(let i=result.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function start(list=rows,picture=draw){
    const deck=shuffle(list).slice(0,6);
    let timer,clue,row;
    const q={game:true,begin,play,dispose:()=>clearTimeout(timer)};
    function deal(){
      row=deck.pop();clue=1;
      q.answer=row[0];q.line=row[clue];
      set('world');
      cards(shuffle([row[0],...row[4].split(', ')]),picture,false,true);
    }
    function begin(item,c){
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(!c.active()||item.busy)return;
        if(Field.$('panel').open||document.hidden)return begin(item,c);
        hint(item,c);
      },5000);
    }
    function hint(item,c){
      if(clue<3){
        q.line=row[++clue];Field.ask(q);c.say(q.line);
      }
      if(clue<3)begin(item,c);
      else Field.mark(q.answer,'is-hint');
    }
    q.drop=(btn,copy,e,choose)=>choose(btn.dataset.key,copy);
    async function play(item,k,copy,c){
      clearTimeout(timer);item.busy=true;
      const card=Field.el(k);
      if(k!==q.answer){
        copy?.remove();
        await tween(card,[{rotate:'0deg'},{rotate:'-2deg'},{rotate:'2deg'},{rotate:'0deg'}],360);
        if(!c.active())return;
        item.busy=false;hint(item,c);
        return;
      }
      const node=copy||c.lift(card.firstChild);
      card.firstChild.style.visibility='hidden';
      await Promise.all([tween(node,[{translate:'0 0'},{translate:'0 -23%',scale:1.15},{translate:'0 -42%',opacity:0}],1320),c.feedback(k,1500)]);
      node.remove();
      if(!c.active())return;
      if(!deck.length)return c.end('You found them all. Well done.');
      deal();Field.$('feedback').textContent='';
      Field.ask(q);c.say(q.line);item.busy=false;begin(item,c);
    }
    deal();return q;
  }
  Field.games.push({stage:41,needs:[14,15,28,30,31,33],id:'clues',name:'What is it?',icon:'ice',start});
  return {start,draw};
})();
