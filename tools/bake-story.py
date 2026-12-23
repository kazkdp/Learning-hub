"""Story Time production. Only list/add/start/drop/publish use origin/main.
Run from a Learning Hub checkout. See story-time/AI-INSTRUCTIONS.md.
"""
import argparse
import datetime
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QUEUE = 'story-time/WAITING-LIST.md'
CATALOG = 'story-time/catalog.json'
HEADINGS = ('Being made now', 'Waiting', 'Published')
ID = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def read(path):
    return path.read_text(encoding='utf-8')


def write(path, text):
    path.write_text(text, encoding='utf-8', newline='\n')


def data(path):
    return json.loads(read(path))


def run(site, *cmd):
    p = subprocess.run(cmd, cwd=site, text=True, encoding='utf8', capture_output=True)
    if p.returncode:
        raise ValueError(p.stdout + p.stderr)
    return p.stdout


def git(site, *cmd):
    return run(site, 'git', *cmd)


def identify(site, name):
    require(name, 'Specify a Library ID or title.')
    books = data(site/'books/catalog.json')['books']
    norm = lambda x: re.sub('[^a-z0-9]', '', x.lower())
    hits = [b for b in books if name == b['id']] or [
        b for b in books if norm(name) in (norm(b['id']), norm(b['title']))]
    require(len(hits) == 1, 'Choose an existing Library book by its exact title or ID.')
    b = hits[0]
    require(ID.fullmatch(b['id']), 'Bad Library ID.')
    return b


def parse(src):
    groups = {h: [] for h in HEADINGS}
    seen = set()
    current = None
    for line in src.splitlines():
        if line.startswith('## '):
            current = line[3:]
            require(current in groups, 'Unexpected queue heading.')
        elif line.startswith('- '):
            row = line[2:].split(' · ')
            require(current and len(row) >= 2 and ID.fullmatch(row[1]) and row[1] not in seen,
                    'Duplicate or malformed queue entry.')
            seen.add(row[1])
            groups[current].append(row)
        elif current and line.strip():
            raise ValueError('Unexpected queue text.')
    for h in groups:
        require(src.count('## '+h+'\n') == 1, 'Missing or repeated queue heading.')
    return groups


def register(site, slug):
    """Update the local test shelf or the fresh publication worktree, never books/."""
    s = data(site/'story-time/stories'/(slug+'.json'))
    b = data(site/'books'/slug/'book.json')
    require(s['id'] == slug == b['id'] and s['book'] == slug, 'Book mismatch.')
    require(s['title'] == b['title'] and '|' not in b['title'] and '\n' not in b['title'], 'Check title.')
    row = {k:s[k] for k in ('id','title','band','poster','total','speed','version')}
    row['image'] = 'books/'+slug+'/'+b['pages'][s['poster'][0]-1]['image']
    rows = data(site/CATALOG)
    index = next((i for i,r in enumerate(rows) if r['id']==slug),len(rows))
    rows[index:index+1] = [row]
    write(site/CATALOG, json.dumps(rows, indent=2, ensure_ascii=False)+'\n')
    lines = read(site/'list.txt').splitlines()
    where = [i for i,l in enumerate(lines) if l.startswith('Story Time |')]
    require(where and where == list(range(where[0],where[-1]+1)), 'Check Story Time block in list.txt.')
    lines[where[0]:where[-1]+1] = [
        f"Story Time | Paper theatre | {r['title']} | story-time/story.html?s={r['id']} | books/{r['id']}/cover.webp"
        for r in rows]
    write(site/'list.txt','\n'.join(lines)+'\n')


def deliver(site, source, slug):
    base = Path('story-time/stories')
    src, dest = source/base/slug, site/base/slug
    manifest = base/(slug+'.json')
    require(not dest.exists() and not (site/manifest).exists(), 'Already published. Do not overwrite another production.')
    s = data(source/manifest)
    files = ['effects.js','score.py','questions.json','direction.json','voice.mp3','music.mp3','atmosphere.mp3']
    for name in s.get('extras',[]):
        require(re.fullmatch('[a-z][a-z0-9-]*',name), 'Bad cut-out name.')
        files.append('artwork/'+name+'.webp')
    for p in (src/'audio').glob('*'):
        require(re.fullmatch(r'[a-z0-9-]+\.(mp3|wav)',p.name), 'Only named audio files in audio/.')
        files.append('audio/'+p.name)
    for file in files:
        require((src/file).resolve().is_relative_to(src.resolve()) and (src/file).is_file(), 'Missing '+file)
        (dest/file).parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(src/file,dest/file)
    shutil.copyfile(source/manifest,site/manifest)
    register(site,slug)
    return [str(manifest),str(base/slug),CATALOG,'list.txt']


def change(site, args):
    src = read(site/QUEUE)
    groups = parse(src)
    making, waiting, published = groups.values()
    if args.job == 'list':
        return src, []
    if args.job == 'start' and not args.name:
        require(waiting, 'No waiting stories. Ask Kas which title to add.')
        book = identify(site, waiting[0][1])
    else:
        book = identify(site,args.name)
    slug = book['id']
    rows = [(g,r) for g in groups.values() for r in g if r[1]==slug]
    paths = [QUEUE]
    if args.job == 'add':
        require(not rows and not any(x['id']==slug for x in data(site/CATALOG)), 'Already queued, claimed or published.')
        require(book['band'] in ['eyfs','y1','y2','y3','y4'], 'Story Time supports Reception to Year 4.')
        waiting.append([book['title'],slug])
        message = 'queued '+slug
    else:
        require(rows, 'Kas has not queued this title.')
        group,row = rows[0]
        require(args.by, 'Specify --by ChatGPT or --by Antigravity.')
        if args.job == 'start':
            require(group is waiting,'Unavailable. '+' · '.join(row))
            waiting.remove(row)
            making.append(row+[args.by,datetime.date.today().isoformat()])
            message = args.by+' claimed '+slug
        else:
            require(group is making and row[2]==args.by, 'Only the named maker can release or publish this claim.')
            making.remove(row)
            if args.job == 'drop':
                waiting.insert(0,row[:2])
                message = args.by+' returned '+slug
            else:
                paths += deliver(site,args.source.resolve(),slug)
                published.append(row[:3])
                message = 'published '+slug
    result = src.split('## ')[0].rstrip()+'\n\n'
    result += '\n'.join('## '+h+'\n\n'+''.join('- '+' · '.join(r)+'\n' for r in rows) for h,rows in groups.items())
    parse(result)
    write(site/QUEUE,result)
    if args.job == 'publish':
        run(site,'node','tools/check-all.mjs')
    return message,paths


def live(args):
    # A normal push is the reservation. Re-read the winning version on simultaneous edits.
    for attempt in range(5):
        git(ROOT,'fetch','origin','main')
        with tempfile.TemporaryDirectory(prefix='story-time-') as tmp:
            site = Path(tmp)/'latest'
            git(ROOT,'worktree','add','--detach',str(site),'origin/main')
            try:
                message,paths = change(site,args)
                if not paths:
                    return message
                git(site,'add','--',*paths)
                git(site,'commit','-m','Story Time: '+message)
                try:
                    git(site,'push','origin','HEAD:refs/heads/main')
                    return message
                except ValueError as e:
                    if attempt==4 or not re.search(r'fetch first|non-fast-forward|cannot lock ref',str(e)):
                        raise
            finally:
                git(ROOT,'worktree','remove','--force',str(site))


def main():
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('job',choices=['list','add','start','drop','bake','check','publish'])
    a.add_argument('name',nargs='?')
    a.add_argument('--by',choices=['ChatGPT','Antigravity'])
    a.add_argument('--from',dest='source',type=Path,default=ROOT)
    args=a.parse_args()
    if args.job in ('bake','check'):
        slug=identify(ROOT,args.name)['id']
        if args.job=='bake':
            run(ROOT,sys.executable,'tools/story-audio.py',str(ROOT),str(ROOT/'story-time/stories'/slug))
            register(ROOT,slug)
        print(run(ROOT,'node','tools/check-story.mjs','story-time/stories/'+slug+'.json'))
    else:
        print(live(args))


if __name__=='__main__':
    try:
        main()
    except (ValueError,IndexError,OSError,KeyError) as e:
        sys.exit(str(e))
