// Local contract checks. Run with node science/living-things/check-reception.mjs
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const files=['ch-first-look.js','paper-art.js','field-art.js','fieldwork.js'];
const src=files.map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const {FirstLook,Fieldwork}=runInNewContext(src+'\n;({FirstLook,Fieldwork})');
assert.equal(FirstLook.STAGES.length,6);
const answers=(html)=>Array.from(html.matchAll(/data-part="([^"]+)"/g),m=>m[1]);
// Whole plants first, then occasional matching hues. Colour never answers the question.
for(let run=0; run<30; run++) {
  const job={answered:0,seen:['pot'],recent:[]};
  for(;job.answered<16;job.answered++) {
    const q=FirstLook.choose({step:Math.min(2,Math.floor(job.answered/2))},job);
    if(job.answered<5) assert.notEqual(q.kind,'bench');
    if(q.kind==='bench') assert.notEqual(job.recent.at(-1).kind,'bench');
    assert.doesNotMatch(q.line+' '+q.hint,/tap|red|yellow|purple|green/i);
    assert.ok(q.line.includes(q.target));
    job.recent.push(q);
    job.seen.push(q.id);
  }
  assert.ok(job.recent.some(q=>q.kind==='bench'));
}
let total=0;
for(const small of [true,false]) {
  for(let stage=2;stage<=6;stage++) {
    const state={count:0,steps:[0,0,0],met:[],positions:[]};
    const demo=Fieldwork.demo(stage,small);
    let finished=false;
    for(const step of [0,0,1,1,2,2,2,2,2,2,2,2,1,0]) {
      const {scenes,question:q}=Fieldwork.lesson({stage,step},state,small);
      if(!state.count) assert.equal(scenes[0].id,demo.id);
      for(const item of scenes) {
        assert.doesNotMatch(item.line,/\bTap Next/);
        if(item.key) assert.ok(item.line.includes(item.key)||item.key.startsWith('Try the '));
        if(item.model) {
          assert.ok(item.key || item.html.includes('data-do'));
          assert.match(item.model[item.actAt],/^I (choose|select|add) /);
        }
        if(!state.met.includes(item.id)) state.met.push(item.id);
        if(item.finish) finished=true;
      }
      assert.match(q.line,/^(Select |Which |Where )/);
      assert.ok(q.hint && !q.hint.startsWith('Tap '));
      const ids=answers(q.html);
      assert.ok(ids.length>=2&&ids.length<=3);
      assert.equal(new Set(ids).size,ids.length);
      assert.ok(ids.includes(q.target),q.line);
      for(const id of ids) if(id!==q.target) assert.ok(q.labels[id],id);
      const art=JSON.stringify([scenes,q]);
      for(const [,file] of art.matchAll(/living-things\/(art\/[a-zA-Z]+\.webp)/g))
        assert.ok(existsSync(new URL(file,import.meta.url)),file);
      if(stage===2) {
        if(!small) assert.doesNotMatch(art,/earthworm|ladybird|snail|butterfly/);
        if(q.line==='Select the animal.'||q.line==='Which one is an animal?') assert.equal(ids.filter(x=>Fieldwork.visitors(small).includes(x)).length,1);
      }
      state.last=q.target;
      state.steps[step]++;
      state.count++;
      state.positions.push(ids.indexOf(q.target));
      total++;
    }
    assert.ok(finished,FirstLook.STAGES[stage-1].name);
  }
}
console.log('Reception checks passed across '+total+' questions and their teaching turns.');
