// One camera plane for the paper, its moving layers and every touch target.
const GardenWorld = (() => {
  'use strict';
  const local = new Set(['mallow','stem','shore','tree','pool','beach','coast','lilies','bud','opening','bloom','tiny','pod','ripe','split','bee','heart','blossom','apple','core','buds','young','pip','up','down','wing','perch','bill',
    'garden','graze','peck','cane','lawn','pond','bed','close','walk','step','snail','blade','bite','bean','can','shoot','three']);
  const art = id => 'living-things/art/' + (local.has(id) ? 'world/' : '') + id + '.webp';
  const img = id => `<img draggable="false" src="${art(id)}" alt="">`;
  const pos = (x,y,w,h) => `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
  function piece(id,x,y,w,h,cls='',part='',name='') {
    const tag=part?'button':'span';
    const pose=/(^| )(peck|robin|nibbler|rabbit)( |$)/.test(cls) ? (id==='robin'?'peck':id==='rabbit'?'graze':'') : '';
    const hit=part?`data-part="${part}" aria-label="${name||part}"`:'';
    return `<${tag} class="cut ${cls}" style="${pos(x,y,w,h)}" ${hit}>${img(id)}${pose?img(pose):''}</${tag}>`;
  }
  const scene = (bg,body='',camera=[50,50,1],effect='') => ({bg,body,camera,effect});
  function camera([x,y,z]) {
    const shift=c=>Math.min(0,Math.max(100-100*z,50-c*z));
    return `translate(${shift(x)}%,${shift(y)}%) scale(${z})`;
  }
  function plane(s) {
    return `<div class="vista ${s.effect}" style="transform:${camera(s.camera)}">
      ${img(s.bg)}${s.body}</div>`;
  }
  const view = s => `<div class="grove${Feel.calm()?' still':''}">${plane(s)}</div>`;
  // Stay on the same physical sheet for a pan. Change scale at the end
  // of a push-in by dissolving to the next, more detailed painting.
  function paint(stage,s) {
    const g=stage.querySelector('.grove');
    if(!g) stage.innerHTML=view(s);
    else if(g.sheet!==s.bg+s.body) {
      const old=g.lastElementChild;
      old.inert=true;
      old.classList.add('outgoing');
      g.insertAdjacentHTML('beforeend',plane(s));
      if(Feel.calm()) old.remove();
      else setTimeout(()=>old.remove(),650);
    } else {
      const v=g.lastElementChild;
      v.style.transform=camera(s.camera);
      v.className='vista '+s.effect;
    }
    stage.firstElementChild.sheet=s.bg+s.body;
  }

  // The soil line in the full painting is at 58%. All growth states use
  // the same buried bean. Later compound leaves have one shared stalk.
  const growth=['seed','root','shoot','pair','new'];
  const times=['A seed','A root','A shoot','Two open leaves','A new leaf in three parts'];
  function plant(step,x=50,size=1,parts=[],columns=1) {
    const region=(id,label,box)=>parts.includes(id)?
      `<button class="cut region" aria-label="${label}" style="${pos(...box)}" data-part="${id}"></button>`:'';
    const frond=(id,...p)=>piece(...p,parts.includes(id)?id:'',id==='new'?'Leaf in three parts':'Single leaf');
    return `<div class="vine g${step}" style="${pos(x-22*size*columns,58-56*size,44*size*columns,96*size)}">
      <svg class="rootlet" viewBox="0 0 440 640" preserveAspectRatio="none" aria-hidden="true">
        <path d="M219 442 Q184 477 216 504 T217 557 Q202 584 231 625"/>
        <path d="M206 490 Q167 494 152 530 L118 557 M224 515 Q274 516 285 543 L318 565 M216 554 Q176 556 163 590 M214 582 Q253 580 277 609"/>
      </svg>
      <i class="vine-stem"></i>
      ${piece('bean',37,64,26,10,'buried')}
      ${piece('shoot',45,35,21,26,'hook')}
      ${frond('a','blade',3,24,48,23,'pair-a')}
      ${frond('b','blade',49,24,48,23,'pair-b')}
      ${frond('new','three',28,0,44,24,'latest')}
      ${region('seed','Bean seed',[30,58,40,18])}
      ${region('root','Root',[22,77,56,22])}
      ${region('stem','Stem',[39,46,22,15])}
    </div>`;
  }
  const sky = '<i class="sky-disc"></i><i class="twilight"></i><i class="moon-disc"></i>';
  const can = (interactive=false) => piece('can',64,21,30,30,'sprinkle',interactive?'water':'','Water the soil')+
    '<i class="shower"></i><i class="damp"></i>';
  function bed(step,effect='',extra='',focus=[50,50,1]) {
    return scene('bed',sky+plant(step)+extra,focus,effect);
  }
  const walk=piece('walk',52,17,22,24,'walker')+piece('step',52,17,22,24,'walker stride');
  const pondFish=piece('fish',55,39,17,13,'swimmer');
  const rabbit=piece('rabbit',21,36,30,46,'nibbler');
  const tuft=piece('grass',11,60,14,23,'tuft');
  const seeds=piece('grain',46,79,12,10,'meal');
  const robin=piece('robin',57,47,33,40,'peck');
  const hiding=(active=false)=>piece('snail',32,62,30,27,'sleeper')+
    piece('blade',17,29,51,62,'shelter',active?'lift':'','Lift the leaf');
  // A lifted leaflet stays registered with the cane at every zoom.
  const garden=(focus,effect='')=>scene('cane','<div class="bough">'+img('garden')+'</div>',focus,effect);
  function animals(all) {
    const beats=[];
    const add=(s,line,ms=3300)=>beats.push({...s,line,ms});
    add(garden(),'Who lives in our garden?',2200);
    add(garden([71,44,1.85],'wind'),'The wind moves a leaf.',2700);
    if(all) {
      add(scene('close',walk,undefined,'walking'),'A ladybird has spots.');
      add(scene('garden',piece('butterfly',65,6,17,20,'flutter'),[67,23,1.75],'landing'),'A butterfly visits the flowers.');
      add(scene('bed',piece('earthworm',27,65,47,23,'wriggle'),[50,71,1.25],'digging'),'A worm has no legs.');
    }
    const bank=tuft+rabbit+pondFish;
    add(scene('pond',bank,[27,55,1.45],'grazing'),'A rabbit eats grass.');
    add(scene('pond',bank,[27,45,1.8]),'It has long ears.',2450);
    add(scene('pond',bank,[70,43,1.85],'swimming'),'A fish swims with fins.');
    add(scene('pond',seeds+robin,[68,68,1.4],'feeding'),'A robin takes a seed in its beak.');
    add(scene('pond',seeds+robin,[72,63,1.75],'fed'),'It has feathers and two legs.',2900);
    if(all) {
      add(scene('lawn',hiding(),[48,65,1.32],'lifting'),'A snail has a shell.');
      add(scene('lawn',piece('bite',13,27,51,60)+piece('snail',36,63,32,24,'sleeper'),[43,62,1.4],'creep'),'It nibbles a leaf.');
    }
    add(garden(),'These animals eat food.',2450);
    if(all) {
      add(scene('lawn',hiding(),[45,64,1.23]),'Someone is hiding here.',1950);
      beats.push({...scene('lawn',hiding(true),[45,64,1.23]),line:'Lift the leaf.',act:'lift'});
      add(scene('lawn',hiding(),[45,64,1.23],'lifting'),'You found the snail!',3000);
    } else {
      add(scene('pond',robin),'The robin is hungry.',2400);
      beats.push({...scene('pond',robin+piece('grain',24,71,22,18,'offer','feed','Give the seeds')),line:'Give the robin the seeds.',act:'feed'});
      add(scene('pond',seeds+robin,undefined,'feeding'),'It takes a seed.',3000);
    }
    return beats;
  }

  function growing() {
    const beats=[];
    const add=(s,line,ms=3000)=>beats.push({...s,line,ms});
    // Inspect one seed first. The child starts the only growing sequence.
    add(garden(),'How did our bean grow?',2400);
    add(garden([68,49,1.9]),'Here are its leaves.',2400);
    add(garden([49,87,2.2]),'Down by the soil…',2300);
    add(bed(0),'A seed is buried here.',2800);
    add(bed(0,'','',[50,70,1.95]),'This is a bean seed.',2700);
    add(bed(0,'','',[50,59,1.45]),'Soil covers the seed.',2600);
    add(bed(0,'',can()),'The seed needs water.',2700);
    add(bed(0,'',can(),[70,43,1.2]),'Here is our watering can.',2300);
    beats.push({...bed(0,'',can(true)),line:'Choose the can to water the soil.',act:'water'});
    add(bed(0,'pour',can()),'Water soaks into the soil.',2600);
    add(bed(0,'night'),'Night comes.',1900);
    add(bed(1,'rooting'),'The root grows down.',2300);
    add(bed(1,'night'),'More nights pass.',1900);
    add(bed(2,'rising'),'The shoot comes up.',2300);
    add(bed(3,'unfold'),'Two leaves open together.',2400);
    add(row([0,2,3],[],true),'First a seed, then a shoot, then leaves.',3000);
    add(bed(3,'night'),'The seed halves stay under the soil.',2400);
    add(bed(4,'unroll'),'Later, a new leaf opens.',2400);
    add(bed(4,'','',[50,26,1.45]),'One leaf with three parts.',2400);
    return beats;
  }

  const facts = {
    fish:'The fish has fins.',rabbit:'The rabbit has long ears.',robin:'The robin has a beak.',
    snail:'The snail has a shell.',earthworm:'The worm has no legs.',butterfly:'The butterfly has patterned wings.',
    walk:'The ladybird has spots.',grass:'This is grass.',blade:'This is a leaf.',bite:'This leaf has holes.',
    daisy:'This is a flower.',grain:'These are seeds.',feather:'This is a feather.',
    water:'Here is the water.',land:'Here is the grass.',stem:'This is the stem.',
    soil:'This is soil.',sky:'This is the sky.',root:'The root grows down.',seed:'This is the seed.',a:'This is one of the first leaves.',
    b:'This is one of the first leaves.',new:'This leaf has three parts.'
  };
  const names={walk:'ladybird',earthworm:'worm',blade:'leaf',bite:'nibbled leaf',land:'grass',water:'pond'};
  function targets(ids,options={}) {
    const {food,hide,ground='pond',close}=options;
    const water=ids.includes('fish');
    const land=ids.filter(id=>id!=='fish');
    // Recognise fins on a different garden fish and the same animals
    // bending to eat. All are still while the child decides.
    const fish=close?'carp':'fish';
    let body=water?piece(fish,53,37,20,16,'swimmer','fish'):'';
    land.forEach((id,i)=>{
      const w=land.length===3?26:land.length===2?32:35;
      const x=land.length===3?4+33*i:land.length===2?10+i*46:11;
      const y=(food?72:water?94:87)-w*1.18;
      const insect=id==='walk'||id==='butterfly';
      const width=insect && ids.includes('robin') ? w*.80 : w;
      const pose=close&&!food&&!hide ? ({rabbit:'graze',robin:'peck',walk:'step'})[id]||id : id;
      body+=piece(pose,x+(w-width)/2,y,width,w*1.18,'visitor '+id,id,names[id]);
      if(hide) body+=piece('blade',x-5,y+w*.48,w,w*.96,'veil');
    });
    if(food) body+=piece(food,40,74,20,22,'gift');
    // A lower view along the grass bank for transfer. Keep moving pieces
    // at 1:1 scale so a drag always tracks the child's finger.
    return scene(ground,body,close&&!food?[50,water?63:69,1.075]:undefined,hide?'peek':food?'picnic':'');
  }
  const bank=gift=>scene('pond',
    '<button class="cut region" style="left:42%;top:35%;width:55%;height:20%" data-part="water" aria-label="Water"></button>'+
    '<button class="cut region" style="left:1%;top:56%;width:98%;height:43%" data-part="land" aria-label="Grass"></button>'+
    (gift==='fish'?piece('fish',55,39,16,13,'returning'):piece(gift,58,68,25,27,'gift')));

  // Carry a piece or simply choose its destination. A cancelled drag
  // releases the piece without submitting a guess.
  function bind(host) {
    const gift=host.querySelector('.vista:last-child .gift');
    if(!gift) return;
    const direction=gift.closest('.mirrored')?-1:1;
    gift.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      gift.setPointerCapture(e.pointerId);
      const release=()=>{
        gift.style.translate='';
        gift.onpointermove=gift.onpointerup=gift.onpointercancel=null;
      };
      gift.onpointermove=m=>{gift.style.translate=`${(m.clientX-e.clientX)*direction}px ${m.clientY-e.clientY}px`;};
      gift.onpointercancel=release;
      gift.onpointerup=m=>{
        release();
        if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<5) return;
        gift.style.pointerEvents='none';
        const b=document.elementFromPoint(m.clientX,m.clientY)?.closest('[data-part],[data-also]');
        gift.style.pointerEvents='';
        if(b && host.contains(b)) b.click();
      };
    };
  }
  function finish(host,b) {
    const gift=host.querySelector('.vista:last-child .gift');
    if(gift?.classList.contains('sprinkle')) {
      gift.closest('.vista').classList.add('pour');
      gift.style.pointerEvents='none';
    } else if(gift && !gift.classList.contains('replacement')) {
      const a=gift.getBoundingClientRect(), z=b.getBoundingClientRect();
      const eat=b.classList.contains('visitor');
      const beak=b.dataset.part==='beak';
      const bean=b.dataset.part==='pod';
      gift.style.transition='translate .64s ease, scale .64s ease';
      const mirror=!!gift.closest('.mirrored');
      const x=eat ? .01 : beak ? .28 : bean ? .69 : .5;
      const dx=z.left+z.width*(mirror?1-x:x)-a.left-a.width/2;
      gift.style.translate=`${mirror?-dx:dx}px ${z.top+z.height*(eat ? .96 : .5)-a.top-a.height/2}px`;
      gift.style.scale=eat||beak||bean?'.38':'.8';
      gift.style.pointerEvents='none';
    }
    host.querySelector('.vista:last-child').classList.add('solved');
  }
  function row(series,choices=[],ordered=false) {
    const size=series.length===2 ? .94 : .71;
    let body='';
    series.forEach((step,i)=>{
      const x=series.length===2?25+50*i:17+33*i;
      const content=plant(step,50,size,[],series.length);
      body+=choices.includes(step)?
        `<button class="moment" style="left:${x}%;width:${100/series.length}%" data-part="${growth[step]}" aria-label="${times[step]}">${content}</button>`:
        `<div class="moment" style="left:${x}%;width:${100/series.length}%">${content}</div>`;
      if(ordered && i) body+=`<i class="trail" style="left:${x-(series.length===2?25:16.5)}%"></i>`;
    });
    return scene('bed',body);
  }
  function fillLeaf() {
    const outline=`<svg width="0" height="0" aria-hidden="true"><filter id="blade-rim">
      <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="outer"/>
      <feComposite in="outer" in2="SourceAlpha" operator="out" result="edge"/>
      <feFlood flood-color="#51642c"/><feComposite in2="edge" operator="in"/></filter></svg>`;
    return scene('bed',outline+plant(4,50,1,['a','b','new'])+
      piece('blade',4,64,21.12,22.08,'gift replacement'),undefined,'puzzle');
  }
  function waterAgain() {
    return scene('bed',sky+plant(1)+
      '<button class="cut region" style="left:14%;top:8%;width:45%;height:36%" aria-label="Sky" data-part="sky"></button>'+
      '<button class="cut region" style="left:4%;top:57%;width:92%;height:42%" aria-label="Soil" data-part="soil"></button>'+
      can().replace('sprinkle','sprinkle gift'));
  }
  const journeys=gardenJourneys({scene,garden,piece,pos,img});
  const stories={...journeys.stories,2:animals,4:growing};
  const practice=gardenPractice({scene,piece,img,pos,view,art,plant,row,fillLeaf,waterAgain,
    targets,bank,growth,times,facts,...journeys});
  function enter(stage,previous) {
    if(!previous || Feel.calm()) return;
    // Even during a dissolve the outline must show only the bird being fitted.
    if(previous.classList.contains('sketch') || stage.querySelector('.sketch')) return;
    previous.inert=true;
    previous.querySelectorAll('[data-part]').forEach(b=>b.removeAttribute('data-part'));
    const g=stage.firstElementChild;
    g.prepend(previous);
    previous.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'})
      .finished.then(()=>previous.remove(),()=>previous.remove());
  }
  return {cover:()=>view(garden()),enter,story:(n,all)=>stories[n](all),paint,...practice,finish,bind};
})();
