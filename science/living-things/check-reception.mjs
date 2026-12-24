// Local contract checks. Run with node science/living-things/check-reception.mjs
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const files=['ch-first-look.js','paper-art.js','field-art.js','fieldwork.js'];
const src=files.map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const {FirstLook,Fieldwork}=runInNewContext(src+'\n;({FirstLook,Fieldwork})');
assert.equal(FirstLook.STAGES.length,6);
const answers=(html)=>Array.from(html.matchAll(/data-part="([^"]+)"/g),m=>m[1]);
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
        assert.match(item.line,/\bTap /);
        if(item.key) assert.ok(item.line.includes(item.key));
        if(item.model) {
          assert.ok(item.key || item.html.includes('data-do'));
          assert.ok(item.model.some(word=>word.startsWith('I tap')));
        }
        if(!state.met.includes(item.id)) state.met.push(item.id);
        if(item.finish) finished=true;
      }
      assert.match(q.line,/^Tap /);
      assert.match(q.hint,/\bTap /);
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
        if(q.line==='Tap the animal.') assert.equal(ids.filter(x=>Fieldwork.visitors(small).includes(x)).length,1);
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
