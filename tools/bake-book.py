#!/usr/bin/env python3
"""Library books: turns a story and its pictures into a finished book, with the Google voice.

  python3 tools/bake-book.py check <slug>    what is missing, which words are new (no key, changes nothing)
  python3 tools/bake-book.py bake  <slug>    records the voice and writes the book (needs the key)
  python3 tools/bake-book.py bake  <slug> --again 3,5   record pages 3 and 5 again
  python3 tools/bake-book.py split <slug> grid-1.png p01 p02 p03 p04   cuts a 2x2 picture from raw/ into four ("-" = leave out)
  python3 tools/bake-book.py talk  <slug>    makes only the questions at the end (bake does this too)
  python3 tools/bake-book.py publish <slug>  puts a finished book on the live site, and touches nothing else
  python3 tools/bake-book.py publish <slug> --from ../old-copy   the same, for a book made in another copy of the repo

  The waiting list, books/WAITING-LIST.md. These always use the live list, and change nothing else:
  python3 tools/bake-book.py list                      what is being made, and what is next
  python3 tools/bake-book.py add "A snail who is late"     puts an idea on the list
  python3 tools/bake-book.py start --by ChatGPT        takes the next book whose story is written, so nobody else makes it
  python3 tools/bake-book.py start "snail" --by ChatGPT     takes the one you name, if its story is written
  python3 tools/bake-book.py ready <slug>              Kas has said yes to the story: it can be made now
  python3 tools/bake-book.py ready <slug> --idea "snail"    the same, when the list has an idea and not the title
  python3 tools/bake-book.py drop <slug>               puts a book back, when you can't finish it

You write books/<slug>/story.json and put the pictures in books/<slug>/raw/ (cover.png, p01.png …).
The steps and the story.json format are in books/HOW-TO-MAKE-A-BOOK.md.

What "bake" does:
  - pictures: raw/*.png or .jpg -> cover.webp and art/pNN.webp (1152x864), and raw/hero.png -> hero.webp
  - one narration clip per page, and the time of every word in it (worked out offline by pocketsphinx)
  - one clip for each word that books/_words/ does not have yet; words already there are reused
  - each page's layout from story.json, which says how the reader sets it
  - writes book.json, books/_words/words-map.json and the book's line in books/catalog.json

Needs: ffmpeg, `pip install pocketsphinx`, and for "bake" a Google Cloud Text-to-Speech key in the
environment as GOOGLE_TTS_KEY. Never put the key in a file, a commit or a chat.
"""
import argparse
import base64
import io
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOKS = ROOT / 'books'
WORDS_DIR = BOOKS / '_words'
WORDS_MAP = WORDS_DIR / 'words-map.json'
CATALOG = BOOKS / 'catalog.json'
WAITING = 'books/WAITING-LIST.md'

# One voice for every single-word clip, whatever voice a book is read in, so shared words always match.
WORD_VOICE = 'en-GB-Chirp3-HD-Sulafat'
VOICE_RE = re.compile(r'^en-GB-Chirp3-HD-[A-Z][a-z]+$')
TTS_URL = os.environ.get('GOOGLE_TTS_URL', 'https://texttospeech.googleapis.com/v1/text:synthesize')
RATE = 24000
ART_SIZE = (1152, 864)
ART_MAX_BYTES = 150_000
CELL_MIN_W = 500     # Kas, 22 Dec 2026: pictures from a grid may be this small
BANDS = {'eyfs', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6'}
SHELVES = {'Everyday stories', 'Tales everyone knows', 'The real world', 'Feelings and new places', 'Mysteries',
           'Poems and plays', 'Strange and funny'}
# How a page is set (library/picture.css). Kept the same as LAYOUTS in library/reader.js.
LAYOUTS = ('left', 'right', 'inset', 'inset-right', 'corner-left', 'corner-right', 'centre', 'sky', 'classic')
SMALL_LAYOUTS = {'inset', 'inset-right', 'classic'}     # the only ones a small picture looks sharp in
BIG_MIN_W = 900
CLOTHS = {'clay', 'blue', 'sage', 'gold', 'teal', 'lavender'}
LINE_GAP = 0.35     # seconds of quiet between two speakers in a play

# Spelled the same, said two ways: the story has to say which one it means.
TWO_WAYS = {'read', 'lead', 'wind', 'tear', 'tears', 'live', 'lives', 'bow', 'row', 'close', 'wound', 'minute', 'sow'}


class BookError(Exception):
    pass


# ---------- Reading the story ----------

def load_json(path):
    try:
        return json.loads(path.read_text(encoding='utf-8'))
    except FileNotFoundError:
        raise BookError(f'{path} is missing')
    except json.JSONDecodeError as err:
        raise BookError(f'{path} is not valid JSON: {err}')


def save_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')


def save_bank(bank, path=WORDS_MAP):
    """One word to a line, so two books made at the same time merge cleanly."""
    def entry(v):
        return '{ ' + ', '.join(f'"{name}": {json.dumps(x, ensure_ascii=False)}' for name, x in v.items()) + ' }'
    lines = [f'  {json.dumps(k, ensure_ascii=False)}: {entry(v)}' for k, v in sorted(bank.items())]
    path.write_text('{\n' + ',\n'.join(lines) + '\n}\n', encoding='utf-8', newline='\n')


def word_key(token):
    """The same key library/reader.html works out: lower case, no punctuation at either end."""
    return re.sub(r"^[^a-z0-9]+|[^a-z0-9]+$", '', token.lower().replace('’', "'"))


def clip_name(key):
    return key.replace("'", '_') + '.mp3'


def split_text(marked):
    """'He read{read-past} it.' -> ('He read it.', [('He','he'), ('read','read-past'), ('it.','it')])"""
    words = []
    for token in marked.split():
        m = re.match(r'^(.*?)\{([a-z0-9\'-]+)\}(.*)$', token)
        shown, key = (m[1] + m[3], m[2]) if m else (token, word_key(token))
        if key:
            words.append([shown, key])
        elif words:
            words[-1][0] += ' ' + shown      # a dash on its own belongs to the word before it
        else:
            raise BookError(f'a page cannot start with "{token}"')
    return ' '.join(w[0] for w in words), words


def read_page(marked, voices):
    """One page of story.json. A new line in the text starts a new line in the book; in a play, each line is 'Name: words'."""
    words, lines, shown_lines = [], [], []
    for line in marked.split('\n'):
        by = None
        if voices:
            m = re.match(r'^([^:]+): (.+)$', line)
            if not m or m[1] not in voices:
                raise BookError(f'each line of a play starts with a name from "voices" and a colon, not "{line[:30]}"')
            by, line = m[1], m[2]
        text, found = split_text(line)
        for n, (shown, key) in enumerate(found):
            word = {'t': shown, 'k': key}
            if n == 0 and by:
                word['by'] = by          # the reader prints the name; the voice doesn't say it
            elif n == 0 and words:
                word['br'] = True
            words.append(word)
        lines.append((by, text))
        shown_lines.append(f'{by}: {text}' if by else text)
    return {'text': '\n'.join(shown_lines), 'words': words, 'lines': lines}


def talk_problems(talk, count):
    """Talk about it: three pictures to put in order, then one to three questions with three answers to tap."""
    order, questions = (talk or {}).get('order'), (talk or {}).get('questions')
    out = []
    if not (isinstance(order, list) and len(order) == 3 and order == sorted(set(order)) and 1 <= order[0] and order[-1] <= count):
        out.append('"talk.order" must be three page numbers, first to last')
    if not (isinstance(questions, list) and 1 <= len(questions) <= 3):
        return out + ['"talk.questions" must have one to three questions (see HOW-TO-MAKE-A-BOOK.md)']
    for q in questions:
        answers = [q.get('right'), *(q.get('wrong') or [])]
        pages = all(isinstance(a, int) and 1 <= a <= count for a in answers)
        if not q.get('ask') or len(answers) != 3 or len(set(answers)) != 3 or not (pages or all(isinstance(a, str) and a for a in answers)):
            out.append(f'the question "{q.get("ask")}" needs one "right" and two "wrong" answers, all words or all page numbers')
    return out


def layout_problems(layouts, count):
    if not isinstance(layouts, list) or len(layouts) != count:
        return [f'"layouts" needs one name for each of the {count} pages (see "Choosing a layout" in HOW-TO-MAKE-A-BOOK.md)']
    return [f'page {n}: "{name}" is not a layout: use one of {", ".join(LAYOUTS)}' for n, name in enumerate(layouts, 1) if name not in LAYOUTS]


def load_story(slug):
    if not re.match(r'^[a-z0-9-]+$', slug):
        raise BookError('the book folder name may only use a-z, 0-9 and -')
    folder = BOOKS / slug
    story = load_json(folder / 'story.json')
    problems = []
    if story.get('id') != slug:
        problems.append(f'story.json "id" must be "{slug}"')
    if not story.get('title'):
        problems.append('story.json needs a "title"')
    if story.get('band') not in BANDS:
        problems.append(f'"band" must be one of {", ".join(sorted(BANDS))}')
    if not VOICE_RE.match(story.get('voice', '')):
        problems.append('"voice" must be a British Chirp 3 HD voice, such as ' + WORD_VOICE)
    if not story.get('pages'):
        problems.append('story.json needs "pages"')
    if story.get('topic') not in SHELVES:
        problems.append(f'"topic" is the shelf: one of {", ".join(sorted(SHELVES))}')
    if story.get('series') and story['series'] not in load_json(BOOKS / 'series.json'):
        problems.append(f'"series" is whose book it is: one of the names in books/series.json, or leave it out')
    if story.get('cloth') not in CLOTHS:
        problems.append(f'"cloth" is the colour of the cover: one of {", ".join(sorted(CLOTHS))}')
    voices = story.get('voices') or {}
    problems += [f'"voices": {name} needs a British Chirp 3 HD voice' for name, v in voices.items() if not VOICE_RE.match(v)]
    full = story.get('pages') or []
    story.pop('easyPages', None)       # a second, easier set of words: no longer used (Kas, 22 Dec 2026)
    cover_page = story.get('coverPage')
    if cover_page is not None and cover_page not in range(1, len(full) + 1):
        problems.append('"coverPage" must be the number of one of the pages')
    if 'questions' in (story.get('talk') or {}) or not (folder / 'talk.json').exists():
        problems += talk_problems(story.get('talk'), len(full))
    if 'layouts' in story:
        problems += layout_problems(story['layouts'], len(full))
    pages = []
    for i, marked in enumerate(full, 1):
        try:
            page = read_page(marked, voices)
        except BookError as err:
            problems.append(f'page {i}: {err}')
            continue
        for w in page['words']:
            if re.search(r'\d', w['t']):
                problems.append(f'page {i}: write the number "{w["t"]}" as a word')
            if w['k'] in TWO_WAYS:
                problems.append(f'page {i}: "{w["k"]}" can be said two ways; mark it, such as {w["k"]}{{{w["k"]}-past}} '
                                f'(see HOW-TO-MAKE-A-BOOK.md)')
        pages.append({**page, 'n': i, 'name': f'p{i:02d}'})
    if problems:
        raise BookError('\n  '.join(['the story needs fixing:'] + problems))
    return folder, story, pages


def picture_source(folder, name, cover_page=None):
    if name == 'cover' and cover_page:
        name = f'p{cover_page:02d}'
    for ext in ('png', 'jpg', 'jpeg', 'webp'):
        p = folder / 'raw' / f'{name}.{ext}'
        if p.exists():
            return p
    return None


def width_of(picture):
    done = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width', '-of', 'csv=p=0', str(picture)],
                          capture_output=True, text=True)
    return int(re.match(r'\d+', done.stdout)[0]) if re.match(r'\d', done.stdout) else 0


def pictures(folder, count):
    yield 'cover', folder / 'cover.webp'
    for i in range(1, count + 1):
        yield f'p{i:02d}', folder / 'art' / f'p{i:02d}.webp'


def spells(parts, key):
    """Do the sounds join up to make the word? 'g · a-e · v' is gave: a split a-e is one sound."""
    joined = ''.join(parts).lower().replace('’', "'")
    if '-e' in joined:
        return joined.replace('-e', '').replace('e', '') == key.replace('e', '')
    return joined == key.replace('-', '')


def survey(folder, story, pages, bank):
    keys = list(dict.fromkeys(w['k'] for p in pages for w in p['words']))
    new = [k for k in keys if k not in bank]
    given = story.get('newWords') or {}
    problems = []
    for k in new:
        parts = (given.get(k) or {}).get('phonics')
        if not (isinstance(parts, list) and parts and all(isinstance(x, str) and x for x in parts)):
            problems.append(f'new word "{k}" needs its sounds in "newWords", such as "{k}": {{"phonics": ["…"]}}')
        elif 'say' not in given[k] and not spells(parts, k):
            problems.append(f'the parts of "{k}" ({" · ".join(parts)}) do not spell the word')
    for name, out in pictures(folder, len(story['pages'])):
        if not out.exists() and not picture_source(folder, name, story.get('coverPage')):
            problems.append(f'no picture for {name} (put it in books/{folder.name}/raw/{name}.png)')
    layouts = story.get('layouts')
    if not layouts:
        problems += layout_problems(layouts, len(story['pages']))
    for n, layout in enumerate(layouts or [], 1):
        name = f'p{n:02d}'
        src, out = picture_source(folder, name), folder / 'art' / f'{name}.webp'
        if layout in SMALL_LAYOUTS or not src or (out.exists() and out.stat().st_mtime >= src.stat().st_mtime):
            continue
        if width_of(src) < BIG_MIN_W:
            problems.append(f'{name} is only {width_of(src)} wide, which looks blurred as "{layout}": change its layout to "inset" or '
                            f'"inset-right", or paint that page on its own')
    return keys, new, given, problems


# ---------- Sound ----------

def run_ffmpeg(args, data=None):
    done = subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], input=data, capture_output=True)
    if done.returncode:
        raise BookError('ffmpeg failed: ' + done.stderr.decode(errors='replace').strip()[:400])
    return done.stdout


def speak(text, voice, key):
    """Google's Chirp 3 HD voice, as a WAV file."""
    body = json.dumps({
        'input': {'text': text},
        'voice': {'languageCode': 'en-GB', 'name': voice},
        'audioConfig': {'audioEncoding': 'LINEAR16', 'sampleRateHertz': RATE},
    }).encode()
    for attempt in range(1, 6):
        req = urllib.request.Request(TTS_URL, body, {'Content-Type': 'application/json', 'X-Goog-Api-Key': key})
        try:
            with urllib.request.urlopen(req, timeout=60) as res:
                return base64.b64decode(json.load(res)['audioContent'])
        except urllib.error.HTTPError as err:
            why = err.read().decode(errors='replace')[:300]
            if err.code not in (429, 500, 502, 503) or attempt == 5:
                raise BookError(f'Google said no ({err.code}): {why}')
        except urllib.error.URLError as err:
            if attempt == 5:
                raise BookError(f'could not reach Google: {err.reason}')
        time.sleep(3 * attempt)


def speak_lines(lines, story, key):
    """A page as one WAV: the narrator reads it all, or in a play each speaker reads their own lines."""
    if lines[0][0] is None:
        return speak(' '.join(text for _, text in lines), story['voice'], key)
    joined = io.BytesIO()
    with wave.open(joined, 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', ''))
        for n, (by, text) in enumerate(lines):
            if n:
                out.writeframes(b'\0\0' * int(RATE * LINE_GAP))
            with wave.open(io.BytesIO(speak(text, story['voices'][by], key))) as part:
                out.writeframes(part.readframes(part.getnframes()))
    return joined.getvalue()


def to_mp3(wav, out, trim):
    # Trimming the quiet at both ends makes a tapped word answer straight away.
    quiet = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04'
    chain = f'{quiet},areverse,{quiet},areverse' if trim else 'anull'
    out.parent.mkdir(parents=True, exist_ok=True)
    run_ffmpeg(['-i', 'pipe:0', '-af', chain, '-ac', '1', '-ar', str(RATE), '-b:a', '64k', str(out)], wav)


LETTERS = {'a': 'AE', 'b': 'B', 'c': 'K', 'd': 'D', 'e': 'EH', 'f': 'F', 'g': 'G', 'h': 'HH', 'i': 'IH', 'j': 'JH',
           'k': 'K', 'l': 'L', 'm': 'M', 'n': 'N', 'o': 'AA', 'p': 'P', 'q': 'K', 'r': 'R', 's': 'S', 't': 'T',
           'u': 'AH', 'v': 'V', 'w': 'W', 'x': 'K S', 'y': 'IY', 'z': 'Z', 'sh': 'SH', 'ch': 'CH', 'th': 'TH',
           'ph': 'F', 'ck': 'K', 'ng': 'NG', 'oo': 'UW', 'ee': 'IY', 'ea': 'IY', 'ai': 'EY', 'ay': 'EY', 'oa': 'OW',
           'ow': 'AW', 'ou': 'AW', 'oy': 'OY', 'oi': 'OY', 'ar': 'AA R', 'er': 'ER', 'or': 'AO R', 'our': 'ER'}


def rough_sounds(word):
    """Near enough to find a name or a British spelling in the recording; never spoken aloud."""
    out, i = [], 0
    while i < len(word):
        for size in (3, 2, 1):
            sound = LETTERS.get(word[i:i + size])
            if sound:
                out.append(sound)
                i += size
                break
        else:
            i += 1
    return ' '.join(out) or 'AH'


def word_times(mp3, shown_words):
    """Start and end of each word in the page's recording, in milliseconds."""
    from pocketsphinx import Decoder
    pcm = run_ffmpeg(['-i', str(mp3), '-ac', '1', '-ar', '16000', '-f', 's16le', 'pipe:1'])
    decoder = Decoder(samprate=16000, loglevel='FATAL')
    spoken = [[s for s in re.split(r'[^a-z\']+', word_key(w)) if s.strip("'")] for w in shown_words]
    for part in {s for group in spoken for s in group}:
        if decoder.lookup_word(part) is None:
            decoder.add_word(part, rough_sounds(part), True)
    decoder.set_align_text(' '.join(s for group in spoken for s in group))
    decoder.start_utt()
    decoder.process_raw(pcm, full_utt=True)
    decoder.end_utt()
    found = [s for s in (decoder.seg() or []) if not re.match(r'[<\[(+]', s.word)]
    if len(found) != sum(map(len, spoken)):
        raise BookError(f'{mp3.relative_to(ROOT)}: the recording does not match the page text; record it again with --again')
    times, i = [], 0
    for group in spoken:
        part = found[i:i + len(group)]
        i += len(group)
        times.append((part[0].start_frame * 10, (part[-1].end_frame + 1) * 10))
    return times


# ---------- Making the book ----------

def make_pictures(folder, count, cover_page):
    w, h = ART_SIZE
    for name, out in pictures(folder, count):
        src = picture_source(folder, name, cover_page)
        if not src or (out.exists() and out.stat().st_mtime >= src.stat().st_mtime):
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        fit = f'scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h}'
        for quality in (82, 74, 66, 58):
            run_ffmpeg(['-i', str(src), '-vf', fit, '-frames:v', '1', '-c:v', 'libwebp', '-quality', str(quality), str(out)])
            if out.stat().st_size <= ART_MAX_BYTES:
                break
        print(f'  picture {name}: {out.stat().st_size // 1024} KB')


def with_series(about, story):
    """Whose book it is goes in the catalogue only: book.json stays as it was baked (Story Time checks it hasn't changed)."""
    return {**about, 'series': story['series']} if story.get('series') else about


def put_on_shelf(path, about):
    slug, catalog = about['id'], load_json(path)
    entry = {**about, 'cover': f'books/{slug}/cover.webp', 'book': f'books/{slug}/book.json'}
    ids = [b['id'] for b in catalog['books']]
    if slug in ids:
        catalog['books'][ids.index(slug)] = entry
    else:
        catalog['books'].append(entry)
    save_json(path, catalog)


def split(slug, picture, names):
    """Four pictures painted as one 2x2 picture: top left, top right, bottom left, bottom right."""
    raw = BOOKS / slug / 'raw'
    src = raw / picture
    if not src.exists():
        raise BookError(f'{src.relative_to(ROOT)} is missing')
    if len(names) != 4 or not all(re.match(r'^(-|[a-z0-9-]+)$', n) for n in names):
        raise BookError('give four names, such as p01 p02 p03 p04, with - for one to leave out')
    size = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height',
                           '-of', 'csv=p=0', str(src)], capture_output=True, text=True).stdout.strip()
    w, h = map(int, size.split(',')[:2])
    if w / 2 < CELL_MIN_W:
        raise BookError(f'the grid is only {w}x{h}, so each picture would be {w // 2} wide. '
                        f'The least is {CELL_MIN_W}: paint these pages one at a time instead')
    for n, name in enumerate(names):
        if name == '-':
            continue
        out = raw / f'{name}.png'
        if out.exists():
            raise BookError(f'{out.relative_to(ROOT)} is there already: move it away first if you mean to replace it')
        # a hair is trimmed off every side, so nothing of the next picture shows
        run_ffmpeg(['-i', str(src), '-vf', f'crop=iw*0.49:ih*0.49:iw*{n % 2 * .5 + .005}:ih*{n // 2 * .5 + .005}', '-frames:v', '1', str(out)])
        print(f'  {name}.png')


def make_talk(folder, story):
    """talk.json: the questions at the end, their answers mixed up, and a recording of each question."""
    plan = story.get('talk') or {}
    if 'questions' not in plan:
        return
    path, questions = folder / 'talk.json', []
    old = {q['say']: q for q in load_json(path)['questions']} if path.exists() else {}
    for n, q in enumerate(plan['questions'], 1):
        mix = random.Random(f'{story["id"]}: {q["ask"]}')
        choices = mix.sample([q['right'], *q['wrong']], 3)
        say = q['ask'] if isinstance(q['right'], int) else ' '.join([q['ask'], *(f'{c.rstrip(".!?")}.' for c in choices)])
        mp3 = folder / f'talk-{n}.mp3'
        if not (mp3.exists() and (old.get(say) or {}).get('audio') == mp3.name):
            key = os.environ.get('GOOGLE_TTS_KEY', '').strip()
            if not key:
                raise BookError('no GOOGLE_TTS_KEY in the environment, so the questions cannot be recorded')
            to_mp3(speak(say, story['voice'], key), mp3, trim=False)
            print(f'  question {n}: recorded')
        questions.append({'ask': q['ask'], 'choices': choices, 'right': choices.index(q['right']), 'audio': mp3.name, 'say': say})
    save_json(path, {'order': plan['order'], 'questions': questions})


def keep_hero(folder):
    """The character sheet, small enough to keep in git, so any maker on any computer can paint the same characters."""
    src, out = picture_source(folder, 'hero'), folder / 'hero.webp'
    if src and not (out.exists() and out.stat().st_mtime >= src.stat().st_mtime):
        run_ffmpeg(['-i', str(src), '-vf', "scale='min(1600,iw)':-2:flags=lanczos", '-frames:v', '1', '-c:v', 'libwebp', '-quality', '88', str(out)])
        print(f'  character sheet: {out.stat().st_size // 1024} KB')


def bake(slug, again):
    folder, story, pages = load_story(slug)
    bank = load_json(WORDS_MAP)
    keys, new, given, problems = survey(folder, story, pages, bank)
    if problems:
        raise BookError('\n  '.join(['not ready to record:'] + problems))
    key = os.environ.get('GOOGLE_TTS_KEY', '').strip()
    book_path = folder / 'book.json'
    old = load_json(book_path) if book_path.exists() else {}
    same_voice = old.get('voice') == story['voice'] and old.get('voices') == story.get('voices')
    old_text, old_words = {}, {}
    for n, p in enumerate(old.get('pages', []) if same_voice else [], 1):
        old_text[f'p{n:02d}'] = p['text']
        old_words[f'p{n:02d}'] = p['words']

    def is_done(page):
        return (page['n'] not in again and old_text.get(page['name']) == page['text']
                and (folder / 'audio' / f'{page["name"]}.mp3').exists())

    to_record = {p['name'] for p in pages if not is_done(p)}
    if (to_record or new) and not key:
        raise BookError('no GOOGLE_TTS_KEY in the environment, so nothing can be recorded')

    count = len(story['pages'])
    make_pictures(folder, count, story.get('coverPage'))
    keep_hero(folder)
    make_talk(folder, story)
    out_pages = []
    for page in pages:
        mp3 = folder / 'audio' / f'{page["name"]}.mp3'
        if page['name'] in to_record:
            to_mp3(speak_lines(page['lines'], story, key), mp3, trim=False)
            print(f'  {page["name"]}: recorded')
        kept = old_words.get(page['name']) or []
        if page['name'] not in to_record and [w['t'] for w in kept] == [w['t'] for w in page['words']]:
            times = [(w['s'], w['e']) for w in kept]      # the recording hasn't changed, so neither have its times
        else:
            times = word_times(mp3, [w['t'] for w in page['words']])
        said = {'audio': f'audio/{page["name"]}.mp3', 'text': page['text'],
                'words': [{**w, 's': s, 'e': e} for w, (s, e) in zip(page['words'], times)]}
        out_pages.append({'page': page['n'], 'image': f'art/p{page["n"]:02d}.webp', 'layout': story['layouts'][page['n'] - 1], **said})
    for k in new:
        clip = WORDS_DIR / 'audio' / clip_name(k)
        to_mp3(speak(given[k].get('say', k), WORD_VOICE, key), clip, trim=True)
        bank[k] = {'phonics': given[k]['phonics'], 'audio': str(clip.relative_to(ROOT).as_posix()), 'accept': []}
        print(f'  new word: {k}')

    about = {'id': slug, 'title': story['title'], 'band': story['band'], 'pageCount': count,
             'topic': story['topic'], 'cloth': story['cloth']}
    extra = {k: story[k] for k in ('voices',) if story.get(k)}
    save_json(book_path, {**about, 'voice': story['voice'], **extra, 'pages': out_pages})
    save_bank(bank)
    put_on_shelf(CATALOG, with_series(about, story))
    size = sum(p.stat().st_size for p in folder.rglob('*') if p.is_file() and 'raw' not in p.parts)
    print(f'Done: {count} pages, {len(new)} new words, {len(keys) - len(new)} reused, {size / 1e6:.1f} MB.')
    print('Now run: node tools/check-library.mjs')


# ---------- Putting it live ----------

def git(where, *args):
    done = subprocess.run(['git', '-C', str(where), *args], capture_output=True, text=True, encoding='utf-8')
    if done.returncode:
        raise BookError(f'git {args[0]} failed: {(done.stderr or done.stdout).strip()[-2000:]}')
    return done.stdout.strip()


def copy_book(slug, source, site):
    """Puts one book from the copy it was made in into a fresh copy of the live site. The site's own words always win."""
    made, live = source / 'books' / slug, site / 'books' / slug
    book = load_json(made / 'book.json')
    plan = load_json(live / 'story.json') if (live / 'story.json').exists() else {}
    for k in ('topic', 'cloth'):       # a copy made before these existed won't have them
        if k not in book and k in plan:
            book[k] = plan[k]
    if book.get('topic') not in SHELVES or book.get('cloth') not in CLOTHS:
        raise BookError(f'books/{slug}/book.json needs "topic", one of {", ".join(sorted(SHELVES))}, '
                        f'and "cloth", one of {", ".join(sorted(CLOTHS))}')

    story = load_json(made / 'story.json') if (made / 'story.json').exists() else {}
    layouts = story.get('layouts') or plan.get('layouts') or [p.get('layout') for p in book['pages']]
    problems = layout_problems(layouts, len(book['pages']))
    if problems:
        raise BookError('\n  '.join(['add the layouts to story.json, then publish again (nothing needs recording again):'] + problems))
    for page, layout in zip(book['pages'], layouts):
        page['layout'] = layout
        page.pop('easy', None)         # no longer used: one book has one set of words
    story.pop('easyPages', None)

    for old in ('art', 'audio'):
        shutil.rmtree(live / old, ignore_errors=True)
    for pattern in ('story.json', 'cover.webp', 'hero.webp', 'talk.json', 'talk-*.mp3', 'art/*.webp', 'audio/*.mp3'):
        for f in made.glob(pattern):
            to = live / f.relative_to(made)
            if f.name.endswith('-easy.mp3'):
                continue
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, to)
    if story:
        save_json(live / 'story.json', {**story, 'layouts': layouts})      # a story from before layouts existed keeps the site's
    save_json(live / 'book.json', book)

    bank_path = site / 'books/_words/words-map.json'
    bank, theirs = load_json(bank_path), load_json(source / 'books/_words/words-map.json')
    for page in book['pages']:
        for w in page['words']:
            k = w['k']
            if k in bank:
                continue
            clip = source / theirs[k]['audio'] if k in theirs else None
            if not clip or not clip.exists():
                raise BookError(f'the word "{k}" has no recording in books/_words')
            bank[k] = {**theirs[k], 'audio': f'books/_words/audio/{clip_name(k)}'}
            shutil.copyfile(clip, site / bank[k]['audio'])
    save_bank(bank, bank_path)
    about = {k: book[k] for k in ('id', 'title', 'band', 'pageCount', 'topic', 'cloth')}
    put_on_shelf(site / 'books/catalog.json', with_series(about, story if story.get('series') else plan))
    return book


def change_live(change):
    """Makes one change to the live site: change(site) edits a fresh copy of it and returns what to call the change."""
    for attempt in range(1, 4):
        git(ROOT, 'fetch', 'origin', 'main')
        holder = Path(tempfile.mkdtemp(prefix='library-'))
        site = holder / 'site'
        git(ROOT, 'worktree', 'add', '--detach', str(site), 'origin/main')
        try:
            message = change(site)
            tested = subprocess.run(['node', 'tools/check-library.mjs'], cwd=site, capture_output=True, text=True, encoding='utf-8')
            if tested.returncode:
                raise BookError('not put live, because the check found problems:\n' + tested.stdout.strip())
            git(site, 'add', '--', 'books')
            if not git(site, 'status', '--porcelain'):
                return False
            git(site, 'commit', '-m', message)
            try:
                git(site, 'push', 'origin', 'HEAD:refs/heads/main')
            except BookError as err:
                if attempt == 3 or not re.search(r'fetch first|non-fast-forward|cannot lock ref', str(err)):
                    raise
                continue      # somebody else changed the site in the last few seconds: start again from their version
            return True
        finally:
            subprocess.run(['git', '-C', str(ROOT), 'worktree', 'remove', '--force', str(site)], capture_output=True)
            shutil.rmtree(holder, ignore_errors=True)


def publish(slug, source):
    if not re.match(r'^[a-z0-9-]+$', slug):
        raise BookError('the book folder name may only use a-z, 0-9 and -')
    if not (source / 'books' / slug / 'book.json').exists():
        raise BookError(f'there is no finished book in {source / "books" / slug}')

    def change(site):
        book = copy_book(slug, source, site)
        WaitingList(site).save()       # reading it ticks off whatever is on the shelf
        return f'Library: {book["title"]}'

    if change_live(change):
        print(f'Published: {slug}. It is on the shelf within about 10 minutes, and ticked off the waiting list:')
        print(f'https://kazkdp.github.io/Learning-hub/library/reader.html?book={slug}')
    else:
        print('Nothing to do: the live site already has this book exactly as it is here.')


# ---------- The waiting list ----------

def slug_of(title):
    """'Pip's Cosy Basket' -> 'pips-cosy-basket', the name of the book's folder."""
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r"['’]", '', title.lower())).strip('-')


class WaitingList:
    """books/WAITING-LIST.md: headings with one book to a line, 'Title · Year · Shelf'. Kas may edit it by hand."""
    MAKING, READY, IDEAS, PLAN, DONE = 'Being made now', 'Story ready', "Kas's ideas", 'From the plan', 'Finished'

    def __init__(self, site):
        self.path = site / WAITING
        self.top, *parts = re.split(r'^## +', self.path.read_text(encoding='utf-8'), flags=re.M)
        self.lists = {name: [] for name in (self.MAKING, self.READY, self.IDEAS, self.PLAN, self.DONE)}
        for part in parts:
            name, _, body = part.partition('\n')
            name = name.strip().replace('’', "'")
            if name not in self.lists:
                raise BookError(f'{WAITING} has a heading this tool does not know: "{name}"')
            self.lists[name] += [m[1].strip() for m in re.finditer(r'^[-*] +(.+)$', body, re.M)]
        self.site = site
        self.on_shelf = {b['id']: b['title'] for b in load_json(site / 'books/catalog.json')['books']}
        self.tick_off()

    def tick_off(self):
        """Whatever is on the shelf is finished, however it got there."""
        done = {slug_of(self.title(x)) for x in self.lists[self.DONE]}
        for name in (self.MAKING, self.READY, self.IDEAS, self.PLAN):
            for line in [x for x in self.lists[name] if slug_of(self.title(x)) in self.on_shelf]:
                self.lists[name].remove(line)
                if slug_of(self.title(line)) not in done:
                    self.lists[self.DONE].append(line)
                    done.add(slug_of(self.title(line)))
        self.lists[self.DONE] += [title for slug, title in self.on_shelf.items() if slug not in done]

    @staticmethod
    def title(line):
        return line.split(' · ')[0].strip()

    def find(self, wanted, names):
        """The one line meant by a folder name, a title or a few words of it."""
        lines = [(name, x) for name in names for x in self.lists[name]]
        same = [f for f in lines if slug_of(self.title(f[1])) == slug_of(wanted)]
        found = same or [f for f in lines if slug_of(wanted) and slug_of(wanted) in slug_of(f[1])]
        if len(found) > 1:
            raise BookError(f'"{wanted}" could be: ' + '; '.join(self.title(x) for _, x in found[:6]) + ('; and more' if len(found) > 6 else ''))
        return found[0] if found else (None, None)

    def has_story(self, line):
        return (self.site / 'books' / slug_of(self.title(line)) / 'story.json').exists()

    def save(self):
        text = self.top.rstrip() + '\n'
        for name, lines in self.lists.items():
            text += f'\n## {name}\n' + ('\n' + ''.join(f'- {x}\n' for x in lines) if lines else '')
        self.path.write_text(text, encoding='utf-8', newline='\n')


def live_list():
    """The list as it is on the live site now, whatever this copy of the repo says."""
    git(ROOT, 'fetch', 'origin', 'main')
    holder = Path(tempfile.mkdtemp(prefix='library-'))
    try:
        for name in (WAITING, 'books/catalog.json'):
            (holder / name).parent.mkdir(parents=True, exist_ok=True)
            (holder / name).write_text(git(ROOT, 'show', f'origin/main:{name}'), encoding='utf-8')
        return WaitingList(holder)
    finally:
        shutil.rmtree(holder, ignore_errors=True)


def show_list():
    waiting = live_list()
    for name, lines in waiting.lists.items():
        some = lines[:5] if name == waiting.PLAN else lines
        print(f'{name} ({len(lines)})')
        print(''.join(f'  {x}\n' for x in some) + (f'  … and {len(lines) - len(some)} more\n' if len(some) < len(lines) else ''))


def add_idea(idea):
    idea = ' '.join(idea.split())
    if not slug_of(idea):
        raise BookError('say what the book is about, such as: add "A snail who is late for school"')

    def change(site):
        waiting = WaitingList(site)
        name, line = waiting.find(idea, waiting.lists)
        if line and slug_of(waiting.title(line)) == slug_of(idea.split(' · ')[0]):
            if name != waiting.PLAN:
                raise BookError(f'that is on the list already, under "{name}": {line}')
            waiting.lists[name].remove(line)      # planned for one day: Kas asking for it moves it up
            waiting.lists[waiting.IDEAS].append(line)
            waiting.save()
            return f'Library waiting list: {waiting.title(line)} moves up'
        waiting.lists[waiting.IDEAS].append(idea)
        waiting.save()
        return 'Library waiting list: a new idea'

    change_live(change)
    print(f'Added to the waiting list: {idea}')


def unfinished(slug):
    """What a story still needs before anybody may paint it. Pictures and recordings come later, so they don't count."""
    folder, story, pages = load_story(slug)
    problems = [p for p in survey(folder, story, pages, load_json(WORDS_MAP))[-1] if not p.startswith('no picture for')]
    if not story.get('look'):
        problems.append('"look" must say how every picture should look')
    shown = story.get('pictures') or {}
    problems += [f'"pictures" must say what page {p["n"]} shows' for p in pages if not shown.get(p['name'])]
    return story, problems


def ready(slug, idea):
    """The whole story goes on the live site and the book moves to "Story ready", the only place a book can be taken from."""
    story, problems = unfinished(slug)
    if problems:
        raise BookError('\n  '.join(['the story is not finished:'] + problems))

    def change(site):
        waiting = WaitingList(site)
        name, line = waiting.find(idea or story['title'], (waiting.READY, waiting.IDEAS, waiting.PLAN))
        if not line:
            raise BookError(f'"{idea or story["title"]}" is not waiting, so add it first')
        if slug_of(waiting.title(line)) != slug and not idea:
            raise BookError(f'the list calls it "{waiting.title(line)}": use the same title, or name its line with --idea')
        if name != waiting.READY:
            waiting.lists[name].remove(line)
            waiting.lists[waiting.READY].append(' · '.join([story['title'], *line.split(' · ')[1:]]))
        waiting.save()
        live = site / 'books' / slug
        live.mkdir(parents=True, exist_ok=True)
        save_json(live / 'story.json', load_json(BOOKS / slug / 'story.json'))
        return f'Library: the story of {story["title"]} is ready to paint'

    print(f'Ready to be made: {story["title"]}' if change_live(change) else 'Nothing to do: it was ready already.')


def start(wanted, maker):
    """Only a book whose whole story is written can be taken (Kas, 24 Dec 2026)."""
    if not maker:
        raise BookError('say who is making it, such as: start --by ChatGPT')
    taken = {}

    def change(site):
        waiting = WaitingList(site)
        written = [x for x in waiting.lists[waiting.READY] if waiting.has_story(x)]
        if wanted:
            name, line = waiting.find(wanted, (waiting.READY, waiting.IDEAS, waiting.PLAN))
            if not line:
                where, line = waiting.find(wanted, (waiting.MAKING, waiting.DONE))
                raise BookError(f'"{wanted}" is not waiting' + (f'. It is under "{where}": {line}' if line else ', so add it first'))
            if line not in written:
                raise BookError(f'the story of "{waiting.title(line)}" is not ready, so nobody can make it yet. '
                                + ('These are: ' + '; '.join(map(waiting.title, written)) if written else 'No story is ready: tell Kas'))
        elif written:
            line = written[0]
        else:
            raise BookError('no story is ready, so there is nothing to make yet: tell Kas')
        waiting.lists[waiting.READY].remove(line)
        taken.update(line=line, slug=slug_of(waiting.title(line)))
        waiting.lists[waiting.MAKING].append(f'{line} · {maker}, {time.strftime("%d %b %Y").lstrip("0")}')
        waiting.save()
        return f'Library waiting list: {maker} is making {waiting.title(line)}'

    change_live(change)
    print(f'Yours: {taken["line"]}\nFolder: books/{taken["slug"]}/')
    print('The story is written and agreed: get the latest main, then paint. Do not change its words.')


def drop(wanted):
    def change(site):
        waiting = WaitingList(site)
        _, line = waiting.find(wanted, (waiting.MAKING,))
        if not line:
            raise BookError(f'"{wanted}" is not being made now')
        waiting.lists[waiting.MAKING].remove(line)
        waiting.lists[waiting.READY if waiting.has_story(line) else waiting.IDEAS].insert(0, line.rpartition(' · ')[0] or line)
        waiting.save()
        return f'Library waiting list: {waiting.title(line)} is free again'

    change_live(change)
    print('Put back at the top of the list.')


def check(slug):
    folder, story, pages = load_story(slug)
    keys, new, given, problems = survey(folder, story, pages, load_json(WORDS_MAP))
    chars = sum(len(p['text']) for p in pages) + sum(len(k) for k in new)
    print(f'{story["title"]}: {len(story["pages"])} pages, {sum(len(p["words"]) for p in pages)} words')
    print(f'Already recorded: {len(keys) - len(new)} of {len(keys)} different words')
    print(f'New words to record: {", ".join(new) or "none"}')
    print(f'Google voice needed: at most {chars} characters')
    if problems:
        raise BookError('\n  '.join(['still to do:'] + problems))
    print('Ready to bake.')


def main():
    ap = argparse.ArgumentParser(description='Make a Library book.')
    ap.add_argument('job', choices=['check', 'bake', 'split', 'talk', 'publish', 'list', 'add', 'ready', 'start', 'drop'])
    ap.add_argument('slug', nargs='?', default='')
    ap.add_argument('grid', nargs='*', help='split: the picture in raw/, then four names')
    ap.add_argument('--again', default='', help='pages to record again, such as 3,5')
    ap.add_argument('--from', dest='source', default=ROOT, help='publish: the copy of the repo the book was made in')
    ap.add_argument('--by', default='', help='start: who is making the book')
    ap.add_argument('--idea', default='', help="ready: a few words of the book's line, when the list has an idea and not the title")
    a = ap.parse_args()
    if not a.slug and a.job not in ('list', 'start'):
        ap.error(f'{a.job} needs the book')
    try:
        if a.job == 'check':
            check(a.slug)
        elif a.job == 'split':
            split(a.slug, a.grid[0] if a.grid else '', a.grid[1:])
        elif a.job == 'talk':
            folder, story, _ = load_story(a.slug)
            make_talk(folder, story)
        elif a.job == 'publish':
            publish(a.slug, Path(a.source).resolve())
        elif a.job == 'list':
            show_list()
        elif a.job == 'add':
            add_idea(a.slug)
        elif a.job == 'start':
            start(a.slug, a.by)
        elif a.job == 'ready':
            ready(a.slug, a.idea)
        elif a.job == 'drop':
            drop(a.slug)
        else:
            bake(a.slug, {int(x) for x in a.again.split(',') if x.strip()})
    except BookError as err:
        print(f'PROBLEM: {err}')
        sys.exit(1)


if __name__ == '__main__':
    main()
