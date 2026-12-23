const Bends=(()=>{
  const {set,add,one,svg,bg,pic,put,tag,run,repeat,glow,cards}=YearFive;
  // Cubics have horizontal tangents where they meet the straight reaches.
  // Edge spots and flow strokes are derived from the same centre line.
  function geometry(i,size){
    const double=i===2,down=i===1;
    const c=double?55:76,y=double?50:down?33:67;
    const h=(double?20:31)*size*(down?-1:1),end=double?80:115;
    const path='M-4 '+y+'H28 C43 '+y+' '+(c-17)+' '+(y-h)+' '+c+' '+(y-h)+
      ' S'+(end-15)+' '+y+' '+end+' '+y+(double?' C91 50 88 '+(y+h)+' 105 '+(y+h)+' S116 50 135 50':'')+' H155';
    const offset=down?-9:9;
    return {path,bend:[c,y-h],second:[105,y+h],inside:[c,y-h+offset],outside:[c,y-h-offset],
      straight:[12,y],mouth:[137,y]};
  }
  function edge(g,key,cls=''){
    const [x,y]=g[key];
    return '<path class="'+cls+'" d="M'+(x-15)+' '+(y+(key==='outside'?2:-2))+' Q'+x+' '+(y-2)+' '+(x+15)+' '+(y+2)+'"/>';
  }
  function stream(g,dry){
    return '<path class="bend-bed" d="'+g.path+'" stroke="'+(dry?'#aa7846':'#176d91')+'" stroke-width="19"/>'+
      '<path d="'+g.path+'" stroke="'+(dry?'#e0bc84':'#36a6d4')+'" stroke-width="17.8"/>';
  }
  function picture(q,size=1,dry=false){
    const g=geometry(q.bend,size);
    const sea=q.id==='s50-bend'?'<path d="M136 0Q126 22 138 43T132 100H150V0Z" fill="#36a6d4"/>':'';
    return bg('meadow-above')+svg('<g fill="none">'+stream(g,dry)+sea+'</g>');
  }
  const old={
    waters:{bend:[119,54],mouth:[40,64],straight:[64,62]},
    'forest-river':{bend:[26,61],second:[49,50],straight:[97,83],mouth:[121,84]}
  };
  function explain(g,fast=true){
    const [x,y]=g[fast?'outside':'inside'];
    const sign=Math.sign(g.inside[1]-g.outside[1])*(fast?1:-1);
    const offsets=fast?[2,4,6]:[3];
    const lines=svg(offsets.map(d=>'<path class="flow-line '+(fast?'fast':'')+'" d="M'+(x-16)+' '+(y+(d+4)*sign)+
      ' Q'+x+' '+(y+(d-3)*sign)+' '+(x+16)+' '+(y+(d+4)*sign)+'"/>').join(''));
    add(put(lines,75,50,150,100,'bend-marks')+
      put(repeat(fast?4:9,i=>pic('sand',47+i*7,43+(i%3)*6,14,25,fast?'worn':'settled')),x,y,51,38,'bend-marks'));
  }
  async function grow(q){
    Banks.time();
    const paths=YearFive.desk.querySelectorAll('.y-sheet svg g path');
    const marks=[...YearFive.desk.querySelectorAll('.bend-marks')].map(m=>[m,parseFloat(m.style.top)]);
    await run(one('.y-sheet'),2900,t=>{
      const g=geometry(q.bend,1+.5*t);
      paths.forEach(p=>p.setAttribute('d',g.path));
      for(const [m,y] of marks)m.style.top=(y+(q.bend===1?1:-1)*t*(q.bend===2?10:15.5))+'%';
    },3);
  }
  function draw(q){
    if(q.kind==='word')return set('');
    const g=old[q.place]||geometry(q.bend,1);
    set(old[q.place]?bg(q.place):picture(q));
    if(q.kind==='pick'){
      cards(q,k=>picture(q,k==='straight'?0:k==='dry'?1:1.5,k==='dry'),true);
      q.accept=()=>grow(q);
    }else{
      if(q.id==='s50-bend'&&g.second&&(old[q.place]||q.bend===2)){
        q.choices.push('second');q.right.push('second');
      }
      Banks.spots(q,g);
      if(q.id==='s50-wear')q.accept=()=>{
        YearFive.desk.querySelectorAll('button').forEach(b=>b.remove());
        explain(g,q.answer==='outside');
        const [x,y]=g[q.answer];add(tag(q.answer,x,y+Math.sign(y-g.bend[1])*11));
        if(q.answer==='outside')Banks.time();
      };
    }
  }
  async function scene(q,i,s){
    q.bend=i===8?1:0;
    const g=geometry(q.bend,1);
    if([1,4,8].includes(i))set(picture(q));
    if(i===2)add(tag('meander',76,14));
    if(i===3)set(Banks.compare(bg('table'),picture(q)+svg('<path fill="#f9ca5299" d="M47 71Q76 16 105 71Z"/>')));
    if(i===4){
      for(const k of ['outside','inside']){
        const y=g[k][1];
        const t=add(tag(k,76,y+(k==='outside'?-14:17)));
        const mark=add(svg(edge(g,k,'edge-light')));
        await glow(mark);await s.wait(820);mark.remove();t.remove();
      }
    }
    if(i===5){Banks.time();explain(g);}
    if(i===6)explain(g,false);
    if(i===7)await grow(q);
    if(i===8)await s.tap(add(put('',...g.outside,10,10,'y-ice-stop')));
  }
  return {draw,scene};
})();
