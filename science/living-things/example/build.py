"""Puts the sunflower minute into one file you can open and play.
   python3 science/living-things/example/build.py [output.html]     (without a name: /tmp/sunflower-minute.html)"""
import base64, json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
R, ART, VOICE = here + '/../../..', here + '/pictures', here + '/voice'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sunflower-minute.html'
data = lambda p, t: f'data:{t};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
webp = lambda d: {f[:-5]: data(f'{d}/{f}', 'image/webp') for f in sorted(os.listdir(d)) if f.endswith('.webp')}
turn = webp(R + '/kit/art/turn')
css = re.sub(r'url\(art/turn/([\w-]+)\.webp\)', lambda m: f'var(--art-{m[1]})', open(R + '/kit/turn.css').read())
css = ':root{' + ''.join(f'--art-{n}:url({turn[n]});' for n in ('curtain', 'valance')) + '}\n' + css
js = open(R + '/kit/turn.js').read().replace("BASE + n + '.webp\"", "window.TURN_ART[n] + '\"").replace("BASE + n + '.webp'", 'window.TURN_ART[n]')
assert 'BASE + n' not in js
lines = json.load(open(here + '/lines.json'))
voice = {t.lower(): data(f'{VOICE}/{i}.mp3', 'audio/mpeg') for i, t in enumerate(lines)}
page = open(here + '/page.html').read()
for mark, text in {'/*TURN-CSS*/': css, '/*TURN-JS*/': js, '/*GAME*/': open(here + '/game.js').read(), '/*ART*/{}': json.dumps(webp(ART), indent=0), '/*VOICE*/{}': json.dumps(voice, indent=0), '/*TURN-ART*/{}': json.dumps(turn, indent=0)}.items():
    assert mark in page, mark
    page = page.replace(mark, text)
open(OUT, 'w').write(page); print(len(page) // 1024, 'KB')
