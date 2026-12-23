artwork['the-lighthouse-code']=
({book,canvas,images,c,width,height,scenes,sin,pi,lim,smooth,gradient,fill,light,line,at,camera,rand,letters})=>{
const drops=Array.from({length:450},()=>[rand(),rand(),rand(),rand()])
function weather(box,t){
 let [x,y,w,h]=box
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 const count=Math.min(drops.length,Math.ceil(w*h/1280))
 for(let i=0;i<count;i++){
  const [a,b,v,d]=drops[i],speed=157+v*340
  const yy=(b*h+speed*t)%(h+42),xx=(a*w+100000-speed*.42*t+10*sin(t*1.8+d))%w
  const f=Math.min(1,xx/19,(w-xx)/19,yy/43,(h+42-yy)/53)
  const len=6+v*18
  line(x+xx,y+yy-29,x+xx-len*.42,y+yy-29+len,'rgba(201,228,250,'+f*(d*.26+.064)+')',.45+.65*v)
 }
 c.restore()
}
function shimmer([x,y,w,h],t){
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<42;i++){
  let [a,b,v,z]=drops[i],k=sin(t*(1+v)+a*38)
  let X=x+(a-.5)*w+3*k,Y=y+(b-.5)*h+1.6*sin(z*31+t)
  line(X,Y,X+(v*.13+.02)*w,Y-.7,'rgba(255,210,140,'+.47*z*k*k+')',.6+v*.9)
 }
 c.restore()
}
function beacon(s,t){
 const [x,y,l,r]=s.beam
 const flashes=s.pulses
 let f=.24+.55*(.5+.5*sin(1.43*t))**3
 if(flashes){
  let pulse=0
  for(const k of flashes)pulse=Math.max(pulse,Math.exp(-(((t-at(s,k)-.07)/.098)**2)))
  const strength=smooth((t-at(s,flashes[0])+.6)/.52)*(1-smooth((t-at(s,flashes.at(-1))-.42)/.66))
  f=f*(1-strength)+pulse*strength
 }
 c.save();c.translate(x,y)
 const cone=gradient(0,0,l,0,['#fff5c6','#ffc761d9','#ffc76100'])
 const slope=.074*sin(t*1.43)
 c.beginPath();c.moveTo(0,0);c.lineTo(l,l*(slope-.068));c.lineTo(l,l*(slope+.068));c.closePath()
 c.globalAlpha*=f*.67;c.globalCompositeOperation='screen';c.fillStyle=cone;c.fill()
 c.restore()
 light(x,y,r*(flashes?6.3:3.5),'#ffb744',f*.91)
 light(x,y,r*1.6,'#fff7ce',f)
}
function signal(s,t){
 const q=s.signal,[x,y,w,h]=q.at
 let u=smooth((t-at(s,q.on)+.11)/.39),begin=at(s,q.start)-.16,stop=at(s,q.stop)
 u*=1-smooth((t-begin+.49)/.43)
 if(t>=begin&&t<stop)u=sin(pi*(t-begin)/(stop-begin)*q.count)**2
 c.save()
 c.shadowBlur=9;c.shadowColor='#393347'
 fill(x-w*.5,y-h*.5,w,h,'#334153')
 c.shadowBlur=0
 c.globalAlpha*=u
 fill(x-w*.5,y-h*.5,w,h,'#ffe37a')
 line(x-w*.5,y,x+w*.5,y,'#805523',1.2)
 line(x,y-h*.5,x,y+h*.5,'#a88046',.8)
 c.restore()
 light(x,y,w*4.9,'#ffab24',u*.96)
 light(x,y,w*1.8,'#fff090',u)
}
function paint(s,t,still,frame=null){
 let [x,y,w]=frame||camera(s.camera,still?0:t)
 let scale=width/w
 c.save()
 c.scale(scale,scale);c.translate(-x,-y)
 c.drawImage(images[s.page],0,0)
 if(!still){
  if(s.beam)beacon(s,t)
  if(s.water)shimmer(s.water,t)
  if(s.signal)signal(s,t)
  if(s.returnLight){const [x,y,r,start,end]=s.returnLight;light(x,y,r,'#ffcc58',smooth((t-at(s,start))/.54)*(1-smooth((t-at(s,end))/.65)))}
  if(s.lamp)light(...s.lamp,'#ffb660',.33+.06*sin(2*t))
  if(s.rain)weather(s.rain,t)
 }
 c.restore()
 const g=c.createRadialGradient(640,343,179,640,343,752)
 g.addColorStop(0,'#0d1f3000');g.addColorStop(.7,'#081d361c');g.addColorStop(1,'#08172c87')
 fill(0,0,width,height,g)
}
function ornament(x,y){
 const gold='#ffd086'
 for(let i of [-1,1]){
  line(x+i*27,y,x+i*106,y,gold,1.4)
  line(x,y+i*21,x,y+i*13,gold,1.5)
 }
 c.save();c.translate(x,y);c.fillStyle=gold;c.beginPath()
 for(let i=0;i<16;i++){
  let a=i*pi/8,r=i%2?3.6:i%4?8:15
  c.lineTo(r*Math.cos(a),r*sin(a))
 }
 c.closePath();c.fill();c.restore()
}
function cover(t,still,playing){
 const shot=book.cover
 const scene=scenes.find(s=>s.page===shot.page)||shot
 paint(scene,t,still,shot.frame)
 fill(0,0,width,height,gradient(0,0,980,0,['#081a2ffa','#0a213bec','#0a213bbd','#132b463e','#0d203900']))
 const x=337,dy=playing?43:-25
 c.save()
 c.shadowColor='#0b192ec7';c.shadowBlur=12;c.shadowOffsetY=4
 letters('Story Time',x,154+dy,'700 21px Lexend','#ffda94',6)
 ornament(x,212+dy)
 const lines=book.titleLines
 for(let i=0;i<lines.length;i++){
  const big=lines[i].length>4
  letters(lines[i],x,283+dy+i*89,(i===0?'600 57':'760 '+(big?86:96))+'px Lexend',i===lines.length-1?'#ffda94':'#fff3d9',i===0?0:-3.1)
 }
 c.restore()
}
function reveal(s,t,still){
 const a=s.reveal
 const opacity=still?+(t>=at(s,a[0])):smooth((t-at(s,a[0])+.63)/.68)
 if(!opacity)return
 const fade=s.revealEnd?smooth((s.revealEnd-t)/.55):1
 c.save();c.globalAlpha*=opacity*fade
 fill(0,0,width,height,'#04172ec9')
 ornament(640,237)
 for(let i=0;i<a.length;i++){
  const word=s.words[a[i]],u=still?+(t>=at(s,a[i])):smooth((t-at(s,a[i])+.11)/.37)
  const val=word.t.replace(/[^a-z0-9]/ig,'').toLowerCase()
  const num=book.labels?.[val]||val
  const x=640+(i-(a.length-1)/2)*181
  line(x-62,437,x+62,437,'#f6d6a688',2)
  c.save();c.globalAlpha*=u
  letters(num,x,340,'650 111px Lexend','#ffdf9e')
  c.restore()
 }
 c.restore()
}
function chart(s,t,still){
 const cards=s.cards
 const a=still?+(t>=at(s,cards[0][0])&&t<s.cardEnd):smooth((t-at(s,cards[0][0])+.42)/.48)*smooth((s.cardEnd-t)/.5)
 if(a<=0)return
 c.save();c.globalAlpha*=a
 fill(0,0,width,height,'#04172ec9')
 ornament(640,193)
 cards.forEach(([start,num,label,letter],i)=>{
  const x=640+(i-(cards.length-1)*.5)*166
  const n=at(s,start),l=letter==null?n+.26:at(s,letter)
  line(x-56,340,x+56,340,'#ffdf9e94',2)
  c.save()
  c.globalAlpha*=still?+(t>=n):smooth((t-n+.06)/.26)
  letters(num,x,276,'600 76px Lexend','#ffedc9')
  c.restore()
  c.save()
  c.globalAlpha*=still?+(t>=l):smooth((t-l+.08)/.29)
  letters(label,x,420,'700 105px Lexend','#ffcf6e')
  c.restore()
 })
 c.restore()
}

return {paint,cover,reveal,chart}
}