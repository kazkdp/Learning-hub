exec(open('/tmp/pup/cut.py').read())
def mirx(p): return (2*C-p[0],p[1])
tree=[('torso',None,None),('thigh','torso','hip'),('thighR','torso','hip'),('shin','thigh','knee'),('shinR','thighR','knee'),('foot','shin','ankle'),('footR','shinR','ankle'),('head','torso','neck'),('upper','torso','shoulder'),('upperR','torso','shoulder'),('fore','upper','elbow'),('foreR','upperR','elbow'),('hand','fore','wrist'),('handR','foreR','wrist')]
def rot(a,c):
    ca,sa=math.cos(a),math.sin(a); return np.array([[ca,-sa,c[0]-ca*c[0]+sa*c[1]],[sa,ca,c[1]-sa*c[0]-ca*c[1]],[0,0,1]])
def render(ang,root=(0,0,0)):
    pad=300; cv=Image.new('RGBA',(W+2*pad,H+200),(246,240,228,255)); T={}
    base=np.array([[1,0,pad+root[0]],[0,1,80+root[1]],[0,0,1]])@rot(root[2],(C,1010))
    for n,par,j in tree:
        if par is None: T[n]=base
        else:
            c=J[j]; c=mirx(c) if n.endswith('R') else c
            T[n]=T[par]@rot(math.radians(ang.get(n,0)),c)
        inv=np.linalg.inv(T[n]); l=P[n].transform(cv.size,Image.AFFINE,tuple(inv[:2].ravel()),Image.BICUBIC)
        sh=Image.new('RGBA',cv.size,(50,38,16,0)); al=l.split()[3].filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*.36)); sh.putalpha(al)
        from PIL import ImageChops
        cv.alpha_composite(ImageChops.offset(sh,5,9)); cv.alpha_composite(l)
    return cv.convert('RGB')
poses=[{}, {'upperR':-55,'foreR':-85,'handR':-10,'head':6}, {'upper':100,'fore':20,'upperR':-100,'foreR':-20,'thigh':18,'thighR':-18}, {'thigh':45,'shin':-60,'foot':15,'thighR':-45,'shinR':60,'footR':-15,'upper':50,'fore':80,'upperR':-50,'foreR':-80}, {'head':28,'upper':-6,'fore':-14,'hand':-20,'upperR':14,'foreR':10,'handR':25,'thigh':12,'shin':-28,'thighR':-22,'shinR':44}]
o=Image.new('RGB',(5*390,560))
for i,p in enumerate(poses):
    im=render(p); im.thumbnail((390,560)); o.paste(im,(i*390,0))
o.save('/tmp/pup/poses.jpg',quality=88)
