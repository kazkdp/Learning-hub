#!/usr/bin/env node
/* Learning Hub – Universal Shared Hub Voice Pack baker (tools/bake-shared-voice.mjs)
   Bakes ~105 reusable, autism-friendly warm British (Kore) voice clips into compact
   64kbps mono MP3 Audio Sprites in kit/audio/ (loaded once by kit/kit.js across ALL games).
   - Uses @google/genai Interactions API (v1beta) with gemini-3.8-flash-lite-tts
   - Preserves existing clips from kit/audio/pack-0.mp3 so zero prior clips are lost
   - Batches 12 phrases per request with adaptive silence-gap splitting & clean subdivision */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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
const PCM_CACHE_DIR = '/tmp/shared-voice-pcm';
const SAMPLE_RATE = 24000;

fs.mkdirSync(KIT_AUDIO_DIR, { recursive: true });
fs.mkdirSync(PCM_CACHE_DIR, { recursive: true });

// Dedicated audioAi client on v1beta (required for gemini-3.8-flash-lite-tts)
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

function hashKey(k) {
  return crypto.createHash('sha1').update(k).digest('hex').slice(0, 12);
}

/* ---------- Canonical Universal Shared Hub Phrase Bank ---------- */
const PHRASE_GROUPS = {
  // Starts, demos & transitions across every game
  start: [
    "Let's begin!",
    "Ready? Let's start!",
    "Let's play!",
    'Watch me do the first one.',
    "Let's watch how to do it.",
    "Watch me, then it's your turn.",
    "That's how you do it. Now it's your turn!",
    "Now it's your turn!",
    'Your turn!',
    'New kind of puzzle!',
    'Next stage!',
    'Here is a challenge!',
    'A challenge! Give it a go.',
    "Let's try the next one.",
    'Next question.',
    'Have a look first.',
    'Listen carefully.',
    'Where shall we explore?',
  ],

  // Calm, varied British praise (preserves all existing kit/audio keys!)
  praise: [
    'Brilliant!',
    'Spot on!',
    'Great!',
    'You got it!',
    'Super!',
    'Well done!',
    "Yes, that's right!",
    'Yes, that is right!',
    'Yes! First try!',
    'Nice work!',
    'Good thinking!',
    'Lovely!',
    'Fantastic!',
    'You did it!',
    'Great spotting!',
    'Great listening!',
    'Great reading!',
    'Great counting!',
  ],

  // Calm, gentle step-by-step help (never harsh or punitive)
  retry: [
    'Try again.',
    'Look closely.',
    'Have another look.',
    'Not that one. Try another.',
    'Not that one. Here is a clue.',
    'Almost! Have another try.',
    'Take your time.',
    'Have a think.',
    "Let's look together.",
    "Let's try that one together.",
    "That's okay. Try another one.",
    'Close! Have one more look.',
    'Here is a little clue.',
    'Tap the glowing one to keep going.',
  ],

  // Calm anti-tapping / regulation cues (kit/guard.js + games)
  calm: [
    "Slow down — let's look together.",
    'Take a slow breath and look closely.',
    'Take a slow breath and look at the map.',
    'Pause a moment, then choose.',
    'No rush — look carefully first.',
    "Let's slow down a little.",
  ],

  // Round finishes, rests & gentle celebrations
  finish: [
    'All done! Well done!',
    'All ten done! Well done!',
    'All ten done! Brilliant describing!',
    'Well done for finishing that challenge!',
    "That's ten questions! Well done.",
    "That's ten questions! Have a rest, or keep going.",
    "That's ten sums! Well done.",
    "That's ten sentences! Have a rest, or keep going.",
    "That's ten space cards! Well done.",
    "That's ten places! Well done.",
    'Have a rest, or keep going.',
    'Great work today!',
    'You earned a star!',
    'You finished the whole set! Well done!',
  ],

  // Universal question stems shared across Maths, English, Science & Geography
  stem: [
    'Which one is right?',
    'Tap the right answer.',
    'Find the mistake and tap it.',
    'How many?',
    'Which has more?',
    'Which has less?',
    'Are they the same?',
    'What comes next?',
    'Which planet is this?',
    'What is this in space?',
    'Which continent is highlighted on the map?',
    'Which country is marked on the map?',
    'Which country does this flag belong to?',
  ],

  // Reusable spoken numbers 0-20 (Maths, Time, Patterns, Tallies, Science order)
  number: [
    'Zero', 'One', 'Two', 'Three', 'Four', 'Five',
    'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
    'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty',
  ],
};

const STYLES = {
  start:  'Warm, gentle, calm British English (UK) primary-school teacher voice, welcoming and clear',
  praise: 'Warm, encouraging British English (UK) teacher voice, gentle smile, calm and proud, never loud',
  retry:  'Soft, kind, reassuring British English (UK) teacher voice, patient and encouraging',
  calm:   'Very calm, slow, soothing British English (UK) teacher voice, unhurried and reassuring',
  finish: 'Warm, cheerful, gentle British English (UK) teacher voice celebrating calmly at the end of a round',
  stem:   'Clear, friendly, unhurried British English (UK) primary-school teacher voice asking a simple question',
  number: 'Clear, calm, natural British English (UK) voice saying a single number clearly',
};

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
      else if (id === 'data') {
        dataOffset = pos + 8;
        dataLen = Math.min(size, wavBuffer.length - dataOffset);
        break;
      }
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

/* Preserve any already-baked sprites from existing kit/audio/manifest.json into PCM cache */
function importExistingSprites() {
  const manifestPath = path.join(KIT_AUDIO_DIR, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return 0;
  let m;
  try {
    m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch {
    return 0;
  }
  if (!m || !Array.isArray(m.packs) || !m.sprites) return 0;

  const packPcms = m.packs.map((packFile) => {
    const full = path.join(KIT_AUDIO_DIR, packFile);
    if (!fs.existsSync(full)) return null;
    try {
      const raw = execFileSync('ffmpeg', [
        '-v', 'error', '-i', full,
        '-f', 's16le', '-acodec', 'pcm_s16le', '-ac', '1', '-ar', String(SAMPLE_RATE),
        'pipe:1',
      ], { maxBuffer: 50 * 1024 * 1024 });
      const copy = new Uint8Array(raw.length);
      copy.set(raw);
      return new Int16Array(copy.buffer);
    } catch {
      return null;
    }
  });

  let imported = 0;
  for (const [key, entry] of Object.entries(m.sprites)) {
    if (!Array.isArray(entry) || entry.length < 3) continue;
    const [pIdx, startSec, durSec] = entry;
    const hash = hashKey(normKey(key));
    if (loadPcm(hash)) continue;
    const pcm = packPcms[pIdx];
    if (!pcm) continue;
    const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const s1 = Math.min(pcm.length, Math.ceil((startSec + durSec) * SAMPLE_RATE));
    if (s1 - s0 >= 1200) {
      savePcm(hash, pcm.subarray(s0, s1));
      imported++;
    }
  }
  return imported;
}

/* Adaptive silence-gap splitter for batched utterances */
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
      if (len >= 12) valleys.push({ start: gapStart, end: f, len, mid: Math.floor((gapStart + f) / 2) });
    }
  }

  if (valleys.length < expectedN - 1) return null;
  const chosen = valleys.slice().sort((a, b) => b.len - a.len).slice(0, expectedN - 1);
  if (Math.min(...chosen.map((v) => v.len)) < 18) return null;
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
        input: [
          {
            type: 'text',
            text,
            annotations: [{ type: 'speech_metadata', style }],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ language: 'en-GB', voice: 'Kore' }],
        },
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
      console.log(`  [retry ${attempt} on ${model}] ${msg.slice(0, 110)} — waiting ${(delay / 1000).toFixed(1)}s`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

async function bakeBatchToPcm(items, style) {
  if (!items.length) return 0;
  const batchStyle = items.length === 1
    ? style
    : `${style}. Speak each separate line below calmly and clearly with a full 1.5-second silent pause between every single line. Do not add extra words.`;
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

async function main() {
  const imported = importExistingSprites();
  console.log(`[kit] preserved ${imported} existing clips from kit/audio/manifest.json`);

  const ordered = [];
  const seen = new Set();
  const byGroup = new Map();

  for (const [group, list] of Object.entries(PHRASE_GROUPS)) {
    for (const text of list) {
      const key = normKey(text);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const hash = hashKey(key);
      const entry = { key, text, group, hash };
      ordered.push(entry);
      if (!loadPcm(hash)) {
        if (!byGroup.has(group)) byGroup.set(group, []);
        byGroup.get(group).push(entry);
      }
    }
  }

  const totalMissing = Array.from(byGroup.values()).reduce((s, a) => s + a.length, 0);
  console.log(`[kit] total universal phrases: ${ordered.length} (${ordered.length - totalMissing} cached, ${totalMissing} to bake)`);

  let done = 0;
  for (const [group, list] of byGroup.entries()) {
    const batchSize = group === 'number' ? 11 : 10;
    const style = STYLES[group] || STYLES.start;
    for (let i = 0; i < list.length; i += batchSize) {
      const slice = list.slice(i, i + batchSize);
      const n = await bakeBatchToPcm(slice, style);
      done += n;
      console.log(`[kit:${group}] baked ${done}/${totalMissing}`);
    }
  }

  // Pack into compact 64kbps mono MP3 sprites (max 55 clips per sprite -> ~250KB each)
  const maxPerSprite = 55;
  const padSamples = Math.floor(0.14 * SAMPLE_RATE);
  const leadPad = Math.floor(0.06 * SAMPLE_RATE);
  const packs = [];
  const sprites = {};
  let totalBytes = 0;

  for (let pIdx = 0, offset = 0; offset < ordered.length; pIdx++, offset += maxPerSprite) {
    const chunk = ordered.slice(offset, offset + maxPerSprite);
    const clipPcms = chunk.map((it) => {
      const pcm = loadPcm(it.hash);
      if (!pcm) throw new Error(`Missing PCM for "${it.key}"`);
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
    fs.writeFileSync(path.join(KIT_AUDIO_DIR, fileName), mp3);
    packs.push(fileName);
    totalBytes += mp3.length;
  }

  // Remove any leftover stale pack-N.mp3 files beyond current count
  for (const f of fs.readdirSync(KIT_AUDIO_DIR)) {
    const m = f.match(/^pack-(\d+)\.mp3$/);
    if (m && Number(m[1]) >= packs.length) fs.unlinkSync(path.join(KIT_AUDIO_DIR, f));
  }

  const manifest = { v: 2, packs, sprites };
  fs.writeFileSync(path.join(KIT_AUDIO_DIR, 'manifest.json'), JSON.stringify(manifest));
  console.log(`[kit] PACKED ${Object.keys(sprites).length} universal clips into ${packs.length} sprite file(s) (${(totalBytes / 1024).toFixed(0)} KB total).`);
}

main().catch((err) => {
  console.error('Shared voice baker failed:', err);
  process.exit(1);
});
