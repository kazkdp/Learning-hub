#!/usr/bin/env node
/* Build-time resumable Warm British Gemini 3.8 TTS Audio-Sprite baker for Learning Hub.
   - Bakes phrases via silence-verified multi-phrase batching (15-16 phrases per request)
   - Stores intermediate 24kHz mono PCM clips in /tmp/voice-pcm/ (reusing any existing MP3s)
   - Packs each voice pack into 1-3 compact 64kbps mono MP3 Audio Sprites + v2 manifest.json
     so GitHub Pages & Chromebooks load hundreds of voice clips in just 1-3 files with ~0ms lag! */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { GoogleGenAI } from '@google/genai';
import * as lameModule from '@breezystack/lamejs';

const Mp3Encoder = lameModule.Mp3Encoder || lameModule.default?.Mp3Encoder;
if (!Mp3Encoder) {
  console.error('Could not load Mp3Encoder from @breezystack/lamejs');
  process.exit(1);
}
if (!process.env.GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY');
  process.exit(1);
}

const ROOT = process.cwd();
const KIT_AUDIO_DIR = path.join(ROOT, 'kit', 'audio');
const DS_AUDIO_DIR = path.join(ROOT, 'writing', 'adjectives', 'audio');
const PCM_CACHE_DIR = '/tmp/voice-pcm';
const SAMPLE_RATE = 24000;

fs.mkdirSync(KIT_AUDIO_DIR, { recursive: true });
fs.mkdirSync(DS_AUDIO_DIR, { recursive: true });
fs.mkdirSync(PCM_CACHE_DIR, { recursive: true });

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function normKey(text) {
  return String(text || '')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]/gu, '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function hashKey(k) {
  return crypto.createHash('sha1').update(k).digest('hex').slice(0, 12);
}

function parseWav(wavBuffer) {
  let sampleRate = SAMPLE_RATE;
  let dataOffset = 44;
  let dataLen = wavBuffer.length - 44;
  if (wavBuffer.toString('ascii', 0, 4) === 'RIFF') {
    let pos = 12;
    while (pos + 8 <= wavBuffer.length) {
      const id = wavBuffer.toString('ascii', pos, pos + 4);
      const size = wavBuffer.readUInt32LE(pos + 4);
      if (id === 'fmt ') {
        sampleRate = wavBuffer.readUInt32LE(pos + 12);
      } else if (id === 'data') {
        dataOffset = pos + 8;
        dataLen = Math.min(size, wavBuffer.length - dataOffset);
        break;
      }
      pos += 8 + size + (size % 2);
    }
  }
  const count = Math.floor(dataLen / 2);
  const samples = new Int16Array(count);
  for (let i = 0; i < count; i++) {
    samples[i] = wavBuffer.readInt16LE(dataOffset + i * 2);
  }
  return { sampleRate, samples };
}

function pcmToMp3(samples, sampleRate) {
  const encoder = new Mp3Encoder(1, sampleRate, 64);
  const chunks = [];
  const blockSize = 1152;
  for (let i = 0; i < samples.length; i += blockSize) {
    const mp3buf = encoder.encodeBuffer(samples.subarray(i, i + blockSize));
    if (mp3buf.length > 0) chunks.push(Buffer.from(mp3buf));
  }
  const end = encoder.flush();
  if (end.length > 0) chunks.push(Buffer.from(end));
  return Buffer.concat(chunks);
}

function savePcm(hash, samples) {
  const buf = Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength);
  fs.writeFileSync(path.join(PCM_CACHE_DIR, `${hash}.pcm`), buf);
}

function loadPcm(hash) {
  const p = path.join(PCM_CACHE_DIR, `${hash}.pcm`);
  if (!fs.existsSync(p)) return null;
  const buf = fs.readFileSync(p);
  if (buf.length < 2400) return null;
  const copy = new Uint8Array(buf.length);
  copy.set(buf);
  return new Int16Array(copy.buffer);
}

/* Import any existing individual <hash>.mp3 files from outDir into /tmp/voice-pcm/ via ffmpeg */
function seedPcmFromExistingMp3s(outDir) {
  let imported = 0;
  for (const f of fs.readdirSync(outDir)) {
    const m = f.match(/^([0-9a-f]{12})\.mp3$/);
    if (!m) continue;
    const hash = m[1];
    const pcmPath = path.join(PCM_CACHE_DIR, `${hash}.pcm`);
    if (fs.existsSync(pcmPath) && fs.statSync(pcmPath).size >= 2400) continue;
    try {
      const raw = execFileSync('ffmpeg', [
        '-v', 'error',
        '-i', path.join(outDir, f),
        '-f', 's16le', '-acodec', 'pcm_s16le', '-ac', '1', '-ar', String(SAMPLE_RATE),
        'pipe:1'
      ], { maxBuffer: 10 * 1024 * 1024 });
      if (raw && raw.length >= 2400) {
        fs.writeFileSync(pcmPath, raw);
        imported++;
      }
    } catch {}
  }
  return imported;
}

/* Split a mono PCM buffer into N utterances using adaptive silence-gap detection. */
function splitPcmIntoN(samples, sampleRate, expectedN) {
  const winMs = 20;
  const win = Math.floor((sampleRate * winMs) / 1000);
  const numFrames = Math.floor(samples.length / win);
  const rms = new Float32Array(numFrames);
  let maxRms = 1;
  for (let f = 0; f < numFrames; f++) {
    let sum = 0;
    const base = f * win;
    for (let j = 0; j < win; j++) {
      const v = samples[base + j];
      sum += v * v;
    }
    rms[f] = Math.sqrt(sum / win);
    if (rms[f] > maxRms) maxRms = rms[f];
  }

  const thresh = Math.max(180, maxRms * 0.025);
  let firstSpeech = 0;
  while (firstSpeech < numFrames && rms[firstSpeech] < thresh) firstSpeech++;
  let lastSpeech = numFrames - 1;
  while (lastSpeech > firstSpeech && rms[lastSpeech] < thresh) lastSpeech--;
  if (lastSpeech <= firstSpeech) return null;

  if (expectedN === 1) {
    const pad = Math.floor(0.06 * sampleRate);
    const s0 = Math.max(0, firstSpeech * win - pad);
    const s1 = Math.min(samples.length, (lastSpeech + 1) * win + pad);
    return [samples.subarray(s0, s1)];
  }

  const valleys = [];
  let inGap = false;
  let gapStart = 0;
  for (let f = firstSpeech; f <= lastSpeech; f++) {
    if (rms[f] < thresh) {
      if (!inGap) { inGap = true; gapStart = f; }
    } else if (inGap) {
      inGap = false;
      const len = f - gapStart;
      if (len >= 12) {
        valleys.push({ start: gapStart, end: f, len, mid: Math.floor((gapStart + f) / 2) });
      }
    }
  }

  if (valleys.length < expectedN - 1) return null;

  const chosen = valleys
    .slice()
    .sort((a, b) => b.len - a.len)
    .slice(0, expectedN - 1);

  if (Math.min(...chosen.map((v) => v.len)) < 20) return null;
  chosen.sort((a, b) => a.mid - b.mid);

  const cuts = [firstSpeech, ...chosen.map((v) => v.mid), lastSpeech + 1];
  const segments = [];
  const padFrames = 3; // 60ms breathing room

  for (let i = 0; i < expectedN; i++) {
    let a = cuts[i];
    let b = cuts[i + 1];
    while (a < b && rms[a] < thresh) a++;
    while (b > a && rms[b - 1] < thresh) b--;
    if (b - a < 6) return null;
    const s0 = Math.max(0, (a - padFrames) * win);
    const s1 = Math.min(samples.length, (b + padFrames) * win);
    segments.push(samples.subarray(s0, s1));
  }
  return segments;
}

const MODEL_STATE = [
  { model: 'gemini-3.8-flash-tts', lastTs: 0, disabled: false },
  { model: 'gemini-3.8-flash-lite-tts', lastTs: 0, disabled: false },
];
let modelIdx = 0;

async function callTts(text, style) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const active = MODEL_STATE.filter((m) => !m.disabled);
    const slot = (active.length ? active : MODEL_STATE)[modelIdx++ % (active.length || MODEL_STATE.length)];
    const now = Date.now();
    const waitMs = Math.max(0, slot.lastTs + 6300 - now);
    if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
    slot.lastTs = Date.now();

    try {
      const response = await ttsAi.models.generateContent({
        model: slot.model,
        contents: [{ role: 'user', parts: [{ text, speechMetadata: { style } }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
        },
      });
      const b64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!b64) throw new Error('No audio returned');
      return Buffer.from(b64, 'base64');
    } catch (err) {
      const msg = String(err?.message || err);
      if (/per_day|daily|PerDay/i.test(msg)) {
        slot.disabled = true;
        console.log(`  [${slot.model}] daily quota reached — switching to backup model`);
        continue;
      }
      const retryMatch = msg.match(/retry in (\d+(?:\.\d+)?)s/i);
      const delay = retryMatch ? Math.ceil(Number(retryMatch[1]) * 1000) + 1200 : 7500 * attempt;
      if (attempt === 6) throw err;
      console.log(`  [rate/retry ${attempt}] waiting ${(delay / 1000).toFixed(1)}s...`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

async function bakeBatchToPcm(items, style) {
  if (!items.length) return 0;
  const batchStyle = `${style}. Speak each line below slowly and clearly with a full 1.5-second silent pause between every single line. Do not read any numbers or punctuation names.`;
  const joined = items.map((it) => it.text).join('\n\n\n');

  const wavBuf = await callTts(joined, batchStyle);
  const { sampleRate, samples } = parseWav(wavBuf);
  const segs = splitPcmIntoN(samples, sampleRate, items.length);

  if (segs && segs.length === items.length) {
    for (let i = 0; i < items.length; i++) savePcm(items[i].hash, segs[i]);
    return items.length;
  }

  if (items.length > 1) {
    console.log(`  [split mismatch for batch of ${items.length} — subdividing cleanly]`);
    const mid = Math.ceil(items.length / 2);
    const a = await bakeBatchToPcm(items.slice(0, mid), style);
    const b = await bakeBatchToPcm(items.slice(mid), style);
    return a + b;
  }

  savePcm(items[0].hash, samples);
  return 1;
}

function loadContent() {
  const s = { window: {} };
  vm.createContext(s);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'writing', 'adjectives', 'content.js'), 'utf8'), s);
  return s.window.DS_CONTENT;
}

function buildClipLists() {
  const C = loadContent();
  const kitPhrases = new Map();
  const addKit = (text, group) => {
    const k = normKey(text);
    if (k && !kitPhrases.has(k)) kitPhrases.set(k, { text, group: group || 'praise' });
  };
  [
    'Brilliant!', 'Spot on!', 'Great!', 'You got it!', 'Super!', 'Well done!',
    'Try again.', 'Look closely.', 'Have another look.',
    'Well done for finishing that challenge!',
    'All ten done! Brilliant describing!'
  ].forEach((t) => addKit(t, 'praise'));

  const dsPhrases = new Map();
  const addDS = (text, group) => {
    const k = normKey(text);
    if (!k || kitPhrases.has(k) || dsPhrases.has(k)) return;
    dsPhrases.set(k, { text, group: group || 'sent' });
  };

  // Stage 1-12 short Puzzle-1 orientation lines
  [
    'Tap the matching colour.',
    'Tap the matching size.',
    'Tap the matching picture.',
    'Look at the picture. Which word describes it?',
    'Find the opposite describing word.',
    'Finish the sentence.',
    'Pick size first, then colour.',
    'Tap the describing word in the sentence.',
    'Pick an even stronger describing word.',
    'Compare the pictures to finish the sentence.',
    'Build the phrase to match the picture.',
    'Build a sentence to describe the picture.',
  ].forEach((t) => addDS(t, 'intro'));

  // All individual vocabulary words (tapped tiles!)
  const words = new Set([
    ...C.ALL_COLOURS,
    'big', 'small', 'tall', 'short', 'long', 'enormous', 'tiny',
    'round', 'square', 'spotty', 'stripy', 'plain',
    'full', 'empty', 'open', 'closed', 'muddy', 'clean', 'wet', 'dry', 'soaked',
    'hot', 'cold', 'steaming', 'freezing', 'shiny', 'sparkling', 'broken',
    'fast', 'speedy', 'happy', 'delighted', 'sleepy',
    'bigger', 'biggest', 'smaller', 'smallest', 'taller', 'tallest',
    'shorter', 'shortest', 'longer', 'longest', 'wetter', 'wettest',
    'colder', 'coldest', 'hotter', 'hottest', 'faster', 'fastest',
    'dog', 'cat', 'ball', 'hat', 'mug', 'boot', 'bucket', 'box', 'book',
    'car', 'clock', 'umbrella', 'tree', 'house', 'cake', 'flower', 'fish',
    'frog', 'cushion', 'elephant', 'mouse', 'scarf', 'snake', 'ribbon', 'star',
    'under the tree', 'in the box', 'by the hat', 'on the book', 'by the bucket',
    'on the box', 'on the cushion', 'by the house', 'under the umbrella', 'in the bucket'
  ]);
  for (const w of words) addDS(w, 'word');

  // Recurring short feedback / transition cues
  [
    'Now colour.',
    'Now the naming word.',
    'Now where is it?',
    "Now it's your turn!",
    'Size first, then colour.',
    'Check the size.',
    'Check the colour.',
    'Two things use -er.',
    'Three things use -est!',
    'Look at the picture and try another word.',
    'Fix the adjective to match the picture.',
    'Tap both adjectives.',
    'Tap the adjective.',
    'A challenge!'
  ].forEach((t) => addDS(t, 'intro'));

  for (const it of C.COLOUR_ITEMS) {
    addDS(`The ${it.noun} is...`, 'stem');
    for (const col of C.ALL_COLOURS) addDS(`The ${col} ${it.noun}.`, 'sent');
  }
  for (const g of C.SIZE_GROUPS.concat(C.SIZE_TRIPLES)) {
    for (const v of g.variants) addDS(`The ${v.adj} ${g.noun}.`, 'sent');
  }
  for (const g of C.STATE_GROUPS.concat(C.STATE_TRIPLES)) {
    for (const v of g.variants) addDS(`The ${v.adj} ${g.noun}.`, 'sent');
  }
  for (const it of C.CHOOSE_ITEMS) {
    addDS(`The ${it.noun} is...`, 'stem');
    addDS(`The ${it.adj} ${it.noun}.`, 'sent');
  }
  for (const it of C.OPPOSITES) {
    addDS(`${it.a.adj}, and the opposite is?`, 'stem');
    addDS(`${it.a.adj} and ${it.b.adj}.`, 'sent');
  }
  for (const it of C.SENTENCE_SLOTS) {
    addDS(`${it.before}...`, 'stem');
    const full = it.after === '.' ? `${it.before} ${it.adj}.` : `${it.before} ${it.adj} ${it.after}`;
    addDS(full, 'sent');
  }
  for (const it of C.TWO_ADJ) {
    addDS(`The ${it.size} ${it.colour} ${it.noun}.`, 'sent');
    addDS(`A ${it.size} ${it.colour} ${it.noun}.`, 'sent');
    addDS(`A... ${it.noun}.`, 'stem');
    addDS(`${it.before} ${it.size} ${it.colour} ${it.after}`, 'sent');
  }
  for (const it of C.DETECTIVE_ITEMS) {
    const full = it.words.join(' ').replace(/\s+([.!?])/g, '$1');
    addDS(full, 'sent');
    addDS(`Yes! ${it.adj} describes the ${it.noun}.`, 'sent');
  }
  for (const it of C.VIVID_ITEMS) {
    addDS(`${it.before}...`, 'stem');
    const full = it.after === '.' ? `${it.before} ${it.strong}.` : `${it.before} ${it.strong} ${it.after}`;
    addDS(full, 'sent');
  }
  for (const it of C.COMPARE_ITEMS) {
    addDS(`${it.before}...`, 'stem');
    const full = (!it.after || it.after === '.') ? `${it.before} ${it.adj}.` : `${it.before} ${it.adj} ${it.after}`;
    addDS(full, 'sent');
  }
  for (const it of C.EXPAND_ITEMS) {
    addDS(`${it.starter} ${it.parts.map((p) => p.text).join(' ')}${it.tail || '.'}`, 'sent');
  }
  for (const it of C.CREATE_ITEMS) {
    addDS(it.example, 'sent');
  }

  return { kitPhrases, dsPhrases };
}

const STYLES = {
  praise: 'Warm, encouraging British English (UK) teacher voice, gentle smile, natural and friendly',
  intro: 'Warm, gentle, natural British English (UK) primary-school teacher voice, calm and clear',
  word: 'Clear, warm, natural British English (UK) voice pronouncing a single vocabulary word clearly and calmly',
  stem: 'Warm, gentle British English (UK) primary-school storyteller voice speaking an inviting sentence starter that trails off slightly with curiosity for a child to finish',
  sent: 'Warm, cheerful British English (UK) storyteller voice reading a short sentence naturally with pleasant expression',
};

async function bakeSpritePack(name, outDir, phraseMap, maxPerSprite) {
  const imported = seedPcmFromExistingMp3s(outDir);
  if (imported) console.log(`[${name}] imported ${imported} existing MP3 clips into PCM cache`);

  const byGroup = new Map();
  let cached = 0;
  const ordered = [];
  for (const [key, { text, group }] of phraseMap.entries()) {
    const hash = hashKey(key);
    ordered.push({ key, text, group, hash });
    if (loadPcm(hash)) {
      cached++;
    } else {
      if (!byGroup.has(group)) byGroup.set(group, []);
      byGroup.get(group).push({ key, text, hash });
    }
  }

  const totalMissing = Array.from(byGroup.values()).reduce((s, a) => s + a.length, 0);
  console.log(`[${name}] ${cached} cached in PCM, ${totalMissing} to bake...`);

  let done = 0;
  for (const [group, list] of byGroup.entries()) {
    const batchSize = group === 'word' ? 16 : 15;
    const style = STYLES[group] || STYLES.sent;
    for (let i = 0; i < list.length; i += batchSize) {
      const slice = list.slice(i, i + batchSize);
      const n = await bakeBatchToPcm(slice, style);
      done += n;
      console.log(`[${name}:${group}] baked ${done}/${totalMissing}`);
    }
  }

  // Pack all ordered PCM clips into compact MP3 audio sprites!
  const padSamples = Math.floor(0.14 * SAMPLE_RATE); // 140ms clean silence gap between clips
  const leadPad = Math.floor(0.06 * SAMPLE_RATE);    // 60ms leading silence for MP3 encoder delay
  const packs = [];
  const sprites = {};
  let totalBytes = 0;

  for (let pIdx = 0, offset = 0; offset < ordered.length; pIdx++, offset += maxPerSprite) {
    const chunk = ordered.slice(offset, offset + maxPerSprite);
    const clipPcms = chunk.map((it) => {
      const pcm = loadPcm(it.hash);
      if (!pcm) throw new Error(`Missing PCM for ${it.key}`);
      return { key: it.key, pcm };
    });

    let totalLen = leadPad;
    for (const c of clipPcms) totalLen += c.pcm.length + padSamples;
    const combined = new Int16Array(totalLen);

    let cursor = leadPad;
    for (const c of clipPcms) {
      combined.set(c.pcm, cursor);
      const startSec = +(cursor / SAMPLE_RATE).toFixed(3);
      const durSec = +(c.pcm.length / SAMPLE_RATE).toFixed(3);
      sprites[c.key] = [pIdx, startSec, durSec];
      cursor += c.pcm.length + padSamples;
    }

    const fileName = `pack-${pIdx}.mp3`;
    const mp3 = pcmToMp3(combined, SAMPLE_RATE);
    fs.writeFileSync(path.join(outDir, fileName), mp3);
    packs.push(fileName);
    totalBytes += mp3.length;
  }

  // Remove any old scattered <hash>.mp3 files so workspace stays super clean!
  let removed = 0;
  for (const f of fs.readdirSync(outDir)) {
    if (/^[0-9a-f]{12}\.mp3$/.test(f)) {
      fs.unlinkSync(path.join(outDir, f));
      removed++;
    }
  }

  const manifest = { v: 2, packs, sprites };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest));
  console.log(`[${name}] PACKED ${Object.keys(sprites).length} clips into ${packs.length} sprite file(s) (${(totalBytes / 1024).toFixed(0)} KB total, cleaned ${removed} old files).`);
}

async function main() {
  const { kitPhrases, dsPhrases } = buildClipLists();
  await bakeSpritePack('kit', KIT_AUDIO_DIR, kitPhrases, 100);
  await bakeSpritePack('describing', DS_AUDIO_DIR, dsPhrases, 200);
}

main().catch((err) => {
  console.error('Baker failed:', err);
  process.exit(1);
});
