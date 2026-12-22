# Cuts ChatGPT's painted pages (flat green background) into the app's pictures.
#   python3 cut.py <folder with the pages> <folder to write to>
# Every coin fills its picture edge to edge: the app sets its true size in millimetres.
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
D=sys.argv[1].rstrip('/')+'/'; O=sys.argv[2].rstrip('/')
def cut(page,key=(0,255,0)):
    im=np.asarray(Image.open(D+page+'.png').convert('RGB')).astype(np.int16); r,g,b=im[...,0],im[...,1],im[...,2]
    green=g-np.maximum(r,b)                      # how green a pixel is: about 255 on the page, under 30 on the art
    a=np.clip((150-green)/110.,0,1)
    lab,n=nd.label(a>.5); sz=nd.sum(a>.5,lab,range(1,n+1)); out=[]
    for i in range(1,n+1):
        if sz[i-1]<20000: continue
        m=nd.binary_fill_holes(lab==i); m=nd.binary_erosion(m,iterations=1)
        ys,xs=np.where(m); y0,y1,x0,x1=ys.min()-2,ys.max()+3,xs.min()-2,xs.max()+3
        al=np.asarray(Image.fromarray((m*255).astype(np.uint8)[y0:y1,x0:x1])); al=nd.gaussian_filter(al.astype(np.float32),.7)
        c=im[y0:y1,x0:x1].copy(); edge=~nd.binary_erosion(m[y0:y1,x0:x1],iterations=5); lim=np.maximum(c[...,0],c[...,2]); c[...,1]=np.where(edge,np.minimum(c[...,1],lim),c[...,1])
        out.append((round((y0+y1)/2/512-.5),(x0+x1)/2,Image.fromarray(np.dstack([c.astype(np.uint8),al.astype(np.uint8)]),'RGBA')))
    out.sort(key=lambda t:(t[0],t[1])); return [o[2] for o in out]
P=384
def grey(im):                                # the silver heads came out a little green: back to plain silver
    a=np.asarray(im).astype(np.float32); l=a[...,:3].mean(2,keepdims=True); a[...,:3]=l+(a[...,:3]-l)*.15+np.array([-1,0,3]); return Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
def save(im,name,size,q=74): im.resize(size,Image.LANCZOS).save(f'{O}/{name}.webp',quality=q,method=6,alpha_quality=90)
for page,names in [('coins-numbers',['1n','2n','5n','10n','20n','50n']),('coins-words',['1w','2w','5w','10w','20w','50w']),('coins-heads',['1h','2h','5h','10h','20h','50h']),('coins-pounds',['100n','200n','100h','200h','100q','200q'])]:
    c=cut(page); assert len(c)==6,(page,len(c))
    for im,n in zip(c,names): save(im if n not in ('5h','10h','20h','50h') else grey(im),n,(P,P))
c=cut('extras'); assert len(c)==6
for im,n in zip(c,['purse','moneybox','till','reader','bankcard','tray']):
    k=420/max(im.size); save(im,n,im.size if n not in ('purse','tray') else (round(im.width*k),round(im.height*k)))
# The notes, on pink. They are tilted 22 degrees because the Bank of England only lets a whole note be shown without
# the word SPECIMEN across it when it slants more than 20 degrees (bankofengland.co.uk/banknotes/using-images-of-banknotes).
# Kas doesn't want the word: a child could think real notes have it. So keep the tilt.
im=Image.open(D+'notes.png').convert('RGB'); a=np.asarray(im).astype(np.int16)
m=np.minimum(a[...,0],a[...,2])-a[...,1]<200; m=nd.binary_opening(m,iterations=3); lab,n=nd.label(m)
box=[s for i,s in enumerate(nd.find_objects(lab)) if (lab[s]==i+1).sum()>100000]; assert len(box)==4,len(box)
box.sort(key=lambda s:(s[0].start//300,s[1].start))
for s,n in zip(box,['500','1000','2000','5000']):
    c=im.crop((s[1].start+3,s[0].start+3,s[1].stop-3,s[0].stop-3)).convert('RGBA').rotate(22,Image.BICUBIC,expand=True)
    c=c.crop(c.getbbox()); save(c,n+'n',(600,round(600*c.height/c.width)),76); print(n,c.size)
