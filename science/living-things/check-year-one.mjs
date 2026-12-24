// Run with node science/living-things/check-year-one.mjs.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import Route from '../../kit/route.js';

const files=['ch-first-look','ch-plants','ch-animals','field-art','workshop','year-one'];
const source=files.map(file=>readFileSync(new URL(file+'.js',import.meta.url),'utf8')).join('\n');
const ids=new Set();
const route=Route.create({app:'science/living-things.html',order:['first-look','plants','animals'],parked:'y7'});
let total=0;
const assets=new Set();
for(const quiet of [false,true]) {
  const {FirstLook,Plants,Animals,YearOne}=runInNewContext(source+';({FirstLook,Plants,Animals,YearOne})',{Kit:{setting:()=>quiet}});
  const chapters={'first-look':FirstLook,plants:Plants,animals:Animals};
  const refs=[...Plants.STAGES,...Animals.STAGES].map(s=>s.ref);
  assert.equal(refs.join(' '),'7 8 9 10 11 11b 12 13 14 15 15b 16 17 18');
  const settings={};
  assert.equal(route.next(chapters,settings).ch,'first-look');
  settings[route.keyOf('first-look')]={sid:'pond-shore',expert:true};
  assert.equal(route.next(chapters,settings).ch,'plants');
  settings[route.SETTING]={last:'plants',from:0};
  settings[route.keyOf('plants')]={sid:'roots-stems',level:4};
  assert.equal(route.next(chapters,settings).ch,'animals');
  settings[route.SETTING]={topic:'plants',topicYear:1};
  assert.equal(route.next(chapters,settings).stage,3);
  assert.equal(route.openStages(chapters,settings,'plants'),7);
  assert.equal(route.next(chapters,settings,ch=>ch!=='plants').ch,'animals');
  for(const chapter of [Plants,Animals]) {
    for(const [index,stage] of chapter.STAGES.entries()) {
      const {ref,id}=stage;
      if(!quiet) { assert(!ids.has(id));ids.add(id); }
      assert.equal(stage.band,'y1');
      const demo=YearOne.demo(ref);
      const state={steps:[0,0,0],count:0,positions:[],met:[]};
      const modes=new Set();
      const check=html=>{
        assert.doesNotMatch(html,/undefined|NaN|journal|print/i);
        if(quiet) assert(!html.includes('snake.webp'));
        for(const [,path] of html.matchAll(/src="living-things\/(.*?)"/g)) assets.add(path);
      };
      check(YearOne.cover(ref));
      check(demo.html);
      for(const step of [0,0,1,1,...Array(12).fill(2),0,1,0,1,0,1]) {
        const plan={stage:index+1,step};
        const {scenes,question:q}=YearOne.lesson(ref,plan,state);
        if(!state.count) assert.equal(scenes[0].id,demo.id);
        for(const item of scenes) {
          check(item.html);
          assert(!state.met.includes(item.id));
          if(item.model) {
            assert(item.html.includes('data-do'));
            assert(item.model[item.actAt].startsWith('I '));
            assert(item.result);
          }
          state.met.push(item.id);
        }
        const parts=Array.from(q.html.matchAll(/data-part="([^"]+)"/g),m=>m[1]);
        assert(parts.length>=2 && parts.length<=3);
        assert.equal(new Set(parts).size,parts.length);
        assert(parts.includes(q.target),q.line+' '+q.target);
        assert(parts.every(k=>q.labels[k]));
        // Questions about a group need exactly one member of that group.
        if(parts.includes('frog')&&parts.includes('newt')) assert.doesNotMatch(q.line,/amphibian/i);
        if(parts.includes('lizard')&&parts.includes('snake')) assert.doesNotMatch(q.line,/reptile/i);
        if(q.html.includes(' loose')) assert(q.html.includes(' dock'));
        assert(!q.done.includes('data-part='));
        check(q.html);check(q.done);
        assert(q.line&&q.hint&&q.shown&&q.yes);
        assert.doesNotMatch([q.line,q.hint,q.shown,q.yes].join(' '),/undefined|\btap\b|journal/i);
        modes.add(q.html.includes(' loose')?'build':q.html.includes('carry')?'place':q.html.includes(' mark')?'trace':'identify');
        state.positions.push(parts.indexOf(q.target));
        state.count++;state.steps[step]++;total++;
      }
      assert(modes.size>=2,ref+' needs more than one interaction');
      if(['12','18'].includes(ref)) assert(state.met.includes('finish'));
    }
  }
}
for(const path of assets) assert(existsSync(new URL(path,import.meta.url)),path);
console.log(ids.size+' lessons, '+total+' turns, '+assets.size+' illustrations, both reptile settings and topic routing passed.');
