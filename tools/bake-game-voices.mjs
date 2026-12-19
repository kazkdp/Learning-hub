#!/usr/bin/env node
/* Learning Hub – Per-Game Warm British Voice Pack baker (tools/bake-game-voices.mjs)
   Bakes compact 64kbps mono MP3 Audio Sprites (voice: Kore, en-GB) for:
   - science/audio/   (Solar System Explorer + Living Things & Habitats)
   - geography/audio/ (World Explorer)
   - maths/audio/     (Place Value & Bar Models + UK Coins & Shopping + Time Studio)
   Zero runtime API calls — pure static files for GitHub Pages. */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { GoogleGenAI } from '@google/genai';
import * as lameModule from '@breezystack/lamejs';

const require = createRequire(import.meta.url);
const Mp3Encoder = lameModule.Mp3Encoder || lameModule.default?.Mp3Encoder;
if (!Mp3Encoder) { console.error('Could not load Mp3Encoder'); process.exit(1); }
if (!process.env.GEMINI_API_KEY) { console.error('Missing GEMINI_API_KEY'); process.exit(1); }

const ROOT = process.cwd();
const PCM_CACHE_DIR = '/tmp/game-voice-pcm';
const SAMPLE_RATE = 24000;
fs.mkdirSync(PCM_CACHE_DIR, { recursive: true });

const audioAi = new GoogleGenAI({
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
function hashKey(k) { return crypto.createHash('sha1').update(k).digest('hex').slice(0, 12); }

function parseWav(wavBuffer) {
  let sampleRate = SAMPLE_RATE;
  let dataOffset = 44;
  let dataLen = wavBuffer.length - 44;
  if (wavBuffer.toString('ascii', 0, 4) === 'RIFF') {
    let pos = 12;
    while (pos + 8 <= wavBuffer.length) {
      const id = wavBuffer.toString('ascii', pos, pos + 4);
      const size = wavBuffer.readUInt32LE(pos + 4);
      if (id === 'fmt ') sampleRate = wavBuffer.readUInt32LE(pos + 12);
      else if (id === 'data') { dataOffset = pos + 8; dataLen = Math.min(size, wavBuffer.length - dataOffset); break; }
      pos += 8 + size + (size % 2);
    }
  }
  const count = Math.floor(dataLen / 2);
  const samples = new Int16Array(count);
  for (let i = 0; i < count; i++) samples[i] = wavBuffer.readInt16LE(dataOffset + i * 2);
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
  const win = Math.floor((sampleRate * 20) / 1000);
  const numFrames = Math.floor(samples.length / win);
  const rms = new Float32Array(numFrames);
  let maxRms = 1;
  for (let f = 0; f < numFrames; f++) {
    let sum = 0;
    const base = f * win;
    for (let j = 0; j < win; j++) { const v = samples[base + j]; sum += v * v; }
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
    return [samples.subarray(Math.max(0, firstSpeech * win - pad), Math.min(samples.length, (lastSpeech + 1) * win + pad))];
  }

  const valleys = [];
  let inGap = false, gapStart = 0;
  for (let f = firstSpeech; f <= lastSpeech; f++) {
    if (rms[f] < thresh) { if (!inGap) { inGap = true; gapStart = f; } }
    else if (inGap) {
      inGap = false;
      const len = f - gapStart;
      if (len >= 12) valleys.push({ start: gapStart, end: f, len, mid: Math.floor((gapStart + f) / 2) });
    }
  }
  if (valleys.length < expectedN - 1) return null;
  const chosen = valleys.slice().sort((a, b) => b.len - a.len).slice(0, expectedN - 1);
  if (Math.min(...chosen.map((v) => v.len)) < 18) return null;
  chosen.sort((a, b) => a.mid - b.mid);

  const cuts = [firstSpeech, ...chosen.map((v) => v.mid), lastSpeech + 1];
  const segments = [];
  for (let i = 0; i < expectedN; i++) {
    let a = cuts[i], b = cuts[i + 1];
    while (a < b && rms[a] < thresh) a++;
    while (b > a && rms[b - 1] < thresh) b--;
    if (b - a < 6) return null;
    segments.push(samples.subarray(Math.max(0, (a - 3) * win), Math.min(samples.length, (b + 3) * win)));
  }
  return segments;
}

let lastCallTs = 0;
async function callTts(text, style) {
  const models = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
  for (let attempt = 1; attempt <= 6; attempt++) {
    const model = models[(attempt - 1) % models.length];
    const waitMs = Math.max(0, lastCallTs + 2200 - Date.now());
    if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
    lastCallTs = Date.now();
    try {
      const interaction = await audioAi.interactions.create({
        model,
        input: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style }] }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ language: 'en-GB', voice: 'Kore' }] },
        store: false,
      });
      const b64 = interaction?.output_audio?.data;
      if (!b64) throw new Error('No output_audio returned');
      return Buffer.from(b64, 'base64');
    } catch (err) {
      const msg = String(err?.message || err);
      const retryMatch = msg.match(/retry in (\d+(?:\.\d+)?)s/i);
      const delay = retryMatch ? Math.ceil(Number(retryMatch[1]) * 1000) + 1200 : 4500 * attempt;
      if (attempt === 6) throw err;
      console.log(`  [retry ${attempt} on ${model}] ${msg.slice(0, 100)} — waiting ${(delay / 1000).toFixed(1)}s`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

async function bakeBatch(items, style) {
  if (!items.length) return 0;
  const batchStyle = items.length === 1
    ? style
    : `${style}. Speak each separate paragraph below calmly and clearly with a full 1.6-second silent pause between paragraphs. Do not add extra words.`;
  const joined = items.map((it) => it.text).join('\n\n\n');
  const wavBuf = await callTts(joined, batchStyle);
  const { sampleRate, samples } = parseWav(wavBuf);
  const segs = splitPcmIntoN(samples, sampleRate, items.length);
  if (segs && segs.length === items.length) {
    for (let i = 0; i < items.length; i++) savePcm(items[i].hash, segs[i]);
    return items.length;
  }
  if (items.length > 1) {
    console.log(`  [split mismatch for ${items.length} — subdividing]`);
    const mid = Math.ceil(items.length / 2);
    return (await bakeBatch(items.slice(0, mid), style)) + (await bakeBatch(items.slice(mid), style));
  }
  savePcm(items[0].hash, samples);
  return 1;
}

async function buildPack(name, outDir, phrases, style, batchSize) {
  fs.mkdirSync(outDir, { recursive: true });
  const ordered = [];
  const seen = new Set();
  const missing = [];
  for (const text of phrases) {
    const key = normKey(text);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const hash = hashKey(key);
    const entry = { key, text, hash };
    ordered.push(entry);
    if (!loadPcm(hash)) missing.push(entry);
  }
  console.log(`[${name}] ${ordered.length} phrases (${ordered.length - missing.length} cached, ${missing.length} to bake)`);
  let done = 0;
  for (let i = 0; i < missing.length; i += batchSize) {
    const slice = missing.slice(i, i + batchSize);
    done += await bakeBatch(slice, style);
    console.log(`[${name}] baked ${done}/${missing.length}`);
  }

  const maxPerSprite = 45;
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
      sprites[c.key] = [pIdx, +(cursor / SAMPLE_RATE).toFixed(3), +(c.pcm.length / SAMPLE_RATE).toFixed(3)];
      cursor += c.pcm.length + padSamples;
    }
    const fileName = `pack-${pIdx}.mp3`;
    const mp3 = pcmToMp3(combined, SAMPLE_RATE);
    fs.writeFileSync(path.join(outDir, fileName), mp3);
    packs.push(fileName);
    totalBytes += mp3.length;
  }
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify({ v: 2, packs, sprites }));
  console.log(`[${name}] PACKED ${Object.keys(sprites).length} clips into ${packs.length} sprite(s) (${(totalBytes / 1024).toFixed(0)} KB).`);
}

async function main() {
  const planets = require(path.join(ROOT, 'science', 'planets-data.js'));
  const habitats = require(path.join(ROOT, 'science', 'habitats-data.js'));
  const world = require(path.join(ROOT, 'geography', 'world-data.js'));
  const pv = require(path.join(ROOT, 'maths', 'place-value-data.js'));
  const coins = require(path.join(ROOT, 'maths', 'coins-data.js'));

  const sciencePhrases = [
    ...planets.BODIES.map((b) => `${b.name}. ${b.fact}`),
    ...habitats.CARDS.map((c) => `${c.name}. ${c.fact}`),
    ...habitats.CARDS.map((c) => c.clue),
    'Which habitat is this?',
    'Which living thing is this?',
    "That's ten nature cards! Well done.",
  ];

  const geoPhrases = [
    ...world.ALL_ITEMS.map((it) => `${it.name}. ${it.fact}`),
  ];

  const mathsPhrases = [
    'What number do these blocks show?',
    'Which number is greater?',
    'Which number is smaller?',
    'What 3-digit number do these blocks make?',
    'Find the whole bar.',
    'Find the missing part.',
    ...pv.STAGES.map((s) => s.intro),
    'Which coin is this?',
    'How much money is here altogether?',
    ...coins.COINS.map((c) => c.spoken),
    ...coins.STAGES.map((s) => s.intro),
    'Check your tray.',
    'Too much in the tray — tap a coin to take it off.',
    'Tap a coin to add it to the tray.',
  ];

  const calmStyle = 'Warm, calm, clear British English (UK) primary-school teacher voice, unhurried and friendly';
  await buildPack('science',   path.join(ROOT, 'science', 'audio'),   sciencePhrases, calmStyle, 6);
  await buildPack('geography', path.join(ROOT, 'geography', 'audio'), geoPhrases,     calmStyle, 6);
  await buildPack('maths',     path.join(ROOT, 'maths', 'audio'),     mathsPhrases,   calmStyle, 8);
}

main().catch((err) => {
  console.error('Per-game voice baker failed:', err);
  process.exit(1);
});
