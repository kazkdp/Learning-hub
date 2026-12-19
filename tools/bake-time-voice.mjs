#!/usr/bin/env node
/* Build-time resumable Warm British Gemini 3.8 TTS Audio-Sprite baker for Time Studio.
   - Bakes Time Studio intros, previews, time readings, Ollie's Day missions, routines & cues
   - Stores intermediate 24kHz mono PCM clips in /tmp/time-voice-pcm/
   - Packs clips into 1-2 compact 64kbps mono MP3 Audio Sprites + v2 manifest.json
     under maths/time/audio/ for ~0ms static GitHub Pages playback. */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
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
const TS_AUDIO_DIR = path.join(ROOT, 'maths', 'time', 'audio');
const PCM_CACHE_DIR = '/tmp/time-voice-pcm';
const SAMPLE_RATE = 24000;

fs.mkdirSync(TS_AUDIO_DIR, { recursive: true });
fs.mkdirSync(PCM_CACHE_DIR, { recursive: true });

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function speakTimeText(text) {
  return String(text || '')
    .replace(/\b00:00\b/g, 'zero zero hundred, midnight')
    .replace(/\b(\d{2}):00\b/g, (_, hh) => `${Number(hh)} hundred`)
    .replace(/\b(\d{1,2}):00\b/g, '$1 o’clock')
    .replace(/\bam\b/gi, 'A M')
    .replace(/\bpm\b/gi, 'P M');
}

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
  const padFrames = 3;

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
  const batchStyle = `${style}. Speak each line below slowly and clearly with a full 1.5-second silent pause between every single line. Do not read any punctuation names.`;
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
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'maths', 'time', 'content.js'), 'utf8'), s);
  return s.window.TS_CONTENT;
}

function buildClipMap() {
  const C = loadContent();
  // Skip phrases already baked into kit/audio/manifest.json
  const kitManifestPath = path.join(ROOT, 'kit', 'audio', 'manifest.json');
  const kitKeys = new Set();
  if (fs.existsSync(kitManifestPath)) {
    const km = JSON.parse(fs.readFileSync(kitManifestPath, 'utf8'));
    Object.keys(km.sprites || km.clips || {}).forEach((k) => kitKeys.add(k));
  }

  const phrases = new Map();
  const add = (rawText, group) => {
    const spoken = speakTimeText(rawText).replace(/\s+/g, ' ').trim();
    const k = normKey(spoken);
    if (!k || kitKeys.has(k) || phrases.has(k)) return;
    phrases.set(k, { text: spoken, group: group || 'sent' });
  };

  // 1. All 15 stage intro lines
  for (const S of C.STAGE_LIST) {
    add(`${S.line} Watch me do the first one.`, 'intro');
  }

  // 2. All 8 side-by-side errorless preview lines
  for (const pr of Object.values(C.PREVIEWS)) {
    add(pr.left.say, 'intro');
    add(pr.right.say, 'intro');
  }

  // 3. Core recurring prompts, hints & demo coaching lines
  [
    'What time does the clock show?',
    'Pick the matching digital time.',
    'Look closely at both hands and try again.',
    'Look at which number the short hour hand points to.',
    'At 6 it is half past. Look at which hour the short hand just passed.',
    'Long hand at 3 means quarter past.',
    'Quarter to means 15 minutes until the NEXT hour!',
    'Count in 5s from 12 to the long hand.',
    'Count the 5-minute jumps left up to 12.',
    'Hour first, then minutes after the two dots.',
    'Look at the picture: morning is am, afternoon and evening are pm.',
    'Past 12, take away 12 to find the pm hour!',
    'Under 12 is morning — am.',
    'Midnight is 00:00 — a brand-new day begins!',
    'On Lap 2 after lunch, add 12 to the hour!',
    'Morning and midday stay 1 to 12 on Lap 1.',
    'Count on from the start clock.',
    'Count how many minutes passed between the two clocks.',
    'Move the long minute hand up to 12 for o’clock.',
    'Move the long minute hand down to 6 for half past.',
    'Move the long minute hand to 3 for quarter past.',
    'Move the long minute hand to 9 for quarter to.',
    'Great clock! Now check the picture — is it am or pm?',
    'That’s how you do it. Now it’s your turn!',
    'That’s 10 questions! Have a rest, or keep going.',
    'A M, morning',
    'P M, afternoon or evening',
    // Watch-me demo lines
    'The short hour hand points right to 3!',
    'Short hand at 3, long hand at 12 — 3 o’clock!',
    'Long hand halfway down to 6 — half past 4!',
    'Long hand at 3 — quarter past 6!',
    'Long hand at 9, almost at 5 — quarter to 5!',
    '14:00 is after lunch — tap Lap 2 to see the outer numbers!',
    'Now move the hour hand to 14 on the outer ring — that is 2 plus 12!',
    'Let’s turn the short hour hand to 2!',
    'Let’s move the hands to 2 o’clock!',
    'Let’s move the hands to quarter past 1!',
    'Short hand at 5 — 5 o’clock!',
    'Count in 5s from 12: 5, 10 — 10 past 2!',
    'Two 5-minute jumps left to 12 — 10 to 8!',
    'Half past 3 is 03:30 on a digital clock!',
    'Breakfast is in the morning — that is A M!',
    '4 o’clock plus 30 minutes is half past 4 — 4:30!'
  ].forEach((t) => add(t, 'intro'));

  // 4. Core 1–12 hour, o'clock, half past, quarter past & quarter to readings
  for (let h = 1; h <= 12; h++) {
    add(`Tap the clock pointing to ${h}.`, 'short');
    add(`The short hand points to ${h}!`, 'short');
    add(`Turn the short hour hand to ${h}.`, 'short');
    add(`You pointed the hour hand to ${h}!`, 'short');
    add(`Tap ${h} o’clock.`, 'short');
    add(`It is ${h} o’clock!`, 'short');
    add(`It is ${h} o’clock.`, 'short');
    add(`You set ${h} o’clock!`, 'short');
    add(`It is half past ${h}.`, 'short');
    add(`It is half past ${h}!`, 'short');
    add(`It is quarter past ${h}.`, 'short');
    add(`It is quarter to ${h}.`, 'short');
  }

  // 5. All 19 Ollie's Day mission prompts
  for (const m of C.SET_MISSIONS) {
    add(m.short, 'sent');
  }

  // 6. All 20 Routine prompts
  for (const r of C.ROUTINE_ITEMS) {
    add(`${r.title} Is that A M or P M?`, 'sent');
    add(`${r.title} Pick the right time.`, 'sent');
    add(`${r.title} Pick the 24-hour time.`, 'sent');
  }

  // 7. All 16 Elapsed prompts
  for (const e of C.ELAPSED_ITEMS) {
    const q = e.ask === 'after' ? 'What time does it finish?' : 'How long did it take?';
    add(`${e.title} ${q}`, 'sent');
  }

  return phrases;
}

const STYLES = {
  intro: 'Warm, gentle, natural British English (UK) primary-school teacher voice, calm and clear',
  short: 'Clear, warm, cheerful British English (UK) primary-school teacher voice speaking a short telling-the-time phrase naturally',
  sent: 'Warm, friendly British English (UK) storyteller voice reading a short daily routine sentence naturally',
};

async function bakeSpritePack(outDir, phraseMap, maxPerSprite) {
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
  console.log(`[time] ${cached} cached in PCM, ${totalMissing} to bake (${ordered.length} total)...`);

  let done = 0;
  for (const [group, list] of byGroup.entries()) {
    const batchSize = group === 'short' ? 16 : 14;
    const style = STYLES[group] || STYLES.sent;
    for (let i = 0; i < list.length; i += batchSize) {
      const slice = list.slice(i, i + batchSize);
      const n = await bakeBatchToPcm(slice, style);
      done += n;
      console.log(`[time:${group}] baked ${done}/${totalMissing}`);
    }
  }

  const padSamples = Math.floor(0.14 * SAMPLE_RATE);
  const leadPad = Math.floor(0.06 * SAMPLE_RATE);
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

  const manifest = { v: 2, packs, sprites };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest));
  console.log(`[time] PACKED ${Object.keys(sprites).length} clips into ${packs.length} sprite file(s) (${(totalBytes / 1024).toFixed(0)} KB total).`);
}

async function main() {
  const phraseMap = buildClipMap();
  await bakeSpritePack(TS_AUDIO_DIR, phraseMap, 160);
}

main().catch((err) => {
  console.error('Time Studio voice baker failed:', err);
  process.exit(1);
});
