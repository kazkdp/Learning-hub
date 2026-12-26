"""The pictures the new lessons need. Run it to write art-brief/pieces.json (batch 8) and art-brief/REQUEST.md, and to check
that every picture named in the lesson plans is either here or already in the app."""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; BRIEF = HERE.parent / 'art-brief'

SAME = ('Standing straight and facing us, arms hanging a little away from the body with the palms to us, legs a little apart, bare feet, calm face. '
        'There must be green between each arm and the body and between the legs, because the app cuts this person at the joints and moves them.')
P2 = 'light brown skin, brown eyes and short, wavy, dark brown hair, in a plain sage-green T-shirt and shorts'
PEOPLE = [
 ('person-baby', f'A baby about 6 months old: {P2} (the hair is thin). The baby lies on its back, seen from straight above, arms and legs out in the same pose as the others.'),
 ('person-toddler', f'The same person at about 18 months: {P2}. {SAME}'),
 ('person-child', f'The same person at about 7: {P2}. {SAME}'),
 ('person-teenager', f'The same person at about 15: {P2}. {SAME}'),
 ('person-adult', f'The same person at about 30: {P2}. {SAME}'),
 ('person-older', f'The same person at about 75: the same face with soft wrinkles, grey hair, the same clothes. Standing straight, no stick. {SAME}'),
 ('person-chair', 'A different child of about 8, with dark brown skin, short curly black hair and round glasses, in a plain dusty-blue T-shirt and sage shorts, sitting in a simple wheelchair and facing us, hands resting on the wheels, both feet on the footrest. A calm, happy face.'),
]
SIDE = ('sheet-side', 5, 1, 'The person of the reference picture (`body-front-clothed`: bald, sand skin, bare top, sage shorts), seen exactly from the side and facing RIGHT, in separate pieces. The app joins them and bends them, so each piece stands upright, is whole, and has a smooth, rounded end where it joins the next one.', [
 ('side-head', 'the head and neck from the side'),
 ('side-body', 'the body from the shoulders to the hips, with the top of the shorts, without arms or legs'),
 ('side-arm', 'one whole arm hanging straight down, shoulder to fingertips'),
 ('side-leg', 'one whole leg, straight, hip to foot, with its shorts leg, the foot flat and pointing right'),
 ('side-leg-bones', 'the bones of that same leg from the side, in the same place and size: thigh bone, kneecap, two shin bones, foot bones, in the cream colour of `skeleton`'),
])
S = [
 ('sheet-heads', 'Heads, each with the neck and a little of the shoulders, facing us.', [
  ('head-child', 'the child of `person-child`, tidy hair'), ('head-child-messy', 'exactly the same head in the same place and size, but the hair is messy'), ('head-baby', 'the baby of `person-baby`'),
  ('head-older', 'the older adult of `person-older`'), ('head-tongue', 'the bald person of the reference picture with the mouth open and the tongue out, friendly'), ('mouth-child', "a close-up of a child's smiling open mouth, with one gap where a bottom front baby tooth came out; no blood")]),
 ('sheet-hands', 'Hands with the sand skin of the reference picture, and marks that the app lays on them.', [
  ('hands-open', 'two clean open hands side by side, palms up, fingers together, wrists at the bottom'), ('grip-fingers', 'a right hand seen from the side, four fingers curved as if round a cup, with NO thumb'), ('grip-thumb', 'only the thumb of that hand, same size and skin, with a rounded end where it joins'),
  ('mud', 'a few separate brown mud marks, close together'), ('paint-marks', 'a few separate blue and yellow paint marks, close together'), ('foam', 'a soft heap of white soap bubbles')]),
 ('sheet-wash', 'Things for washing, and two tools.', [
  ('tap', 'a simple tap from the side, its spout pointing right'), ('soap', 'a pump bottle of soap, no label'), ('towel', 'a folded cream towel'), ('sink', 'a plain white sink from the front'), ('lens', 'a big round magnifying glass; the middle is EMPTY (flat green), so the app can show things through it'), ('hairbrush', 'a hairbrush')]),
 ('sheet-food-1', 'Foods, each on its own with no plate unless it says so.', [
  ('bread', 'two slices of bread'), ('rice', 'a small bowl of rice'), ('pasta', 'a small bowl of plain pasta'), ('potato', 'one baked potato'), ('egg', 'a boiled egg cut in half'), ('beans', 'a small bowl of baked beans')]),
 ('sheet-food-2', 'Foods, each on its own.', [
  ('fish-food', 'a cooked piece of fish'), ('orange', 'an orange with one segment beside it, touching it'), ('broccoli', 'a piece of broccoli'), ('banana', 'a banana, half peeled'), ('sandwich', 'a sandwich'), ('strawberry', 'a strawberry')]),
 ('sheet-food-3', 'Foods, each on its own.', [
  ('lemon', 'half a lemon'), ('crisps', 'a few crisps in a small heap'), ('cheese', 'a piece of cheese'), ('milk', 'a glass of milk'), ('butter', 'a small dish of butter'), ('cake', 'a slice of birthday cake, no candle and no writing')]),
 ('sheet-drinks', 'Drinks and kitchen things.', [
  ('glass-water', 'a clear glass of water'), ('juice', 'a glass of orange juice'), ('cola', 'a glass of dark fizzy drink'), ('cup', 'a plain cup with no handle, seen from the side'), ('soup-pot', 'a soup pot with NO lid, seen from the front'), ('pot-lid', 'the lid of that pot, same width')]),
 ('sheet-food-steps', 'What happens to one bite of bread inside the body. Clean and simple, never disgusting.', [
  ('bread-bite', 'one bite of bread'), ('bread-bits', 'the same bite chewed into small wet bits, in one heap'), ('food-soup', 'the same food as thick, smooth, light brown soup, in one rounded blob'), ('food-goodness', 'a small cluster of tiny golden dots'), ('food-left', 'a simple smooth brown lump: poo, plain and not funny, with no face'), ('pea', 'one green pea')]),
 ('sheet-tooth-care', 'Looking after teeth. The three teeth are the same tooth in the same place and size.', [
  ('tooth-clean', 'one clean white molar from the side, standing in pink gum'), ('tooth-film', 'the same tooth with a pale yellow film along the gum edge'), ('tooth-hole', 'the same tooth with one small brown hole on top'), ('toothbrush', 'a toothbrush lying sideways, bristles down'), ('toothpaste', 'a tube of toothpaste, no writing'), ('corn', 'corn on the cob')]),
 ('sheet-tooth-food', 'Food after it was bitten, and lunch things.', [
  ('carrot-cut', 'a carrot with its end cut off clean and straight, the end beside it and touching it'), ('chicken-torn', 'a piece of cooked chicken with a rough, torn edge'), ('nuts-ground', 'nuts crushed to crumbs, in one heap'), ('seeds', 'a small heap of sunflower seeds'), ('plate', 'an empty plain plate seen from above'), ('lunchbox', 'an open, empty lunchbox seen from above')]),
 ('sheet-senses-2', 'Things to see, hear and taste.', [
  ('bell-ribbon', 'a brass hand bell hanging from a long ribbon'), ('kite', 'a kite with a short tail'), ('phone', 'a plain old-style telephone'), ('bag', 'a closed cloth bag'), ('rainbow', 'a rainbow'), ('ice-lolly', 'an ice lolly')]),
 ('sheet-box', 'A mystery box, and things to touch.', [
  ('box', 'a sturdy closed cardboard box from the front, with a round hand-sized hole covered by a dark cloth flap, and NO lid'), ('box-lid', 'the lid of that box, same width'), ('box-window', 'the same box with a clear square window in the front in place of the hole'), ('ice', 'one ice cube'), ('stone', 'a smooth grey stone'), ('mug', 'a mug of hot tea with a little steam, the steam touching the mug')]),
 ('sheet-touch', 'More things to touch, and three pieces of scenery.', [
  ('bark', 'a piece of rough tree bark'), ('sponge', 'a wet yellow sponge'), ('cat', 'a calm cat lying down'), ('wall', 'a piece of low brick wall'), ('footprint', 'one bare footprint pressed into sand, five toe dots at the top and the heel at the bottom, cut out as one rounded piece of sand'), ('sand', 'a long, low strip of sand')]),
 ('sheet-ages', 'What people do at different ages. The person is the one of `person-baby` to `person-adult` each time.', [
  ('baby-milk', 'the baby drinking milk from a bottle'), ('toddler-walking', 'the toddler taking first steps'), ('child-reading', 'the child sitting and reading a book'), ('adult-driving', 'the adult driving a small car, seen from the side'), ('adult-with-baby', 'the adult holding the baby'), ('camera', 'a simple camera from the front')]),
 ('sheet-moving', 'Ways to move, and air.', [
  ('swimming', 'the child swimming, with a little water touching them'), ('dancing', 'the child dancing'), ('cycling', 'the child riding a bicycle in a helmet'), ('wheelchair-basketball', 'the child of `person-chair` playing wheelchair basketball, ball in hand'), ('balloon', 'a balloon'), ('bubble', 'a soap bubble wand with one big bubble touching it')]),
 ('sheet-home', 'Things at home.', [
  ('door-handle', 'part of a door with its handle'), ('tissue', 'a tissue'), ('bin', 'a small bin with a lid'), ('window', 'a closed window frame; the panes are EMPTY (flat green), so the app can show the sky'), ('bed', 'a bed from the side with a pillow and no blanket'), ('blanket', 'a blanket the length of that bed')]),
 ('sheet-light', 'Light, sky and a tree.', [
  ('torch', 'a torch pointing right, no beam'), ('candle', 'a lit candle'), ('sun', 'a paper Sun with no face'), ('moon', 'a full paper Moon with no face'), ('book', 'a closed book, no writing'), ('tree', 'a leafy tree with a wide top')]),
 ('sheet-sun-care', 'Things to wear. The front of each, laid flat.', [
  ('sunhat', 'a sunhat with a wide brim, from the front'), ('sunglasses', 'sunglasses from the front'), ('suncream', 'a bottle of sun cream, no writing'), ('long-sleeves', 'a light long-sleeved top'), ('scarf', 'a woolly scarf'), ('gloves', 'a pair of gloves, touching each other')]),
 ('sheet-hold-up', 'Things that hold up, bend or protect.', [
  ('helmet', 'a bicycle helmet from the front'), ('tent', 'a small tent standing, from the front'), ('tent-poles', 'only the poles of that tent, joined, same size'), ('door-hinge', 'a door hinge, half open, large'), ('chair', 'a plain wooden chair from the side, facing right'), ('stairs', 'four plain steps from the side, going up to the right')]),
 ('sheet-care-1', 'For the Year 6 lessons. Calm and plain, never frightening. No brand names.', [
  ('arm-cast', 'a white plaster cast for a lower arm, on its own'), ('lung-clean', 'one clean pink lung, in the colour of `lungs`'), ('lung-smoky', 'the same lung, same place and size, with grey and brown patches'), ('vape', 'a plain vape, no smoke'), ('wine-glass', 'a glass of red wine'), ('cupboard', 'a high wall cupboard with its door open and empty shelves')]),
 ('sheet-care-2', 'The last things.', [
  ('medicine-bottle', 'a brown medicine bottle with a plain blank label'), ('tablet', 'one white tablet, large'), ('doorframe', 'a tall, plain door frame with an empty middle (flat green)'), ('plaster-knee', 'a plain sticking plaster'), ('jars', 'one tall, empty clear jar with an open top'), ('', '')]),
]
allnames = [n for n, _ in PEOPLE] + [n for n, _ in SIDE[4]] + [n for _, _, L in S for n, _ in L if n]
assert len(set(allnames)) == len(allnames)
man = json.loads((HERE.parent / 'art/manifest.json').read_text())
have = set(man['cutouts']) | {'chest', 'foot', 'hand', 'palm', 'mouth', 'skeleton'}
clash = [n for n in allnames if n in have]
used = {}
for f in sorted(HERE.glob('LESSONS*.md')):
    for line in f.read_text().split('\n'):
        if line.startswith('**Pictures:**'):
            for n in re.findall(r'`([^`]+)`', line): used.setdefault(n, f.name)
print('pictures', len(allnames), '| files', len(PEOPLE) + 1 + len(S), '| clash', clash)
print('named in a lesson, not painted or here:', [n for n in used if n not in allnames and n not in have])
print('here, not named in a lesson:', [n for n in allnames if n not in used])
if '--write' in sys.argv:
    spec = json.loads((BRIEF / 'pieces.json').read_text())
    pcs = [dict(file=n, kind='sheet', canvas=[1024, 1536], edgePx=2, maxPx=1400, grid=[[n]], shows=t) for n, t in PEOPLE]
    pcs.append(dict(file=SIDE[0], kind='sheet', canvas=[1536, 1024], edgePx=2, grid=[[n for n, _ in SIDE[4]]], shows=SIDE[3]))
    pcs += [dict(file=f, kind='sheet', canvas=[1536, 1024], edgePx=2, grid=[[n for n, _ in L[:3]], [n for n, _ in L[3:]]], shows=t) for f, t, L in S]
    spec['batches']['8'] = {'name': 'The rebuilt lessons, Reception to Year 6 (ChatGPT, REQUEST.md)', 'pieces': pcs}
    (BRIEF / 'pieces.json').write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    out = ['## What to paint now: part 6, the rebuilt lessons', '',
     f'{len(PEOPLE) + 1 + len(S)} pictures. Paint them in this order. **Everything in part 6 is a cut-out on flat #00FF00 green**, with no cream page and no shadow on the green. Attach `../art/body-front-clothed.webp` as the style reference every time.', '',
     '### A. Seven people, one picture each (1024 x 1536)', '', 'Pictures 1 to 6 are **the same person at six ages**. Paint `person-child` first, then attach it to each of the others so the face, skin and hair match. The clothes are the same each time, so nothing changes but the age.', '', '| File | What it shows |', '|---|---|']
    out += [f'| `{n}` | {t} |' for n, t in PEOPLE]
    out += ['', '### B. The side view, in pieces (1536 x 1024, one row of 5 cells)', '', SIDE[3] + ' Fill the height of each cell.', '', '| Cell | Piece |', '|---|---|'] + [f'| {i + 1}. `{n}` | {t} |' for i, (n, t) in enumerate(SIDE[4])]
    out += ['', '### C. Sheets (1536 x 1024, 3 cells across and 2 down)', '', 'One thing in the middle of each cell, filling most of it, well apart and not touching its neighbours. Cells go left to right, top row first. Nothing has a face unless it is a person or an animal. No writing or brand on anything.', '']
    for f, t, L in S:
        out += [f'**`{f}`**: {t}', ''] + [f'{i + 1}. `{n}`: {d}' for i, (n, d) in enumerate(L) if n] + (['6. (empty)'] if not L[-1][0] else []) + ['']
    r = (BRIEF / 'REQUEST.md').read_text(); a = r.index('## Nothing to paint now') if '## Nothing to paint now' in r else r.index('## What to paint now'); b = r.index('## Check each picture before you save it')
    (BRIEF / 'REQUEST.md').write_text(r[:a] + '\n'.join(out) + '\n' + r[b:])
