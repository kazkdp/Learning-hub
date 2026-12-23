# All sounds generated locally. Times for the foley are narration cues, in seconds.
aux=np.zeros_like(voice)
def span(d):return np.arange(samples(d))/sr
def phase(freq):return 2*np.pi*np.cumsum(freq)/sr
def edge(u,a=.012,b=.04):return np.clip(u/a,0,1)*np.clip((u[-1]-u)/b,0,1)
def pluck(stamp,note,vol,decay=5):
 u=span(2.5)
 f=440*2**((note-69)/12)
 p=u*f*2*np.pi+.24*(1-np.exp(-23*u))
 y=np.sin(p)+np.exp(-7*u)*(.48*np.sin(2.004*p)+.25*np.sin(3.01*p)+.12*np.sin(5*p))
 place(stamp,vol*y*edge(u,.004)*np.exp(-decay*u))
def motif(a,notes,beat=.22,gain=.053):
 for i,n in enumerate(notes):
  if n:pluck(a+i*beat,n,gain,4.7)
motif(.1,[50,57,62,65,0,64,65,69],.268,.086)
bell(2.2,81,.03)
# A soft pizzicato pulse in D minor. Leave room for the snore and the reveal.
chords=[(50,65,69),(43,62,70),(48,64,70),(41,60,69),(46,62,65),(45,61,67),(50,65,69),(45,64,67)]
for i,a in enumerate(np.arange(3.25,92,2.6)):
 if 31<a<39 or 75<a<84:continue
 bass,l,h=chords[i%8] if a<84 else [(41,60,69),(46,62,65),(48,64,67),(41,60,69)][i%4]
 pluck(a,bass,.052,3)
 pluck(a+.645,l,.032)
 pluck(a+.667,h,.023)
 if i%3:pluck(a+1.30,bass+7,.035,3.4)
 if i%4!=1:pluck(a+1.95,h,.028)
for pg in [3,4,5,6]:
 motif(cue(pg,0)-.19,[62,0,69],.18,.046)
for pg,k in [(7,4),(8,3),(9,4)]:motif(cue(pg,k)+.16,[74,72,76],.151,.057)
motif(cue(10,1)+.28,[62,65,69],.25)
motif(cue(10,4)+.26,[64,67,72],.25)
motif(cue(11,6),[48,60,64,67,72],.16,.045)
motif(94.2,[53,60,65,69,72,74,72,0,77],.21,.084)
for n in [53,60,69]:pluck(95.9,n,.059,1.9)
bell(95.9,77,.042)
music=aux;aux=np.zeros_like(voice)
def chirp(stamp,d,keys,v,h=.1):
 u=span(d);p=phase(np.interp(u,np.linspace(0,d,len(keys)),keys))
 place(stamp,v*(np.sin(p)+h*np.sin(2*p)+.08*np.sin(3*p))*np.sin(np.pi*u/d)**.7)
def tap(stamp,f,vol=.09):
 u=span(.28);p=phase(f*(1+1.45*np.exp(-u*74)))
 place(stamp,vol*(np.sin(p)+.25*np.sin(2.31*p)+.16*noise(len(u),450,2400))*edge(u,.002)*np.exp(-22*u))
def china(stamp,v):
 u=span(.85)
 y=sum(np.sin(2*np.pi*f*u)*vol*np.exp(-decay*u) for f,vol,decay in [(1252,.66,9),(2064,.47,7),(3570,.24,10),(783,.54,16),(471,.41,27)])
 place(stamp,v*edge(u,.001)*(y+noise(len(u),1600,6500)*.6*np.exp(-48*u)))
def brush(stamp,d,v,a=1100,b=6400):
 u=span(d)
 place(stamp,v*noise(len(u),a,b)*np.sin(np.pi*u/d)**1.6*(.78+.22*np.sin(u*145)))
def birds(a):
 for j in [0,.24,.43]:
  chirp(a+j,.162,[2100,3030,2680,2550],.019 if j else .027)
 chirp(a+1.1,.31,[1640,1580,2050,2440,2330],.021)
 chirp(a+1.45,.15,[2300,1900,1800],.018)
def bedding(a,b,v):
 u=span(b-a)
 place(a,v*edge(u,.7,.9)*(.62+.23*np.sin(1.8*u)+.13*np.sin(u*5))*(noise(len(u),220,1230)+.4*noise(len(u),2100,5400)))
def flick(a):
 for j,d,v in [(0,.22,.039),(.15,.31,.048),(.34,.12,.036)]:brush(a+j,d,v,330,4200)
 tap(a+.34,235,.072)
def pencil(a):
 for dt,d in [(0,.11),(.13,.16),(.32,.1),(.48,.21),(.72,.13)]:brush(a+dt,d,.034,1300,4800)
def cluck(a,v=1):
 for j,f,d in [(0,578,.151),(.205,635,.155),(.51,527,.32)]:
  u=span(d);r=u/d
  p=phase(f*np.interp(r,[0,.12,.3,.6,1],[.6,1.21,1,.76,.63])*(1+.029*np.sin(142*u))+.033*f*rng.standard_normal(len(u)))
  y=.59*np.sin(p)+.44*np.sin(2*p+.4)+.21*np.sin(3*p)+.14*np.sin(4*p)+.11*noise(len(u),360,3600)
  place(a+j,.119*v*y*edge(u,.012,.032)*np.exp(-2.4*r))
for a,endtime in [(23.7,31.3),(47.3,71),(79,86.8),(87,95.4)]:bedding(a,endtime,.009)
for a in [24.6,28.85,51.4,55.4,60.9,65,68.7,90.3]:birds(a)
for i,f in enumerate([389,437,491,582,654,779]):
 chirp(cue(1,9)+i*.205,.131,[f*.57,f*1.2,f*1.41,f*1.32],.086)
tap(cue(1,18)+.13,164,.117);china(cue(1,18)+.2,.072)
for j in [-.22,.11,.45,.75]:tap(cue(2,0)+j,121,.071)
for j,v in [(0,.11),(.125,.078),(.37,.092)]:china(cue(2,5)+.11+j,v)
chirp(cue(2,16)+.21,.76,[397,389,338,261,188,151],.096,.44)
flick(cue(3,9)-.12);pencil(cue(3,9)+.41);pencil(cue(3,16))
brush(cue(4,11)-.12,.46,.038,230,2000)
# A sleepy inhale and whistled exhale.
for a in (cue(5,4)+.29,cue(5,7)+.52):
 u=span(1.1);r=u/1.1;f=95+36*np.sin(np.pi*r)+4*np.sin(53*u)
 p=phase(f)
 y=(.45*np.sin(p)+.36*np.sin(2*p)+.29*np.sin(3*p)+.17*np.sin(4*p)+.31*noise(len(u),110,1010))*(.83+.32*np.sin(151*u))
 place(a,.109*y*np.sin(np.pi*r)**.8)
 brush(a+1.15,.69,.027,340,1800);chirp(a+1.16,.6,[685,799,748,643],.049)
chirp(cue(6,5),.42,[372,277,356,248],.057,.3)
for i in range(4):tap(cue(6,8)+.22*i,460-72*i,.103)
for i in range(7):tap(cue(7,7)+.258*i,344+31*i,.089)
a=cue(7,15)+.08
chirp(a,.77,[344,458,426,523,538,492,356],.038,.51);brush(a,.82,.018,185,990)
brush(cue(8,6),.58,.041,450,4000)
for i in range(3):
 a=cue(8,15)+.435*i
 tap(a,272+i*47,.154);brush(a+.01,.2,.042,670,3600)
for i in range(3):tap(cue(8,19)+i*.22,531+i*90,.09)
brush(cue(9,7)-.16,.86,.032,720,4000)
bell(cue(9,13)+.15,83,.042)
flick(cue(10,0)-.76);pencil(cue(10,0));pencil(cue(10,3))
bell(cue(10,12)+.21,81,.084);bell(cue(10,12)+.26,88,.031)
brush(cue(11,4)-.74,.65,.043,260,2400)
cluck(cue(11,5)+.43);cluck(cue(11,10)+.24,.66)
for i in range(3):bell(cue(11,13)+.14*i,76+i*4,.031)
china(cue(12,3)+.1,.08);brush(cue(12,8),.4,.027);china(cue(12,8)+.28,.098)
cluck(cue(12,14)+.26,.61)
cluck(94.38,.88)
print('FX peak',np.max(abs(aux)))
aux*=1.46
