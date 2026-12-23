"""Build the timed production master, effects and score. Invoked by bake-story.py."""
from pathlib import Path
import json,sys,subprocess,hashlib
import numpy as np
from scipy.signal import butter,sosfilt
from PIL import Image

root=Path(sys.argv[1]).resolve()
directory=Path(sys.argv[2]).resolve()
config=json.loads((directory/'direction.json').read_text(encoding='utf8'))
b=root/'books'/config['book']
out=directory
out.mkdir(parents=True,exist_ok=True)
for key,default in [('lead',2.6),('gap',.38),('tail',2.8)]:config.setdefault(key,default)
data=json.loads((b/'book.json').read_text(encoding='utf8'))

def run(args,**opts):
 return subprocess.run(['ffmpeg','-loglevel','error','-y',*args],check=True,**opts)
def load(f):
 out=run(['-i',str(f),'-ar',str(sr),'-ac','1','-f','f32le','-'],stdout=subprocess.PIPE)
 return np.frombuffer(out.stdout,dtype='<f4')
def write(y,name,rate):
 run(['-ar',str(sr),'-ac','1','-f','f32le','-i','-','-b:a',rate,name],input=y.astype('<f4').tobytes())
sr=24000
def samples(t):return int(round(t*sr))
def silence(d):return np.zeros(samples(d))
scenes=config['scenes']
source={p['page']:p for p in data['pages']}
# A page number alone gets a centred, slow camera push. Optional focus is fractional.
for i,item in enumerate(scenes):
 if isinstance(item,int):scenes[i]={'page':item}
config.setdefault('cover',{'page':scenes[0]['page']})
def frame(s,zoom=1):
 with Image.open(b/source[s['page']]['image']) as img:w,h=img.size
 x,y=s.get('focus',[.5,.5])
 width=min(w,h*16/9)*zoom
 return [round(max(0,min(w-width,w*x-width/2))),round(max(0,min(h-width*9/16,h*y-width*9/32))),round(width)]
cover=config['cover']
if 'frame' not in cover:cover['frame']=frame(cover)
config['title']=data['title']
clips=[silence(config['lead'])]
for j,s in enumerate(scenes):
 page=source[s['page']]
 if j:clips.append(silence(config['gap']))
 # Process each recording once at production speed. Use the measured length for cue alignment.
 speed=config.get('speed',1)
 src=b/page['audio']
 eq='highpass=f=66,equalizer=f=3500:t=q:w=1.15:g=-1.25,atempo='+str(speed)
 buf=run(['-i',str(src),'-af',eq,'-ar',str(sr),'-ac','1','-f','f32le','-'],stdout=subprocess.PIPE)
 y=np.frombuffer(buf.stdout,dtype='<f4').astype(float)
 rms=np.sqrt(np.mean(y*y))
 y*=np.clip(.121/(rms+1e-8),.84,1.19)
 # Keep headroom for the mixed soundtrack.
 y=np.sign(y)*np.where(abs(y)>.76,.76+.18*np.tanh((abs(y)-.76)/.18),abs(y))
 scale=len(y)/len(load(src))
 for word in page['words']:
  for key in ['s','e']:word[key]=round(word[key]*scale)
 if 'camera' not in s:s['camera']=[[0,*frame(s)], [len(y)/sr/scale,*frame(s,.9)]]
 for frame_ in s['camera']:frame_[0]*=scale
 for key in ('preRoll','cardEnd','revealEnd'):
  if key in s:s[key]*=scale
 s.update(start=sum(len(clip) for clip in clips)/sr,duration=len(y)/sr,scale=scale,words=page['words'])

 clips.append(y)
clips.append(silence(config['tail']))
voice=np.concatenate(clips)*.88
total=config['total']=len(voice)/sr
print('Narration timeline',[(s['page'],round(s['start'],3),s['duration']) for s in scenes],total,flush=True)
rng=np.random.default_rng(71)
t=np.arange(len(voice))/sr
def noise(n,a,b):
 z=sosfilt(butter(2,[a,b],fs=sr,btype='bandpass',output='sos'),rng.standard_normal(n))
 return z/np.std(z)
def place(time,y):
 i=samples(time);aux[i:i+len(y)]+=y[:len(aux)-i]
def bell(time,note,volume=.017):
 u=np.arange(5*sr)/sr
 phase=2*np.pi*440*2**((note-69)/12)*u
 y=(np.sin(phase)+.39*np.sin(phase*2.002)+.13*np.sin(phase*3.01)*np.exp(-1.8*u))
 place(time,volume*(1-np.exp(-23*u))*np.exp(-1.08*u)*y)
def cue(pg,k):
 sc=next(s for s in scenes if s['page']==pg)
 return sc['start']+sc['words'][k]['s']/1000
exec((directory/'score.py').read_text(encoding='utf8'))
music*=np.clip((total-t)/1.45,0,1)
write(music,str(out/'music.mp3'),'48k')
aux*=np.clip(t*3,0,1)*np.clip((total-t)/1.6,0,1)
print('Peak',np.max(np.abs(voice+aux+music)),'RMS dB voice, bed',*[round(10*np.log10(np.mean(q*q)+1e-16),1) for q in [voice,aux,music]])
write(voice,str(out/'voice.mp3'),'96k');write(aux,str(out/'atmosphere.mp3'),'56k')


for sc in scenes:
 sc.pop('words')
config.pop('sound',None)
config.update(band=data['band'],id=config['book'],questions=json.loads((directory/'questions.json').read_text(encoding='utf-8')))
# Fingerprint the source and creative files so stale mixes cannot be shipped.
assets=[b/'book.json',*[b/p[k] for p in data['pages'] for k in ('audio','image')]]
def digest(paths):
 h=hashlib.sha256()
 for path in paths:
  raw=path.read_bytes()
  h.update(raw.replace(b'\r\n',b'\n') if path.suffix in ('.py','.json') else raw)
 return h.hexdigest()
config['sourceHash']=digest(assets)
config['recipeHash']=digest(directory/f for f in ['direction.json','score.py','questions.json'])
(directory.parent/(config['id']+'.json')).write_text(json.dumps(config,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
