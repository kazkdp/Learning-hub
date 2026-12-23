artwork['who-ate-the-cake']=
({book,canvas,images,c,width,height,scenes,sin,pi,lim,smooth,gradient,fill,light,line,at,camera,rand,letters})=>{
const ink='#14353b',paper='#fff8df',gold='#ffcf62',red='#c43a43',teal='#116565'
const floaters=Array.from({length:42},()=>[rand()*540,rand()*397,rand(),rand()])
function blob(x,y,r,col,stroke,w=1){
 c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=col;c.fill()
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function star(x,y,r,color=gold){
 c.save();c.translate(x,y);c.scale(r*.8,r)
 c.beginPath();c.moveTo(0,-1)
 for(let j=0;j<4;j++){c.quadraticCurveTo(.09,-.1,1,0);c.rotate(pi/2)}
 c.fillStyle=color;c.fill();c.restore()
}
function glint(x,y,r,a){
 if(a<0||a>1)return
 const k=sin(pi*a)
 light(x,y,2.3*r,'#ffc551',k*.86)
 star(x,y,r*k,'#fffcee');star(x+.68*r,y-.55*r,r*k*.36)
}
function loupe(x,y,r){
 c.save();c.translate(x,y);c.scale(r/42,r/42);c.lineCap='round'
 line(32,32,66,66,ink,26);line(32,32,66,66,'#ec8464',16);line(40,37,65,61,'#ffc59a',4)
 blob(0,0,43,'#ddfff520',ink,14);blob(0,0,43,'transparent',gold,7)
 c.beginPath();c.arc(0,0,31,3.5,4.65);c.strokeStyle='#fffde9';c.lineWidth=5;c.stroke()
 c.restore()
}
function cover(t,still,playing){
 const u=still?0:t
 c.save()
 c.translate(935,380);c.scale(1+.018*u,1+.018*u)
 c.drawImage(images[1],-660,-494,1188,873.4)
 c.restore()
 c.save()
 c.beginPath();c.moveTo(-50,-50);c.lineTo(537,-50)
 c.bezierCurveTo(702,166,722,501,513,782);c.lineTo(-50,782);c.closePath()
 c.fillStyle=gradient(0,0,570,715,['#125256','#103d44','#092e38'])
 c.lineWidth=14;c.strokeStyle='#ffe1a0';c.stroke();c.fill()
 c.beginPath();c.moveTo(516,-50);c.bezierCurveTo(681,166,701,501,492,782);c.setLineDash([9,10]);c.lineWidth=2;c.strokeStyle='#ffe9b18c';c.stroke()
 c.restore()
 for(let [x,y,k] of [[94,207,17],[551,154,11],[86,465,10],[557,512,15],[505,602,6],[129,140,7]])star(x,y,k*(1+.19*sin(4*u+x)))
 loupe(307,96,35)
 letters('Story Time',317,196,'700 26px Lexend',gold,7)
 c.save();c.translate(320,336);c.rotate(-.034)
 for(let j of [1,0]){
  letters('Who Ate',0,-43+6*j,'850 103px Lexend',j?'#041e27':paper,-3)
  letters('the Cake?',0,69+6*j,'850 103px Lexend',j?'#041e27':gold,-4)
 }
 c.restore()
 if(playing){
  c.save();c.lineCap='round';c.setLineDash([4,13]);c.strokeStyle=gold;c.lineWidth=4;c.beginPath()
  c.moveTo(116,550);c.bezierCurveTo(365,625,245,452,188,550);c.bezierCurveTo(160,625,461,505,489,553)
  c.stroke();c.restore();star(505,557,20)
 }
 for(let i=0;i<4;i++)glint([825,1042,1149,766][i],[204,231,304,325][i],30,u-.38*i)
}
function butterfly(x,y,t,k=1){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(.2+.32*sin(4*t))
 for(let side of [-1,1]){
  c.save();c.scale(side*(.62+.37*sin(19*t)),1)
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(4,-15,22,-14,11,-2)
  c.bezierCurveTo(16,6,7,15,0,2);c.closePath()
  c.fillStyle='#f9a33a';c.fill();c.strokeStyle='#7c4b29';c.lineWidth=1.3;c.stroke()
  blob(9,-6,2.7,'#fff295');blob(7,4,1.8,'#ffed8e')
  c.restore();line(0,-1,side*3,-7,'#61422e',.65)
 }
 line(0,-3,0,6,'#553427',2);c.restore()
}
function sun(page,t){
 const outside=[4,7,8,9,11,12].includes(page)
 c.save()
 c.globalAlpha*=.78
 const x=page===11?86:page===12?439:page===7?363:page===9?338:125
 light(x+30*sin(t*.8),67,165,'#ffdf81',.17+.08*sin(t*1.45))
 if(outside){
  c.save();c.translate(x,32);c.rotate((page===11?-.56:.48)+.045*sin(t*.73))
  for(let j of [-55,0,33]){
   c.beginPath();c.moveTo(j,-100);c.lineTo(j+17,-100);c.lineTo(j+60,320);c.lineTo(j-32,320)
   c.fillStyle=gradient(0,0,0,315,['#fff6be38','#ffe79806']);c.fill()
  }
  c.restore()
 }
 for(const [a,b,r,h] of floaters){
  c.save();c.globalAlpha*=.29+.28*sin(h*38+2*t)
  blob(a+12*sin(h*55+t), (b+430-t*(3+6*r))%397, .55+r*(outside?1.95:1.25),'#ffefb5')
  c.restore()
 }
 c.restore()
}
function bubble(txt,x,y,size,kind,angle=0){
 c.save();c.translate(x,y);c.rotate(angle)
 c.font='900 '+size+'px Lexend';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 let r=c.measureText(txt).width/2,h=size*.77
 if(kind==='burst'||kind==='label'){
  c.beginPath()
  if(kind==='burst'){
   for(let j=0;j<36;j++){
    let a=2*pi*j/36,k=j%2?1:1.24+.11*sin(j*28)
    c.lineTo((r+size*.39)*k*Math.cos(a),h*1.33*k*sin(a))
   }
   c.closePath()
  }else c.roundRect(-r-26,-h-3,2*r+52,h*2+6,21)
  c.save();c.shadowColor='#23313070';c.shadowOffsetY=8;c.lineWidth=15;c.strokeStyle=paper;c.stroke();c.restore()
  c.fillStyle=kind==='burst'?red:teal;c.fill();c.strokeStyle=ink;c.lineWidth=5;c.stroke()
 }
 c.lineWidth=size*.16;c.strokeStyle=kind==='burst'?ink:kind==='label'?'#07383c':paper
 c.strokeText(txt,1,3)
 c.fillStyle=kind==='burst'?gold:kind==='label'?paper:ink;c.fillText(txt,0,-1)
 c.restore()
}
function tag(text,x,y,size,kind,dt,duration,still,angle=-.09){
 if(dt<0||dt>duration)return
 c.save();c.translate(x,y)
 if(!still){
  let p=lim(dt/.32),scale=.8+.2*smooth(p)+.14*sin(p*pi)
  c.scale(scale,scale);c.globalAlpha*=smooth(dt/.115)*smooth((duration-dt)/.26)
 }
 bubble(text,0,0,size,kind,angle)
 c.restore()
}
function circleInk(x,y,r,a){
 if(a<0||a>2)return
 c.save();c.globalAlpha*=smooth((2-a)/.25);c.lineCap='round'
 c.beginPath();c.arc(x,y,r,-1.2,-1.2+6.4*smooth(a/.65))
 c.strokeStyle='#fffce6cb';c.lineWidth=5;c.stroke()
 c.strokeStyle='#b93237';c.lineWidth=2.3;c.stroke()
 c.restore()
}
function marks(x,y,t){
 if(t<0||t>1.45)return
 c.save();c.lineCap='round';c.globalAlpha*=smooth(t/.14)*smooth((1.45-t)/.26)
 for(let j=0;j<3;j++){
  const a=j*.65-1.75
  const f=15+smooth(t/.3)*(j===1?22:14)
  for(const [w,col] of [[6,paper],[3,red]])line(x+14*Math.cos(a),y+14*sin(a),x+f*Math.cos(a),y+f*sin(a),col,w)
 }
 c.restore()
}
function paint(s,t,still,frame=null){
 const page=s.page,dt=k=>t-at(s,k),u=still?0:t
 const [x,y,w]=frame||camera(s.camera,still?s.duration*.43:t)
 c.save();c.scale(1280/w,1280/w);c.translate(-x,-y)
 c.drawImage(images[page],0,0)
 if(page===11){c.save();c.translate(336,152);c.beginPath();c.moveTo(-7,1);c.bezierCurveTo(-10,-6,-4,-4,-2,-5);c.bezierCurveTo(1,-8,5,-4,4,-2);c.bezierCurveTo(10,-1,8,5,5,4);c.bezierCurveTo(2,2,2,4,-1,3);c.closePath();c.fillStyle='#f8a9ad';c.fill();c.lineWidth=.7;c.strokeStyle='#ab5758';c.stroke();blob(-2,-2,1.55,'#ffdfd5');c.restore()}
 if(!still){
  sun(page,u)
  switch(page){
   case 1:
    ;[[209,195],[257,160],[342,160],[391,195],[342,225],[261,224]].forEach(([X,Y],i)=>{
     const a=dt(9)-i*.205
     if(a>0&&dt(9)<2.16){
      c.save();c.globalAlpha*=smooth((2.16-dt(9))/.32)*smooth(a/.09)
      blob(X,Y,18+6*(1-smooth(a/.24)),'#ffdc611a',paper,3)
      blob(X,Y,20+6*(1-smooth(a/.24)),'transparent','#b7640c',1)
      c.restore();glint(X+13,Y-12,15,a*1.8)
     }
    })
    glint(417,303,17,dt(18)+.1);break
   case 2:
    glint(352,248,18,dt(5)*1.4);marks(251,255,dt(16)+.03);break
   case 3:
    marks(382,268,dt(9));glint(427,257,15,dt(16)+.05);break
   case 4:
    if(t<3.8){c.save();c.globalAlpha*=smooth(t/.5)*smooth((3.8-t)/.6);butterfly(98+30*t,147+16*sin(t*2.9)+6*sin(t*6),t,.87);c.restore()}
    marks(244,216,dt(11));break
   case 5:
    for(let i of [0,1,2]){
     let a=dt(4)-.24-i*.41
     if(a>0&&a<5.1){
      c.save();let k=(a%2.4)/2.4;c.globalAlpha*=smooth(k*5)*smooth((1-k)*4)*smooth((5.1-a)*2)
      c.translate(147-69*k+7*sin(7*k),167-77*k);c.rotate(-.41+.38*k)
      c.font='900 '+(16+18*k)+'px Lexend';c.strokeStyle=paper;c.lineWidth=5;c.strokeText('Z',0,0);c.fillStyle=teal;c.fillText('Z',0,0);c.restore()
     }
    }
    break
   case 6:marks(342,218,dt(5));glint(414,281,16,dt(8)+.02);break
   case 7:
    ;[[177,340],[218,311],[273,285],[319,257],[344,244],[389,217],[425,202]].forEach(([X,Y],i)=>{
     let a=dt(7)-i*.258
     glint(X,Y,16,a*1.35)
     if(a>0&&a<1.75){
      c.save();c.globalAlpha*=.73*smooth(a/.1)*smooth((1.75-a)/.7)
      blob(X,Y,10,'#ffc44c31','#db8726',1.6);c.restore()
     }
    })
    break
   case 8:
    for(let j=0;j<22;j++){
     const a=dt(6)-j*.017
     if(a>0&&a<1.14)blob(261+52*sin(j*42)+13*a,210-42*a*(.62+.31*sin(j)),1.9*sin(a/1.14*pi),'#fffced')
    }
    ;[[192,325],[269,275],[199,278]].forEach(([X,Y],i)=>{
     let a=dt(15)-i*.435
     if(a>0&&a<3.75){
      c.save();c.globalAlpha*=smooth(a/.09)*smooth((3.75-a)/.36)
      c.lineCap='round'
      for(let j=0;j<3;j++){
       const X2=X+[-1,19,22][j],Y2=Y+[-15,-17,-1][j]
       line(X,Y,X2,Y2,'#814320',2.7)
       if(i===2)glint(X2,Y2,9,(dt(19)-.22*j)*1.65)
      }
      line(X,Y,X-10,Y+7,'#814320',2.7)
      c.restore()
     }
    });break
   case 9:
    glint(331,124,17,dt(9)+.27);glint(311,162,12,dt(13));break
   case 10:
    circleInk(397,265,29,dt(0));circleInk(399,310,32,dt(3))
    marks(278,80,dt(12));break
   case 11:
    glint(339,154,13,dt(13)+.01);marks(351,155,dt(17)+.25);break
   case 12:
    glint(221,260,12,dt(3)+.01);glint(292,265,16,dt(8));marks(383,185,dt(14));break
  }
 }
 c.restore()
 if(frame)return
 const say=(k,str,X,Y,n,d,kind='label',angle=-.075,lag=0)=>tag(str,X,Y,n,kind,dt(k)-lag,d,still,angle)
 switch(page){
 case 1:
  say(9,'6',162,195,82,2.12,'burst',-.12);break
 case 2:
  say(5,'Clink!',276,155,58,1.25,'word',-.16)
  say(16,'Gone!',428,135,65,1.5,'burst',-.08);break
 case 3:
  say(0,'Who?',374,161,88,2.09,'label')
  say(16,'Clues!',239,121,57,1.34,'word');break
 case 4:say(2,'Gran?',276,117,65,1.66);break
 case 5:say(2,'Dot?',848,128,68,1.55,'label',.08);break
 case 6:
  say(2,'Tom?',903,190,70,1.23)
  say(8,'4 gone!',936,137,54,1.62,'burst',.07);break
 case 7:say(4,'A clue!',291,131,58,1.35);break
 case 8:
  say(3,'Another clue!',405,123,54,1.58)
  for(let i=0;i<3;i++)say(15,'Tap!',276+i*178,130-i*22,42+i*4,1.16,'word',-.13,i*.435)
  say(19,'3 toes',1010,441,53,1.74,'label',-.07);break
 case 9:say(13,'A feather!',951,139,52,1.36,'label',.07);break
 case 10:say(12,'Aha!',969,162,65,1.48,'burst',.1,.12);break
 case 11:
  say(5,'Cluck!',978,143,62,1.26,'word',.125,.43)
  say(8,'Hetty!',286,142,67,1.36,'label')
  break
 case 12:
  say(1,'Ha ha!',703,115,60,1.33,'word',-.09)
  tag('The End',640,542,78,'label',t-s.duration+.02,4.1,still,-.036);break
 }
}

return {paint,cover}
}