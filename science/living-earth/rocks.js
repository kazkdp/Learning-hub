const Rocks = (() => {
  const { add,desk,answers,el,words,capital } = Field;
  const { img,art } = Earth;
  const { animate } = Seasons;
  const layers=['grass','soil','rock'];
  const tips=['It is green.','It is dark brown.','It is hard and grey.'];
  add(25,'dig',0,'find','spade','Dig down to the soil.',tips[1],'Yes! This is soil.');
  layers.forEach((k,i)=>add(25,k,1,'find',k,'Tap the '+k+'.',tips[i],'Yes! The '+k+'.',layers.filter(x=>x!==k)));
  add(25,'under',2,'word');
  add(25,'order',3,'order','grass','Put the ground in order. Start at the top.','Start with the green one.',
    'Yes! Grass, soil, rock.',[],{sequence:layers,choices:layers});

  const bits=['stone','dead-leaf','sand','twig','root','snail-shell'];
  const rockNames=['granite','sandstone','slate','chalk'];
  const details=['It has crystals.','It has grains of sand.','It has flat sheets.','It is white.'];
  const sorting=['rock','living things'];
  ['A stone is a bit of rock.','A leaf comes from a plant.','Sand is tiny bits of rock.',
    'A twig comes from a tree.','A root comes from a plant.','A snail lived in it.'].forEach((tip,i)=>{
    const source=['rock','a plant','rock','a tree','a plant','an animal'][i];
    add(26,bits[i].split('-').at(-1),[1,1,2,2,2,3][i],'sort',source==='rock'?'rock':'living things',
      'Where does this come from?',tip,'Yes! It comes from '+source+'.',[],{piece:bits[i],choices:sorting});
  });
  add(26,'made',3,'word','bits of rock and dead plants','What is soil made of?','Think of the stone and the leaf.',
    'Yes! Bits of rock, dead plants and animals.',['only water']);
  add(27,'look',0,'pick','slate','Look closely at the slate.',details[2],'Yes! Slate has flat sheets.','chalk');
  rockNames.forEach((k,i)=>{
    add(27,k,1,'pick',k,'Tap the '+k+'.',details[i],'Yes! '+capital(k)+'.',rockNames.filter(x=>x!==k));
    const absorb = ['chalk','sandstone'].includes(k);
    add(28,k,i===0 || i===3 ? 1 : 2,'test',absorb?'soaks in':'runs off','Drip water on it.','Watch the drop.',
      'Yes! Water '+(absorb?'soaks into ':'runs off ')+k+'.',[],{rock:k,choices:['soaks in','runs off']});
  });
  add(27,'word',2,'word',null,'Which rock is this?');
  add(27,'close',3,'pick',null,'Which rock is this, close up?');
  add(28,'soft',2,'test','chalk','Scratch them.','Look for the scratch.','Yes! Chalk is soft.','granite');
  add(28,'hard',2,'test','granite','Scratch them.','Look for no scratch.','Yes! Granite is hard.','chalk');
  add(28,'roof',3,'pick','slate','Which rock is best for a roof?','Rain must run off a roof.','Yes! Rain runs off slate.','chalk');

  function vary(q,shuffle,count) {
    if (q.id==='s25-under') {
      const i=count%2;
      q.answer=layers[i+1];
      q.choices=layers;
      q.line='What is under the '+layers[i]+'?';
      q.tip=tips[i+1];
      q.yes='Yes! '+capital(q.answer)+' is under the '+layers[i]+'.';
    }
    if (q.stage===27 && !q.answer) {
      const i=count%4;
      q.answer=rockNames[i];
      q.others=rockNames.filter(x=>x!==q.answer);
      q.tip=details[i];
      q.yes='Yes! It is '+q.answer+'.';
    }
    if (q.stage===28 && q.kind==='test') {
      if (q.example) q.yes='Yes! It soaks in.';
      q.question=q.rock?'Does the water soak in or run off?':'Which rock is '+(q.answer==='chalk'?'soft':'hard')+'?';
      if (q.step===2 && q.rock) q.line=q.question;
    }
  }

  const spade='<button class="dig-tool" aria-label="spade" data-key="spade">'+img('spade')+'</button>';
  function digger(tool=true) {
    desk.className='digger';
    desk.innerHTML=img('ground')+(tool?spade:'');
  }
  async function dig(depth,duration=1250) {
    const sheet=desk.querySelector('.ground');
    const from=sheet.style.transform||'none';
    const transform='translateY('+[0,-20,-125/2.25][depth]+'%)';
    sheet.style.transform=transform;
    await animate(sheet,[{transform:from},{transform}],duration);
  }
  function peel(kind,q) {
    if (!desk.classList.contains('digger')) digger(false);
    const soil=kind==='soil',sheet=desk.querySelector('.ground');
    const tool=desk.querySelector('.dig-tool:not([hidden])');
    const from=soil?45:0, distance=soil?80:45;
    Motion.fit();
    const layer=Seasons.add('peel',img('ground'),[768,512,1536,1024],Paper.still()?desk:Motion.out);
    layer.classList.add(soil?'soil':'grass');
    const start=tool?130:soil?535:70;
    return {node:tool||layer,control:true,point:v=>[tool?1152:768,start+(soil&&!tool?-425:365)*v],
      bounds:()=>layer.getBoundingClientRect(),
      next:soil||kind==='dig'&&!q.game?null:'soil',
      paint(v) {
        if (!layer.isConnected) return;
        const progress=Paper.still()?Math.round(v):v;
        sheet.style.transform='translateY('+(-(from+distance*progress)/2.25)+'%)';
        if (!Paper.still()) {
          layer.style.transform='translateY('+((soil?-18:31)*v)+'%) scale('+(1+.32*v)+')';
          if (tool) tool.style.transform='rotate('+(-32*Math.sin(v*Math.PI))+'deg)';
        }
        layer.style.opacity=Math.min(1,2-2*v);
      },end(){layer.remove();}};
  }
  async function handful() {
    Boards.lay('handful',img('soil'));
    const soil=desk.firstChild;
    if (Paper.still()) return soil.animate({opacity:[0,1]},500).finished;
    Motion.fit();
    const lifted=Seasons.add('soil',img('soil'),[768,512,998,717],Motion.out);
    lifted.classList.add('raised');
    soil.style.opacity=0;
    await animate(lifted,[{transform:'translateY(70%) scale(.15)'},{transform:'scale(1.56)'},{transform:'scale(1)'}],1920);
    lifted.remove(); soil.style.opacity=1;
  }
  function crossSection(q) {
    Boards.lay('section',`<div class="cutaway">${img('ground')}${layers.map(k=>{
      const live=q.kind==='find' && q.choices.includes(k);
      return `<button class="stratum" aria-label="${k}" ${live?'data-key="'+k+'"':'disabled'}
        style="opacity:${!live ? (q.kind==='find' ? .73 : 0) : 1}"></button>`;
    }).join('')}</div>`);
  }
  function slice(k) {
    return '<span class="sample '+k+'">'+img('ground')+'</span>';
  }
  function sort(q) {
    Boards.draw(q);
    const put = async (k,copy,c,hand) => {
      const src=Field.$('piece').firstChild, dest=el(k).lastChild;
      await Boards.carry(src,dest,copy,hand,c.lift);
      dest.innerHTML='<span class="token">'+img(q.piece)+'</span>';
    };
    q.accept=(k,copy,c)=>put(k,copy,c);
    q.reject=async(k,copy,c)=>{
      if (copy) await Boards.back(copy,Field.$('piece').firstChild);
    };
    return put;
  }
  const lens = k=>'<span class="lens">'+img(k+'-close')+img('glass')+'</span>';
  async function magnify(node,k,s) {
    node.insertAdjacentHTML('beforeend',lens(k));
    const glass=node.lastElementChild;
    await Promise.all([animate(glass,[{translate:'85% -44%'},{translate:'0 0'}],1150),
      s?.go(glass,{ms:1150})]);
  }
  function pictures(q) {
    if (q.id==='s27-close') {
      Boards.lay('close-up',img(q.answer+'-close'));
      Field.tray(q.choices,img);
    } else {
      Boards.lay('pictures count-'+q.choices.length,q.choices.map(k=>
        `<button class="pp-card" data-key="${k}" aria-label="${k}">${img(k)}</button>`).join(''));
      if (q.id==='s27-look') q.accept=async k=>{ await magnify(el(k),k); };
    }
  }

  function bench(list,tool) {
    Boards.lay('bench',list.map(k=>`<div class="specimen" data-rock="${k}">${img(k)}</div>`).join('')+
      (tool?`<button class="test-tool" data-key="${tool}" aria-label="${tool}">${img(tool)}</button>`:''));
  }
  async function test(k,scratch=false,slow=false) {
    const rock=desk.querySelector('[data-rock="'+k+'"]');
    if (!rock) return;
    rock.querySelectorAll('i,.coin,.drop').forEach(p=>p.remove());
    rock.insertAdjacentHTML('beforeend',img(scratch?'coin':'drop'));
    const tool=rock.lastElementChild;
    if (scratch) {
      if (k==='chalk') {
        rock.insertAdjacentHTML('beforeend','<i class="groove"></i>');
        rock.lastChild.style.transformOrigin='left';
        animate(rock.lastChild,[{scale:'0 1'},{scale:'1 1'}],1300);
      }
      await animate(tool,[{translate:'-180% 0'},{translate:'0 0'}],1300);
    } else {
      const absorb=['chalk','sandstone'].includes(k);
      const drift=(dx,dy)=>({transform:'translate('+dx*rock.clientWidth+'px,'+dy*rock.clientHeight+'px)'});
      await animate(tool,[drift(0,-.54),drift(0,0)],slow?1450:780);
      if (absorb) {
        tool.hidden=true;
        rock.insertAdjacentHTML('beforeend','<i class="stain"></i>');
        await animate(rock.lastChild,[{scale:.2},{scale:1}],slow?1650:930);
      } else {
        await animate(tool,[drift(0,0),drift(.37,.1),drift(.58,.84)],slow?2100:1250);
        if (Paper.still()) { tool.style.left='100%'; tool.style.top='88%'; return; }
      }
    }
    tool.remove();
  }
  function experiment(q) {
    const scratch=!q.rock, predict=!scratch&&q.step===2;
    bench(scratch?['chalk','granite']:[q.rock],predict?null:scratch?'coin':'drop');
    const run=async (k,c)=>{
      desk.querySelector('.test-tool')?.remove();
      if (scratch) {
        await test('chalk',true);
        if (c.active()) await test('granite',true);
      } else await test(q.rock);
      if (!c.active()) return;
      delete q.before;
      q.kind='word';
      q.line=q.question;
      words(q);
    };
    if (predict) {
      q.kind='word';
      words(q);
      q.accept=async(k,copy,c)=>{ if (!desk.querySelector('.stain,.drop')) await test(q.rock); };
    } else q.before=run;
    if (!scratch) q.reject=async()=>{
      await test(q.rock,false,true);
      q.accept=()=>{};
    };
  }
  function draw(q) {
    if (q.id==='s25-dig') {
      digger();
    } else if (q.kind==='order') Fossils.order(q,layers,slice,tips);
    else if (q.stage===25) crossSection(q);
    else if (q.kind==='sort') sort(q);
    else if (q.kind==='pick') pictures(q);
    else if (q.kind==='test') experiment(q);
    else Boards.lay('close-up',img(q.stage===26?'soil':q.answer));
  }
  for (let n=25;n<=28;n++) Field.lessons[n]={vary,draw};
  return { peel,handful,digger,dig,sort,bench,test,pictures,magnify,experiment,bits,rockNames };
})();
