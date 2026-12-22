import sys,io,math,numpy as np,cairosvg
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
import motifs as M
N=900; SC=N/1000; OUT=360
FB='/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'; FS='/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); cx=cy=(N-1)/2
def poly_mask(pts):
    im=Image.new('L',(N*2,N*2)); ImageDraw.Draw(im).polygon([(x*2,y*2) for x,y in pts],fill=255); return np.asarray(im.resize((N,N),Image.LANCZOS),np.float32)/255
R=492*SC
def outline(shape):
    if shape=='round':
        return np.clip(R-np.hypot(xx-cx,yy-cy)+.5,0,1)
    if shape=='hept': # true Reuleaux heptagon, point up
        V=[(cx+R*math.sin(2*math.pi*i/7),cy+.02*R-R*math.cos(2*math.pi*i/7)) for i in range(7)]
        W=math.dist(V[0],V[3]); d=np.max([np.hypot(xx-a,yy-b) for a,b in V],0); m=np.clip(W-d+.5,0,1)
        g=nd.gaussian_filter(m,9*SC); return np.clip((g-.5)*14*SC*1.6+.5,0,1)*m
    pts=[(cx+R*math.sin(2*math.pi*(i+.5)/12),cy-R*math.cos(2*math.pi*(i+.5)/12)) for i in range(12)]
    m=poly_mask(pts); g=nd.gaussian_filter(m,11*SC); return np.clip((g-.5)*16+.5,0,1)
def svgm(frag,tx=500,ty=500,s=1):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="{N}" height="{N}"><rect width="1000" height="1000" fill="#000"/><g transform="translate({tx} {ty}) scale({s})">{frag}</g></svg>'
    return np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(svg.encode()))).convert('L'),np.float32)/255
def textm(t,size,x,y,font=FB):
    im=Image.new('L',(N,N)); d=ImageDraw.Draw(im); f=ImageFont.truetype(font,int(size*SC)); d.text((x*SC,y*SC),t,font=f,fill=255,anchor='mm'); return np.asarray(im,np.float32)/255
def ringtext(t,size,rad,start,step=None,flip=False,font=FS):
    out=Image.new('L',(N,N)); f=ImageFont.truetype(font,int(size*SC)); r=rad*SC
    ws=[f.getlength(c)+size*SC*.10 for c in t]; tot=sum(ws); a=math.radians(start)-(tot/2/r)*(-1 if flip else 1)
    for c,w in zip(t,ws):
        mid=a+(w/2/r)*(-1 if flip else 1)
        k=int(size*SC*2.2); g=Image.new('L',(k,k)); ImageDraw.Draw(g).text((k/2,k/2),c,font=f,fill=255,anchor='mm')
        rot=-math.degrees(mid)+(180 if flip else 0); g=g.rotate(rot,Image.BICUBIC)
        px=cx+r*math.sin(mid); py=cy-r*math.cos(mid); out.paste(255,(int(px-k/2),int(py-k/2)),g); a+=(w/r)*(-1 if flip else 1)
    return np.asarray(out,np.float32)/255
def bump(mask,infl,h):
    d=nd.distance_transform_edt(mask>.5); w=max(infl*SC,1.5); t=np.clip(d/w,0,1); return nd.gaussian_filter(np.sqrt(1-(1-t)**2)*h,1.5)
def build(coin):
    m=outline(coin['shape']); d=nd.distance_transform_edt(m>.5)/SC
    d=nd.gaussian_filter(d,1.6); H=np.zeros((N,N),np.float32)
    # rounded edge, raised rim, dished field
    rim=coin.get('rim',34)
    H+=26*np.clip(1-((d-rim/2)/(rim/2))**4,0,1)*(d<rim)
    H+=7*np.clip((d-rim)/330,0,1)
    zone=np.zeros((N,N),bool)
    if coin.get('bi'):
        rr=np.hypot(xx-cx,yy-cy)/SC; ri=coin['bi']; zone=rr<ri
        H-=9*np.exp(-((rr-ri)/4.5)**2); H+=3*np.exp(-((rr-ri-12)/8)**2)
    if coin.get('beads'):
        n=coin['beads']; rb=(492-rim-17)*SC; s=''.join(f'<circle fill="#fff" cx="{(cx+rb*math.sin(2*math.pi*i/n))/SC}" cy="{(cy-rb*math.cos(2*math.pi*i/n))/SC}" r="6.5"/>' for i in range(n)); H+=bump(svgm(s,0,0),7,9)
    A=np.zeros((N,N),np.float32); base=30
    for mo,tx,ty,s in coin.get('motifs',[]):
        for frag,infl,h in mo['raise_']:
            b=bump(svgm(frag,tx,ty,s),infl*s,h*base*(.7+.3*s)); 
            edge=nd.gaussian_filter(((b>0)&(A>0)).astype(np.float32),1.5)
            top=np.maximum(A*.72,0)+0; A=np.where(b>.4,np.maximum(b+A*.28,A*.5),A)
        for frag,dep in mo['carve']: A-=nd.gaussian_filter(svgm(frag,tx,ty,s),1.0)*dep*base*.55*(A>0)
    T=np.zeros((N,N),np.float32)
    for im,w,h in coin.get('texts',[]): T=np.maximum(T,bump(im,w,h))
    H+=np.maximum(A,T)
    return m,H,zone,np.maximum(A,T)
METAL=dict(copper=((.80,.47,.31),(.36,.17,.10)),silver=((.80,.80,.79),(.33,.34,.36)),gold=((.86,.70,.36),(.42,.29,.10)))
def env(nx,ny,nz,rough):
    # studio: big soft window top-left, strip light right, warm floor bounce. View (0,0,1)
    rx,ry,rz=2*nz*nx,2*nz*ny,2*nz*nz-1
    def lobe(l,p,a):
        l=np.array(l)/np.linalg.norm(l); return a*np.clip(rx*l[0]+ry*l[1]+rz*l[2],0,1)**p
    e=.30+.30*np.clip(-ry*.6-rx*.35+.45,0,1)
    e=e+lobe((-.55,-.75,.75),7,.62)+lobe((-.5,-.7,.62),42,.75)+lobe((.8,-.1,.5),16,.28)+lobe((.25,.9,.35),9,.16)+lobe((0,-.15,1),3,.20)
    return e
rng=np.random.default_rng(7)
def shade(coin):
    m,H,zone,rel=build(coin)
    ns=nd.gaussian_filter(rng.standard_normal((N,N)),1.1)*.28+nd.gaussian_filter(rng.standard_normal((N,N)),4)*1.6
    sc=Image.new('L',(N,N)); dr=ImageDraw.Draw(sc)
    for _ in range(46):
        x,y=rng.uniform(0,N,2); a=rng.uniform(0,math.pi); l=rng.uniform(20,130)*SC; dr.line((x,y,x+l*math.cos(a),y+l*math.sin(a)),fill=int(rng.uniform(50,150)),width=1)
    H2=H+ns*.5-nd.gaussian_filter(np.asarray(sc,np.float32)/255,.7)*.9
    k=.115*1.0/SC*SC
    gx=nd.sobel(H2,1)/8*1.0; gy=nd.sobel(H2,0)/8*1.0
    z=1/ .62; L=np.sqrt(gx**2+gy**2+z*z); nx,ny,nz=-gx/L,-gy/L,z/L
    # a coin is never perfectly flat to the light: a slow roll across the face gives the sheen
    u,v=(xx-cx)/R,(yy-cy)/R; nx=nx+.17*u+.05*np.sin(2.2*v); ny=ny+.17*v+.05*np.sin(2.6*u); L=np.sqrt(nx**2+ny**2+nz**2); nx,ny,nz=nx/L,ny/L,nz/L
    e=env(nx,ny,nz,.2)
    ao=np.clip(1-(nd.gaussian_filter(H,11*SC)-H)/17,.38,1.12); ao*=np.clip(1-(nd.gaussian_filter(H,4*SC)-H)/14,.55,1.08)
    def col(metal):
        hi,lo=[np.array(c,np.float32) for c in METAL[metal]]
        t=np.clip(ao,0,1)[...,None]**1.5; F=lo*(1-t)+hi*t
        wear=np.clip(rel/34,0,1)[...,None]*.07; v=(e*np.clip(ao,.3,1.1))[...,None]*(F+wear)*1.32
        v=np.where(v>.8,.8+(1-np.exp(-(v-.8)*2.2))*.2,v); return v
    if coin.get('bi'):
        zz=nd.gaussian_filter(zone.astype(np.float32),.8)[...,None]; o,i=coin['metal']; c=col(i)*zz+col(o)*(1-zz)
    else: c=col(coin['metal'])
    c=np.clip(c,0,1)**(1/1.12); a=m
    rgba=np.dstack([c*255,a*255]).clip(0,255).astype(np.uint8)
    im=Image.fromarray(rgba,'RGBA'); 
    # premultiplied downscale
    p=np.asarray(im,np.float32); p[...,:3]*=p[...,3:]/255; im=Image.fromarray(p.astype(np.uint8),'RGBA').resize((OUT,OUT),Image.LANCZOS); p=np.asarray(im,np.float32).copy(); al=np.maximum(p[...,3:],1)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255)
    return Image.fromarray(p.astype(np.uint8),'RGBA')
def num(t,size,x,y): return (textm(t,size,x,y),15,30)
def word(t,size,x,y): return (textm(t,size,x,y,FS),5,15)
def specs():
    C={}
    C['1n']=dict(shape='round',metal='copper',motifs=[(M.DORMOUSE,500,318,1.0)],texts=[num('1',420,500,650),word('PENNY',78,500,868)])
    C['2n']=dict(shape='round',metal='copper',motifs=[(M.SQUIRREL,318,480,1.15)],texts=[num('2',500,690,510),word('PENCE',78,500,858)])
    C['5n']=dict(shape='round',metal='silver',beads=0,motifs=[(M.OAK,290,470,1.12)],texts=[num('5',500,675,500),word('PENCE',84,500,858)])
    C['10n']=dict(shape='round',metal='silver',motifs=[(M.GROUSE,480,310,.92)],texts=[num('10',400,500,660),word('PENCE',74,500,872)])
    C['20n']=dict(shape='hept',metal='silver',rim=52,motifs=[(M.PUFFIN,500,315,.82)],texts=[num('20',370,500,665),word('PENCE',72,500,850)])
    C['50n']=dict(shape='hept',metal='silver',rim=52,motifs=[(M.FISH,500,312,.98)],texts=[num('50',420,500,630),word('PENCE',74,500,840)])
    C['100n']=dict(shape='dodec',metal=('gold','silver'),bi=330,rim=30,motifs=[(M.BEE,655,345,.78)],texts=[num('£1',360,470,590),(ringtext('ONE POUND',66,400,180,flip=True),5,14),(ringtext('· · · · ·',66,400,0),5,14)])
    C['200n']=dict(shape='round',metal=('gold','silver'),bi=352,rim=30,motifs=[(M.FLOWERS,500,335,.72)],texts=[num('£2',330,500,640),(ringtext('TWO POUNDS',62,412,180,flip=True),5,14),(ringtext('· · · · · ·',62,412,0),5,14)])
    w={1:'ONE PENNY',2:'TWO PENCE',5:'FIVE PENCE',10:'TEN PENCE',20:'TWENTY PENCE',50:'FIFTY PENCE'}
    for v,t in w.items():
        b=C[f'{v}n']; r=372 if v in(20,50) else 398
        C[f'{v}w']=dict(shape=b['shape'],metal=b['metal'],rim=b.get('rim',34),motifs=[(M.SHIELD,500,480 if v not in(20,50) else 475,1.15)],texts=[(ringtext(t,82,r-6,180,flip=True),6,16)])
    for v in (1,2,5,10,20,50,100,200):
        b=C[f'{v}n']; bi=b.get('bi'); s=.72 if bi else (.86 if v not in(20,50) else .8)
        C[f'{v}h']=dict(shape=b['shape'],metal=b['metal'],bi=bi,rim=b.get('rim',34),beads=0 if v in(20,50,100) else 84,motifs=[(M.HEAD,515,495,s)],texts=[])
    return C
if __name__=='__main__':
    C=specs(); want=sys.argv[1:] or list(C)
    for k in want: shade(C[k]).save(f'out/{k}.png'); print(k,flush=True)
    ks=[k for k in C if k in want]; W=360; cols=min(8,len(ks)); sh=Image.new('RGB',(cols*W//2 if len(ks)>8 else cols*W,(W//2 if len(ks)>8 else W)*math.ceil(len(ks)/cols)),(246,240,228)); s=W//2 if len(ks)>8 else W
    for i,k in enumerate(ks):
        im=Image.open(f'out/{k}.png').resize((s,s),Image.LANCZOS); sh.paste(im,(i%cols*s,i//cols*s),im)
    sh.save('sheet.png')
