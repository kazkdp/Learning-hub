#!/usr/bin/env node
/* Build-time resumable Nano Banana storybook scene baker for Time Studio.
   Generates 17 consistent, calm British children's picture-book scenes using
   gemini-3.1-flash-lite-image, resizes/optimises to crisp WebP via ImageMagick,
   and writes maths/time/img/manifest.json for 100% static GitHub Pages playback. */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { GoogleGenAI } from '@google/genai';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'maths', 'time', 'img');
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
  "Charming British children's picture-book vignette illustration in warm hand-painted gouache and soft dark-brown ink outlines, softly fading at the edges onto a plain solid warm cream-white paper background (#fffdf8) with generous clean cream margin around the vignette, unmistakable time-of-day lighting and sky through the scene, calm sensory-friendly palette, strictly NO clocks, NO watches, NO numbers, NO text, NO letters, NO words, NO speech bubbles, NO borders or frames.";

const ITEMS = [
  {
    key: 'scene:wake',
    ratio: '4:3',
    prompt: 'Cosy storybook morning vignette: a cheerful young boy with curly brown hair in blue pyjamas stretching his arms happily in bed as bright warm golden sunrise light streams through an open bedroom window showing a pastel dawn sky.',
  },
  {
    key: 'scene:breakfast',
    ratio: '4:3',
    prompt: 'Cosy storybook morning vignette: a cheerful young girl with dark hair in two neat puffs wearing a sunny yellow cardigan smiling warmly at a wooden kitchen table with a bowl of cereal, a spoon, and a glass of orange juice, bright morning sunshine through the window.',
  },
  {
    key: 'scene:walk',
    ratio: '4:3',
    prompt: 'Cheerful storybook morning vignette: a friendly brown cartoon puppy wearing a red collar trotting happily along a sunlit green garden path with spring daisies and soft golden morning sky above.',
  },
  {
    key: 'scene:school',
    ratio: '4:3',
    prompt: 'Cheerful storybook morning vignette: a happy young boy with curly brown hair in a bright blue jumper wearing a red backpack waving cheerfully as he walks up to a cosy little red-brick British schoolhouse under a bright morning blue sky and warm sun.',
  },
  {
    key: 'scene:break',
    ratio: '4:3',
    prompt: 'Cheerful storybook morning vignette: a smiling young girl with dark hair in two neat puffs wearing a yellow cardigan happily holding a crisp red apple in a bright sunlit green school playground with puffy white clouds.',
  },
  {
    key: 'scene:morning-story',
    ratio: '4:3',
    prompt: 'Cosy storybook morning vignette: a cute round tawny-brown owl with cream speckled tummy and big friendly golden eyes sitting on a soft green cushion holding open a colourful picture book in bright morning sunlight.',
  },
  {
    key: 'scene:lunch',
    ratio: '4:3',
    prompt: 'Bright midday storybook vignette: a cheerful young boy with curly brown hair in a blue jumper and a cheerful young Black girl with dark hair in two neat puffs wearing a sunny yellow cardigan sitting happily together at a wooden picnic table enjoying fresh sandwiches and fruit under a bright high-noon blue sky with a golden sun high above.',
  },
  {
    key: 'scene:afternoon-club',
    ratio: '4:3',
    prompt: 'Warm afternoon storybook vignette: a cute round tawny-brown owl with cream speckled tummy joyfully strumming a tiny wooden ukulele on a mossy tree stump in warm golden afternoon light with whimsical painted music notes drifting softly.',
  },
  {
    key: 'scene:painting',
    ratio: '4:3',
    prompt: 'Warm afternoon storybook vignette: a cheerful young girl with dark hair in two neat puffs wearing a yellow cardigan and paint smock joyfully painting a bright rainbow on a wooden easel with pots of colourful paint in warm golden afternoon sunshine.',
  },
  {
    key: 'scene:hometime',
    ratio: '4:3',
    prompt: 'Warm late-afternoon storybook vignette: a joyful young boy with curly brown hair in a blue jumper and red backpack skipping happily home along a leafy lane bathed in warm honey-gold late-afternoon sunlight.',
  },
  {
    key: 'scene:park',
    ratio: '4:3',
    prompt: 'Warm late-afternoon storybook vignette: a joyful brown cartoon puppy wearing a red collar leaping playfully after a classic red-and-white football on lush green park grass under a warm golden late-afternoon sky.',
  },
  {
    key: 'scene:dinner',
    ratio: '4:3',
    prompt: 'Cosy early-evening storybook vignette: a smiling young girl with dark hair in two neat puffs wearing a yellow cardigan sitting at a warm wooden dining table with a steaming bowl of tomato pasta while a peachy-lavender sunset glows softly outside the window.',
  },
  {
    key: 'scene:bath',
    ratio: '4:3',
    prompt: 'Cosy evening storybook vignette: a charming vintage claw-foot bathtub filled with fluffy white soap bubbles and a cheerful yellow rubber duck floating happily on top, soft twilight lavender-blue evening sky visible through the small cottage window.',
  },
  {
    key: 'scene:bedtime-story',
    ratio: '4:3',
    prompt: 'Cosy evening storybook vignette: a cute round tawny-brown owl perched beside a glowing warm amber bedside lamp reading an open picture book, with deep twilight purple sky and the first little evening stars visible through the arched window.',
  },
  {
    key: 'scene:bedtime',
    ratio: '4:3',
    prompt: 'Peaceful night storybook vignette: a cosy warm ginger orange tabby cat curled up fast asleep with peacefully closed eyes on a soft patchwork quilt beside a tiny warm glowing nightlight, deep starry night sky and crescent moon outside the window.',
  },
  {
    key: 'scene:stars',
    ratio: '4:3',
    prompt: 'Magical peaceful night storybook vignette: a cute round tawny-brown owl sitting calmly on a cosy leafy tree branch gazing up in wonder at a rich deep-indigo night sky filled with soft twinkling golden stars and a warm crescent moon.',
  },
  {
    key: 'scene:midnight',
    ratio: '4:3',
    prompt: 'Peaceful midnight storybook vignette: a cosy sleeping little cottage with dark quiet windows nestled on a moonlit hill under a vast deep midnight-blue sky, bright golden crescent moon high at the very top centre, twinkling stars, and a little owl perched softly on the roof.',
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
            aspectRatio: item.ratio || '4:3',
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

      execFileSync('convert', [
        tmpPath,
        '-resize', '520x390>',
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
        fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
        console.log(`Progress: ${ok + skipped}/${ITEMS.length} (${res.key}${res.skipped ? ' cached' : ` ${(res.bytes / 1024).toFixed(1)} KB`})`);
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
  console.log(`Done! ${Object.keys(manifest.items).length}/${ITEMS.length} scenes ready (${(totalBytes / 1024).toFixed(0)} KB total).`);
  if (failures.length) {
    console.error('Failures:', failures);
    process.exitCode = 1;
  }
}

main();
