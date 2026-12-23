sound=config.get('sound',{})
ocean=sound.get('wash',0)
envelope=np.ones(len(t))*.14
for s in scenes:
 if s['page'] in sound.get('open',[]):
  envelope+=.56*np.clip(np.minimum(t-s['start']+.8,s['start']+s['duration']-t+.8),0,1)
storm=np.clip(np.minimum(t-scenes[5]['start']+1,scenes[14]['start']-t+1),0,1)
envelope+=.28*storm
tide=(.5+.5*np.sin(t*1.1+.45*np.sin(t*.43)))**2
aux=ocean*envelope*((.010+.011*tide)*noise(len(t),77,360)+(.004+.011*tide)*noise(len(t),480,2480)+.0055*noise(len(t),2500,8100))
if ocean:
 for stamp in rng.uniform(0,total,int(total*26)):
  u=np.arange(1150)/sr
  f=rng.uniform(710,2700)
  place(stamp,storm[min(len(t)-1,samples(stamp))]*ocean*rng.uniform(.004,.017)*np.sin(6.28*f*u*(1+2*u))*np.exp(-u*124)*np.minimum(u*2350,1))
effects=aux;aux=np.zeros_like(voice)
for pg,k,n in sound.get('music',[]):bell(cue(pg,k),n)
if sound.get('music',[]):
 for stamp,n in [(.08,50),(.55,57),(1.26,65)]:bell(stamp,n,.026)
music=aux;aux=effects
for pg,k in sound.get('pencil',[]):
 stamp=cue(pg,k)
 for shift in [.06,.215,.336]:
  n=samples(.11)
  place(stamp+shift,.011*np.sin(np.linspace(0,np.pi,n))**2*noise(n,1350,5400))
