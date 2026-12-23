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
function splitCaptions(w){
 const groups=[]
 function add(a,b){
  const chars=(i,j)=>w.slice(i,j+1).map(q=>q.t).join(' ').length
  if(chars(a,b)<=47||b-a<=1){groups.push([a,b]);return}
  let k=a,best=1e5
  for(let n=a;n<b;n++){
   let score=Math.abs(chars(a,n)-chars(n+1,b))-( /[,;:]$/.test(w[n].t)?16:0)-( /^(and|but|with|when|then|so|for|because|in|at|to)$/i.test(w[n+1].t)?7:0)
   if(score<best){best=score;k=n}
  }
  add(a,k);add(k+1,b)
 }
 let a=0
 for(let k=0;k<w.length;k++){
  if(k===w.length-1||/[.!?]["”]?$/.test(w[k].t)||w[k+1].s-w[k].e>1250){add(a,k);a=k+1}
 }
 return groups
}
function captions(s,t){
 if(s.reveal&&t>=at(s,s.reveal[0])-.2&&t<(s.revealEnd||Infinity)-.32)return
 const w=s.words
 const groups=s.captions||(s.captions=splitCaptions(w))
 const g=groups.find(([a,b],i)=>t>=at(s,a)-.14&&t<(i===groups.length-1?w[b].e*.001+.5:at(s,b+1)-.14))
 if(!g)return
 let [start,end]=g,words=w.slice(start,end+1)
 let size=37
 c.save()
 c.font='700 '+size+'px Lexend'
 let string=words.map(x=>x.t).join(' ').replace(/"/g,'”')
 if(c.measureText(string).width>1120)size*=1120/c.measureText(string).width
 c.font='700 '+size+'px Lexend'
 let x=(width-c.measureText(words.map(w=>w.t).join(' ')).width)/2
 c.fillStyle='#153b3df2';c.beginPath();c.roundRect(x-24,606,1328-2*x,77,12);c.fill()

 for(let w of words){
  c.fillStyle=t*1000>=w.s-30&&t*1000<w.e+35?'#ffcf70':'#fff9e9'
  c.fillText(w.t,x,658);x+=c.measureText(w.t+' ').width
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
