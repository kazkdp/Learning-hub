// Check the live recipe, its Library evidence, and the actual data used by the player.
import {readFileSync, statSync, readdirSync} from 'node:fs'
import {basename} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const root = 'story-time/stories'
const text = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n')
const json = path => JSON.parse(text(path))
function digest(paths) {
  const h = createHash('sha256')
  for (const p of paths) h.update(/\.(json|py)$/.test(p) ? text(p) : readFileSync(p))
  return h.digest('hex')
}
function check(path) {
  const s = json(path), id = s.id
  assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/)
  assert.equal(basename(path), id+'.json')
  const dir = root+'/'+id+'/', source = 'books/'+id+'/'
  const book = json(source+'book.json')
  assert(s.book===id && book.id===id && s.title===book.title && s.band===book.band, 'Check Library identity and band')
  assert(['eyfs','y1','y2','y3','y4'].includes(s.band),'Outside Story Time range')
  assert(Number.isInteger(s.version) && s.version>=1 && s.speed>=.8 && s.speed<=1.1)
  assert(s.scenes.length===book.pages.length && s.scenes.length>0,'Include every page')
  let end = 0
  for (const [i,scene] of s.scenes.entries()) {
    assert(scene.page===book.pages[i].page && scene.page===i+1)
    assert(scene.start>=end-.001 && scene.duration>0 && scene.scale>0,'Invalid scene time')
    end=scene.start+scene.duration
    assert(scene.camera.length && scene.camera.every(c=>c.length===4 && c.every(Number.isFinite) && c[3]>0),'Invalid frame')
  }
  assert(Math.abs(s.total-end-s.tail)<.01,'Incorrect duration')
  assert.equal(s.sourceHash,digest([source+'book.json',...book.pages.flatMap(p=>[source+p.audio,source+p.image])]),'Library has changed. Check timings and rebake.')
  assert.equal(s.recipeHash,digest(['direction.json','score.py','questions.json'].map(f=>dir+f)),'Recipe changed. Rebake.')
  for (const name of ['voice','atmosphere','music']) assert(statSync(dir+name+'.mp3').size>1024,'Empty soundtrack')
  for(const name of s.extras||[]){
    assert.match(name,/^[a-z][a-z0-9-]*$/)
    assert(statSync(dir+'artwork/'+name+'.webp').size>0)
  }
  execFileSync(process.execPath,['--check',dir+'effects.js'])
  assert(text(dir+'effects.js').includes("artwork['"+id+"']"),'Incorrect effect registration')
  assert.equal(s.questions.length,10)
  assert.deepEqual(s.questions,json(dir+'questions.json'))
  const seen = new Set(), parts=['beginning','middle','end']
  let last=0
  for(const q of s.questions){
    assert(q.id && !seen.has(q.id), 'Missing or duplicate question ID')
    seen.add(q.id)
    assert(parts.indexOf(q.part)>=last,'Check story order')
    last=parts.indexOf(q.part)
    assert(['who','what','when','where','why','feelings','sequence','evidence'].includes(q.type))
    assert(q.q && q.reply && q.hint && q.a.length===3 && [0,1,2].includes(q.right),q.id+' missing question, answers or feedback')
    assert(q.a.every(a=>typeof a==='string' && a.trim()) && new Set(q.a.map(a=>a.trim().toLowerCase())).size===3,q.id+' ambiguous options')
    const [lo,hi]=q.clip, sc=s.scenes[q.page-1]
    assert(sc && Number.isInteger(lo) && Number.isInteger(hi) && lo>=0 && hi>=lo && hi<book.pages[q.page-1].words.length,q.id+' invalid replay')
    if(q.window)assert(q.window.length===2 && q.window[0]>=0 && q.window[1]>q.window[0] && q.window[1]<=sc.duration,q.id+' invalid replay times')
    if(q.poster)assert(book.pages[q.poster-1])
    if(q.recorded){
      assert.equal(json(source+'talk.json').questions[0].ask,q.q,'Recorded prompt mismatch')
      assert(statSync(source+'talk-1.mp3').size>0)
    }
    for(const [line,max] of [[q.q,15],[q.reply,15],[q.hint,15],...q.a.map(a=>[a,7])]){
      if(line.trim().split(/\s+/).length>max)console.log('warning: '+id+' '+q.id+' long line: '+line)
    }
  }
  assert.deepEqual([...new Set(s.questions.map(q=>q.part))],parts)
  const {title,band,poster,total,speed,version}=s
  return {id,title,band,poster,total,speed,version,image:source+book.pages[poster[0]-1].image}
}
const files=process.argv.slice(2)
if(!files.length)files.push(...readdirSync(root).filter(x=>x.endsWith('.json')).map(x=>root+'/'+x))
try{
  const catalog=json('story-time/catalog.json')
  const list=text('list.txt').split('\n').filter(l=>l.startsWith('Story Time |'))
  assert(catalog.length && new Set(catalog.map(b=>b.id)).size===catalog.length,'Empty or duplicated shelf')
  assert.deepEqual(list,catalog.map(b=>'Story Time | Paper theatre | '+b.title+' | story-time/story.html?s='+b.id+' | books/'+b.id+'/cover.webp'))
  assert.deepEqual(catalog.map(b=>b.id).sort(),readdirSync(root).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).sort())
  for(const path of files){
    console.log('== '+path)
    const row=check(path)
    assert.deepEqual(catalog.find(b=>b.id===row.id),row,'Inconsistent shelf metadata for '+row.id)
  }
}catch(e){console.error('PROBLEM: '+e.message);process.exitCode=1}
