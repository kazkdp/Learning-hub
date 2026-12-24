// Run with node science/living-things/check-reception.mjs
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const code=['ch-first-look.js','garden-journeys.js','garden-world.js'].map(read).join('\n');
const page=read('../living-things.html');
for(const file of ['ch-first-look.js','garden-journeys.js','garden-world.js']) assert.ok(page.includes(file));
const stages=['leaf-flower','garden-animals','bird-close','new-leaf','apple-branch','pond-shore'];
const calendar=/\b(?:days?|dates?|weekdays?|weeks?|months?|seasons?|monday|tuesday|wednesday|thursday|friday|saturday|sunday|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|spring|summer|autumn|winter)s?\b|\b\d{1,4}[.\/-]\d{1,2}(?:[.\/-]\d{1,4})?\b/i;
const words=text=>String(text).toLowerCase().replace(/[^a-z0-9 ]+/g,'').replace(/\s+/g,' ').trim();
const ids=html=>Array.from(html.matchAll(/data-part="([^"]+)"/g),m=>m[1]);
function language(line,where) {
  assert.ok(line,where+' missing line');
  assert.doesNotMatch(line,calendar,where+' calendar reference in '+line);
  assert.doesNotMatch(line,/\b(left|right|salty|freshwater|saltwater)\b/i,where+' '+line);
}
function art(html,where) {
  for(const [,path] of html.matchAll(/src="living-things\/(art\/[\w/-]+\.webp)"/g))
    assert.ok(existsSync(new URL(path,import.meta.url)),where+' missing '+path);
  for(const [,label] of html.matchAll(/aria-label="([^"]+)"/g)) language(label,where);
  assert.doesNotMatch(html,/src="[^"]*undefined/);
  // Ignore the layout, order, question and answer key. A shuffled picture
  // set still counts as the same set. Growth states share one set of layers.
  const files=Array.from(html.matchAll(/src="[^"]*\/([\w-]+)\.webp"/g),m=>m[1]);
  const growth=Array.from(html.matchAll(/class="vine (g\d+)"/g),m=>m[1]);
  return files.sort().join('/')+'|'+growth.sort().join('/');
}
function varied(items,where) {
  const types=new Set(items.map(q=>q.task));
  assert.ok(types.size>=4,where+' needs at least four question kinds');
  const prompts=new Map(),pictures=new Set(),wrong=new Set();
  for(const q of items) {
    for(const line of q.prompts) {
      const key=words(line);
      prompts.set(key,(prompts.get(key)||0)+1);
      assert.ok(prompts.get(key)<=2,where+' repeated wording '+line);
    }
    assert.ok(!pictures.has(q.set),where+' repeated picture set '+q.set);
    pictures.add(q.set);
    q.others.forEach(id=>wrong.add(id));
  }
  assert.ok(wrong.size>=3,where+' needs different distractors');
}

let turns=0;
for(const calm of [false,true]) {
  const {FirstLook,GardenWorld}=runInNewContext(code+';({FirstLook,GardenWorld})',{Feel:{calm:()=>calm}});
  assert.deepEqual(Array.from(FirstLook.STAGES,s=>s.id),stages);
  for(const [index,stageInfo] of FirstLook.STAGES.entries()) {
    const stage=index+1;
    for(const text of [stageInfo.name,stageInfo.line,stageInfo.skill,...stageInfo.steps.map(s=>s.note)])
      language(text,stageInfo.id);
    for(const all of stage===2?[true,false]:[true]) {
      const where=stageInfo.id+(all?'':' reduced animals');
      const beats=GardenWorld.story(stage,all);
      const first=beats.findIndex(beat=>beat.act);
      assert.ok(first>0 && first<beats.length-1,where+' needs a practical turn and its effect');
      const ms=beats.slice(0,first).reduce((sum,b)=>sum+b.ms,0);
      assert.ok(ms>=20000 && ms<=45000,where+' opening takes '+ms+'ms');
      for(const beat of beats) {
        language(beat.line,where);
        assert.equal(ids(beat.body).length,beat.act?1:0,where+' '+beat.line);
        assert.ok(existsSync(new URL('art/'+beat.bg+'.webp',import.meta.url))||
          existsSync(new URL('art/world/'+beat.bg+'.webp',import.meta.url)));
        art(beat.body,where);
        if(!all) assert.doesNotMatch(beat.body,/\/(walk|step|snail|butterfly|earthworm)\.webp/);
      }
      // Cross the rotation boundary and change ladder step as practice does.
      const recent=[];
      for(let count=0;count<20;count++) {
        const q=GardenWorld.question({stage,step:count%3},count,all);
        const parts=ids(q.html);
        const whereQ=where+' turn '+(count+1);
        assert.ok(parts.length>=2,whereQ);
        assert.equal(parts.length,new Set(parts).size,whereQ);
        const prompts=[q.line];
        const used=new Set();
        for(const [target,line,hint] of [[q.target,q.line,q.hint],...(q.order||[])]) {
          assert.ok(parts.includes(target)&&!used.has(target),whereQ+' missing '+target);
          used.add(target);
          if(used.size>1) prompts.push(line);
          language(line,whereQ);
          language(hint,whereQ);
          assert.doesNotMatch(line,/^(look closely|watch|tap)\b/i);
        }
        for(const text of [q.model,q.yes,q.shown,...parts.map(id=>q.labels[id])]) language(text,whereQ);
        if(!all) assert.doesNotMatch(q.html,/\/(walk|step|snail|butterfly|earthworm)\.webp/);
        if(q.done) art(q.done,whereQ);
        recent.push({task:q.task,prompts,set:art(q.html,whereQ),others:parts.filter(id=>id!==q.target)});
        if(recent.length>10) recent.shift();
        if(recent.length===10) varied(recent,whereQ);
        turns++;
      }
    }
  }
}
console.log('Reception passed. Six journeys, both motion settings, both animal settings and '+turns+' turns.');
