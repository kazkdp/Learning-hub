// Run with node science/living-things/check-reception.mjs
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const code=['ch-first-look.js','garden-journeys.js','garden-practice.js','garden-world.js'].map(read).join('\n');
const page=read('../living-things.html');
for(const file of ['ch-first-look.js','garden-journeys.js','garden-practice.js','garden-world.js']) assert.ok(page.includes(file));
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
  for(const [,path] of html.matchAll(/(?:src|href)="living-things\/(art\/[\w/-]+\.webp)"/g))
    assert.ok(existsSync(new URL(path,import.meta.url)),where+' missing '+path);
  for(const [,label] of html.matchAll(/aria-label="([^"]+)"/g)) language(label,where);
  assert.doesNotMatch(html,/src="[^"]*undefined/);
  // Ignore the layout, order, question and answer key. A shuffled picture
  // set still counts as the same set. Growth states share one set of layers.
  const files=Array.from(html.matchAll(/(?:src|href)="[^"]*\/([\w-]+)\.webp"/g),m=>m[1]);
  const growth=Array.from(html.matchAll(/class="vine (g\d+)"|data-growth="(s\d+)"/g),m=>m[1]||m[2]);
  growth.push(html.match(/missing-(wing|beak)/)?.[0]||"");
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

function checkQuestion(q,where,all) {
  const parts=ids(q.html),prompts=[],used=new Set();
  assert.ok(parts.length>=2,where);
  if(q.plan.step===0) assert.equal(parts.length,2,where+' two choices on first step');
  assert.equal(parts.length,new Set(parts).size,where+' duplicate choice');
  for(const [target,line,hint] of [[q.target,q.line,q.hint],...(q.order||[])]) {
    assert.ok(parts.includes(target)&&!used.has(target),where+' missing '+target);
    used.add(target);
    prompts.push(line);
    language(line,where);
    language(hint,where);
    assert.doesNotMatch(line,/^(look closely|watch|tap)\b/i);
  }
  for(const text of [q.model,q.yes,q.shown,...parts.map(id=>q.labels[id])]) language(text,where);
  if(!all) assert.doesNotMatch(q.html,/\/(walk|step|snail|butterfly|earthworm)\.webp/);
  if(q.done) art(q.done,where);
  if(q.task==='order') {
    assert.equal(used.size,parts.length);
    assert.notDeepEqual(parts,[...used],where+' already sorted');
  }
  if(q.line==='What came before the tiny pod?') assert.match(q.html,/reference.*?tiny\.webp/s);
  if(q.line.startsWith('Finish the drawing')) {
    assert.doesNotMatch(q.html,/peck\.webp/);
    assert.match(q.html,/clip-rule="evenodd"/);
  }
  const slot=parts.indexOf(q.target);
  return {id:q.id,task:q.task,prompts,set:art(q.html,where),others:parts.filter(id=>id!==q.target),
    slot:q.html.includes('mirrored')?parts.length-1-slot:slot};
}

// Fixed pseudo-random draws keep a failure reproducible.
const random=Object.create(Math);
let seed=491;
random.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
let turns=0;
for(const calm of [false,true]) {
  const {FirstLook,GardenWorld}=runInNewContext(code+';({FirstLook,GardenWorld})',{Feel:{calm:()=>calm},Math:random});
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
        assert.doesNotMatch(beat.line,/make their own food/i);
        assert.equal(ids(beat.body).length,beat.act?1:0,where+' '+beat.line);
        assert.ok(existsSync(new URL('art/'+beat.bg+'.webp',import.meta.url))||
          existsSync(new URL('art/world/'+beat.bg+'.webp',import.meta.url)));
        art(beat.body,where);
        if(!all) assert.doesNotMatch(beat.body,/\/(walk|step|snail|butterfly|earthworm)\.webp/);
      }
      if(stage===4) {
        assert.ok(ms<25000);
        assert.ok(!beats.slice(0,first).some(b=>/vine g[1-4]/.test(b.body)), 'Seed must wait for watering');
        assert.ok(beats.slice(first).some(b=>b.effect==='unroll'));
        GardenWorld.sunStory().forEach(b=>{language(b.line,where);art(b.body,where);});
      }
      const banks=[];
      for(let step=0;step<3;step++) {
        const plan={stage,step};
        const bank=GardenWorld.pack(plan,all,0);
        assert.ok(bank.length>=20,where+' needs enough questions for two sittings');
        assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
        if(step===1) assert.ok(bank.filter(q=>ids(q.html).length>2).length>=bank.length/2,where);
        if(step===2 && stage===4) assert.ok(bank.some(q=>q.html.includes('sun-seedling')));
        for(let layout=0;layout<12;layout++) {
          for(const q of GardenWorld.pack(plan,all,layout)) {
            checkQuestion(q,where+' '+q.id+' layout '+layout,all);
          }
        }
        banks.push(new Set(bank.map(q=>q.line)));
      }
      for(const [i,bank] of banks.entries()) {
        assert.ok([...bank].filter(line=>!banks[(i+1)%3].has(line)).length>=8,where+' steps too similar');
      }
      assert.ok(new Set(banks.flatMap(b=>[...b])).size>=20,where);
      // Try two full sittings at the same difficulty and a changing ladder.
      for(const mode of [0,1,2,'mixed']) {
        let state={};
        const history=[];
        for(let turn=0;turn<40;turn++) {
          const step=mode==='mixed'?turn%3:mode;
          const plan={stage,step};
          const q=GardenWorld.question(plan,state,all);
          const context=where+' step '+mode+' turn '+turn;
          const item=checkQuestion(q,context,all);
          // If a bank starts recycling before the previous sitting has
          // cleared, prove that a fresh legal choice was unavailable.
          const recent=history.slice(-19);
          const fresh=option=>!recent.some(r=>r.id===option.id);
          if(!fresh(item)) {
            const window=history.slice(-9);
            const unused=GardenWorld.pack(plan,all,q.layout).filter(fresh);
            for(const option of unused) {
              const test=[...window,checkQuestion(option,context,all)];
              const pictures=new Set(test.map(r=>r.set));
              const lines=test.flatMap(r=>r.prompts.map(words));
              if(pictures.size<test.length || lines.some(line=>lines.filter(x=>x===line).length>2)) continue;
              if(test.length===10 && (new Set(test.map(r=>r.task)).size<4 ||
                  new Set(test.flatMap(r=>r.others)).size<3)) continue;
              assert.fail(context+' recycled '+item.id+' while '+option.id+' was available');
            }
          }
          history.push(item);
          GardenWorld.remember(state,q,all);
          // A save contains only identifiers and the child's partial work.
          if(q.order?.length) {
            q.picked=[q.target];
            [q.target,q.line,q.hint]=q.order.shift();
            GardenWorld.remember(state,q,all);
          }
          state=JSON.parse(JSON.stringify(state));
          const restored=GardenWorld.question(plan,state,all);
          assert.equal(restored.html,q.html,context+' moved on reload');
          assert.equal(restored.target,q.target,context+' lost progress');
          assert.equal(restored.line,q.line,context+' changed prompt');
          GardenWorld.remember(state,restored,all,true);
          if(turn>=9) varied(history.slice(-10),context);
          if(turn%10===9) {
            const sitting=history.slice(-10);
            assert.ok(new Set(sitting.map(q=>q.slot)).size>1,context+' fixed answer position');
            if(turn>=19) {
              const previous=history.slice(-20,-10);
              assert.notDeepEqual(sitting.map(q=>q.id),previous.map(q=>q.id),context+' repeated sitting');
              assert.notDeepEqual(sitting.map(q=>q.slot),previous.map(q=>q.slot),context+' fixed positions');
            }
          }
          turns++;
        }
      }
    }
  }
}
console.log('Reception passed. Six journeys, both motion settings, both animal settings and '+turns+' saved turns.');
