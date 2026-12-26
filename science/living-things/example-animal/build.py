import base64,sys
d=lambda n:'data:image/webp;base64,'+base64.b64encode(open(f'parts/{n}.webp','rb').read()).decode()
s=open('page.html').read()
s=s.replace('@all@',','.join(f"{n}:'{d(n)}'" for n in 'head crest jaw neck body leg fish dish grass cloud place'.split()))
s=s.replace('@grass@',d('grass')).replace('@fish@',d('fish')).replace('@dish@','300,588')
open('index.html','w').write(s);print(len(s)//1024,'KB')
