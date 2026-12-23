// All coordinates are in the source painting. A frame is [left, top, width].
function renderer(book,canvas,images){
const c=canvas.getContext('2d')
const width=1280,height=720,scenes=book.scenes,sin=Math.sin,pi=Math.PI
const lim=x=>Math.max(0,Math.min(1,x))
function smooth(x){x=lim(x);return x*x*(3-2*x)}
function gradient(x,y,x2,y2,colors){
 const g=c.createLinearGradient(x,y,x2,y2)
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
 return g
}
function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function light(x,y,r,color,amount){
 if(amount<=0)return
 c.save()
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(.31,color+'88');g.addColorStop(1,color+'00')
 c.globalCompositeOperation='screen';c.globalAlpha*=lim(amount)
 fill(x-r,y-r,2*r,2*r,g);c.restore()
}
function line(x,y,X,Y,col,w=1){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
const at=(s,k)=>s.words[k].s*.001
function camera(steps,t){
 let i=0
 while(i<steps.length-2&&steps[i+1][0]<t)i++
 const a=steps[i],b=steps[i+1]||a
 const u=lim((t-a[0])/(b[0]-a[0]||1))
 return a.slice(1).map((v,j)=>v+(b[j+1]-v)*(.55*u+.45*smooth(u)))
}
let seed=51
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function letters(str,x,y,font,color,tracking=0){
 c.save();c.fillStyle=color;c.font=font;c.textAlign='center';c.textBaseline='middle'
 c.letterSpacing=tracking+'px';c.fillText(str,x,y);c.restore()
}
// Lay out whole spoken phrases once, after the font loads. Keep the original word clock.
const captionFont='700 37px Lexend'
function splitCaptions(s){
 c.save()
 c.font=captionFont
 const space=c.measureText(' ').width,limit=1120,groups=[]
 let speaking=false
 const words=s.words.map(w=>{
  const before=speaking
  const text=w.t.replace(/["“”]/g,()=>{speaking=!speaking;return speaking?'“':'”'})
  return {...w,text,before,after:speaking}
 })
 function layout(a,b){
  // If a long speech needs multiple cards, close and reopen it on each card.
  const line=words.slice(a,b+1).map((word,i)=>{
   const text=(!i&&word.before?'“':'')+word.text+(a+i===b&&word.after?'”':'')
   return {...word,text,width:c.measureText(text).width}
  })
  const total=line.reduce((sum,w)=>sum+w.width+space,-space)
  if(total<=limit||a===b)return [{line,width:total}]
  let left=-space,best=Infinity,lines
  for(let i=1;i<line.length;i++){
   left+=line[i-1].width+space
   const right=total-left-space
   if(left>limit||right>limit)continue
   const last=line[i-1].text
   const score=Math.abs(left-right)-(/[.!?,;:]”?$/.test(last)?490:0)
    +(/^(a|an|the|of|to|in|all|and|or|but)$/i.test(last)?300:0)
   if(score<best){
    best=score
    lines=[{line:line.slice(0,i),width:left},{line:line.slice(i),width:right}]
   }
  }
  return lines
 }
 function add(a,b){
  const lines=layout(a,b)
  if(lines){
   groups.push({a,b,lines,space})
   return
  }
  // Prefer a full sentence, then a clause, before splitting at a word boundary.
  let cut=a,best=Infinity
  for(let i=a;i<b;i++){
   const text=words[i].text
   const penalty=/[.!?]”?$/.test(text)?0:/[,;:]”?$/.test(text)?1:3
   const balance=Math.abs((i-a+1)-(b-i))/(b-a+1)
   if(penalty+balance<best){best=penalty+balance;cut=i}
  }
  add(a,cut);add(cut+1,b)
 }
 let a=0
 for(const [i,w] of words.entries()){
  const next=words[i+1]
  // Keep "said Ben" on the same card as his question.
  const sentence=/[.!?]”?$/.test(w.text)&&!(/[?!]”$/.test(w.text)&&/^[a-z]/.test(next?.text||''))
  if(!next||(!w.after&&(sentence||next.s-w.e>1250))||i+1===s.reveal?.[0]||i===s.reveal?.at(-1)){
   add(a,i);a=i+1
  }
 }
 c.restore()
 return groups
}
function captions(s,t){
 if(s.reveal&&t>=at(s,s.reveal[0])-.2&&t<(s.revealEnd||Infinity)-.32)return
 const groups=s.captions??=splitCaptions(s)
 const g=groups.find(({a,b})=>t>=at(s,a)-.14&&t<(s.words[b+1]?at(s,b+1)-.14:s.words[b].e*.001+.5))
 if(!g)return
 c.save()
 c.font=captionFont
 const extra=(g.lines.length-1)*47
 const widest=Math.max(...g.lines.map(l=>l.width))
 c.fillStyle='#292439f2'
 c.beginPath();c.roundRect((width-widest)/2-24,606-extra,widest+48,77+extra,12);c.fill()
 let y=658-extra
 for(const row of g.lines){
  let x=(width-row.width)/2
  for(const w of row.line){
   c.fillStyle=t*1000>=w.s-30&&t*1000<w.e+35?'#ffcf70':'#fff9e9'
   c.fillText(w.text,x,y)
   x+=w.width+g.space
  }
  y+=47
 }
 c.restore()
}
function advance(s){return s.preRoll||.19}
function sceneIndex(t){
 let i=0
 while(i+1<scenes.length&&t>=scenes[i+1].start-advance(scenes[i+1]))i++
 return i
}
function render(time,cc=true,still=false,exporting=false){
 const i=sceneIndex(time),s=scenes[i],t=time-s.start
 if(time<book.lead-.19)cover(time,still,true)
 else{
  paint(s,t,still)
  if(!still&&t+advance(s)<.46){
   c.save();c.globalAlpha=1-smooth((t+advance(s))/.46)
   if(i===0)cover(time,still,true)
   else {
    const prev=scenes[i-1],dt=time-prev.start
    paint(prev,dt,still)
    if(prev.reveal)reveal(prev,dt,still)
   }
   c.restore()
  }
  if(s.reveal)reveal(s,t,still)
  if(s.cards)chart(s,t,still)
  if(cc){if(i&&t<-.19)captions(scenes[i-1],time-scenes[i-1].start);else captions(s,t)}
 }
 if(exporting&&book.total-time<1.18)fill(0,0,width,height,'rgba(5,17,32,'+smooth(1-(book.total-time)/1.18)+')')
}

const {paint,cover,reveal,chart}=artwork[book.book]({book,canvas,images,c,width,height,scenes,sin,pi,lim,smooth,gradient,fill,light,line,at,camera,rand,letters})
return {render,paint,sceneIndex}
}
