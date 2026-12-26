const Land = (() => {
  const { $,desk,answers,el,add,found,words,spot } = Field;
  add(13,'mountain',1,'find','mountain','Tap the mountain.',
    "It is the highest land.","Yes! The mountain.",'forest lake sea');
  add(13,'hill',1,'find','hill','Tap a hill.',
    "It is green and round on top.","Yes! A hill.",'mountain sea forest');
  add(13,'forest',1,'find','forest','Tap the forest.',
    "It has lots of trees.","Yes! The forest.",'mountain sea lake');
  add(13,'valley',2,'find','valley','Tap the valley.',
    "It is low land between hills.","Yes! The valley.",'mountain forest sea');
  add(13,'high',2,'word','mountain','Which is higher?',
    "Look at the top of the picture.","Yes! A mountain is higher than a hill.",'hill');
  add(14,'river',1,'find','river','Tap the river.',
    "It is long, and it bends.","Yes! The river.",'lake forest mountain');
  add(14,'lake',1,'find','lake','Tap the lake.',
    "It has land all round it.","Yes! The lake.",'sea river forest');
  add(14,'sea',1,'find','sea','Tap the sea.',
    "It is the biggest water.","Yes! The sea.",'lake river mountain');
  add(14,'salty',2,'word','sea','Which water is salty?',
    "It is very big.","Yes! The sea is salty.",'river lake');
  add(14,'downhill',2,'word','river','Which water runs downhill?',
    "It is long, and it bends.","Yes! A river runs downhill.",'lake sea');
  add(14,'round',3,'word','lake','Which water has land all round it?',
    "I could walk all the way round it.","Yes! A lake has land all round it.",'river sea');
  add(15,'beach',1,'find','beach','Tap the beach.',
    "It has sand.","Yes! The beach.",'island cliff sea');
  add(15,'cliff',1,'find','cliff','Tap the cliff.',
    "It is high and steep.","Yes! The cliff.",'island beach sea');
  add(15,'island',1,'find','island','Tap the island.',
    "It has water all round it.","Yes! The island.",'beach cliff');
  add(15,'water',2,'word','island','What has water all round it?',
    "It is out in the sea.","Yes! An island.",'beach cliff');
  add(15,'coast',2,'word','coast','Where does the land meet the sea?',
    "Think of the beach.","Yes! At the coast.",'forest valley');
  const tips = {
    mountain:'It is the highest land.', hill:'It is green and round on top.', forest:'It has lots of trees.',
    river:'It is long, and it bends.', lake:'It has land all round it.', sea:'It is the biggest water.',
    beach:'It has sand.', cliff:'It is high and steep.', island:'It has water all round it.'
  };
  const names = Object.keys(tips), coast = names.slice(6);
  for (const k of names) add(16,k,coast.includes(k)||k==='hill'?2:1,'label',k,'What is this called?',tips[k],
    k==='hill'?'Yes! A hill.':'Yes! The '+k+'.',names.filter(x=>x!==k));
  const homes = {mountain:[341,455,512,370],forest:[725,598,280,76],lake:[170,709.5,230,67],
    island:[1362,572,184,66],house:[605.5,768.5,119,125]};
  const pieces = Object.keys(homes);
  ['It is on the land, behind the lake.','It is near the mountain.',tips.lake,tips.island,'It is on the front hill.']
    .forEach((tip,i) => add(17,pieces[i],1,'back',pieces[i],'Put the '+pieces[i]+' back.',tip,'Yes! The '+pieces[i]+' is back.'));
  const slide = 'Slide the handle. Look from above.';
  add(18,'slide',0,'slide','above',slide,'','Yes! You are looking from above.');
  const topTips = {house:'You can see its red roof.',forest:'You can see the tops of the trees.',mountain:'It is grey and brown.'};
  const water = ['lake','river','sea','island'];
  for (const k of water.concat(Object.keys(topTips))) add(18,k,water.includes(k)?1:2,'find',k,
    'Tap the '+k+'.',topTips[k]||tips[k],'Yes! The '+k+' from above.',water.includes(k)?Object.keys(topTips):'lake island sea');
  add(18,'view',2,'word','from above','Where are we looking from?','I can see the tops of things.','Yes! From above.','from');
  for (const [wrong,k,other,tip,article] of [
    ['sea','hill','river',tips.hill,'the'],['lake','forest','river','Look at the trees.','a'],
    ['river','mountain','valley','Look at the highest land.','a'],['forest','lake','hill','Look at the water with land all round it.','a'],
    ['mountain','sea','lake','Look at the biggest water.','a'],['beach','cliff','island','Look at the high, steep land.','a'],
    ['island','beach','cliff','Look at the sand.','an']
  ]) add(19,wrong,wrong==='sea'?0:['lake','river','forest'].includes(wrong)?1:2,'fix',k,
    'One name is wrong. Tap it.',tip,'Yes! It is '+(k==='sea'?'the ':'a ')+k+'.',[],
    {wrong,other,after:'Yes! That is not '+article+' '+wrong+'.'});

  function vary(q,shuffle,count,counts) {
    const {stage,step,answer:k,example} = q;
    const pool=Worlds.words(q.place);
    if (stage<=15 && q.kind==='find') {
      // In Uplands the river is part of the valley. Use the full valley
      // for the land lesson and the river alone for the water lesson.
      const omit=q.place==='uplands' ? (stage===13?'river':'valley') : null;
      const available=pool.filter(p=>p!==k && p!==omit);
      const preferred=available.filter(p=>q.others.includes(p));
      const rest=available.filter(p=>!preferred.includes(p));
      q.others=[...shuffle(preferred),...shuffle(rest)].slice(0,3);
      if (k==='valley') q.right=['valley','river'];
    }
    if (stage===16) {
      // All nine names can be asked for, with two, three or four cards in the tray.
      const other=pool.filter(p=>p!==k && names.includes(p));
      q.choices=example?['river','forest']:[k,...shuffle(other).slice(0,step+1)];
    }
    if (stage===17) {
      const missing = step===2 ? shuffle(pieces.filter(p=>p!==k)).slice(0,2) : [];
      const wrong = k==='island'?'meadow':'sea';
      q.missing = [k,...missing];
      q.choices = [k,wrong,...(step===1?['sky']:missing)];
    }
    if (stage===18) {
      if (q.kind==='word') {
        if (count%2) Object.assign(q,{answer:'from the side',tip:'I can see the sky.',yes:'Yes! From the side.'});
        q.choices=['from above','from the side'];
      } else if (q.kind==='find') {
        if (q.fixed && k==='house') q.choices=['house','lake'];
        const previous = Object.keys(above).reduce((sum,name)=>sum+(counts['s18-'+name]||0),0);
        q.slide = !q.fixed && previous%2===1;
      }
    }
    if (stage===19) {
      // Avoid two copies of the wrong name when there are spare places.
      // The home coast needs all four places at the last step.
      const other=shuffle(pool.filter(p=>p!==k && p!==q.wrong));
      if (pool.includes(q.wrong)) other.push(q.wrong);
      q.choices = example ? ['mountain','lake','hill'] : [k,...other.slice(0,step+1)];
      q.cards = example ? [k,q.other] : shuffle([k,q.other]);
    }
  }

  const front = 'M0 791C228 770 311 705 490 786S799 838 938 888Q822 872 668 885C510 895 440 833 240 855Q100 872 0 871Z';
  const paths = {
    mountain:Earth.outlines.mountain, cliff:Earth.outlines.cliff,
    hill:front+'M0 513Q90 477 152 487L141 516 112 554 86 610 0 626ZM518 490Q603 469 665 494L750 528Q870 514 910 510Q970 505 1045 540Q1170 540 1205 578H905L990 616 870 638 595 635Z M701 718Q921 612 990 616Q1110 614 1120 647L1054 662 1066 675 1015 689 979 689 940 706 944 711 875 748Q722 741 701 718Z',
    valley:'M285 621Q541 642 868 638L698 718 862 800 520 787 290 744Z',
    forest:'M586 635V591Q605 563 623 577Q637 562 650 573Q668 551 687 576Q693 566 712 574Q735 556 747 578Q788 549 805 578Q819 572 829 586Q850 566 863 602V637Q735 625 586 635Z',
    river:'M357 630Q491 627 505 654C533 690 658 656 701 718C713 741 820 734 875 749L949 784 872 808C818 754 690 795 656 730C626 688 492 708 482 669Q474 639 357 630Z',
    lake:'M57 708C50 670 282 666 283 705C286 737 170 748 125 733C97 725 61 735 57 708Z',
    beach:'M872 808Q906 834 980 842Q1066 848 1114 890Q1148 920 1210 940C1068 928 1070 883 875 864Q825 841 872 808ZM950 783L1142 745 1136 729Q1226 754 1080 781Q1059 799 950 783Z',
    island:'M1271 595Q1300 561 1316 556Q1360 531 1383 549Q1430 559 1453 596Q1380 604 1271 595Z',
    sea:'M905 578H1290L1271 595Q1380 604 1453 596L1432 578H1536V957Q1340 966 1210 940Q1148 920 1114 890Q1066 848 980 842Q906 834 872 808L950 783Q1059 799 1080 781Q1226 754 1136 729L1116 692 1117 645Q1110 614 990 616Z'
  };
  const above = {
    mountain:'M27 280L70 183 114 147 145 82 211 19 244 15Q329 110 440 30L500 84 532 140 567 167 582 220Q531 270 546 333Q543 368 424 355L303 392 68 341Z',
    house:'M510 676L579 602 646 677H628V742L528 737V677Z',
    forest:'M557 328V280L692 250 752 277 816 248 889 290V361H557Z',
    lake:'M65 548C68 492 161 499 191 476Q245 466 303 503C354 564 247 574 220 604Q164 632 74 579Z',
    river:'M376 369Q434 387 426 444C433 573 596 489 633 580C672 701 773 625 829 698L922 655C842 559 727 662 686 542C643 428 492 529 470 425Q465 384 424 355Z',
    island:'M1252 190C1270 148 1300 166 1335 117Q1368 99 1405 145Q1485 166 1460 211L1365 244 1266 219Z',
    sea:'M793 0H1536V932Q1073 955 1041 836C1010 724 872 808 829 698L922 655Q1037 703 1077 625Q1247 514 1130 469L1112 389Q1088 349 1032 330Q984 312 957 232C897 133 697 238 793 0Z'
  };
  above.sea += above.island;
  const pins = {mountain:[307,446],hill:[194,813],valley:[454,710],forest:[733,598],lake:[166,707],
    river:[603,688],sea:[1270,753],cliff:[1008,729],beach:[993,864],island:[1360,577],house:[607,761]};
  const mapPins = {mountain:[300,204],house:[580,682],forest:[721,307],lake:[186,542],
    river:[594,509],sea:[1307,600],island:[1365,184]};
  function find(q) {
    const top = q.stage===18, map=Worlds.maps[q.place];
    const shapes = top ? above : map?.paths || {...paths,hill:front};
    const keys = q.choices;
    const coords = top ? mapPins : map?.pins || pins;
    const order=k=>k==='island'?2:['hill','valley','sea'].includes(k)?0:1;
    const path = k => `<path fill-rule="evenodd" d="${shapes[k]}" data-key="${k}"/>`;
    const mask = q.step===2 ? '' : `<defs><mask id="pale"><rect width="1536" height="1024" fill="white"/>${
      keys.map(k=>path(k).replace('data-key','fill="black" data-mask')).join('')}</mask></defs>
      <rect width="1536" height="1024" fill="var(--paper-page)" opacity=".68" mask="url(#pale)"/>`;
    desk.insertAdjacentHTML('beforeend',keys.map(k=>{
      const [x,y]=top||map?Worlds.point(coords[k],q.flip):Motion.project(...coords[k],k==='mountain'?.9:k==='hill'?1.14:1);
      return spot(k,[x/15.36,y/10.24],top?'hit feature':'hit feature outlined');
    }).join('')+
      Earth.svg(mask+keys.slice().sort((a,b)=>order(a)-order(b)).map(path).join('')));
    if (q.flip) desk.lastChild.style.scale='-1 1';
    if (q.place==='coast') desk.lastChild.setAttribute('viewBox','696 464 840 560');
    if (q.slide) desk.lastChild.animate({opacity:[0,1]},500);
  }
  const at={mountain:[262,97],hill:[765,102],forest:[768,310],lake:[258,105],
    river:[762,307],sea:[1275,284]};
  const nearAt={cliff:[1113,510],beach:[837,623],island:[1390,503],sea:[837,509]};
  function tags(keys,empty,wrong,interactive=false,q=wrong||{}) {
    const near=q.place==='coast', w=near?840:1536;
    const map=Worlds.maps[q.place];
    const size=Math.min(w/22,Math.max(27*w/840,16*w/$('frame').clientWidth));
    const positions=map?.at || (near?nearAt:at);
    const box=near?'696 464 840 560':'0 0 1536 1024';
    // Up to four tags. Reserve distinct sky slots before mirroring the
    // coordinates, so even an empty tag leaves its neighbours readable.
    const used=[];
    const free=([x,y])=>used.every(([a,b])=>Math.abs(a-x)>7*size || Math.abs(b-y)>2*size);
    desk.innerHTML = `<svg class="trace labels" viewBox="${box}">${keys.map(k=>{
      const word=k===empty?'':wrong?.answer===k?wrong.wrong:k;
      const pos=[positions[k],...Object.values(positions)].find(free);
      used.push(pos);
      const label=Paper.label({word,id:k,size,at:Worlds.point(pos,q.flip),
        pin:Worlds.point((map?.pins||pins)[k],q.flip),state:word?'':'is-empty',width:word?undefined:7*size});
      return interactive ? label.replace('class="pp-tag"',`class="pp-tag" data-key="${k}" tabindex="0" role="button"`) : label;
    }).join('')}</svg>`;
    const svg=desk.lastChild;
    svg.prepend(...svg.querySelectorAll('.pp-thread'));
  }
  function label(q) {
    const k = q.answer;
    const list = q.tags || (q.example ? ['mountain','lake','sea','river'] :
      [...found.filter(p=>p!==k).slice(-3),k]);
    tags(list,k,null,false,q);
    q.accept = async (key,copy,c) => {
      await Boards.carry(el(key).firstChild,desk.querySelector('.is-empty .pp-tag'),copy,null,c.lift);
      if (!c.active()) return;
      tags(list,null,null,false,q);
      if (q.stage===16 && !found.includes(k)) found.push(k);
    };
  }
  function fix(q) {
    tags(q.choices,null,q,true);
    q.accept = async (key,copy,c,item) => {
      await Seasons.animate(el(key),[{opacity:1},{opacity:0,translate:'0 -25px'}],460);
      if (!c.active()) return;
      q.tags = q.choices;
      label(q);
      await c.feedback(item.shown?q.after.slice(5):q.after,1750);
      if (!c.active()) return;
      q.kind = 'label';
      q.line = 'Put it right.';
      q.choices = q.cards;
      words(q);
      return true;
    };
  }
  const part=k=>$('paper').querySelector('[data-part="land-'+k+'"]');
  function landscape(missing) {
    const layer=Motion.layers.middle.sheet;
    if (!part('base')) {
      const base=Seasons.add('land-base',Earth.img('world-empty'),[768,512,1536,1024],layer);
      base.classList.replace('temporary','puzzle-part');
      layer.insertBefore(base,Motion.part('boat'));
      // The empty painting already contains the hill, but not the house.
      for (const k of pieces) {
        const node=Seasons.add('land-'+k,Earth.img('land-'+k),homes[k],layer);
        node.classList.replace('temporary','puzzle-part');
        node.firstChild.style.filter='drop-shadow(3px 4px 3px #39240f55)';
      }
    }
    $('paper').classList.add('puzzle');
    for (const k of pieces) {
      part(k).style.visibility=missing.includes(k)?'hidden':'';
      part(k).firstChild.style.visibility='';
    }
  }
  const places = Object.fromEntries(pieces.map(k=>[k,[homes[k][0]/15.36,homes[k][1]/10.24]]));
  Object.assign(places,{sky:[53,17],sea:[76,82],meadow:[44,68]});
  function back(q) {
    landscape(q.missing);
    Field.rings(q,places,Earth.img('land-'+q.answer));
    q.accept = async (key,copy,c) => {
      await Boards.carry(answers.querySelector('.token'),part(key),copy,null,c.lift);
      if (!c.active()) return;
      desk.replaceChildren();
      part(key).style.visibility = '';
      for (const k of q.missing.slice(1)) {
        const p = part(k);
        p.style.visibility='';
        await Seasons.animate(p,[{scale:.3,opacity:0},{scale:1,opacity:1}],500);
      }
    };
  }
  function draw(q) {
    if (q.stage===18) return Bird.draw(q);
    if (q.kind==='find') find(q);
    if (q.kind==='label') label(q);
    if (q.kind==='back') back(q);
    if (q.kind==='fix') fix(q);
  }
  for (let i=13;i<=19;i++) Field.lessons[i]={vary,draw,choose:i===17||i===18?null:(...args)=>Worlds.choose(...args)};
  function sail(q,travelling) {
    const M=Motion, boat=M.pieces.boat;
    if (!q.puzzle) $('paper').classList.remove('puzzle');
    const coast=q.place==='coast', leaving=M.place==='coast';
    if (travelling && (coast||leaving) || boat.size<.99) {
      M.move(boat,...(coast?[1138,834]:[1370,738]),120);
      M.aim(boat,'size',1,120);
    }
    M.aim(boat,'opacity',q.noBoat?0:1,q.noBoat&&travelling?32:100);
  }
  async function pop(kind) {
    const hill=kind==='hill', layer=Motion.layers[hill?'front':'mountain'];
    const x=hill?297:309, y=hill?772:301, rise=hill?174:483;
    desk.replaceChildren();
    const node=layer.fold;
    const angle=Paper.still()?0:hill?-79:-64;
    Motion.aim(layer,'angle',angle,180);
    if (Paper.still()) node.style.opacity=.22;
    await Seasons.wait(780);
    return {node,point:v=>[x,y+rise*(1-v)],next:hill?'mountain':null,
      paint(v) {
        layer.angle=angle*(1-v);
        if (Paper.still()) node.style.opacity=.22+.78*v;
      },end(){ node.style.opacity=''; }};
  }
  async function follow(kind) {
    const coast=kind==='coast',M=Motion,o=M.pieces.boat;
    desk.replaceChildren();
    // Trace the centre of the water, keeping the keel on the painted line.
    const line=document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('d',coast?
      'M1135 635 L1140 699 Q1209 770 1080 802 L954 808 Q1064 825 1122 873 T1226 928':
      'M405 635 Q480 637 499 667 T600 688 Q650 690 675 722 T787 759 Q866 764 968 810');
    const len=line.getTotalLength();
    function pose(v) {
      const {x,y}=line.getPointAtLength(len*v);
      const z=coast?1536/840:1+.52*v;
      const cx=coast?1116:768+v*(x-768)*.86,cy=coast?744:512+v*161;
      return {x,y:y-34,z,cx,cy};
    }
    const point=v=>{
      const {x,y,z,cx,cy}=pose(v);
      return [768+(x-cx)*z,512+(y-cy)*z];
    };
    const {x,y}=pose(0);
    M.aim(o,'opacity',0,240);
    const id=M.epoch;
    await Seasons.wait(470);
    if (id!==M.epoch) return;
    Object.assign(o,{x,y,size:.52});
    M.aim(o,'opacity',1,120);
    await Seasons.wait(450);
    return {node:o.node,point,segments:16,
      trace(start,dx,dy) {
        const [a,b]=point(start.from);
        let best=Infinity,value=start.from;
        for (let i=0;i<=80;i++) {
          const [x,y]=point(i/80),d=Math.hypot(a+dx-x,b+dy-y);
          if (d<best) {best=d;value=i/80;}
        }
        return value;
      },
      paint(v) {
        const {x,y,cx,cy,z}=pose(v);
        o.x=x; o.y=y;
        if (!Paper.still()) Object.assign(M.camera,{x:cx,y:cy,z});
      }};
  }
  return { part,sail,pop,follow,pins,mapPins,homes,places,pieces,paths,front,tags,landscape,find,slide,back };
})();
