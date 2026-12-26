const Places = (() => {
  const { add,desk,answers,el,capital,spot,mark } = Field;
  const { img,art } = Earth;
  const weather = {sun:'sunny',cloud:'cloudy',rain:'rainy',wind:'windy',snow:'snowy'};
  const verbs = {sun:'sunny',rain:'raining',wind:'windy',snow:'snowing'};
  const objects = {sun:'the Sun',cloud:'a plain cloud',rain:'drops',wind:'the wind',snow:'snow'};
  const signs = Object.keys(weather), locations = ['mountain','house','island'];
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const at = k => (k==='house'?'at':'on')+' the '+k;
  const hint = k => 'Find the sign with '+objects[k]+'.';
  const tip = k => 'Look for the '+(k==='sun'?'Sun':k)+' sign.';
  const others = k => signs.filter(x=>x!==k && !(k==='cloud' && x==='rain' || k==='rain' && x==='cloud'));
  for (const k of signs) {
    const word = weather[k];
    add(20,word,1,'word',word,'What does this sign mean?','It shows '+objects[k]+'.','Yes! It means '+word+'.',
      others(k).filter(x=>!(k==='wind' && x==='sun'||k==='snow' && x==='cloud')).map(x=>weather[x]),{sign:k});
    if (k!=='cloud') add(20,'put-'+k,1,'make',k,'',hint(k),'',signs.filter(x=>x!==k));
  }
  add(20,'where',3,'find');
  add(21,'day',1,'find');
  add(21,'like',2,'word');
  add(21,'count',3,'word');

  add(22,'up',1,'make','sun','Make the red go up.','Make it warmer.','Yes! It is warmer.','snow');
  add(22,'down',1,'make','snow','Make the red go down.','Make it colder.','Yes! It is colder.','sun');
  add(22,'fill',1,'make','rain','Fill the rain gauge.','It needs rain.','Yes! The rain gauge fills.','sun wind');
  for (const k of ['hot','cold']) add(22,k,2,'pick',k,'Which shows a '+k+' day?',
    k==='hot'?'Hot goes up.':'Cold goes down.','Yes! It is '+k+'.',k==='hot'?'cold':'hot');
  add(22,'more',2,'pick','full','Which shows the most rain?','Look for the most water.',
    'Yes! That is the most rain.','half low');
  add(22,'tool-heat',3,'word','thermometer','What shows how hot or cold it is?','It has a red line.',
    'Yes! A thermometer.',['rain gauge']);
  add(22,'tool-rain',3,'word','rain gauge','What shows how much rain fell?','The rain falls into it.',
    'Yes! A rain gauge.','thermometer');

  const regions = ['Equator','North Pole','South Pole'];
  const hints = ['It goes round the middle.','It is at the top.','It is at the bottom.'];
  add(23,'cold',0,'find',regions[1],'Tap a very cold place.',hints[1],'Yes! It is very cold there.',[],
    {right:regions.slice(1),choices:regions});
  regions.forEach((k,i)=>add(23,['equator','north','south'][i],1,'find',k,'Tap the '+k+'.',
    hints[i],'Yes! The '+k+'.',regions.filter(x=>x!==k)));
  add(23,'like',2,'word',null,'What is it like here?');
  add(23,'label',3,'label',null,'What is this called?');
  const lands = ['rainforest','desert','ice'], climates = ['hot and wet','hot and dry','icy cold'];
  const clues = ['It has lots of tall trees.','It has lots of sand.','It is white.'];
  lands.forEach((k,i)=>{
    const name = i===2?'land of ice':k;
    add(24,i===0?'forest':k,1,'pick',k,'Tap the '+name+'.',clues[i],'Yes! The '+name+'.',lands.filter(x=>x!==k));
    if (i===2) return;
    const climate = i?'hot and very dry':'hot and wet';
    add(24,i?'dry':'wet',2,'pick',k,'Which place is '+climate+'?',
      i?'It hardly ever rains there.':'Rain falls there nearly every day.',
      'Yes! The '+k+' is '+climate+'.',lands.filter(x=>x!==k));
  });
  add(24,'like',2,'word',null,'What is it like here?');
  add(24,'where',3,'back');

  function weekQuestion(q,shuffle,count,history) {
    const n = q.step || q.example ? 5 : 3;
    let k = q.fixed?'sun':shuffle(signs)[0];
    const rest = shuffle(signs.filter(x=>x!==k));
    if (q.kind==='find') {
      const day = q.example?'Wednesday':shuffle(days.slice(0,n)).find(d=>d!==history.at(-1)?.answer);
      if (q.example) k='wind';
      q.week = q.example?['sun','rain','wind','cloud','rain']:days.slice(0,n).map(d=>d===day?k:rest.pop());
      Object.assign(q,{line:'Which day was '+weather[k]+'?',choices:days.slice(0,n),answer:day,ordered:true,
        tip:tip(k),yes:'Yes! '+day+' was '+weather[k]+'.'});
    } else if (q.id==='s21-like') {
      q.week = shuffle(signs);
      const day = days[q.week.indexOf(k)];
      const choices = shuffle(others(k)).map(x=>weather[x]);
      if (choices.includes('rainy') && choices.includes('cloudy')) choices.splice(choices.indexOf('cloudy'),1);
      Object.assign(q,{line:'What was it like on '+day+'?',answer:weather[k],others:choices,
        tip:'Find '+day+'. Look at its sign.',yes:'Yes! It was '+weather[k]+'.'});
    } else {
      const num = count%3+1;
      q.week = shuffle([...Array(num).fill(k),...rest.slice(0,5-num)]);
      Object.assign(q,{line:'How many days were '+weather[k]+'?',answer:String(num),choices:['1','2','3'],
        tip:'Count the '+(k==='sun'?'Sun':k)+' signs.',yes:'Yes! '+num+(num===1?' day was ':' days were ')+weather[k]+'.'});
    }
  }
  function vary(q,shuffle,count,counts,history) {
    const { stage,kind,answer:k,example,fixed } = q;
    if (stage===20 && kind==='make') {
      q.site = example?'house':locations[count%3];
      if (example) q.choices=['rain','sun'];
      q.line = 'It is '+verbs[k]+' '+at(q.site)+'. Put the sign on.';
      q.yes = 'Yes! '+({sun:'Sun',snow:'Snow',wind:'Wind',rain:'Rain'})[k]+' '+at(q.site)+'.';
    }
    if (stage===20 && kind==='find') {
      const sign = shuffle(Object.keys(verbs))[0], site = shuffle(locations)[0];
      const rest = shuffle(signs.filter(k=>k!==sign));
      q.signs = locations.map(x=>x===site?sign:rest.pop());
      Object.assign(q,{answer:site,choices:locations,tip:tip(sign),line:'Where is it '+verbs[sign]+'?',yes:'Yes! '+capital(at(site))+'.'});
    }
    if (stage===21) weekQuestion(q,shuffle,count,history);
    if (stage===22) {
      q.place='hill';
      if (fixed && k==='rain') q.choices=['rain','sun'];
      if (k==='full' && q.step===1) q.choices=['full',shuffle(q.others)[0]];
    }
    if (stage===23 && kind!=='find') {
      const i = count%3;
      q.region = regions[i];
      if (kind==='label') Object.assign(q,{answer:q.region,choices:regions,tip:hints[i],yes:'Yes! The '+q.region+'.'});
      else Object.assign(q,{answer:i?'very cold':'hot',choices:['hot','very cold'],tip:i?'This is at a Pole.':'This is near the Equator.',
        yes:i?'Yes! It is very cold here.':'Yes! It is hot here.'});
    }
    if (stage===24 && (example||fixed)) {
      q.choices = [k,'ice'];
      if (example) q.yes='Yes! The desert.';
    }
    if (q.id==='s24-like') {
      const i = count%3;
      Object.assign(q,{land:lands[i],answer:climates[i],choices:climates,tip:clues[i],yes:'Yes! It is '+climates[i]+'.'});
    }
    if (q.id==='s24-where') {
      const ice = count%2;
      Object.assign(q,{land:ice?'ice':'rainforest',answer:ice?'South Pole':'Equator',choices:['Equator','South Pole'],
        line:ice?'Where does the ice go?':'Where does the rainforest go?',tip:ice?'It is very cold there.':'It is hot there.',
        yes:ice?'Yes! At the South Pole.':'Yes! Near the Equator.'});
    }
  }
  const sign = k => `<span class="sign">${k==='cloud'?'<span class="token">'+img('cloud-a')+'</span>':Earth.tray(k)}</span>`;
  function map() {
    desk.innerHTML = '<img class="land map" src="'+art('world-above')+'" alt="">'+locations.map(k=>{
      const [x,y] = Land.mapPins[k];
      return `<button disabled class="site" aria-label="${k}" id="${k}" style="left:${x/15.36}%;top:${y/10.24}%"></button>`;
    }).join('');
  }
  function signTray(q) {
    Field.$(q.site).classList.add('ring');
    answers.className='pp-tray symbols';
    answers.innerHTML=q.choices.map(k=>`<button class="loose" aria-label="${k}" data-key="${k}">${sign(k)}</button>`).join('');
  }
  async function place(q,k,copy,c,hand) {
    const site = Field.$(q.site);
    await Boards.carry(el(k).firstChild,site,copy,hand,c.lift);
    site.classList.remove('ring');
    site.innerHTML = sign(k);
  }
  async function rejectSign(q,k,copy,c) {
    const source=el(k).firstChild;
    copy ||= c.lift(source);
    source.style.visibility='hidden';
    await Paper.glide(copy,Field.$(q.site));
    await Boards.back(copy,source);
    source.style.visibility='';
  }
  function week(q,demo=false) {
    Boards.lay('week',q.week.map((k,i)=>`<button class="pp-card" ${q.kind==='find'?'data-key="'+days[i]+'"':'disabled'}
      style="visibility:${demo?'hidden':'visible'}">${sign(k)}<span>${days[i]}</span></button>`).join(''));
  }

  function tool(gauge,level) {
    const marks = Array.from({length:7},(_,i)=>`<path d="M${gauge?44:109} ${60+38*i}h${i%2?12:21}" stroke="#685c52" stroke-width="4"/>`).join('');
    return `<svg class="pp-cut measure" viewBox="0 0 200 400">${gauge?
      '<path fill="#d1edf2" fill-opacity=".82" stroke="#84b9c7" stroke-width="9" d="M32 35H168V350Q168 369 150 369H50Q32 369 32 350Z"/><rect x="23" y="25" width="154" height="14" rx="6" fill="#9dcbd6"/>':
      '<rect x="50" y="10" width="100" height="380" rx="50" fill="#f9e9c3"/><rect x="77" y="34" width="26" height="305" rx="13" fill="#e1d6c6"/>'}
      <rect class="level" x="${gauge?39:80}" width="${gauge?122:20}" height="300" y="${gauge?61:40}" rx="8" fill="${gauge?'#4dadd8':'#c9483c'}" style="transform:scaleY(${level})"/>
      ${gauge?'':'<circle cx="90" cy="339" r="30" fill="#c9483c"/>'}${marks}</svg>`;
  }
  function measure(gauge=false,level=gauge?0:.52) {
    Boards.lay('tools',tool(gauge,level));
    Field.$('paper').classList.remove('muted');
    Field.$('paper').classList.add('tools-view');
  }
  async function change(k) {
    const weather={sun:'sunny',rain:'rainy',snow:'snowy',wind:'windy'}[k];
    const visit=Seasons.visit({weather,placed:true});
    const node = desk.querySelector('.level');
    const to = 'scaleY('+(k==='snow'?.2:.92)+')';
    if (k!=='wind' && !(k==='sun' && node.getAttribute('width')==='122')) {
      const from = node.style.transform;
      node.style.transform=to;
      await Seasons.animate(node,[{transform:from},{transform:to}],1650);
    }
    await visit;
  }
  async function gauge() {
    measure(true);
    desk.classList.add('filling');
    const M=Motion,o=M.pieces.cloud;
    await Seasons.visit({weather:'rainy',rainBottom:520,sky:{cloud:[202,295]}},false);
    const level=desk.querySelector('.level');
    return {node:o.node,point:v=>M.project(202+278*v,295,1.05).slice(0,2),
      paint(v) {
        o.x=202+278*v;
        level.style.transform='scaleY('+(v*.92)+')';
      }};
  }
  function instruments(q) {
    if (q.kind==='make') {
      measure(q.answer==='rain');
      Boards.tray(q.choices);
      q.accept = async (k,copy,c) => {
        await Boards.carry(el(k).firstChild,Motion.destination(k,q),copy,null,c.lift);
        if (c.active()) await change(k);
      };
      q.reject = async (k,copy,c) => {
        await q.accept(k,copy,c);
        await c.wait(1500);
        if (!c.active()) return;
        await c.returnPiece(k);
        if (c.active()) measure(q.answer==='rain');
      };
    } else if (q.kind==='pick') {
      const levels = {hot:.9,cold:.21,full:.95,half:.5,low:.15};
      Boards.lay('pictures tools',q.choices.map(k=>`<button class="pp-card" data-key="${k}" aria-label="${k}">${tool(q.answer==='full',levels[k])}</button>`).join(''));
    } else Boards.lay('tools',tool(false,.6)+tool(true,.4));
  }

  const points = [[50,50],[50,10],[50,90]];
  const picture = k => img('land-'+k);
  function globe(line=true) {
    Boards.lay('earth-ball',`<div class="planet">${img('globe')}${line?'<i class="equator"></i>':''}</div>`);
  }
  async function spin() {
    const node=desk.querySelector('.planet'), skin=node.firstChild;
    desk.querySelectorAll('.hit,.zone,.shine,.trace').forEach(el=>el.remove());
    // Turn a fan of longitude strips under the two stationary polar caps.
    const bands=[], count=32;
    if (!Paper.still()) for (let i=0;i<count;i++) {
      const band=document.createElement('div');
      band.className='longitude';
      band.style.left=i*100/count+'%';
      band.style.backgroundPosition=i*100/(count-1)+'% 50%';
      band.style.backgroundImage='url('+skin.src+')';
      node.insertBefore(band,skin.nextSibling);
      bands.push(band);
    }
    function paint(v) {
      const offset=i=>(v-1)*.19*count*(1-(2*i/count-1)**2);
      bands.forEach((band,i)=>{
        const dx=offset(i);
        band.style.transform='translateX('+dx*100+'%) scaleX('+(1+offset(i+1)-dx)+')';
      });
      if (Paper.still()) skin.style.opacity=.4+.6*v;
    }
    paint(0);
    await Promise.all(bands.map(b=>b.animate({transform:['none',b.style.transform]},800).finished));
    return {node,point:v=>[462+612*v,512],paint,end(){bands.forEach(b=>b.remove());}};
  }
  async function visit(k,back=false) {
    const node=desk.querySelector('.planet');
    const origin={rainforest:'52% 51%',desert:'47% 34%',ice:'50% 97%'}[k];
    node.style.transformOrigin=origin;
    let tile=desk.querySelector('.tile');
    if (!back) {
      desk.insertAdjacentHTML('beforeend','<div class="tile">'+picture(k)+'</div>');
      tile=desk.lastChild;
      tile.style.transformOrigin=origin;
      await tile.firstChild.decode().catch(()=>{});
    }
    const frames=(a,b)=>back?[b,a]:[a,b];
    const zoom=Paper.still()?'none':'scale(3.2)';
    node.style.transform=back?'none':zoom;
    tile.style.opacity=back?0:1;
    await Promise.all([node.animate(frames({transform:'none'},{transform:zoom}),930).finished,
      tile.animate(frames({opacity:0,transform:Paper.still()?'none':'scale(.08)'},{opacity:1,transform:'none'}),930).finished]);
    if (back) tile.remove();
    return tile;
  }
  function shine(i) {
    desk.querySelector('.shine')?.remove();
    desk.insertAdjacentHTML('beforeend',`<i class="shine ${i?'pole':''}" style="top:${points[i][1]}%"></i>`);
  }
  function tag(i,empty=false) {
    desk.querySelector('svg')?.remove();
    const size = Math.max(44,23808/desk.clientWidth);
    desk.insertAdjacentHTML('beforeend',Earth.svg(Paper.label({pin:[768,points[i][1]*10.24],at:[[308,333],[1217,271],[1217,760]][i],
      word:empty?'':regions[i],state:empty?'is-empty':'',size,width:size*8})));
  }
  function earth(q) {
    globe();
    if (q.kind==='find') {
      regions.forEach((k,i)=>{
        if (q.choices.includes(k)) desk.insertAdjacentHTML('beforeend',spot(k,points[i],'hit zone z'+i));
        else desk.insertAdjacentHTML('beforeend',`<div class="zone dim z${i}" style="top:${points[i][1]}%"></div>`);
      });
    } else if (q.kind==='label') {
      const i = regions.indexOf(q.answer);
      tag(i,true);
      q.accept = async (key,copy,c) => {
        await Boards.carry(el(key).firstChild,desk.querySelector('.pp-tag'),copy,null,c.lift);
        if (c.active()) tag(i);
      };
    } else if (q.kind==='word') shine(regions.indexOf(q.region));
    else {
      Field.rings(q,{Equator:points[0],'South Pole':[50,86]},picture(q.land));
      q.accept = async (k,copy,c) => {
        const site = el(k);
        await Boards.carry(answers.querySelector('.token'),site,copy,null,c.lift);
        site.innerHTML=picture(q.land);
        site.classList.add('filled');
      };
    }
  }
  function draw(q) {
    if (q.stage===20) {
      if (q.sign) return Boards.lay('big-sign',sign(q.sign));
      map();
      if (q.kind==='find') locations.forEach((k,i)=>{
        const node = Field.$(k);
        node.innerHTML=sign(q.signs[i]);
        node.disabled=false;
        node.dataset.key=k;
      });
      else {
        signTray(q);
        q.accept=(k,copy,c)=>place(q,k,copy,c);
        q.reject=(...args)=>rejectSign(q,...args);
      }
    } else if (q.stage===21) week(q);
    else if (q.stage===22) instruments(q);
    else if (q.stage===23 || q.kind==='back') earth(q);
    else if (q.kind==='word') { globe(); return visit(q.land); }
    else Boards.lay('pictures landscapes count-'+q.choices.length,q.choices.map(k=>
      `<button class="pp-card" aria-label="${k}" data-key="${k}">${picture(k)}</button>`).join(''));
  }
  for (let i=20;i<=24;i++) Field.lessons[i]={vary,draw};
  return { visit,spin,gauge,sign,signTray,place,rejectSign,hint,map,week,tool,measure,change,globe,tag,shine,regions,lands,picture,draw };
})();
