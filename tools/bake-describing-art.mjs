#!/usr/bin/env node
/* Build-time resumable Nano Banana picture-book illustration baker for Describing Studio.
   Generates consistent, calm British children's picture-book illustrations using
   gemini-3.1-flash-lite-image, resizes/optimises to crisp WebP via ImageMagick,
   and writes writing/adjectives/img/manifest.json for 100% static GitHub Pages playback. */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { GoogleGenAI } from '@google/genai';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'writing', 'adjectives', 'img');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');

if (!process.env.GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const STYLE =
  "Charming British children's picture-book illustration in warm hand-painted gouache and clean soft dark-brown ink outlines, centered on a plain solid warm cream-white paper background (#fffdf8) with generous empty margin around the subject, soft natural shadow on the ground, unmistakable visual expression at a single glance, calm child-friendly palette, strictly NO text, NO letters, NO numbers, NO words, NO speech bubbles, NO borders or frames.";

const ITEMS = [
  // ---- DOG (Rex: friendly brown puppy with red collar) ----
  {
    key: 'dog:happy',
    ratio: '1:1',
    prompt: 'A very happy, joyful brown cartoon puppy wearing a red collar, leaping playfully with a huge beaming open-mouth smile, happy pink tongue hanging out, bright cheerful eyes, floppy ears bouncing up, and tail wagging happily.',
  },
  {
    key: 'dog:sleepy',
    ratio: '1:1',
    prompt: 'A very sleepy, tired brown cartoon puppy wearing a red collar, curled up snugly lying down with its head resting on its paws, eyes peacefully shut tight, droopy relaxed ears, fast asleep and cosy.',
  },
  {
    key: 'dog:muddy',
    ratio: '1:1',
    prompt: 'A brown cartoon puppy wearing a red collar covered from paws to snout in thick dark-brown mud splats, muddy patches on its ears and belly, standing in a squelchy brown mud puddle with muddy pawprints.',
  },
  {
    key: 'dog:wet',
    ratio: '1:1',
    prompt: 'A wet brown cartoon puppy wearing a red collar with damp glossy slicked-down fur, droopy damp ears, clear blue water droplets dripping off its coat and nose, standing in a small clear blue rain puddle.',
  },
  {
    key: 'dog:soaked',
    ratio: '1:1',
    prompt: 'A thoroughly soaked, drenched brown cartoon puppy wearing a red collar shivering under heavy pouring rain, completely flat soggy dripping wet fur, streams of water pouring off its ears and tail into a big splashing blue puddle.',
  },
  {
    key: 'dog:dry',
    ratio: '1:1',
    prompt: 'A completely dry, fluffy soft brown cartoon puppy wearing a red collar sitting happily in warm bright golden sunlight with puffed-up dry fluffy fur and a warm sunny glow behind it, zero water.',
  },

  // ---- CAT (Milo: warm ginger tabby cat) ----
  {
    key: 'cat:happy',
    ratio: '1:1',
    prompt: 'A happy smiling ginger orange tabby cat sitting cheerfully with bright joyful eyes, big friendly smile, perked ears, and tail curved happily high in the air.',
  },
  {
    key: 'cat:delighted',
    ratio: '1:1',
    prompt: 'An ecstatic, delighted ginger orange tabby cat leaping high with pure joy, huge beaming grin, front paws stretched up joyfully, twinkling excited eyes, and cheerful bouncy tail.',
  },
  {
    key: 'cat:sleepy',
    ratio: '1:1',
    prompt: 'A very sleepy ginger orange tabby cat curled up into a cosy round ball, head tucked on its paws, eyes tightly closed in peaceful slumber, utterly drowsy and fast asleep.',
  },

  // ---- BOOT (Welly boot) ----
  {
    key: 'boot:muddy',
    ratio: '1:1',
    prompt: 'A single bright yellow rubber wellington rain boot heavily splattered and caked with thick dark-brown mud clumps all over the toe, heel, and sides, sitting in a brown mud puddle.',
  },
  {
    key: 'boot:clean',
    ratio: '1:1',
    prompt: 'A single spotless, freshly washed bright yellow rubber wellington rain boot gleaming squeaky clean with crisp bright glossy white shine reflections and zero dirt.',
  },
  {
    key: 'boot:wet',
    ratio: '1:1',
    prompt: 'A single bright blue rubber wellington rain boot glistening with clear water droplets rolling down its sides, standing in a splashing clear blue rain puddle.',
  },
  {
    key: 'boot:dry',
    ratio: '1:1',
    prompt: 'A single completely dry, warm matte blue rubber wellington rain boot sitting neatly on dry ground bathed in warm golden sunshine, zero water drops.',
  },
  {
    key: 'boot:soaked',
    ratio: '1:1',
    prompt: 'A single bright blue rubber wellington rain boot drenched under heavy pouring rain, water overflowing and streaming down the sides into a deep splashing blue puddle.',
  },

  // ---- BUCKET ----
  {
    key: 'bucket:full',
    ratio: '1:1',
    prompt: 'A sturdy bright blue garden bucket filled completely to the very brim with sparkling clear blue water slightly sloshing over the rim, with a cute tiny yellow rubber duck floating right on top of the water.',
  },
  {
    key: 'bucket:empty',
    ratio: '1:1',
    prompt: 'A sturdy bright blue garden bucket tilted slightly forward toward the viewer so you can clearly see right inside its completely dry, hollow, bare empty interior with nothing in it.',
  },

  // ---- MUG ----
  {
    key: 'mug:hot',
    ratio: '1:1',
    prompt: 'A cosy red ceramic mug filled with hot chocolate, with clear warm wisps of curly orange-tinted white steam gently rising up from the hot drink.',
  },
  {
    key: 'mug:steaming',
    ratio: '1:1',
    prompt: 'A bright red ceramic mug of piping hot soup billowing huge, thick, dramatic swirling clouds of steam rising high above the rim, visibly piping hot.',
  },
  {
    key: 'mug:cold',
    ratio: '1:1',
    prompt: 'A cool sky-blue ceramic mug filled with an icy cold drink, crisp clear ice cubes floating at the top, chilly cool water condensation drops beading down the outside of the mug.',
  },
  {
    key: 'mug:freezing',
    ratio: '1:1',
    prompt: 'A bright blue ceramic mug heavily encrusted in pale-blue frost and sparkling hanging icicles along its rim, stacked ice cubes inside, and frosty chilly blue mist around it.',
  },
  {
    key: 'mug:full',
    ratio: '1:1',
    prompt: 'A cheerful yellow ceramic mug filled right up to the very top rim with frothy warm hot chocolate and fluffy whipped cream brimming at the top.',
  },
  {
    key: 'mug:empty',
    ratio: '1:1',
    prompt: 'A cheerful yellow ceramic mug tilted slightly forward toward the viewer so you can clearly see right down into its completely dry, clean, hollow empty inside.',
  },

  // ---- BOX ----
  {
    key: 'box:open',
    ratio: '1:1',
    prompt: 'A warm brown cardboard box with all four top flaps opened wide outward, showing cheerful colourful tissue paper and a plush toy peeking clearly out from inside.',
  },
  {
    key: 'box:closed',
    ratio: '1:1',
    prompt: 'A warm brown cardboard parcel box folded tightly shut with its flaps sealed completely closed with neat brown packing tape across the top seam.',
  },

  // ---- BOOK ----
  {
    key: 'book:open',
    ratio: '1:1',
    prompt: 'A friendly green hardcover children’s picture book lying flat and wide open showing fanned cream pages with cute tiny colourful picture-book drawings (no readable words).',
  },
  {
    key: 'book:closed',
    ratio: '1:1',
    prompt: 'A friendly green hardcover children’s storybook standing neatly closed shut at a slight three-quarter angle showing its solid green front cover with a simple golden star emblem and neatly closed pages.',
  },

  // ---- CAR ----
  {
    key: 'car:shiny',
    ratio: '1:1',
    prompt: 'A friendly glossy red toy family car freshly polished and gleaming shiny with bright crisp white light reflections across its bonnet and roof.',
  },
  {
    key: 'car:sparkling',
    ratio: '1:1',
    prompt: 'A dazzling, gleaming bright blue car with a mirror-like freshly waxed finish surrounded by bright golden twinkling sparkle stars and brilliant glossy light beams.',
  },
  {
    key: 'car:muddy',
    ratio: '1:1',
    prompt: 'A friendly red car heavily splattered with thick brown mud all over its tyres, doors, windows, and bonnet, parked in a muddy splash.',
  },
  {
    key: 'car:clean',
    ratio: '1:1',
    prompt: 'A spotless, freshly washed bright red car gleaming completely clean with pristine tyres and clear sparkling windows, zero dirt.',
  },
  {
    key: 'car:fast',
    ratio: '1:1',
    prompt: 'A sleek red racing car zooming rapidly to the right, leaning forward with spinning wheels and bold dynamic blue wind-rush speed lines trailing behind it.',
  },
  {
    key: 'car:speedy',
    ratio: '1:1',
    prompt: 'A super-speedy red racing car rocketing rapidly to the right with dramatic whooshing speed trails, bright motion streaks, and billowing dust puffs swirling behind its spinning tyres.',
  },
  {
    key: 'car:broken',
    ratio: '1:1',
    prompt: 'A comical broken red car sitting crookedly with one wheel popped completely off lying flat beside it, dented crumpled bonnet slightly propped open, cracked windscreen, and puffs of grey smoke rising from the engine.',
  },

  // ---- CLOCK ----
  {
    key: 'clock:broken',
    ratio: '1:1',
    prompt: 'A comical broken orange twin-bell alarm clock tilted crookedly with a big zigzag crack across its glass face, bent drooping clock hands, one bell fallen off beside it, and a curly metal spring popped out of the side.',
  },

  // ---- UMBRELLA ----
  {
    key: 'umbrella:dry',
    ratio: '1:1',
    prompt: 'A cheerful open teal umbrella standing dry and crisp in warm golden sunlight with dry smooth fabric and zero raindrops.',
  },
  {
    key: 'umbrella:wet',
    ratio: '1:1',
    prompt: 'A cheerful open teal umbrella covered in glistening blue raindrops dripping gently off its scalloped edges into a clear blue puddle beneath.',
  },
  {
    key: 'umbrella:soaked',
    ratio: '1:1',
    prompt: 'An open teal umbrella under a heavy blue downpour, streams of rainwater pouring dramatically off every tip into a deep splashing puddle below.',
  },

  // ---- EXPANDED SPATIAL SCENES (Stages 11 & 12) ----
  {
    key: 'scene:dog-under-tree',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a muddy brown puppy splashed with mud sitting clearly underneath the shady leafy branches of a tall green oak tree on soft grass.',
  },
  {
    key: 'scene:cat-in-box',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a very sleepy ginger orange cat with peaceful closed eyes curled up fast asleep snugly inside an open brown cardboard box.',
  },
  {
    key: 'scene:ball-by-hat',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a bright red ball covered in bold white polka-dot spots resting right beside a cheerful blue sun hat.',
  },
  {
    key: 'scene:mug-on-book',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a steaming hot red ceramic mug with warm curling steam sitting squarely on top of a closed green hardcover book.',
  },
  {
    key: 'scene:frog-by-bucket',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a cute small bright green frog sitting happily right beside a blue garden bucket filled to the brim with clear sparkling water.',
  },
  {
    key: 'scene:cake-on-box',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a big pink frosted birthday cake with cream icing and a lit candle sitting squarely on top of a closed brown cardboard box.',
  },
  {
    key: 'scene:cat-on-cushion',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a sleepy ginger orange cat curled up fast asleep with closed eyes right on top of a plump square purple cushion.',
  },
  {
    key: 'scene:car-by-house',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a gleaming, sparkling shiny red car parked right beside a tall cheerful orange storybook house with cosy windows.',
  },
  {
    key: 'scene:boot-under-umbrella',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a wet yellow rubber wellington boot with glistening water drops sitting clearly underneath an open blue umbrella covered in white polka-dot spots.',
  },
  {
    key: 'scene:flower-in-bucket',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a tall blooming pink daisy flower standing upright inside a sturdy green garden bucket.',
  },
  {
    key: 'scene:ball-under-tree',
    ratio: '4:3',
    prompt: 'Wide picture-book scene: a small bright blue ball sitting clearly underneath the shady green canopy of a big leafy tree.',
  },
];

function slug(key) {
  return key.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

async function generateOne(item) {
  const filename = `${slug(item.key)}.webp`;
  const outPath = path.join(OUT_DIR, filename);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
    return { key: item.key, file: filename, skipped: true };
  }

  const fullPrompt = `${item.prompt} ${STYLE}`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: { parts: [{ text: fullPrompt }] },
        config: {
          imageConfig: {
            aspectRatio: item.ratio || '1:1',
          },
        },
      });
      let b64 = null;
      let mime = 'image/png';
      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          b64 = part.inlineData.data;
          mime = part.inlineData.mimeType || 'image/png';
          break;
        }
      }
      if (!b64) throw new Error('No image data returned');

      const ext = mime.includes('jpeg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
      const tmpPath = path.join(OUT_DIR, `_tmp_${slug(item.key)}.${ext}`);
      fs.writeFileSync(tmpPath, Buffer.from(b64, 'base64'));

      const sizeArg = item.ratio === '4:3' ? '520x390>' : '420x420>';
      execFileSync('convert', [
        tmpPath,
        '-resize', sizeArg,
        '-strip',
        '-quality', '84',
        outPath,
      ]);
      fs.unlinkSync(tmpPath);
      return { key: item.key, file: filename, skipped: false, bytes: fs.statSync(outPath).size };
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
  }
  throw new Error(`Failed ${item.key}: ${lastErr?.message || lastErr}`);
}

async function main() {
  const manifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : { v: 1, items: {} };

  const CONCURRENCY = 5;
  let idx = 0;
  let ok = 0;
  let skipped = 0;
  const failures = [];

  async function worker() {
    while (idx < ITEMS.length) {
      const my = ITEMS[idx++];
      try {
        const res = await generateOne(my);
        manifest.items[res.key] = res.file;
        if (res.skipped) skipped++;
        else ok++;
        if ((ok + skipped) % 6 === 0 || ok + skipped === ITEMS.length) {
          fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
          console.log(`Progress: ${ok + skipped}/${ITEMS.length} (${ok} new, ${skipped} cached)`);
        }
      } catch (err) {
        console.error('ERR:', err.message);
        failures.push({ key: my.key, error: err.message });
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

  let totalBytes = 0;
  for (const f of Object.values(manifest.items)) {
    const p = path.join(OUT_DIR, f);
    if (fs.existsSync(p)) totalBytes += fs.statSync(p).size;
  }
  console.log(`Done! ${Object.keys(manifest.items).length}/${ITEMS.length} illustrations ready (${(totalBytes / 1024).toFixed(0)} KB total).`);
  if (failures.length) {
    console.error('Failures:', failures);
    process.exitCode = 1;
  }
}

main();
