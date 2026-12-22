#!/usr/bin/env node
/* Learning Hub – bakes a list of lines in the hub's Google voice into one MP3 pack.
   node tools/bake-lines.mjs tools/voice-lines/<game>.json          records only the lines that aren't recorded yet
   node tools/bake-lines.mjs --all                             does that for every list
   Lines already in the app's own folder are kept as they are; new ones go in a new file; a file nothing uses any more is
   deleted. To record a line again because it sounds wrong: --again "The line." (VOICE.md is the whole guide.)
   Each line is recorded ON ITS OWN, so one line can never be cut into the next (that is what went wrong in kit/audio in
   December 2026), and any line whose length can't be right for its words is recorded again.
   The voice: "voice": "en-GB-Chirp3-HD-<Name>" in the list uses Google Cloud's Chirp 3 HD, the books' service (a million
   characters a month are free): key GOOGLE_TTS_KEY, network secret for texttospeech.googleapis.com. Without "voice" it uses
   the older Gemini voice (Kore), which costs money. For a trial in another voice: --voice <voice> --out <folder>.
   The Gemini key: GEMINI_API_KEY, or in Claude's cloud a network secret for generativelanguage.googleapis.com
   (header x-goog-api-key), which the network adds by itself: then run it with GEMINI_API_KEY=network (or GOOGLE_TTS_KEY=network) and NODE_USE_ENV_PROXY=1. Never commit a key.
   Needs ffmpeg. In the page: Kit.loadVoicePack(Kit.url('<out>')). Recordings are kept in /tmp/voice-lines while it works. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

if (process.argv[2] === '--all') {
  for (const f of fs.readdirSync('tools/voice-lines').filter((n) => n.endsWith('.json'))) execFileSync(process.execPath, [process.argv[1], 'tools/voice-lines/' + f], { stdio: 'inherit' });
  process.exit(0);
}
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const option = (name) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : null; };
list.voice = option('voice') || list.voice; list.out = option('out') || list.out;
const CHIRP = !!list.voice, KEY_NAME = CHIRP ? 'GOOGLE_TTS_KEY' : 'GEMINI_API_KEY', key = process.env[KEY_NAME];
if (!key) { console.error('No ' + KEY_NAME + ' (see the top of this file)'); process.exit(1); }
const RATE = 24000, MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'], CACHE = '/tmp/voice-lines';
fs.mkdirSync(CACHE, { recursive: true }); fs.mkdirSync(list.out, { recursive: true });
const norm = (t) => t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase();   // as kit/kit.js looks lines up
const file = (t) => path.join(CACHE, crypto.createHash('sha1').update((list.voice || list.style) + '|' + norm(t)).digest('hex').slice(0, 16) + '.pcm');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function chirp(text) {
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ input: { text: /[.!?]$/.test(text) ? text : text[0].toUpperCase() + text.slice(1) + '.' }, voice: { languageCode: 'en-GB', name: list.voice },
      audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: RATE, speakingRate: list.rate || 0.92 } }) });
  const body = await res.text();
  if (!res.ok) throw new Error(res.status + ' ' + body.slice(0, 200));
  return JSON.parse(body).audioContent;
}
async function gemini(text, model) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ model, input: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: list.style }] }],
      response_format: { type: 'audio' }, generation_config: { speech_config: [{ language: 'en-GB', voice: 'Kore' }] }, store: false }) });
  const body = await res.text();
  if (!res.ok) throw new Error(res.status + ' ' + body.slice(0, 200));
  let found = null;
  JSON.parse(body, (k, v) => { if (k === 'data' && typeof v === 'string' && v.length > 2000) found = v; return v; });
  if (!found) throw new Error('no sound came back');
  return found;
}
async function record(text, model) {
  const buf = Buffer.from(await (CHIRP ? chirp(text) : gemini(text, model)), 'base64');
  const raw = buf.toString('latin1', 0, 4) === 'RIFF' ? [] : ['-f', 's16le', '-ar', String(RATE), '-ac', '1'];
  // quiet cut from both ends, then an even loudness
  const out = spawnSync('ffmpeg', ['-v', 'error', ...raw, '-i', 'pipe:0', '-af',
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.09,areverse,loudnorm=I=-18:TP=-2',
    '-f', 's16le', '-ar', String(RATE), '-ac', '1', 'pipe:1'], { input: buf, maxBuffer: 1 << 28 });
  if (out.status) throw new Error(String(out.stderr));
  return out.stdout;
}
const lengthOk = (text, pcm) => { const s = pcm.length / 2 / RATE, n = norm(text).length; return s > 0.18 + n / 32 && s < 1.6 + n / 7; };

// What the app has already, in this voice. A line that is there isn't recorded again.
const VOICE = list.voice || 'gemini-Kore', MANIFEST = path.join(list.out, 'manifest.json');
const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : null;
const again = option('again') ? norm(option('again')) : null;
if (again && !list.lines.some((t) => norm(t) === again)) { console.error('Not in the list: ' + again); process.exit(1); }
const kept = (text) => (old && old.voice === VOICE && norm(text) !== again && old.sprites[norm(text)]) || null;
const fresh = list.lines.filter((t) => !kept(t));
if (again) fs.rmSync(file(again), { force: true });

const failed = [];
async function bake(text) {
  if (fs.existsSync(file(text))) return;
  let ok = false;
  for (let i = 0; i < 6 && !ok; i++) {
    try {
      const pcm = await record(text, MODELS[i % 2]);
      if (!lengthOk(text, pcm)) { console.log('  wrong length (' + (pcm.length / 2 / RATE).toFixed(2) + 's), again:', text); continue; }
      fs.writeFileSync(file(text), pcm); ok = true; console.log('recorded', (pcm.length / 2 / RATE).toFixed(2) + 's', text);
    } catch (e) {
      if (/spending cap/i.test(e.message)) { console.error('The Google project has reached its monthly spending cap: raise it in Google AI Studio, then run this again.'); process.exit(1); }
      if (/^(400|401|403) /.test(e.message)) { console.error(e.message); process.exit(1); }
      const again = e.message.match(/retry in (\d+(?:\.\d+)?)s/i);
      console.log('  waiting:', e.message.slice(0, 120)); await wait(again ? again[1] * 1000 + 1000 : 4000 * (i + 1));
    }
  }
  if (!ok) failed.push(text);
  if (!CHIRP) await wait(400);
}
const todo = [...fresh];
await Promise.all(Array.from({ length: CHIRP ? 5 : 1 }, async () => { while (todo.length) await bake(todo.shift()); }));   // Chirp takes five at a time
if (failed.length) { console.error('Not recorded:', failed); process.exit(1); }

// About a minute of speech to a file: a page unpacks a whole file the first time it needs a line from it.
// A file is named after what is in it, so a browser can never play an old file with new timings.
const gap = Buffer.alloc(Math.round(RATE * 0.25) * 2), packs = [], place = {};
for (const text of fresh) {
  const pcm = fs.readFileSync(file(text));
  if (!packs.length || packs.at(-1).at / 2 / RATE > 60) packs.push({ at: gap.length, chunks: [gap] });
  const p = packs.at(-1);
  place[norm(text)] = [p, +(p.at / 2 / RATE).toFixed(3), +(pcm.length / 2 / RATE).toFixed(3)];
  p.chunks.push(pcm, gap); p.at += pcm.length + gap.length;
}
for (const p of packs) {
  const sound = Buffer.concat(p.chunks);
  p.name = 'pack-' + crypto.createHash('sha1').update(sound).digest('hex').slice(0, 8) + '.mp3';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', 'pipe:0', '-b:a', '64k', path.join(list.out, p.name)], { input: sound });
}
const names = [], sprites = {};
for (const text of list.lines) {
  const k = kept(text), [name, start, length] = k ? [old.packs[k[0]], k[1], k[2]] : [place[norm(text)][0].name, ...place[norm(text)].slice(1)];
  if (!names.includes(name)) names.push(name);
  sprites[norm(text)] = [names.indexOf(name), start, length];
}
for (const f of fs.readdirSync(list.out)) if (/^pack-\w+\.mp3$/.test(f) && !names.includes(f)) fs.unlinkSync(path.join(list.out, f));
fs.writeFileSync(MANIFEST, JSON.stringify({ v: 2, voice: VOICE, packs: names, sprites }) + '\n');
console.log(`${fresh.length} recorded, ${list.lines.length - fresh.length} kept, ${names.length} files, in ${list.out}`);
