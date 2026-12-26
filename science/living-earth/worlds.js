// Coordinates on the finished 1536 × 1024 paintings. The first hill is
// also the cut line of the piece that rises from the Uplands page.
const Worlds = (() => {
  const left='M0 529 C37 462 97 412 166 391 C282 344 407 381 497 461 C577 529 628 617 678 713 C614 829 555 948 516 1024 H0Z';
  const island='M127 617L149 605C205 465 396 390 517 522Q568 533 599 602L618 612C486 662 295 663 127 617Z';
  const cliff='M782 402L864 432 948 416 1050 453 1138 439 1264 486 1307 704 1232 704 1176 689 1088 675 1043 655 955 677 909 668 814 646Z';
  const beach='M268 1024C526 846 729 879 907 839C1169 801 1137 759 1232 704Q1380 690 1536 760V1024Z';
  const maps={
    uplands:{
      paths:{
        hill:left+' M813 717Q865 601 989 570Q1208 470 1536 632V1024H997Z',
        mountain:'M757 618 L924 370 975 330 978 321 1006 253 1090 113 1171 231 1211 204 1446 587 Q1325 538 1225 531 Q1031 517 906 611Z',
        valley:'M624 620H895Q840 657 813 717L997 1024H516Q591 865 678 713Z',
        river:'M735 620C672 636 774 651 749 696C731 729 676 752 732 792C782 831 756 860 714 904Q649 971 676 1024H837C715 875 935 875 784 776C739 746 800 723 790 680Q782 652 730 632L748 620Z',
        forest:'M967 766Q970 719 1028 721Q1046 671 1096 686Q1135 633 1191 670Q1247 618 1300 693Q1342 641 1425 716Q1513 727 1482 792L1458 799 1456 845 1426 846 1424 803 1370 807 1368 847 1341 847 1339 809 1281 827 1280 865 1255 865 1251 823 1204 798 1204 827 1180 827 1177 794 1126 820 1124 864 1098 865 1097 820 1038 801 1031 850 1007 850 1006 803Q974 797 967 766Z'
      },
      pins:{hill:[308,594],mountain:[1105,372],valley:[631,910],forest:[1247,746],river:[800,838]},
      at:{hill:[250,248],mountain:[751,87],valley:[742,252],forest:[742,252],river:[250,83]},
      focus:[310,450], ripples:{river:[794,839]}
    },
    waters:{
      paths:{
        mountain:'M998 413L1188 127 1264 214 1310 176 1483 431 1021 426Z',
        forest:'M807 489Q811 451 851 463Q856 413 904 435Q925 388 980 428Q1013 394 1034 440Q1076 432 1082 471Q1111 466 1113 504L1091 516 1092 534H821L823 511Z',
        river:'M1242 428C1160 486 1413 483 1233 601C1153 662 1045 589 899 662C727 758 577 647 438 699L382 619C492 553 604 597 696 594C613 551 675 451 605 433C719 444 661 547 741 594C856 598 858 531 1035 550C1203 573 1250 554 1209 495Q1165 452 1226 428Z',
        lake:'M746 850C746 726 940 715 1076 726C1232 715 1417 734 1419 848C1419 975 1235 979 1070 971C882 990 748 948 746 850Z',
        sea:'M0 411L282 414Q254 495 382 619L438 699Q523 902 515 1024H0Z'
      },
      pins:{mountain:[1260,326],forest:[965,487],river:[823,633],lake:[1130,865],sea:[190,752]},
      at:{mountain:[762,85],forest:[800,248],river:[252,250],lake:[800,248],sea:[252,84]},
      follow:'M1233 429 Q1181 455 1242 505 C1312 565 1196 611 1085 593 S931 595 858 626 S552 592 411 658 L244 718',
      focus:[600,684],ripples:{lake:[1108,838],sea:[175,835],river:[801,634]}
    },
    shore:{
      paths:{
        hill:'M1092 362Q1278 227 1536 300V365Q1406 392 1092 362Z',
        beach,cliff,island,
        sea:'M0 379H875L782 402 814 646 909 668 955 677 1043 655 1088 675 1176 689 1232 704C1137 759 1169 801 907 839C729 879 526 846 268 1024H0Z'+island
      },
      pins:{hill:[1359,326],beach:[1278,889],cliff:[1065,553],island:[376,553],sea:[644,762]},
      at:{hill:[1280,92],beach:[1253,102],cliff:[743,237],island:[250,238],sea:[751,85]},
      follow:'M778 405L802 651 909 673 955 681 1043 660 1088 680 1176 694 1225 709C1137 759 1169 801 907 839C729 879 526 846 286 1011',
      focus:[1060,757],ripples:{sea:[593,736]}
    }
  };
  // Trace the two shorelines separately so the confluence stays water.
  // All pin and path coordinates are on the final 1536 × 1024 art.
  const rivers={
    world:{
      source:[415,630],mouth:[919,796],halfway:[676,710],high:[294,333],
      line:[[415,630],[478,638],[511,667],[552,678],[631,689],[657,705],[687,739],[726,753],[810,766],[867,781],[923,805]],
      at:{source:[327,135],mouth:[1250,370]}
    },
    'world-above':{
      source:[410,362],mouth:[925,713],halfway:[643,534],high:[287,109],
      line:[[410,362],[448,414],[457,464],[495,492],[570,503],[640,534],[686,602],[731,623],[815,642],[925,713]],
      at:{source:[615,118],mouth:[1190,910]}
    },
    waters:{
      source:[1233,429],mouth:[410,656],halfway:[865,627],high:[1181,162],
      line:[[1233,429],[1207,449],[1218,480],[1250,521],[1253,552],[1224,579],[1165,592],[1010,588],[931,599],[837,634],[732,642],[601,632],[517,628],[410,656]],
      small:[[607,433],[654,450],[668,485],[668,521],[684,561],[721,603],[734,630]],
      tributary:[670,528],bank:[930,691],hill:'M299 422Q580 280 891 424L828 522H343Z',
      at:{mouth:[245,165],tributary:[746,165],source:[1279,165],bank:[865,913]},
      branch:'M605 433C675 451 613 551 696 594L741 594C661 547 719 444 605 433Z',
      banks:'M382 619C492 553 604 597 696 594C613 551 675 451 605 433 M605 433C719 444 661 547 741 594C856 598 858 531 1035 550C1203 573 1250 554 1209 495Q1165 452 1226 428 M1242 428C1160 486 1413 483 1233 601C1153 662 1045 589 899 662C727 758 577 647 438 699',
      water:maps.waters.paths.river,sea:maps.waters.paths.sea
    },
    'forest-river':{
      source:[229,334],mouth:[1242,862],halfway:[410,714],high:[155,91],
      line:[[229,334],[261,359],[242,400],[276,427],[414,457],[498,495],[504,529],[466,553],[354,573],[277,611],[273,647],[331,682],[451,716],[604,748],[703,790],[790,839],[916,863],[1117,844],[1242,862]],
      small:[[964,460],[936,478],[921,500],[922,543],[903,573],[845,603],[811,625],[795,653],[799,703],[791,733],[776,768],[796,806]],
      tributary:[864,592],bank:[551,807],hill:'M392 349Q539 244 804 362Q1014 281 1195 425L921 472L671 392Z',
      at:{source:[256,142],tributary:[764,142],mouth:[1292,142],bank:[302,915]},
      branch:'M758 756C831 673 724 643 865 584C959 545 865 497 968 459C883 505 981 548 881 593C754 646 842 679 801 745Q789 765 800 776Z',
      banks:'M224 331C321 358 192 399 319 427C432 448 584 459 555 535C534 600 339 578 360 643C400 706 640 680 758 756C831 673 724 643 865 584C959 545 865 497 968 459 M968 459C883 505 981 548 881 593C754 646 842 679 801 745Q789 765 800 776C942 835 1088 741 1271 808 M1211 915C1080 881 828 1007 629 849C520 746 212 785 189 646C173 509 482 566 448 501C424 465 168 469 234 384Q270 355 224 331',
      sea:'M1412 394H1536V1024H1161C1170 975 1244 871 1271 808C1366 629 1170 550 1412 394Z'
    }
  };
  const forest=rivers['forest-river'];
  forest.water=forest.banks.replaceAll(' M',' L')+'Z';
  const inland=['mountain','hill','forest','river','lake','sea'];
  const edge=['beach','cliff','island'];
  const taught={13:'uplands',14:'waters',15:'shore'};
  const best={mountain:'uplands',hill:'uplands',forest:'uplands',river:'waters',lake:'waters',sea:'waters',
    beach:'shore',cliff:'shore',island:'shore',coast:'shore'};
  const words=p=>maps[p]?Object.keys(maps[p].paths):p==='coast'?[...edge,'sea']:inland;
  const visited=new Set();
  let flips={};
  function load(data={}) {
    visited.clear();
    flips={};
    for (const name of Object.keys(maps)) {
      if (data?.visited?.includes?.(name)) visited.add(name);
      flips[name]=data?.flips?.[name]??true;
    }
  }
  const save=()=>({visited:[...visited],flips});
  const first=name=>!!maps[name]&&!visited.has(name);
  const point=([x,y],flip)=>[flip?1536-x:x,y];

  function places(q) {
    const {stage,answer:k,step}=q;
    if (q.example) return [taught[stage]||'world'];
    if (stage===19) {
      if (edge.includes(k)) return ['coast','shore'];
      return q.wrong==='river'?['world','uplands','waters']:['world','waters'];
    }
    // Spoken comparisons must actually show all the things compared.
    if (q.kind==='word') {
      if (stage===13) return ['world','uplands'];
      if (stage===14) return ['world','waters'];
      return [k==='coast'?'world':'coast','shore'];
    }
    if (k==='valley') return ['uplands'];
    const base=edge.includes(k)||k==='coast'?'coast':'world';
    if (!step && stage!==16) return [taught[stage]];
    if (step<2 || k==='coast') return [base,best[k]];
    return [base,...Object.keys(maps).filter(p=>words(p).includes(k))];
  }

  // Make the world decision across the eligible pool, before choosing
  // distractors. A forced opening or review can shorten a visit.
  function choose(pool,history,counts,shuffle) {
    const last=history.at(-1);
    // Keep a visit going only while it has a different puzzle to offer.
    // In particular, Shore can only ask for the sea in stage 14.
    const different=pool.filter(q=>q.id!==last?.id);
    const varied=different.filter(q=>q.answer!==last?.answer || q.answer!==history.at(-2)?.answer);
    const eligible=varied.length?varied:different.length?different:pool;
    const options=shuffle(eligible.flatMap(q=>places(q).map(place=>({...q,place}))));
    // The coast close-up and wide view both count as home. Stage 15
    // can zoom out for the coast word card during a home visit.
    const world=p=>p==='coast'?'world':p;
    const here=world(last?.place);
    const stay=here==='world'||maps[here];
    const change=stay && history.length>=3 && history.slice(-3).every(h=>world(h.place)===here);
    const preferred=options.filter(o=>stay && (world(o.place)===here)!==change);
    const candidates=preferred.length?preferred:options;
    function rank(q) {
      const repeat=history.filter(h=>h.id===q.id).length;
      return (counts[q.id]||0)+repeat*5+(q.answer===last?.answer?50:0)+
        (change && world(q.place)===world(history.at(-4)?.place)?2:0)+
        (!change && world(q.place)===here && q.place!==last?.place?1:0);
    }
    const q=candidates.sort((a,b)=>rank(a)-rank(b))[0];
    if (!q.example && maps[q.place] && (q.step===2 || q.step===1 && q.answer==='valley')) {
      if (last?.place===q.place && last.flip!=null && !change) q.flip=last.flip;
      else {
        q.flip=flips[q.place]??false;
        flips[q.place]=!q.flip;
      }
    }
    return q;
  }

  const $=id=>document.getElementById(id);
  const intro='This is another place.';
  let current, previousPlace;
  // A failed download must not leave the lesson inert, or advance to a
  // different question. Retry once silently, then let the family retry.
  let retry;
  function cancelRetry() { retry?.(); }
  async function loadArt(images) {
    const epoch=Motion.epoch;
    let pending=[...images], attempts=0;
    while (pending.length && epoch===Motion.epoch) {
      const failed=[];
      await Promise.all(pending.map(async image=>{
        try { await image.decode(); }
        catch {
          if (image.classList.contains('atlas-cloud')) image.remove();
          else failed.push(image);
        }
      }));
      if (!failed.length || epoch!==Motion.epoch) return;
      if (++attempts>1) {
        const button=document.createElement('button');
        button.className='pp-key world-retry';
        button.textContent='Picture didn’t load. Tap to try again.';
        document.body.append(button);
        await new Promise(resolve=>{
          retry=button.onclick=resolve;
          button.focus();
        });
        button.remove();
        retry=null;
        if (epoch!==Motion.epoch) return;
      }
      pending=failed;
      for (const image of pending) image.src=image.src;
    }
  }
  const fade=(el,from,to,ms=600)=>el.animate([{opacity:from},{opacity:to}],{duration:ms,fill:'forwards'}).finished;
  function remember(place) {
    if (place!==previousPlace) Field.found.length=0;
    previousPlace=place;
  }
  async function home(place) {
    remember(place);
    const page=current;
    if (!page) return;
    current=null;
    await fade(page,1,0);
    page.remove();
  }
  function picture(q) {
    const node=document.createElement('div');
    node.className='atlas';
    node.dataset.place=q.place;
    node.dataset.flip=String(!!q.flip);
    node.setAttribute('aria-hidden','true');
    const water=Object.entries(maps[q.place].ripples).map(([key,[x,y]])=>
      `<path data-water="${key}" d="M${x-36} ${y}q16 -6 33 0t34 0m-50 12q14 -4 30 0"/>`).join('');
    node.innerHTML=`<div class="atlas-sheet"><img class="land" alt="" src="${Earth.art(q.place)}">
      <img class="atlas-cloud" alt="" src="${Earth.art('cloud-b')}">${Earth.svg(water)}</div>`;
    return node;
  }
  function still(q) {
    const target=q.kind==='label'?[...Field.found,q.answer]:q.choices;
    current.querySelectorAll('[data-water]').forEach(p=>{
      p.style.display=target.includes(p.dataset.water)||q.answer==='valley'||Paper.still()?'none':'';
    });
    current.classList.toggle('quiet',Paper.still());
  }
  // Keep the outgoing page in place, even through an image decode or a
  // camera move underneath it. A cancelled lesson cannot commit a visit.
  async function travel(q,view,beat,say) {
    if (q.stage>=40||!maps[q.place]) return Motion.travel(view);
    const epoch=Motion.epoch, live=()=>Motion.epoch===epoch;
    const fresh=first(q.place);
    if (current && $('paper').hidden) await Motion.travel({place:'world',weather:'still',retain:true});
    if (!live()) return;
    if (!fresh && !beat && current?.dataset.place===q.place && current.dataset.flip===String(!!q.flip)) {
      const sheet=current.firstChild;
      sheet.querySelector('.pop-land')?.remove();
      const view=sheet.querySelector('.voyage');
      if (view) view.replaceWith(view.firstChild);
      still(q);
      return;
    }
    const page=picture(q);
    await loadArt(page.querySelectorAll('img'));
    if (!live()) return;
    if (beat && q.place==='uplands') {
      const back=await WorldHands.layers(page.firstChild);
      for (const piece of back.querySelectorAll('.fold-out')) WorldHands.folded(piece,0);
      if (!live()) return;
    }
    if (beat||fresh||$('paper').hidden) {
      await Motion.travel({place:'world',weather:'still'});
      if (!live()) return;
    }
    if (fresh&&!Paper.still()) {
      const [x,y]=maps[q.place].focus;
      const camera=Motion.camera;
      Motion.aim(camera,'x',x,20);
      Motion.aim(camera,'y',y,20);
      Motion.aim(camera,'z',1.72,20);
      await Motion.settleCamera();
    }
    if (!live()) return;
    const old=current;
    current=page;
    remember(q.place);
    still(q);
    (old||$('paper')).after(page);
    const unfold=async()=>{
      if (fresh&&!Paper.still()) {
        await page.animate([{transform:'perspective(1300px) rotateX(84deg)',opacity:0},
          {transform:'perspective(1300px) rotateX(0)',opacity:1}],{duration:1400,easing:'ease-out'}).finished;
      } else await fade(page,0,1);
      old?.remove();
    };
    if (fresh) {
      if (beat) await beat(intro,3000,unfold);
      else {
        $('ask').hidden=false;
        $('line').textContent=intro;
        await Promise.all([unfold(),say(intro,3000)]);
      }
      if (!live()) return;
      visited.add(q.place);
      window.livingEarthGame.ladder.save();
    } else await unfold();
  }

  function sheet() { return current?.firstChild; }
  // These close-ups share the home camera. A full-board illustration
  // stays on the desk so the last frame can dissolve directly into it.
  const yearPlaces={waters:'world','forest-river':'world','world-above':'world',table:'hill',path:'hill',lakes:'world',palms:'world'};
  function yearView(q){
    if(q.stage>=42){YearFive.preload(q.stage);return {place:"world",weather:"still",noBoat:true};}
    Water.preload(q.stage);
    return {place:yearPlaces[q.place]||q.place,weather:'still',noBoat:true};
  }
  async function join(q,old){
    const desk=Field.desk;
    desk.dataset.place=q.place;
    const door=q.place==='table',was=old?.dataset.place==='table';
    const scale=door&&!was;
    desk.style.transformOrigin=door?'66% 94%':'';
    // Grow the room above a solid landscape, or shrink it onto the new one.
    if(scale&&old){old.style.zIndex='';desk.before(old);}
    await Promise.all([
      (!old||scale)&&Seasons.animate(desk,scale?[{scale:.03},{scale:1}]:[{opacity:0},{opacity:1}],scale?950:490),
      old&&!scale&&Seasons.animate(old,was&&!door?[{scale:1},{scale:.03}]:[{opacity:1},{opacity:0}],was&&!door?780:490)
    ]);
    old?.remove();
  }
  return {rivers,yearView,join,maps,words,first,choose,load,save,point,travel,home,remember,sheet,loadArt,cancelRetry};
})();

// Hand positions are in frame coordinates. The boat and land are in
// painting coordinates, inside the same moving, possibly mirrored sheet.
const WorldHands = (() => {
  function folded(node,t) {
    if (Paper.still()) node.style.opacity=.18+.82*t;
    else node.style.transform='perspective(1050px) rotateX('+(-80*(1-t))+'deg)';
  }
  async function layers(sheet) {
    const back=document.createElement('div');
    back.className='land pop-land';
    back.innerHTML='<img alt="" class="land" src="'+Earth.art('uplands-back')+'">';
    for (const [key,x,y,w,h] of [['mountain',756,112,692,507],['hill',0,368,678,656]]) {
      const piece=new Image();
      piece.alt='';
      piece.className='fold-out '+key;
      piece.src=Earth.art('uplands-'+key);
      Object.assign(piece.style,Earth.position([x,y,w,h]));
      back.append(piece);
    }
    await Worlds.loadArt(back.children);
    sheet.firstChild.after(back);
    return back;
  }
  async function pop(kind,q,demo) {
    const sheet=Worlds.sheet(), hill=kind==='hill';
    const back=sheet.querySelector('.pop-land')||await layers(sheet);
    const node=back.querySelector('.'+kind);
    if (hill) {
      for (const piece of back.querySelectorAll('.fold-out')) {
        folded(piece,0);
        if (!demo) Seasons.animate(piece,[{transform:'none'},{transform:piece.style.transform}],640);
      }
      if (!demo) await Seasons.wait(680);
    }
    const x=hill?296:1092, y=hill?630:160, rise=hill?282:392;
    return {node,point:v=>Worlds.point([x,y+rise*(1-v)],q.flip),next:hill?'mountain':null,
      paint(t){folded(node,t);},
      async end(){
        if (hill) return;
        await back.animate({opacity:[1,0]},420).finished;
        back.remove();
      }};
  }
  async function follow(kind,q) {
    const sheet=Worlds.sheet(),river=kind==='river';
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',Worlds.maps[q.place].follow);
    const length=path.getTotalLength();
    const view=document.createElement('div');
    view.className='voyage';
    const boat=new Image();
    boat.alt=''; boat.className='traveller'; boat.src=Earth.art('boat');
    await Worlds.loadArt([boat]);
    for (const ripple of sheet.querySelectorAll('[data-water]')) ripple.style.display='none';
    const land=sheet.firstChild;
    sheet.prepend(view);
    view.append(land,boat);
    function pose(v) {
      const {x,y}=path.getPointAtLength(length*v);
      const z=river&&!Paper.still()?1+.46*Math.sin(v*Math.PI/2):1;
      return {x,y,z,dx:x*(1-z),dy:y*(1-z)};
    }
    function point(v) {
      const {x,y,z,dx,dy}=pose(v);
      return Worlds.point([x*z+dx,(y-42)*z+dy],q.flip);
    }
    function paint(t) {
      const {x,y,z,dx,dy}=pose(t);
      boat.style.left=x/15.36+'%';
      boat.style.top=y/10.24+'%';
      view.style.transform='translate('+dx/15.36+'%,'+dy/10.24+'%) scale('+z+')';
    }
    paint(0);
    await Seasons.animate(boat,[{opacity:0},{opacity:1}],450);
    return {node:boat,point,paint,segments:26,
      trace(start,dx,dy) {
        const [a,b]=point(start.from);
        let best=Infinity,value=start.from;
        for (let i=0;i<=100;i++) {
          const [x,y]=point(i/100),d=Math.hypot(a+dx-x,b+dy-y);
          if (d<best) {best=d;value=i/100;}
        }
        return value;
      },
      async end(){
        await Promise.all([Seasons.animate(view,[{transform:view.style.transform},{transform:'none'}],900),
          Seasons.animate(boat,[{opacity:1},{opacity:0}],810)]);
        view.replaceWith(land);
      }};
  }
  return {pop,follow,layers,folded};
})();
