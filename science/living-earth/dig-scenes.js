(() => {
  const { desk,answers,el,mark } = Field;
  const { img,art } = Earth;
  const { animate } = Seasons;
  const R=Rocks, F=Fossils;
  const lines = {
    25: [
      'Grass grows on top.',
      'I peel back the grass.',
      'Under the grass is soil.',
      'I peel back the soil.',
      'Under the soil is rock.',
      'Grass, soil, rock.',
      'I dig down to the soil.'
    ],
    26: [
      'This is soil.',
      'Some bits come from rock.',
      'Some bits come from dead plants.',
      'Some bits come from dead animals.',
      'Mixed together, they make soil.',
      'The stone comes from rock.'
    ],
    27: [
      'This is granite. It has crystals you can see.',
      'This is sandstone. It is made of grains of sand.',
      'This is slate. It splits into flat sheets.',
      'This is chalk. It is white and soft.',
      'I look closely at the slate.'
    ],
    28: [
      'Water soaks into chalk.',
      'It soaks into sandstone.',
      'Water runs off granite.',
      'It runs off slate.',
      'A coin scratches chalk. Chalk is soft.',
      'It doesn\'t scratch granite. Granite is hard.',
      'I drip water on the chalk. It soaks in.'
    ],
    29: [
      'An animal in a shell dies. The shell sinks.',
      'Mud covers the shell.',
      'More and more mud. It takes millions of years.',
      'The mud turns to rock. The shell turns to stone.',
      'This is a fossil.',
      'I cover the shell with mud.'
    ],
    30: [
      'First, the shell sinks.',
      'Then mud covers it.',
      'Then the mud turns to rock.',
      'Last, the fossil is found.',
      'First, the shell sinks.'
    ],
    31: [
      'The Sun is behind a cloud. The tree has no clear shadow.',
      'The Sun shines on the tree.',
      'The tree blocks the light. This is its shadow.',
      'The shadow is always on the other side from the Sun.',
      'I tap the shadow.'
    ],
    32: [
      'It is morning. The Sun is low. The shadow is long.',
      'It is midday. The Sun is high. The shadow is short.',
      'It is evening. The Sun is low. The shadow is long again.',
      'I want a short shadow. I slide the Sun up high.'
    ]
  };

  function setup(q) {
    if (q.stage===26) {R.digger(false);R.dig(1,0);}
    if (q.stage===27) {R.digger(false);R.dig(2,0);}
    if (q.stage===30) F.path(F.scenes,[],F.picture);
    if (q.stage>=31) Shadows.setup(q);
  }
  async function ground(i,s) {
    if (i===1) {
      desk.innerHTML=Earth.svg(`<clipPath id="hill-lift"><path d="${Land.front}"/></clipPath><image href="${art('world')}" width="1536" height="1024" clip-path="url(#hill-lift)"/>`);
      await animate(desk.firstChild,[{translate:'0 0'},{translate:'0 -6%'}],700);
      R.digger();
      await animate(desk,[{scale:.12,translate:'-28% 29%'},{scale:1,translate:'0 0'}],960);
    }
    desk.querySelector('svg')?.remove();
    if (i===2||i===4) {
      desk.querySelector('.dig-tool').hidden=true;
      return Hands.demo(s,i===2?'grass':'soil');
    }
    if (i===6) {
      await R.dig(0,2400);
      desk.querySelector('.dig-tool').hidden=false;
    }
    if (i===7) { await s.tap(el('spade')); await Hands.demo(s,'dig'); }
    i=(i+1)/2;
    if (i<=3) desk.insertAdjacentHTML('beforeend',Earth.svg(Paper.label({
      word:['grass','soil','rock'][i-1],pin:[647,i===1?54:515],at:[316,i===1?282:300],size:Math.max(52,25000/desk.clientWidth)})));
  }
  function centre(node) {
    return {transform:'translate('+(desk.clientWidth/2-node.offsetLeft)+'px,'+(desk.clientHeight/2-node.offsetTop)+'px)'};
  }
  async function soil(i,s,lift,q) {
    if (i===1) {
      return R.handful();
    }
    if (i===2) {
      desk.innerHTML=R.bits.map((k,j)=>`<div style="left:${20+30*(j%3)}%;top:${j<3?28:73}%">${img(k)}</div>`).join('');
      await Promise.all([...desk.children].map(p=>animate(p,[centre(p),{transform:'none'}],980)));
    }
    if (i>=2&&i<=4) {
      const focus=[[0,2],[1,3,4],[5]][i-2];
      return Promise.all([...desk.children].map((p,j)=>{
        p.style.opacity=focus.includes(j)?1:.33;
        return focus.includes(j)?animate(p,[{scale:1},{scale:1.23},{scale:1}],1540):null;
      }));
    }
    if (i===5) {
      await Promise.all([...desk.children].map(p=>{
        p.style.opacity=1;
        return animate(p,[{transform:'none'},centre(p)],1200);
      }));
      desk.innerHTML=img('soil');
    }
    if (i===6) await R.sort(q)('rock',null,{lift},s);
  }
  async function inspect(i,s,q) {
    if (i<5) {
      const k=R.rockNames[i-1];
      desk.querySelector('.specimen')?.remove();
      desk.insertAdjacentHTML('beforeend','<div class="specimen">'+img(k)+'</div>');
      const node=desk.lastChild;
      await animate(node,[{scale:.12,translate:'0 50%'},{scale:1,translate:'0 0'}],1050);
      await R.magnify(node,k);
    } else {
      R.pictures(q);
      await R.magnify(el('slate'),'slate',s);
    }
  }
  async function testing(i,s,q) {
    if (i<7) {
      const k=['chalk','sandstone','granite','slate','chalk','granite'][i-1];
      R.bench([k]);
      return R.test(k,i>4);
    }
    R.experiment(q);
    await s.tap(el('drop'));
    await q.before('drop',{active:()=>true});
    await s.tap(el('soaks in'));
    mark('soaks in','is-right');
  }
  async function fossil(i,s) {
    if (i===1) {
      F.bed();
      await animate(desk,[{translate:'0 100%'},{translate:'0 0'}],1250);
      return animate(desk.querySelector('.buried'),[{translate:'-50% -260%'},{translate:'-50% -50%'}],2150);
    }
    if (i===2) return F.cover();
    if (i===3) {
      const bar=Seasons.timeBar();
      const strip=Field.$('paper').querySelector('[data-part=time]');
      desk.append(strip);
      Object.assign(strip.style,{left:'50%',top:'18%',width:'58%',height:'5%'});
      for (let j=0;j<3;j++) {
        desk.insertAdjacentHTML('beforeend',img('mound'));
        const mud=desk.lastChild;
        mud.style.bottom=(6+j*4)+'%';
        await animate(mud,[{translate:'0 -240%'},{translate:'0 0'}],850);
      }
      await bar;
    }
    if (i===4) {
      const layer=desk.querySelector('.buried');
      desk.querySelectorAll(':scope > .mound').forEach(m=>m.remove());
      layer.innerHTML=img('layers')+img('fossil');
      await animate(layer,[{opacity:.15},{opacity:1}],1700);
    }
    if (i===5) {
      const layer=desk.querySelector('.buried');
      layer.classList.add('open');
      await animate(layer,[{translate:'-50% -26%',scale:.55},{translate:'-50% -50%',scale:1}],900);
      layer.innerHTML=img('split');
      await animate(layer.firstChild,[{scale:'1 .65'},{scale:1}],680);
    }
    if (i===6) {
      F.bed('seashell',true);
      await s.tap(el('mud'));
      await Hands.demo(s,'mud');
    }
  }
  async function sequence(i,s,lift) {
    if (i<5) {
      for (const [j,hole] of [...desk.children].slice(1).entries()) hole.classList.toggle('lit',i===j+1);
    } else {
      F.path(F.scenes,F.scenes,F.picture);
      Field.tray(['covered','split','seashell','layers'],F.picture);
      await Boards.carry(el('seashell').firstChild,desk.querySelector('.next'),null,s,lift);
      desk.querySelector('.next').innerHTML=F.picture('seashell');
    }
  }
  function act(q,i,s,lift) {
    if (q.stage>=31) return Shadows.act(q,i,s);
    return [ground,soil,()=>inspect(i,s,q),()=>testing(i,s,q),fossil,sequence][q.stage-25](i,s,lift,q);
  }
  for (let n=25;n<=32;n++) Field.scenes[n]={lines,setup,act};
})();
