// Plays lessons with a real mouse, the way a child does, and says in words what is wrong.
//   node science/living-things/check-play.mjs leaf-flower apple-branch        all questions and Ollie's turn
//   --with-goes adds the practice sheet during a mouse run.
//   options: --questions or --ollie (only that part), --phone (390 x 844)
//   --goes plays nothing. It makes one sheet with a picture of every practice go as he first sees it.
// --reminder --no-film with GO=turn waits for help on the first unmarked
// choice in the animal lessons instead of supplying that answer by mouse.
// Needs Playwright. Every question starts on a fresh page, so one can't disturb the next.
// Scene lessons produce one movement sheet unless --no-film is set.
// Older board lessons make two small sheets:
//   <id>-questions.jpg  the picture after every right answer
//   <id>-ollie.jpg      Ollie's turn and the arrivals, in order
// Each question's picture is also saved full size (<question id>.jpg), to zoom in on one that looks wrong.
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2), flag = name => args.includes('--' + name);
const ids = args.filter(a => !a.startsWith('--'));
const size = flag('phone') ? { width: 390, height: 844 } : { width: 1366, height: 650 };
const out = join(tmpdir(), 'living-things');
await mkdir(out, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    if (path.includes('..')) throw Error(path);
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const page0 = 'http://127.0.0.1:' + server.address().port + '/science/living-things.html';
const browser = await chromium.launch(!existsSync(chromium.executablePath()) && existsSync('/usr/bin/chromium')
  ? { executablePath:'/usr/bin/chromium',args:['--disable-gpu'] } : {});
let bad = 0;

async function open(id, faults) {
  const context = await browser.newContext({ viewport: size });
  const page = await context.newPage();
  page.on('pageerror', e => faults.push('error: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) faults.push('missing file: ' + r.url().split('/science/')[1]); });
  await page.goto(page0 + '?ch=first-look');
  const at = await page.evaluate(id => {
    const chapters = { 'first-look': FirstLook, plants: Plants, animals: Animals, habitats: Habitats };
    for (const [ch, { STAGES }] of Object.entries(chapters)) {
      const i = STAGES.findIndex(s => s.id === id);
      if (i < 0) continue;
      const year = { eyfs: 0, y1: 1 }[STAGES[i].band] ?? Number(STAGES[i].band.slice(1));
      Kit.setting('program:science/living-things.html', { topic: ch, topicYear: year });
      Kit.setting('voice', false); Kit.setting('sounds', false);
      return { ch, move: i + 1, scene:!!LivingScene.lessons[id], built: !!(LivingScene.lessons[id] || Lessons.board[id]) };
    }
  }, id);
  if (!at?.built) throw Error(id + (at ? ' is not built yet' : ' is not a lesson'));
  await page.goto(page0 + '?ch=' + at.ch + '&move=' + at.move);
  await page.waitForFunction(() => window.LivingThingsGame?.board);
  await page.waitForTimeout(500);
  if (flag('goes') && ['tree-names','tree-year','roots-stems','mammals','animal-parts','two-diets'].includes(id)) {
    await page.waitForFunction(()=>document.querySelector('.scene-cover')?.width>300);
    const cover = await page.evaluate(([key,move])=>{
      const chapter=['mammals','animal-parts','two-diets'].includes(key)?Animals:Plants;
      const stage=chapter.STAGES[move-1],title=LivingScene.lessons[key].title;
      return stage.id===key && stage.name===title && document.getElementById('line').textContent===title &&
        document.getElementById('stageLine').textContent.includes(title);
    },[id,at.move]);
    if(!cover)faults.push('Cover, chapter and stage title disagree');
    await page.screenshot({path:join(out,id+'-cover.jpg')});
  }
  return { page, scene:at.scene, close: () => context.close() };
}

// Several jobs at a time, because each one mostly waits for a movement to end.
async function pool(jobs, n = 4) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (next < jobs.length) { const i = next++; results[i] = await jobs[i](); }
  }));
  return results;
}

async function sheet(name, shots, columns) {
  if (!shots.length) return;
  const page = await browser.newPage({ viewport: { width: columns * 330 + 10, height: 400 } });
  await page.setContent('<style>body{margin:5px;display:flex;flex-wrap:wrap;gap:6px;font:13px sans-serif}figure{margin:0;width:324px}img{width:100%;display:block}</style>' +
    shots.map(s => '<figure><img src="data:image/jpeg;base64,' + s.image.toString('base64') + '">' + s.label + '</figure>').join(''));
  await writeFile(join(out, name), await page.screenshot({ fullPage: true, type: 'jpeg', quality: 78 }));
  await page.close();
  console.log('   sheet: ' + join(out, name));
}

async function question(id, n, part = 0) {
  const faults = [];
  let more = false;
  const { page, close } = await open(id, faults);
  const info = await page.evaluate(([id, n]) => {
    const lesson = Lessons.board[id], { board } = LivingThingsGame, q = { ...Lessons.questions[id][n] };
    board.stop(); board.lesson = lesson;
    window.__right = null;
    q.record = right => { window.__right = right; }; q.save = () => {};
    board.question(q, { done() {}, again() {} });
    return { id: q.id, kind: q.kind, ask: q.ask, tip: q.tip, byPlace: q.byPlace, yes: q.yes, put: q.put, tray: q.tray,
      right: q.right, tap: q.tap && Object.keys(q.tap), open: q.open && Object.keys(q.open), spots: Object.keys(q.spots || {}) };
  }, [id, n]);
  // The board only listens once it has asked its question.
  await page.waitForFunction(ask => document.body.innerText.replace(/\s/g, '').includes(ask), info.ask.replace(/[*\s]/g, ''), { timeout: 15000 })
    .catch(() => faults.push('the question is never asked'));
  await page.waitForTimeout(1500);
  const strip = () => page.evaluate(() => [...document.querySelectorAll('[class*=strip]')].map(e => e.innerText).join(' ').replace(/\s+/g, ' '));
  const free = () => page.waitForFunction(() => !document.querySelector('.held') &&
    document.querySelector('.targets')?.getAttribute('aria-busy') !== 'true', null, { timeout: 25000 }).catch(() => faults.push('the board stays busy'));
  async function press(selector, what) {
    const at = await page.locator(selector).first().evaluate(el => {
      const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, off: el.disabled, seen: !!top && (el === top || el.contains(top) || top.contains(el)) };
    }, null, { timeout: 3000 }).catch(() => null);
    if (!at) return faults.push(what + ' is not there');
    if (at.off) return faults.push(what + ' can not be used');
    if (!at.seen) faults.push(what + ' is covered or off the screen');
    await page.mouse.click(at.x, at.y);
  }
  const thing = t => press('#actions [data-thing="' + t + '"]', t);
  const place = s => press('.targets [data-choice="' + s + '"]', 'the place ' + s);
  const plain = s => String(s || '').replaceAll('*', '').replace(/\s+/g, ' ');
  async function clue(name, t, s) {
    const want = info.byPlace?.[s] || (typeof info.tip === 'string' ? info.tip : info.tip[t] || info.tip.all);
    let heard = '';
    for (let i = 0; i < 25 && !heard.includes(plain(want)); i++) { if (i) await page.waitForTimeout(200); heard = await strip(); }
    if (!heard.includes(plain(want))) faults.push('wrong ' + name + ': expected "' + plain(want) + '" but got "' + heard.trim() + '"');
  }
  if (info.open) {
    for (const h of info.open) {
      await press('[data-handle="' + h + '"]', 'the tab ' + h);
      await page.waitForTimeout(2800);
      if (await page.evaluate(() => window.__right !== null)) break;
    }
  } else if (info.tap) {
    for (const t of info.tap.filter(t => t !== info.right).slice(0, 3)) { await place(t); await page.waitForTimeout(800); await clue(t, t); }
    await page.waitForTimeout(900);
    await place(info.right);
  } else {
    const many = info.spots.length > 1;
    const tries = info.tray.filter(t => !(t in info.put)).map(t => [t, info.spots[0]]);
    if (many) for (const [t, s] of Object.entries(info.put)) for (const other of info.spots) if (other !== s && s !== '*') tries.push([t, other]);
    // One wrong try with every thing, and every wrong place once.
    const done = new Set(), pick = tries.filter(([t, s]) => { const fresh = !done.has(t) || !done.has('@' + s); done.add(t).add('@' + s); return fresh; });
    // After four mistakes the paper hand does it for him, so three at a time; the rest on a new page.
    more = pick.length > 3 * part + 3;
    for (const [t, s] of pick.slice(3 * part, 3 * part + 3)) {
      await thing(t);
      if (many) { await page.waitForTimeout(120); await place(s); }
      await page.waitForTimeout(1300); await free(); await clue(t + ' at ' + s, t, s); await page.waitForTimeout(900);
    }
    if (!part) for (const [t, s] of Object.entries(info.put)) {
      const one = await page.locator('.targets [data-choice]:not(:disabled)').count() === 1;
      await thing(t);
      if (!one) { await page.waitForTimeout(120); await place(s === '*' ? info.spots[0] : s); }
      await page.waitForTimeout(900); await free();
    }
  }
  if (part) await close();
  if (more) faults.push(...(await question(id, n, part + 1)).faults);
  if (part) return { faults };
  await page.waitForFunction(() => window.__right !== null, null, { timeout: 30000 }).catch(() => faults.push('it never ends'));
  await page.waitForFunction(yes => document.body.innerText.replace(/\s+/g, ' ').includes(yes), plain(info.yes), { timeout: 15000 })
    .catch(() => faults.push('he never hears "' + plain(info.yes) + '"'));
  await page.waitForTimeout(700);
  // Cards in a row must stand beside each other and inside the picture.
  if (info.kind === 'order') faults.push(...await page.evaluate(cards => {
    const frame = LivingThingsGame.board.world.frame.getBoundingClientRect(), problems = [];
    const row = [...document.querySelectorAll('.is-full img, [data-piece^="row"], [data-piece^="link"]')].map(e => {
      const r = e.getBoundingClientRect(), k = e.naturalWidth ? Math.min(r.width / e.naturalWidth, r.height / e.naturalHeight) : 0;
      const w = getComputedStyle(e).objectFit === 'contain' && k ? e.naturalWidth * k : r.width, x = r.x + r.width / 2;
      return [x - w / 2, x + w / 2];
    }).sort((a, b) => a[0] - b[0]);
    if (row.length < cards) problems.push('only ' + row.length + ' of ' + cards + ' cards are in the row');
    row.forEach(([a, b], i) => {
      if (a < frame.left - 4 || b > frame.right + 4) problems.push('card ' + (i + 1) + ' is cut off');
      if (i && a < row[i - 1][1] - 8) problems.push('cards ' + i + ' and ' + (i + 1) + ' overlap');
    });
    return problems;
  }, Object.keys(info.put).length));
  const frame = await page.evaluate(() => { const r = LivingThingsGame.board.world.frame.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const image = await page.screenshot({ clip: frame, type: 'jpeg', quality: 80 });
  await writeFile(join(out, info.id + '.jpg'), image);
  await close();
  return { label: info.id, image, faults, text: info.id + ' (' + info.kind + ')' };
}

async function ollie(id, step) {
  const faults = [], shots = [];
  const { page, close } = await open(id, faults);
  // Shown directly: Start would open another lesson when this one still waits for an earlier chapter.
  await page.evaluate(([id, step]) => {
    const { board } = LivingThingsGame, lesson = Lessons.board[id];
    board.show(lesson, { demo: step ? lesson.arrive[step] : lesson.show, yours() {} });
  }, [id, step]);
  const start = Date.now();
  while (Date.now() - start < 130000 && !await page.locator('.turn.is-offer').count()) {
    await page.waitForTimeout(step ? 2300 : 3600);
    shots.push({ label: (step ? 'step ' + step + ', ' : '') + Math.round((Date.now() - start) / 1000) + ' s', image: await page.screenshot({ type: 'jpeg', quality: 72 }) });
  }
  const seconds = Math.round((Date.now() - start) / 1000);
  if (seconds > 125) faults.push('Ollie never finishes');
  await close();
  return { shots: shots.slice(0, -1), faults, text: (step ? 'arrival, step ' + step : "Ollie's turn") + ' (' + seconds + ' s)' };
}

// Scene lessons use real pointer gestures on the visible pieces, including the
// unmarked turn. Keep the few new movements together on one contact sheet.
async function sceneLesson(id,probe,errors) {
  const shots = [],practice=[];
  const { page, close } = probe;
  page.setDefaultTimeout(12000);
  const wait = ms => page.waitForTimeout(ms);
  const speed = n => page.evaluate(n => { LivingThingsGame.scene.speed = n; },n);
  const item = name => '[data-item="'+name+'"]';
  const slot = i => '.photo-slot[data-index="'+i+'"]';
  const tag = n => '[data-part="'+n+'"]';
  async function centre(sel) {
    if (sel === "#stripBtn") await page.locator(sel).click({trial:true});
    const el = page.locator(sel).filter({visible:true}).first();
    await el.waitFor({state:'visible'});
    return el.evaluate(e => {
      const r = e.getBoundingClientRect(), x = r.x+r.width/2, y = r.y+r.height/2;
      const top = document.elementFromPoint(x,y);
      // On a phone the ladybird, her tag and her stops overlap. A press goes to the nearest vein, not to the button on top.
      const stops = e.dataset.walk && top?.closest('.joint');
      if (e.disabled || !(e.contains(top) || top?.contains(e) || stops)) throw Error(e.getAttribute('aria-label')+' is covered, disabled or off screen');
      return {x,y};
    });
  }
  async function press(sel) {
    const a = await centre(sel); await page.mouse.click(a.x,a.y);
  }
  async function put(name,sel,drag=false) {
    if (!drag) { await press(item(name)); await press(sel); return; }
    const a = await centre(item(name)), b = await centre(sel);
    await page.mouse.move(a.x,a.y); await page.mouse.down();
    await page.mouse.move(b.x,b.y,{steps:10}); await page.mouse.up();
  }
  async function still(label,sel) {
    if (flag("no-film") && !flag("movement")) return;
    const clip = await page.locator(sel).boundingBox();
    shots.push({label,image:await page.screenshot({clip,type:'jpeg',quality:90})});
  }
  // Sample the actual scene clock so rendering a sheet never drives a pose.
  async function frames(name,seconds,action,waitForHome=false){
    if(flag('no-film'))return action();
    await page.evaluate(([duration,home])=>{
      const {w}=LivingThingsGame.scene,canvas=document.querySelector('.paper-scene canvas');
      const small=document.createElement('canvas');small.width=648;
      small.height=Math.round(small.width*canvas.height/canvas.width);
      const g=small.getContext('2d'),images=window.captured=[];
      let start;
      function take(){
        if(start===undefined&&(!home||w.S.cast.some(a=>a.name===home)))start=w.clock;
        if(w.clock-start>=duration*images.length/7){
          g.drawImage(canvas,0,0,small.width,small.height);
          images.push(small.toDataURL('image/jpeg',.9).split(',')[1]);
        }
        if(images.length<8)requestAnimationFrame(take);
      }
      take();
    },[seconds,waitForHome?name:null]);
    await action();
    await page.waitForFunction(()=>captured.length===8);
    const images=await page.evaluate(()=>captured);
    await sheet(id+'-'+name+'.jpg',images.map((im,i)=>({image:Buffer.from(im,'base64'),label:name+' '+(i+1)})),4);
  }
  async function water() {
    await page.locator('[data-tool="water"]').waitFor();
    await wait(330); await put('watering can','.scene-target');
  }
  async function ordered(names) {
    for (const [i,name] of names.entries()) {
      await put(name,slot(i),i%2 === 0);
      await page.locator(slot(i)+' canvas').waitFor();
      await wait(800);
    }
  }
  async function run(text,fn) {
    try { await fn(); }
    catch (e) {
      const line = await page.locator('#line').textContent();
      errors.push('At “'+line+'” '+e.message.split('\n').slice(0,3).join(' '));
      await page.mouse.up();
    }
    report({ text, faults:errors.splice(0) });
  }
  const scene = '.paper-scene';
  const pull = name => '[data-pull="'+name+'"]';
  const walk = name => '[data-walk="'+name+'"]';
  async function drag(sel,dx,dy,steps=16) {
    const a = await centre(sel);
    await page.mouse.move(a.x,a.y); await page.mouse.down();
    await page.mouse.move(a.x+dx,a.y+dy,{steps}); await page.mouse.up();
  }
  async function walkTo(name) {
    const target = await page.locator(walk(name)).first().elementHandle();
    await press(walk(name));
    await page.waitForFunction(el=>!el.isConnected,target);
  }
  async function hang(names) {
    for (const name of names) {
      await put(name,tag(name),true);
      await page.locator(tag(name)+'.filled').waitFor();
      await wait(900);
    }
  }
  const moving = n=>'[data-move="'+n+'"]';
  async function settleCard(name){
    await page.locator(item(name)).waitFor({state:'hidden'});
    await page.waitForFunction(()=>document.querySelectorAll('.scene-home:not([hidden])').length===
      document.querySelectorAll('.scene-thing:not([hidden])').length);
    // The remaining cards move to their new homes on the scene clock.
    const now=await page.evaluate(()=>LivingThingsGame.scene.w.clock);
    await page.waitForFunction(end=>LivingThingsGame.scene.w.clock>end,now+.85);
  }
  async function visitorTurn(){
    for(const sky of ['Sun','Moon']){
      await put('berries',tag('right'),true);await settleCard('berries');
      await put('worm',tag('left'),true);await settleCard('worm');
      await page.locator(pull(sky)).waitFor();
      await still(sky+' • full dishes',scene);
      const a=await centre(pull(sky)),scale=await page.evaluate(()=>LivingThingsGame.scene.w.cam.s);
      await page.mouse.move(a.x,a.y);await page.mouse.down();
      await page.mouse.move(a.x+229*scale,a.y-35*scale,{steps:14});
      await still(sky+' • shade',scene);
      await page.mouse.move(a.x+440*scale,a.y,{steps:12});await page.mouse.up();
      const guess=sky==='Sun'?'rabbit':'heron';
      await page.locator(item(guess)).waitFor();
      await still('Who came?',scene);await press(item(guess));
      await page.waitForFunction(()=>LivingThingsGame.scene.w.S.photos[1]?.b>=214);
      await still('Guess and photos',scene);
      if(await page.evaluate(n=>LivingThingsGame.scene.w.S.choice!==n||
        LivingThingsGame.scene.w.S.photos[0].name!==(n==='rabbit'?'robinBerry':'badgerBerry'),guess))
        errors.push('Prediction did not lead to the two photos');
    }
    await page.locator(tag('omnivore')).waitFor();await wait(760);
    await hang(['herbivore','omnivore']);
  }
  async function picnicTurn(){
    const foods=['carrot','salad','peas','tomato'];
    for(const [i,n] of foods.entries()){
      await page.locator(pull(n)).waitFor();
      await wait(700);
      const scale=await page.evaluate(()=>LivingThingsGame.scene.w.cam.s);
      if(!i&&flag('movement')){
        await page.setViewportSize({width:768,height:1024});await wait(700);
        await page.screenshot({path:join(out,'picnic-upright.jpg')});
        await page.setViewportSize(size);await wait(700);
      }
      const a=await centre(pull(n)),[dx,dy]=[[0,-139],[76,0],[180,0],[0,71]][i];
      if(!i)await still('In the soil',scene);
      await page.mouse.move(a.x,a.y);await page.mouse.down();
      for(const k of [.5,1]){
        await page.mouse.move(a.x+dx*k*scale,a.y+dy*k*scale,{steps:9});
        if(k===.5)await still(n,scene);
      }
      await page.mouse.up();
      if(i===2){await wait(425);await still('Peas rolling out',scene);}
      if(i===3)await drag(pull('tomatoInside'),112*scale,0);
      await page.locator(item(n)).waitFor();
      if(!i||i===3)await still(i?'Seeds inside':'Pulled up',scene);
      await put(n,tag(['root','leaf','seed','fruit'][i]),true);
      await page.locator(item(n)).waitFor({state:'detached'});
    }
  }
  async function dinnerTurn(){
    async function feed(name){
      await page.locator(item(name)).waitFor();await wait(200);
      await put(name,tag('stone'),true);
    }
    async function frame(label,i,key,value){
      if(flag('no-film')&&!flag('movement'))return;
      await page.waitForFunction(([i,key,value])=>{
        const scene=LivingThingsGame.scene,v=scene.w.S.cast[i][key];
        if(typeof value==='string'?v===value:v!=null&&v>=value){scene.speed=0;return true;}
      },[i,key,value]);
      await still(label,scene);await speed(2);
    }
    await speed(2);
    await still('1   Rabbit waiting',scene);await feed('grass');
    await frame('2   Nibbling',0,'lower',.95);
    await page.locator(item('grass')).waitFor({state:'detached'});
    await feed('grass');await frame('3   Munching',1,'lower',.96);
    await page.locator(item('fish')).waitFor();
    if(flag('movement')){
      await page.setViewportSize({width:768,height:1024});await wait(550);
      await page.screenshot({path:join(out,id+'-turn-768.jpg')});
      await page.setViewportSize(size);await wait(550);
    }
    await feed('fish');await frame('4   Reaching',3,'pose','over');
    await frame('5   Taking the fish',3,'carry',0);
    await frame('6   Swallowing',3,'gulp',.5);
    await feed('carrot');await frame('7   Blink',2,'shut',.88);
    await feed('fish');await frame('8   Eating',2,'lower',.96);
    await page.locator(tag('herbivore')).waitFor();await wait(470);
    await hang(['carnivore','herbivore']);
  }
  async function drawerTurn(){
    const pairs=[['goldfish','fish'],['frog','amphibian'],['sand-lizard','reptile'],['duck','bird'],['cat','mammal']];
    for(const [i,[n,group]] of pairs.entries()){
      await page.locator('[data-look]').waitFor();
      await speed(1);
      if(!i)await tablet('turn');
      await pullTo('[data-look]',-160,91);
      if(!i)await still('1   Scales under the glass',scene);
      await page.locator(tag(group)).waitFor();
      await put(n,tag(group),i%2===0);
      if(!i){
        await wait(360);await still('2   Card over the lip',scene);
        await wait(932);await still('3   Standing in the drawer',scene);
        await wait(770);await still('4   Closing',scene);
      }
      await speed(3);
    }
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.drawers[3]>.4);
    await speed(1);await still('5   Bird drawer opening',scene);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.cards.length===2);
    await wait(580);await still('6   Out onto the table',scene);
    await speed(2);
    await page.locator('[data-look]').waitFor();await speed(1);
    await still('7   Both have legs',scene);
    await pullTo('[data-look]',-127,97);await wait(820);
    await pullTo('[data-look]',121,97);await wait(220);await still('8   Fur',scene);await speed(3);
  }
  async function barnTurn(){
    await speed(1);
    await page.locator(pull('wind')).waitFor();
    await still('1   Cold wind',scene);
    const a=await centre(pull('wind')),b=await stagePoint(254,-36);
    await page.mouse.move(a.x,a.y);await page.mouse.down();
    await page.mouse.move((a.x+b.x)/2,b.y,{steps:8});await still('2   Fur rising',scene);
    await page.mouse.move(b.x,b.y,{steps:8});await page.mouse.up();
    for(const [i,n] of ['kitten','calf','duckling'].entries()){
      await page.locator(item(n)).waitFor();
      if(!i)await still('3   Warm cat',scene);
      await put(n,tag(['cat','cow','duck'][i]),true);
      await page.locator(item(n)).waitFor({state:'detached'});
      await wait(i===2?1450:1710);await still((4+i)+'   '+n,scene);await speed(2);
    }
    await press(item('cow'));await wait(770);await press(item('cat'));
    await wait(430);await still('7   Both mothers',scene);
    await page.locator(tag('fur')).waitFor();await wait(500);await still('8   Words',scene);await hang(['mammal','fur']);
  }
  async function travel(name) {
    const sel=moving(name);
    await page.locator(sel).waitFor();
    if (['robin','heron'].includes(name)) {
      for (let i=0;i<3;i++) { await press(sel); await wait(180); }
    } else await press(sel);
    await page.locator(sel).waitFor({state:'detached'});
  }
  async function phoneView(name) {
    if (flag('phone')) await page.screenshot({path:join(out,name+'-phone.jpg')});
  }
  // Hold just the visible frame while Chromium encodes the still. Timing
  // a screenshot by wall time can miss a whole wing beat on a busy machine.
  async function pose(label,index,key,threshold,resume=1) {
    if (flag('no-film')) return;
    await page.waitForFunction(([i,key,n])=>{
      const {scene}=LivingThingsGame, v=scene.w.S.cast[i]?.[key];
      if (n<0?v<=n:v>=n) { scene.speed=0; return true; }
    },[index,key,threshold]);
    await still(label,scene); await speed(resume);
  }
  async function lateReminder(name) {
    await page.locator(item(name)).waitFor();
    await page.evaluate(()=>{
      window.pointed=false;
      window.hands=new MutationObserver(records=>{
        if (records.some(r=>[...r.addedNodes].some(n=>n.classList?.contains('scene-hand')))) window.pointed=true;
      });
      window.hands.observe(document.body,{childList:true});
    });
    await speed(8);
    await page.locator(item(name)).waitFor({state:'hidden',timeout:20000});
    await speed(2.5);
    if (await page.evaluate(()=>{hands.disconnect(); return window.pointed;})) errors.push('Reminder hand pointed at a choice');
  }
  async function animalTurn() {
    await speed(.48);
    const bird=moving('robin');
    await frames('robin',1.14,()=>drag(bird,0,54,6));
    await still('1   First flap',scene);
    await speed(1); await press(bird); await wait(400);await still('2   In flight',scene); await press(bird);
    await page.locator(moving('frog')).waitFor(); await wait(480);
    await speed(.65);
    await frames('frog',1.59,async()=>{
      await press(moving('frog'));await pose('3   Folding',1,'fold',.91,.5);
      await pose('4   Pushing off',1,'stretch',.96);
    });await speed(1);
    await page.locator(moving('snail')).waitFor(); await wait(530);
    await phoneView('garden-animals');
    const box=await page.locator(scene).boundingBox();
    await frames('glide',3.05,async()=>{
      await drag(moving('snail'),box.width*.61,0);await pose('5   Silver trail',2,'slide',19);
    });
    await page.locator(moving('feeler')).waitFor();
    await frames('snail',3.65,async()=>{
      await press(moving('feeler'));await pose('6   Tucking in',2,'tuck',.94);
    });
    await speed(2.5);
    await page.locator(tag('leg')).waitFor(); await wait(600);
    if (flag('reminder')) { await lateReminder('leg'); await wait(640); await hang(['shell','wing']); }
    else await hang(['leg','shell','wing']);
  }
  async function shine(key,x,y,slide=false) {
    const sel='[data-seek="'+key+'"]';
    await page.locator(sel).waitFor();
    const point=await page.evaluate(([x,y])=>{
      const {w,c}=LivingThingsGame.scene;return c.inPage(w.toPic(x,y));
    },[x,y+(slide?87:0)]);
    if (slide) {
      const a=await centre(sel);
      await page.mouse.move(a.x,a.y); await page.mouse.down();
      await page.mouse.move(point.x,point.y,{steps:16}); await page.mouse.up();
    } else await page.mouse.click(point.x,point.y);
  }
  async function torchTurn() {
    await speed(1);
    await still('1   Warm paper',scene);
    await shine('tail',-160,-35,true); await wait(930); await still('2   A moving tail',scene);
    await shine('leg',63,60); await wait(620); await still('3   Four legs',scene);
    await shine('ears',114,-92,true);
    await page.locator(item('cat')).waitFor(); await wait(620); await phoneView('bird-close');
    await still('4   Pointed ears',scene);
    if (flag('reminder')) await lateReminder('cat');
    else await frames('cat',3.1,async()=>{
      await press(item('cat'));await pose('5   Tail lifts',0,'wiggle',.65,1);
    });
    await shine('beak',141,-56); await wait(380); await still('6   A beak',scene);
    await page.locator(item('duck')).waitFor();await wait(500);
    await frames('duck',3.1,async()=>{
      await press(item('duck'));await pose('7   Open beak',0,'bite',.67,1);
      await wait(600);await still('8   After the beak opens',scene);
    });
    await page.locator(tag('beak')).waitFor(); await wait(650); await hang(['beak','tail']);
  }
  const homeFor=n=>({crab:'seashore',gull:'seashore',seaweed:'seashore',squirrel:'garden',frog:'pond',duck:'pond',acorn:'wood'})[n]||'garden';
  async function home(n,day=false) {
    const id=day&&n==='squirrel'?'wood':homeFor(n);
    const origin=await page.evaluateHandle(n=>LivingThingsGame.scene.c.things.find(t=>t.name===n).home,n);
    await put(n,tag(id),true);
    // The paper piece leaves first, then the animal finishes arriving.
    await page.waitForFunction(el=>!el.isConnected || el.hidden,origin);
    await wait(980);
  }
  async function placesTurn() {
    await speed(1);
    await still('1   Two places',scene);
    for(const [i,n] of ['crab','seaweed','snail'].entries()){
      await page.locator(item(n)).waitFor();await wait(550);
      await still((2*i+2)+'   '+n,scene);
      await speed(.65);
      await frames(n,1.32,async()=>{
        await put(n,tag(homeFor(n)),true);
        await page.waitForFunction(n=>LivingThingsGame.scene.w.S.cast.some(a=>a.name===n),n);
        await wait(930);await still((2*i+3)+'   At home',scene);
      },true);
      await speed(1.5);
    }
    await page.locator(tag('seashore')).waitFor();await wait(580);await tablet('labels');
    await hang(['crab','seaweed','seashore']);
    await page.locator(item('bird')).waitFor();await wait(580);
    await speed(.8);
    await frames('birds',2.3,async()=>{
      await press(item('bird'));await pose('8   Birds in both',5,'flap',.58,1);
    });
  }
  async function tablet(label) {
    if(flag('no-film'))return;
    for(const [width,height] of [[1024,768],[768,1024]]){
      await page.setViewportSize({width,height});await wait(340);
      await page.screenshot({path:join(out,id+'-'+label+'-'+width+'.jpg')});
    }
    await page.setViewportSize(size);await wait(380);
  }
  const stagePoint=(x,y)=>page.evaluate(([x,y])=>{
    const {w,c}=LivingThingsGame.scene;
    return c.inPage(w.toPic(x,y));
  },[x,y]);
  async function rubbing(film=false){
    const paper='[data-brush="paper"]';
    await centre(paper);
    if(film)await tablet('turn');
    if(film)await press('[aria-label="crayon 1"]');
    await press(paper);await wait(350);
    for(let i=0;i<6&&await page.locator(paper).count();i++){
      const at=await stagePoint(i%2?105:-105,-20+i*40),to=await stagePoint(i%2?-105:105,-17+i*40);
      await page.mouse.move(at.x,at.y);await page.mouse.down();
      await page.mouse.move(to.x,to.y,{steps:2});await page.mouse.up();
      if(film&&i===1)await still('1   Fast strokes',scene);
    }
    await page.locator(paper).waitFor({state:'detached'});
  }
  async function rubbingTurn(){
    page.setDefaultTimeout(26000);
    const names=['oak','holly','horse chestnut'];
    await rubbing(true);
    await still('2   Edge and veins',scene);
    for(const [i,n] of names.entries()){
      await centre(item(n));
      if(!i){
        await put(n,tag('holly'),true);await wait(650);
        await still('3   Matching the edge',scene);
      }
      await put(n,tag(n),i!==1);
      await page.waitForFunction(i=>{
        const s=LivingThingsGame.scene.w.S;
        return s.index===i&&s.branch===1&&s.drop>.52;
      },i);
      await still(['4   Acorn','5   Berries','6   Inside the case'][i],scene);
    }
    await centre(tag('oak'));await wait(440);
    await still('8   Pegged prints',scene);await hang(names);
  }
  async function flowerTurn(){
    await speed(2);
    if(flag('movement')){
      await page.setViewportSize({width:768,height:1024});await wait(500);
      await page.screenshot({path:join(out,id+'-turn-768.jpg')});
      await page.setViewportSize(size);await wait(500);
    }
    await still('1   Petals',scene);
    await put('daisy',tag('buttercup'),true);await wait(520);
    await still('2   Back on the lawn',scene);
    for(const [i,name] of ['daisy','dandelion','buttercup'].entries()){
      await put(name,tag(name),i!==1);
      await wait(400);await still((3+i)+'   '+name,scene);
      await wait(2250);
    }
    await page.locator('.label-slot').first().waitFor();await wait(550);
    await still('7   Three pages',scene);await hang(['buttercup','daisy']);await put('dandelion',tag('dandelion'),true);
    await page.locator(tag('dandelion')+'.filled').waitFor();
    await still('8   Named flowers',scene);
  }
  async function shopTurn(){
    await speed(1);
    await still('1   Open garden door',scene);
    await page.locator(item('tulip')).first().waitFor();
    await tablet('turn');
    const a=await centre(item('tulip')),b=await centre(tag('vase'));
    await page.mouse.move(a.x,a.y);await page.mouse.down();
    await page.mouse.move(a.x+135,a.y-24,{steps:13});
    await still('2   Water falls from the stem',scene);
    await page.mouse.move(b.x,b.y,{steps:10});await page.mouse.up();
    await wait(660);await still('3   Settling in the vase',scene);await speed(2.5);
    const ready=n=>page.waitForFunction(n=>LivingThingsGame.scene.w.S.bunch.length===n &&
      document.querySelector('[data-part="vase"]') && !document.querySelector('[data-item][disabled]'),n);
    await ready(1);await put('daffodil',tag('vase'));await ready(2);
    await still('4   Turning the trumpet',scene);await put('rose',tag('vase'),true);
    await page.locator(tag('tulip')).waitFor();await wait(580);
    await still('5   The rose opens',scene);
    await hang(['rose','tulip','daffodil']);
    await ready(0);
    for(const [i,name] of ['rose','daffodil','tulip','rose','tulip'].entries()){
      if(i)await ready(i);
      await put(name,tag('vase'),i%2===0);
    }
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.bunch.length===5&&!document.querySelector('[data-item]'));
    await wait(900);
    await still('6   Five separate flowers',scene);
    await page.waitForFunction(()=>document.querySelector('[data-part="vase"]')&&!document.querySelector('[data-item]'));
    await press(tag('vase'));
    await wait(240);await still('8   Tied bow',scene);
  }
  async function pullTo(sel,x,y){
    const a=await centre(sel),b=await stagePoint(x,y);
    await page.mouse.move(a.x,a.y);await page.mouse.down();
    await page.mouse.move(b.x,b.y,{steps:16});await page.mouse.up();
  }
  async function inspect(x,y,label){
    await page.locator('[data-look]').waitFor();await wait(180);
    await pullTo('[data-look]',x,y);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.lens?.key);
    await still(label,scene);
    await page.locator('[data-look]').waitFor({state:'detached'});
  }
  async function pondTurn(){
    await still('1   Above and below',scene);
    await speed(2);
    await inspect(-62,-75,'2   Feathers');
    await inspect(21,67,'3   Scales');
    const tail=await centre('[data-swish]');await speed(1);
    await page.mouse.move(tail.x,tail.y);await page.mouse.down();
    await page.mouse.move(tail.x+62,tail.y,{steps:7});await wait(80);
    await still('6   First push',scene);
    await page.mouse.move(tail.x-41,tail.y,{steps:8});await page.mouse.up();
    await wait(160);await still('7   Return stroke',scene);
    await wait(820);await still('8   Gliding',scene);await speed(3);
    await page.locator(tag('fin')).waitFor();await wait(600);
    await hang(['scales','feather','fin']);
    await page.locator('.label-slot').first().waitFor({state:'detached'});await wait(580);
  }
  async function lifeTurn(){
    for(let i=0;i<4;i++){
      await page.locator(pull('strip')).waitFor();await wait(660);
      const a=await centre(pull('strip')),b=await stagePoint(-265+(i+1)*106,131);
      await page.mouse.move(a.x,a.y);await page.mouse.down();
      await page.mouse.move((a.x+b.x)/2,b.y,{steps:7});
      const age=await page.evaluate(()=>LivingThingsGame.scene.w.S.age);
      if(Math.abs(age-i-.5)>.05)errors.push('Fold lost the finger at '+age);
      if(i===2)await still('3   Legs growing',scene);
      await page.mouse.move(b.x,b.y,{steps:8});await page.mouse.up();
      await still(['1   Eggs','2   Tadpole','4   Back legs','5   Front legs'][i],scene);
    }
    await page.locator(item('stone')).waitFor();await wait(520);await tablet('turn');await speed(.7);
    await put('stone',tag('stone'),true);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.age>4.43);
    await still('6   Climbing out',scene);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.age>4.76);
    await still('7   Resting on the stone',scene);await speed(3);
    await page.locator('[data-slide]').waitFor();await wait(700);
    const a=await stagePoint(212,131),b=await stagePoint(-106,131);
    await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:18});
    if(Math.abs(await page.evaluate(()=>LivingThingsGame.scene.w.S.age)-2)>.04)errors.push('Could not return to tadpole');
    await still('8   Back to tadpole',scene);
    await page.mouse.move(a.x,a.y,{steps:16});await page.mouse.up();await press('#stripBtn');
    await page.locator(tag('amphibian')).waitFor();await wait(700);await hang(['tadpole','amphibian']);
  }
  async function wallTurn(){
    await speed(.78);await press(moving('lizard'));
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.cast[0].cold>.85);
    await still('1   Cold foot',scene);
    const cloud=pull('cloud');await page.locator(cloud).waitFor();await speed(1);await wait(1780);
    await tablet('turn');
    const a=await centre(cloud),b=await stagePoint(-216,-132);
    await page.mouse.move(a.x,a.y);await page.mouse.down();
    await page.mouse.move((a.x+b.x)/2,b.y,{steps:9});
    if(Math.abs(await page.evaluate(()=>LivingThingsGame.scene.w.S.cloud)-.5)>.02)errors.push('Shade lost the hand');
    await still('2   Moving edge',scene);
    await page.mouse.move(b.x,b.y,{steps:9});await page.mouse.up();
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.heat>.35);
    await still('3   Head lifts',scene);
    await pullTo(cloud,18,-132);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.heat===0);
    await wait(1750);await pullTo(cloud,-216,-132);
    await page.locator(moving('lizard')).waitFor();await still('4   Stretched out',scene);
    await speed(.45);await press(moving('lizard'));
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.cast[0].stride>20);await still('5   Push off',scene);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.cast[0].stride>67);await still('6   Running',scene);
    await speed(2);await inspect(66,17,'7   Scales');await inspect(192,97,'8   Wet skin');
    await page.locator(tag('reptile')).waitFor();await wait(640);
    await hang(['amphibian','reptile']);
  }
  async function treeTurn(){
    async function frame(label,condition){
      if(flag('no-film'))return;
      await page.waitForFunction(condition);
      await still(label,scene);await speed(1);
    }
    await still('1   Behind the tree',scene);
    await page.locator(tag('trunk')).waitFor();
    await tablet('turn');
    await press(tag('leaf'));await wait(1800);
    if(await page.evaluate(()=>LivingThingsGame.scene.w.S.show))errors.push('The wrong flap revealed the squirrel');
    await press(tag('trunk'));
    await page.locator(tag('trunk')).waitFor({state:'detached'});
    await frame('2   The trunk swings open',()=>{
      const {scene}=LivingThingsGame;
      if(scene.w.S.show>.54){scene.speed=0;return true;}
    });
    await frame('3   Hiding again',()=>{
      const {scene}=LivingThingsGame;
      if(!scene.w.S.show){scene.speed=0;return true;}
    });
    await speed(2.5);
    for(const [n,caption] of [['branch','4   Along the lifted branch'],['leaf','5   An acorn under the leaves'],['root','6   Burying it by the roots']]){
      await press(tag(n));
      await page.waitForFunction(n=>LivingThingsGame.scene.w.S.at===n&&LivingThingsGame.scene.w.S.show===1,n);
      if(n==='root')await wait(240);
      await still(caption,scene);
    }
    const cloud=pull('cloud');await page.locator(cloud).waitFor();await wait(810);
    const a=await centre(cloud),dx=await page.evaluate(()=>472*LivingThingsGame.scene.w.cam.s);
    await page.mouse.move(a.x,a.y);await page.mouse.down();
    await page.mouse.move(a.x-dx*.62,a.y,{steps:15});
    if(await page.evaluate(()=>LivingThingsGame.scene.w.S.wind<.95))errors.push('The wind did not bend the plant');
    await still('7   The trunk stays still',scene);
    await page.mouse.move(a.x-dx,a.y,{steps:10});await page.mouse.up();
    await page.locator('.label-slot').first().waitFor();await wait(570);
    await hang(['trunk','branch']);
    await press(tag('oak'));await press(tag('sunflower'));
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.lid===1);
    await still('8   Roots in both',scene);
  }
  async function ladyTurn() {
    const bug = '.joint[aria-label="ladybird"]';
    await speed(1);
    await page.locator(bug).waitFor(); await wait(870);
    const a = await centre(bug), b = await centre(walk('stem'));
    await page.mouse.move(a.x,a.y); await page.mouse.down();
    await page.mouse.move(b.x,(a.y+b.y)/2,{steps:16}); await wait(590);
    await page.mouse.up();
    const resting = await page.evaluate(()=>LivingThingsGame.scene.w.S.bug.s);
    await wait(320);
    if (resting !== await page.evaluate(()=>LivingThingsGame.scene.w.S.bug.s)) errors.push('Ladybird moved after letting go');
    await still('1   Halfway up the stem',scene);
    await walkTo('stem');
    await page.locator(walk('leaf')).first().waitFor();
    await press(walk('leaf'));
    await wait(660); await still('2   Turning onto a leaf',scene);
    await page.locator(walk('leaf')).first().waitFor({state:'detached'});
    await wait(400); await still('3   The leaf dips',scene);
    await walkTo('flower');
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.bug.wings>.85);
    await still('4   Opening her wings',scene); await wait(750); await still('5   Flying down',scene);
    await speed(2);
    const cloud = pull('cloud');
    await page.locator(cloud).waitFor();
    const width = (await page.locator(scene).boundingBox()).width;
    await drag(cloud,width*.68,0);
    await page.locator(tag('root')).waitFor();
    await still('6   No roots',scene);
    await wait(400); await put('root',tag('root'),true);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.neighbours[0].root>.32);
    await still('7   Roots pull it upright',scene);
    await page.locator(cloud).waitFor(); await wait(900);
    const left = await centre(cloud);
    await page.mouse.move(left.x,left.y); await page.mouse.down();
    await page.mouse.move(left.x+width*.31,left.y,{steps:10});
    await still('8   Both plants bend',scene);
    await page.mouse.move(left.x+width*.64,left.y,{steps:10}); await page.mouse.up();
    await page.locator('.label-slot').first().waitFor(); await wait(900);
    await hang(['leaf','stem','root','flower']);
  }
  const stop = i=>'.cycle-stop[data-index="'+i+'"]';
  async function revolution(direction,caption) {
    const ring = page.locator('.cycle.is-turning');
    await ring.waitFor(); await wait(800);
    const b = await ring.boundingBox(), x = b.x+b.width/2, y = b.y+b.height/2;
    const point = t=>page.mouse.move(x+b.width*.36*Math.cos(t),y+b.height*.36*Math.sin(t));
    await point(0); await page.mouse.down();
    for (let i=1;i<=36;i++) {
      await point(direction*Math.PI*i/18);
      if (i===12 && caption) await still(caption,scene);
    }
    await wait(220); await page.mouse.up();
    await page.locator('.cycle[data-settled="seed"]').waitFor();
  }
  async function season(i,frames={}){
    const ring=page.locator('.year-wheel .cycle.is-turning');
    await ring.waitFor();
    const b=await ring.boundingBox(),a=await page.evaluate(()=>LivingThingsGame.scene.w.S.at);
    const point=t=>page.mouse.move(b.x+b.width*(.5+.375*Math.cos(t)),b.y+b.height*(.5-.375*Math.sin(t)));
    await point(0);await page.mouse.down();
    for(let j=1;j<=12;j++){
      await point((i-a)*Math.PI*j/24);
      if(frames[j])await still(frames[j],scene);
    }
    await page.mouse.up();
    await page.locator('.cycle[data-settled="'+['summer','autumn','winter','spring'][i%4]+'"]').waitFor();
  }
  async function blossomTurn(){
    const sun=pull('Sun');
    for(let i=0;i<3;i++){
      await centre(sun);await wait(630);
      if(!i)await tablet('turn');
      const a=await stagePoint(-265,-148);
      await page.mouse.move(a.x,a.y);await page.mouse.down();
      const frames=[{6:'1   Petals unfold'},{4:'3   Loose petals',11:'4   Small green fruit'},{4:'5   Swelling',9:'6   Ripening'}][i];
      for(let j=1;j<=12;j++){
        const b=await stagePoint(-265+530*j/12,-148-28*Math.sin(j*Math.PI/12));
        await page.mouse.move(b.x,b.y);
        if(frames[j])await still(frames[j],scene);
      }
      await page.mouse.up();await page.locator(sun).waitFor({state:'detached'});
      if(!i){await centre(tag('petal2'));await still('2   Blossom',scene);await press(tag('petal2'));}
    }
    await centre(tag('apple'));await still('7   Ripe',scene);await press(tag('apple'));
    await centre(pull('apple'));await wait(650);
    const a=await centre(pull('apple')),b=await stagePoint(195,9);
    await page.mouse.move(a.x,a.y);await page.mouse.down();
    await page.mouse.move(b.x,b.y,{steps:12});await page.mouse.up();
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.photos?.[5]?.y===171);
    await still('8   Seeds inside',scene);
    await centre(tag('fruit'));await wait(550);await hang(['fruit','petal']);
  }
  async function yearTurn(){
    await speed(1.8);await tablet('turn');
    await still('1   Two green crowns',scene);
    await season(1,{7:'2   Changing colour',12:'3   First leaves loose'});
    await page.waitForFunction(()=>document.querySelector('#line').innerText.trim()==='turn');
    await wait(1800);
    await season(2,{4:'4   Drifting down'});
    await still('5   Winter',scene);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.slide>.28);
    await still('6   Sliding snow',scene);
    await page.waitForFunction(()=>document.querySelector('#line').innerText.trim()==='turn');
    await season(3,{12:'7   New leaves'});
    await page.locator('.year-prints canvas').nth(3).waitFor();
    await page.waitForFunction(()=>document.querySelector('#line').innerText.trim()==='turn');
    await still('8   The oak’s year',scene);await season(2);
    await centre(tag('evergreen'));await wait(620);await hang(['evergreen','deciduous']);
  }
  async function roundTurn() {
    const width = (await page.locator(scene).boundingBox()).width;
    for (let day=1;day<=2;day++) {
      await page.waitForFunction(day=>LivingThingsGame.scene.w.S.day===day && document.querySelector('[data-pull="Sun"]'),day);
      const sun = await centre(pull('Sun'));
      await page.mouse.move(sun.x,sun.y); await page.mouse.down();
      await page.mouse.move(sun.x+width*.48,sun.y,{steps:15});
      await still(day===1?'1   Drying and curling':'2   Dropping and bending',scene);
      await page.mouse.move(sun.x+width*.77,sun.y,{steps:9}); await page.mouse.up();
    }
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.day===3&&document.querySelector('[data-pull=Sun]'));await wait(650);
    const third=await centre(pull('Sun'));
    await page.mouse.move(third.x,third.y);await page.mouse.down();
    const opening=[];
    for(let i=0;i<=7;i++){
      await page.mouse.move(third.x+width*.76*i/7,third.y,{steps:3});
      if(!flag('no-film'))opening.push({image:await page.locator(scene).screenshot({type:'jpeg'}),label:'Opening '+(i+1)});
      if(i===4)await still('3   Opening in the Sun',scene);
    }
    await sheet('apple-branch-opening.jpg',opening,4);
    await page.mouse.move(third.x+width*.78,third.y,{steps:10});await page.mouse.up();
    await still('4   New seeds',scene);
    const beak = '[aria-label="bird"]';
    await page.locator(beak).waitFor(); await speed(.68);
    await put('seed',beak,true);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.bird?.split>.25);
    await still('5   Cracking the shell',scene);
    await page.waitForFunction(()=>LivingThingsGame.scene.w.S.bird?.swallow>.62);
    await still('6   Eating the kernel',scene);
    await speed(3);
    await page.locator('[aria-label="Soil"]').waitFor(); await wait(410);
    await put('seed','.scene-target',true); await water();
    await revolution(-1,'7   Turning the wheel');
    await revolution(1);
    await still('8   Back to the seed',scene);
    await press('#stripBtn');
  }
  const list = await page.evaluate(id => {
    const lesson = LivingScene.lessons[id], list = lesson.questions;
    for (const review of [true,false]) for (let step=0;step<3;step++) {
      const state = {counts:{},history:[]}, seen = new Set();
      for (let i=0;i<list.filter(q=>review?q.day:!q.day && q.step===step+1).length;i++) {
        const deal = LivingScene.pick(lesson,{review,step},state,false);
        const row = list.find(q => q.id === deal.id);
        if (!!row.day !== review || (!review && row.step !== step+1) || seen.has(row.id)) throw Error('Wrong question pool at step '+(step+1));
        seen.add(row.id); LessonPlayer.remember(state,deal);
      }
    }
    return list.map(({play,variant,...q}) => q);
  },id);
  if (!flag('questions') && !flag('goes')) await run(flag('ollie') ? "Ollie's turn" : "Ollie's turn, unmarked go and handover to practice",async () => {
    await press('#actions button');
    const started = Date.now();
    await page.locator('.turn.is-offer').waitFor({timeout:45000});
    const seconds = (Date.now()-started)/1000;
    console.log('   Green hand after '+seconds.toFixed(1)+' s');
    if (seconds>30) errors.push("Ollie's turn took over 30 seconds");
    if (flag('ollie')) return;
    await wait(750); await press('.turn-pad');
    if(id==='plant-tree'){
      await speed(1);
      await page.locator(tag('trunk')).waitFor();
    } else {await speed(3);await wait(1550);}
    // Dispatch on the first visible gesture, independently of the stage id.
    if(id!=='plant-tree')await page.waitForFunction(()=>document.querySelector('[data-look],[data-door],[data-brush],[data-walk],[data-pull],[data-item],[data-move],[data-torch]'));
    if(['new-leaf','leaf-flower','apple-branch','garden-animals','bird-close','pond-shore'].includes(id))await tablet('turn');
    const album = await page.locator(item('seed')).count();
    if(id==='mixed-diet')await visitorTurn();else
    if(id==='food-parts')await picnicTurn();else
    if(id==='roots-stems'){
      await blossomTurn();
    }else if(id==='tree-year')await yearTurn();
    else if(id==='tree-names')await rubbingTurn();
    else if(id==="two-diets")await dinnerTurn();
    else if(id==="animal-parts")await drawerTurn();
    else if(id==="mammals")await barnTurn();
    else if(id==="reptiles")await wallTurn();
    else if(id==="amphibians")await lifeTurn();
    else if(id==="fish-birds")await pondTurn();
    else if(id==="plant-tree")await treeTurn();
    else if (id==='garden-flowers') await shopTurn();
    else if (id==='wild-flowers') await flowerTurn();
    else if (id==='pond-shore') await placesTurn();
    else if (await page.locator('[data-torch]').count()) await torchTurn();
    else if (await page.locator('[data-move]').count()) await animalTurn();
    else if (await page.locator('[data-walk]').count()) await ladyTurn();
    else if (await page.locator(pull('Sun')).count()) await roundTurn();
    else if (album) {
      await put('seed','.scene-target',true);
      async function snap(n) {
        if(n===2&&!flag('no-film')){
          await page.waitForFunction(()=>{
            if(document.querySelector('.flying-print')){
              const {scene}=LivingThingsGame;scene.speed=0;window.printStart=scene.w.clock;return true;
            }
          });
          const photos=[];
          for(let i=0;i<8;i++){
            if(i){
              await speed(.7);
              await page.waitForFunction(i=>{
                const {scene}=LivingThingsGame;
                if(scene.w.clock-printStart>=.15*i){scene.speed=0;return true;}
              },i);
            }
            photos.push({label:'Root photo '+(i+1),image:await page.screenshot({type:'jpeg'})});
            if(!i)await still('1   The root appears',scene);
            if(i===7)await still('2   Into the album','#side');
          }
          await speed(3);await sheet('new-leaf-photo.jpg',photos,4);
        }
        await page.waitForFunction(n => document.querySelectorAll('#side .photo-slot canvas').length === n,n);
      }
      await snap(1); await water(); await snap(2);
      for (const day of [1,2,3]) {
        await page.waitForFunction(day => LivingThingsGame.scene.c.pulling && LivingThingsGame.scene.w.S.day === day,day);
        const a = await page.evaluate(() => {
          const {w,c} = LivingThingsGame.scene;
          return {...c.inPage(w.sunAt(w.S.sun)),width:w.width};
        });
        await page.mouse.move(a.x,a.y); await page.mouse.down();
        await page.mouse.move(a.x+.77*a.width,a.y,{steps:16}); await page.mouse.up();
        if (day !== 2) await snap(day===1?3:4);
      }
      await page.locator(slot(0)).waitFor(); await wait(650);
      await put('root',slot(0)); await wait(900);
      if (await page.locator(slot(0)+' canvas').count()) errors.push('The root was accepted before the seed');
      await still('3   Finding the first photo','#desk');
      await ordered(['seed','root','leaves','flower']);
      const thumb = page.locator('.flip-thumb:enabled'); await thumb.waitFor();
      const box = await thumb.boundingBox(), y = box.y+box.height/2;
      await page.mouse.move(box.x+8,y); await page.mouse.down();
      for (const [f,caption] of [[.3,'4   Root'],[.65,'5   Leaves'],[1,'6   Open flower']]) {
        await page.mouse.move(box.x+box.width*f,y,{steps:10});
        await still(caption,'.paper-scene');
      }
      await page.mouse.up(); await press('#stripBtn');
    } else throw Error('The first gesture needs a mouse action in check-play');
    await page.waitForFunction(key => LivingThingsGame.question?.id === key,list[0].id);

    if (await page.evaluate(() => LivingThingsGame.job.turns !== 0)) errors.push('The unmarked turn counted towards the level');
    await wait(950);
    if (!album) return;
    await put('root',tag('root'),true); await wait(820); await put('seed',tag('seed'));
    await page.waitForFunction(() => LivingThingsGame.job.turns === 1);
    await page.reload(); await page.waitForFunction(() => window.LivingThingsGame);
    if (await page.evaluate(() => LivingThingsGame.job.turns !== 1 || !LivingThingsGame.job.seen.includes(1))) errors.push('Practice was lost on reload');
  });
  if (!flag('ollie')) for (const q of list) {
    if (process.env.GO && !process.env.GO.split(',').includes(q.id)) continue;
    await run(q.id+(q.day?' (Another day)':''),async () => {
      await page.evaluate(([id,key]) => {
        const {board,scene} = LivingThingsGame;
        board.stop(); scene.stop();
        const row = LivingScene.lessons[id].questions.find(r => r.id === key);
        scene.speed = row.read ? 1 : 2.5;
        window.sceneRecords = [];
        if(row.read){
          // Listen at the boundary with the device, without making a recording.
          const original=Kit.speakThen;
          const voice=Kit.setting('voice');
          Kit.setting('voice',true);
          window.said=[];window.changedScore=false;
          Kit.speakThen=async text=>{said.push({text,at:performance.now()});};
          window.restoreVoice=()=>{Kit.speakThen=original;Kit.setting('voice',voice);};
        }
        scene.question({...row,order:[...row.choices].reverse(),save(){
            if(row.read) window.changedScore=true;
          },
          record(clean,info) { sceneRecords.push({clean,...info}); }},{done(){}});
      },[id,q.id]);
      await page.waitForFunction(line => document.getElementById('line').textContent === line,q.ask.replaceAll('*','')+(q.card?'':q.read||''));
      if (flag('goes')) {
        await wait(1700);
        shots.push({label:q.id+(q.day?' (Another day)':''),image:await page.screenshot({type:'jpeg',quality:85})});
        return;
      }
      await wait(880);
      if(flag('with-goes'))practice.push({label:q.id,image:await page.screenshot({type:'jpeg',quality:86})});
      if(['grow-day-bean','walk-four','round-whole','move-ways','light-three','places-four'].includes(q.id))await tablet('many');
      if (q.water) await water();
      if (q.only && !flag('no-film')) await page.locator(scene).screenshot({path:join(out,q.id+'.jpg')});
      const [right,wrong] = q.choices;
      async function miss(name,sel,button) {
        if (button) await press(button); else if (sel) await put(name,sel); else await press(item(name));
        const tip = typeof q.tip === 'string' ? q.tip : q.tip[name];
        await page.waitForFunction(tip => document.getElementById('feedback').textContent === tip,tip,{timeout:3200})
          .catch(() => errors.push('Missing clue after '+name+' — '+tip));
        await wait(870);
      }
      if(q.read) {
        await wait(3300);
        const spoken=await page.evaluate(()=>said.slice());
        const delay=spoken[1]?.at-spoken[0]?.at;
        if(spoken[1]?.text!==q.read || delay<3800 || delay>4500)errors.push('Did not hear '+q.read+' at four seconds');
        await press('#hear');
        const heard=await page.evaluate(()=>{
          restoreVoice();
          return {words:said.map(s=>s.text),changed:changedScore||sceneRecords.length};
        });
        if(heard.changed)errors.push('Hearing the word affected the answer');
        if(heard.words.at(-1)!==q.read || heard.words.length!==spoken.length+1)errors.push('Speaker did not read '+q.read+' immediately');
      }
      if(id==='mixed-diet'){
        if(q.kind==='labels'){
          await miss(wrong,tag(right));await hang(q.choices);
        }else if(q.kind==='sort'){
          await miss('rabbit',tag('carnivore'));
          for(const n of q.choices){
            await put(n,tag(n==='rabbit'?'herbivore':n==='heron'?'carnivore':'omnivore'),true);
            await settleCard(n);
          }
        }else{
          await miss(q.two?q.choices[2]:wrong);
          await press(item(right));
          if(q.two){await wait(870);await press(item(wrong));}
        }
      }else
      if(id==='food-parts'){
        if(q.kind==='sort'){
          await miss(right,tag('leaf'));
          for(const [i,n] of q.choices.entries()){
            await put(n,tag(['root','leaf','seed','fruit'][i]),true);
            await settleCard(n);
          }
        }else{
          for(const n of q.tabs||(q.food==='tomato'?['tomato']:[])){
            await press('[data-open="'+n+'"]');await wait(n==='pod'?1250:490);
          }
          await miss(q.pair?q.choices[2]:wrong);await press(item(right));
          if(q.pair){await wait(860);await press(item(wrong));}
        }
      }else
      if(id==='two-diets'&&q.kind==='hungry'){
        await speed(1.8);
        await put(wrong,tag('stone'),true);
        await page.waitForFunction(tip=>document.getElementById('feedback').textContent===tip,q.tip);
        await wait(940);await put(right,tag('stone'));
      }else if(id==='two-diets'){
        if(q.kind==='labels'||q.kind==='three'){
          if(q.step===3)await tablet('labels');
          await miss(wrong,tag(right));await hang(q.choices);
        }else if(q.kind==='dinners'){
          await tablet('many');
          await put('fish',tag('cow'));
          await page.waitForFunction(()=>document.querySelector('#feedback').textContent==='It eats plants.');
          await wait(1070);
          for(const n of ['rabbit','cat','heron','cow']){
            await put(['rabbit','cow'].includes(n)?'carrot':'fish',tag(n),true);
            await page.waitForFunction(n=>document.querySelector('[data-part="'+n+'"]').disabled,n);
            if(n!=='cow'){
              const now=await page.evaluate(()=>LivingThingsGame.scene.w.clock);
              await page.waitForFunction(end=>LivingThingsGame.scene.w.clock>end,now+(n==='heron'?7.8:4.8));
            }
          }
        }else if(q.kind==='sortDiet'){
          await miss('rabbit',tag('carnivore'));
          for(const n of q.choices){
            await put(n,tag(['rabbit','tortoise'].includes(n)?'herbivore':'carnivore'),true);await wait(1020);
          }
        }else if(q.kind==='dish'){
          await miss(wrong,tag('stone'));await put(right,tag('stone'),true);
        }else if(q.id==='eat-both'){
          await miss('frog');await press(item('horse'));await wait(1040);await press(item('caterpillar'));
        }else{
          await miss(wrong);await press(item(right));
        }
      }else if(id==='animal-parts'){
        if(q.kind==='sort'){
          if(q.id==='drawer-five')await tablet('many');
          const dest=n=>q.animal?right:q.one?q.groups[0]:({
            trout:'fish',newt:'amphibian',snake:'reptile',swan:'bird',squirrel:'mammal',
            robin:'bird',fish:'fish',dog:'mammal'
          })[n];
          if(q.animal){
            await press('[data-look]');await wait(1520);
            if(await page.evaluate(()=>sceneRecords.length||document.querySelector('.scene-glow')))errors.push('Looking counted as help');
            if(q.step===3)await press(tag(wrong));
            await miss(q.animal,tag(wrong));
          }else if(q.one)await miss(wrong,tag(q.groups[0]));
          else await miss(right,tag(q.groups[1]));
          for(const n of q.animal?[q.animal]:q.one?[right]:q.choices){
            await put(n,tag(dest(n)),true);
            if(!q.animal&&!q.one)await wait(2070);
          }
        }else if(q.id==='drawer-same'){
          await miss('sand-lizard');await press(item('newt'));await wait(950);await press(item('frog'));
        }else{await miss(wrong);await press(item(right));}
      }else if(id==='mammals'){
        if(q.kind==='names'){
          if(q.step===3)await tablet('labels');
          await miss(wrong,tag(right));await hang(q.choices);
        }else if(q.kind==='babies'||q.kind==='sortFur'){
          const babies=q.kind==='babies';
          if(!babies)await tablet('many');
          const dest=n=>babies?{kitten:'cat',calf:'cow',puppy:'dog'}[n]:['dog','rabbit'].includes(n)?'fur':'feather';
          await miss(right,tag(babies?'dog':'feather'));
          for(const n of q.choices){await put(n,tag(dest(n)),true);await wait(1100);}
        }else if(q.kind==='find'){
          await miss('swan');await press(item(right));await wait(1100);await press(item('child'));
        }else{await miss(wrong);await press(item(right));}
      }else if(q.kind==='point'&&id==='roots-stems'){
        await miss(wrong);await press(item(right));
      }else if(q.kind==='inspect'&&id==='roots-stems'){
        if(q.tabs){
          for(const n of ['carrot',right]){
            const button='[data-open="'+n+'"]';
            if(n===right)await drag(button,106,0);else await press(button);
            await page.locator(button).waitFor({state:'detached'});
            if(await page.evaluate(()=>sceneRecords.length||document.querySelector('.scene-glow')))errors.push('Opening counted as an answer');
          }
        }
        await miss(wrong);await press(item(right));
        if(!q.tabs)await press(pull(right));
      }else if(q.kind==='words'&&id==='roots-stems'){
        if(q.step===3)await tablet('many');
        await miss(wrong,tag(right));await hang(q.choices);
      }else if(q.kind==='sequence'&&id==='roots-stems'){
        await miss(wrong,slot(q.gap??0));
        if(q.gap==null)await ordered(q.sequence);else await put(right,slot(q.gap),true);
        if(q.day){
          await centre(item('pumpkin'));await wait(760);await press(item('leaf'));
          await page.waitForFunction(()=>document.querySelector('#feedback').textContent==='Seeds grow inside the fruit.');
          await wait(910);await press(item('pumpkin'));await press(pull('pumpkin'));
          await centre(tag('petal'));await wait(750);await hang(['fruit','petal']);
        }
      }else if(q.kind==='stopYear'){
        await season(1);
        await page.waitForFunction(t=>document.querySelector('#line').textContent===t,q.tip);
        if(await page.evaluate(()=>sceneRecords.length))errors.push('A turn counted as an answer');
        await season(2);
      }else if(q.kind==='seasonWords'){
        await miss(wrong,tag(right));await hang(q.choices);
      }else if(q.kind==='compare'&&id==='tree-year'){
        if(q.wheel){
          await season(q.day?4:2);
          if(await page.evaluate(()=>sceneRecords.length))errors.push('Turning was scored');
          await wait(q.day?1250:500);
        }
        await miss(wrong);await press(item(right));
        if(q.day){await wait(1400);await press(item(wrong));await wait(1150);await hang(['evergreen','deciduous']);}
      }else if(q.kind==='sortTrees'){
        await tablet('many');
        await miss(right,tag('deciduous'));
        for(const n of q.choices){await put(n,tag(['fir','holly'].includes(n)?'evergreen':'deciduous'),true);await wait(900);}
      }else if(q.kind==='pictures'&&q.sequence){
        const first=q.fixed?1:0;
        await miss(wrong,slot(first));
        for(const [i,n] of q.sequence.entries()){
          if(i<first)continue;
          await put(n,slot(i),true);await page.locator(slot(i)+' canvas').waitFor();await wait(820);
        }
      }else if(q.kind==='pictures'){
        await miss(wrong);if(q.id==='year-why')await miss('berry');
        await press(item(right));
      }else if(q.kind==='findLeaf'){
        await miss(q.both?q.choices[2]:wrong);
        await press(item(q.both?"small":right));
        if(q.both){await wait(850);await press(item(right));}
      }else if(q.kind==='returnLeaves'){
        if(!q.day)await tablet('many');
        await miss(wrong,tag(right));
        for(const n of q.choices){await put(n,tag(n),true);await wait(920);}
        if(q.day)await hang(q.choices);
      }else if(q.kind==='rubWords'){
        await miss(wrong,tag(right));await hang(q.choices);
      }else if(q.kind==='wallWords'){
        if(q.step===3)await tablet('labels');
        await miss(wrong,tag(right));await hang(q.choices);
      }else if(q.kind==='sortSkin'){
        await tablet('many');
        const lens=await centre('[data-look]'),p=await centre(item(right));
        await page.mouse.move(lens.x,lens.y);await page.mouse.down();
        await page.mouse.move(p.x,p.y,{steps:14});await page.locator('.tray-glass').waitFor();
        await page.mouse.up();
        if(await page.evaluate(()=>sceneRecords.length||document.querySelector('.scene-glow')))errors.push('Looking counted as help');
        await miss(right,tag('amphibian'));
        for(const n of q.choices){
          await put(n,tag(n.includes('lizard')?'reptile':'amphibian'),true);await wait(950);
        }
      }else if(id==='reptiles'){
        if(q.kind==='whichWord'&&q.day){await page.locator(item(right)).waitFor();await wait(660);}
        await miss(wrong);await press(item(right));
        if(q.kind==='both'){await wait(950);await press(item('green-lizard'));}
      }else if(q.kind==='lifeWords'){
        if(q.id==='life-all')await tablet('labels');
        await miss(wrong,tag(right));await hang(q.choices);
      }else if(q.kind==='orderLife'){
        if(q.id==='life-five')await tablet('many');
        await miss(wrong,slot(q.gap??0));
        if(q.gap==null)await ordered(q.sequence);else await put(right,slot(q.gap),true);
      }else if(q.kind==='shoal'){
        await miss(wrong);
        for(const n of ['tadpole-3','tadpole-1','tadpole-2']){await press(item(n));await wait(960);}
      }else if(id==='amphibians'){
        if(q.day){await page.locator(item(right)).waitFor();await wait(750);}
        await miss(wrong);await press(item(right));
        if(q.climb){await page.locator(item('stone')).waitFor();await wait(650);await put('stone',tag('stone'));}
      }else if(q.kind==='pondNames'){
        if(q.id==='pond-all')await tablet('many');
        await miss(wrong,tag(right));await hang(q.choices);
      }else if(q.kind==='sortFish'){
        await miss(right,tag('fish'));
        for(const n of q.choices){
          await put(n,tag(['heron','pigeon'].includes(n)?'bird':'fish'),true);await wait(960);
        }
      }else if(q.kind==='missingFin'){
        await miss(wrong,tag(right));await put(right,tag(right),true);
      }else if(id==='fish-birds'){
        if(q.kind==='penguin')await pullTo('[data-look]',50,18);
        await miss(wrong);await press(item(right));
        if(q.id==='pond-swim')await press('[data-swish]');
      }else if(q.kind==='seekTree'){
        await miss(wrong,null,tag(wrong));await press(tag(right));
        if(q.day){
          await page.locator(tag('branch')).waitFor({state:'detached'});
          await press(tag('branch'));await press(pull('soil'));
          await page.locator('.label-slot').waitFor();await wait(500);await hang(['root']);
        }
      } else if(q.kind==='pointTree'){
        await miss(wrong);await press(item(right));
      } else if(q.kind==='buildTree'){
        await miss(wrong,tag(right));
        for(const n of q.single?[right]:q.choices){await put(n,tag(n),true);await wait(1200);}
      } else if (q.kind==='orderFlowers'){
        if(q.id==='shop-three')await tablet('many');
        await miss(wrong,tag('vase'));
        for(const [i,n] of q.need.entries()){
          await put(n,tag('vase'),i%2===0);await wait(930);
          if(q.id==='shop-pair' && !i){
            await put(n,tag('vase'));await wait(850);
            if(await page.evaluate(()=>LivingThingsGame.scene.w.S.bunch.length!==1))errors.push('Extra flower kept');
          }
        }
        if(q.day){await page.locator(tag(right)).waitFor();await wait(550);await hang(q.choices);}
      } else if(q.kind==='mixedBucket'){
        await miss(wrong,tag(right));
        await put(right,tag(right),true);
      } else if(q.kind==='trumpet'){
        await miss(wrong);await press(item(right));
      } else if(q.kind==='buckets' || q.kind==='attach'){
        await miss(wrong,tag(right));
        for(const n of q.kind==='attach'?[right]:q.choices){await put(n,tag(n),true);await wait(1140);}
      } else if (q.kind==='findWild'||q.kind==='pathWalk'){
        if(q.count)await tablet('many');
        await miss(wrong);
        for(let i=0;i<(q.count||1);i++){await press(item(right));await wait(840);}
        if(q.day){await press(item('dandelion'));await wait(910);await hang(['daisy']);}
      } else if(q.kind==='sortPages'){
        await miss(wrong,tag(right));
        for(const n of q.choices){await put(n,tag(n),true);await wait(920);}
      } else if(q.kind==='wildWords'||q.kind==='shopWords'||q.kind==='treeWords'){
        if(q.id==='hide-all')await tablet('many');
        await miss(wrong,tag(right));await hang(q.single?[right]:q.choices);
      } else if (q.kind==='homes' || q.kind==='mixed') {
        if (q.kind==='mixed') await miss(wrong,tag('seashore'));
        else await miss(right,tag(q.day?'wood':homeFor(right)==='garden'?'seashore':'garden'));
        for (const n of q.kind==='mixed'?[right]:q.choices) await home(n,q.day);
        if (q.day) {
          await wait(910); await press(item('bird')); await page.locator(item('water')).waitFor(); await wait(900); await press(item('water'));
        }
      } else if (q.kind==='label') {
        await miss(wrong,tag(right)); await hang(q.choices);
      } else if (q.kind==='findWeed') {
        await miss(wrong);await press(item(right));
      } else if (q.kind==='seek') {
        const blank=await page.locator(scene).boundingBox();
        await page.mouse.click(blank.x+blank.width*.51,blank.y+blank.height*.17);
        await wait(620);
        if (await page.evaluate(()=>sceneRecords.length)) errors.push('Looking in empty space was scored');
        await shine(right,right==='beak'?121:-152,right==='beak'?-87:-34,right==='tail');
      } else if (q.kind==='identify' || q.kind==='shared' || q.kind==='compare' || q.kind==='another') {
        await miss(wrong);
        if(['light-rabbit','light-shell-legs'].includes(q.id)){
          await speed(1);
          await frames(right,3.14,()=>press(item(right)));
        }else await press(item(right));
        if (q.day) {
          await wait(920); await press(item('squirrel')); await wait(920); await press(item('tail'));
        }
      } else if (q.kind==='shadowWords' || q.kind==='shadows') {
        await miss(wrong,tag(right));
        for (const n of q.single?[right]:q.choices) { await put(n,tag(n),true); await wait(900); }
      } else if (q.kind==='chooseAnimal' || q.kind==='review' || q.kind==='parts') {
        if (q.id==='move-tortoise') {
          await miss(right,tag(wrong)); await put(right,tag(right),true);
        } else {
          await miss(wrong);
          if(q.id==='move-feet'){
            await speed(.7);
            await frames('tortoise',1,()=>press(item(right)));
          }else await press(item(right));
        }
        if(q.reward)await travel(right);
        if(q.id==='move-heron'){
          await page.locator(moving('heron')).waitFor();await speed(.8);
          await frames('heron',2.72,()=>travel('heron'));await speed(2.5);
        }
        if (q.day) {
          await page.locator(tag('rabbit')).waitFor(); await wait(870);
          await put('leg',tag('rabbit'),true); await wait(900);
          await speed(.8);await put('wing',tag('wing'));
          await page.locator(tag('wing')+'.filled').waitFor();
          await frames('duck-and-rabbit',1.95,()=>wait(100));
        }
      } else if (q.kind==='leg') {
        await miss('leg',tag(wrong)); await put('leg',tag(right),true);
      } else if (q.kind==='mend') {
        await miss(wrong,tag(right));
        for (const n of q.single?[right]:q.choices) { await put(n,tag(n),true); await wait(900); }
      } else if (q.kind==='routes') {
        await miss(right,tag('round'));
        for (const n of q.choices) {
          await put(n,tag(n===right?'over':'round'),true);
          await page.waitForFunction(n=>LivingThingsGame.scene.w.S.cast.some(a=>a.name===n),n);
          await wait(600); // the next card can't be put down until this one has settled
        }
        await speed(.65);
        await frames('paths',.92,async()=>{
          await still('7   On their paths',scene);await wait(450);await still('8   Heron lifts its wing',scene);
        });
      } else if (q.kind==='spin') {
        const cycle = ['seed','leaves','flower','seeds'];
        await page.locator('.cycle.is-turning').waitFor(); await wait(700);
        await miss(wrong,null,stop(cycle.indexOf(wrong)));
        await press(stop(cycle.indexOf(right)));
      } else if (q.kind==='find') {
        await miss(wrong); await press(item(right));
        await press('.paper-cue');
      } else if (q.kind==='gaps') {
        await page.locator(item(wrong)).waitFor(); await wait(600);
        await miss(wrong,stop(q.missing[0]));
        for (const i of q.missing) {
          const name = ['seed','leaves','flower','seeds'][i];
          await put(name,stop(i),true);
          await page.locator(stop(i)+' canvas').waitFor(); await wait(800);
        }
        if (q.day) { await press(item('flower')); await press('.paper-cue'); }
      } else if (q.kind==='give') {
        await miss(wrong,tag(right)); await put(right,tag(right),true); await wait(1150); await put(wrong,tag(wrong));
      } else if (q.kind==='visit' || q.kind==='both') {
        const route = q.route || ['leaf','leaf'];
        const other = route[0]==='flower'?'stem':'flower';
        await miss(other,null,walk(other));
        for (const name of route) { await walkTo(name); await wait(900); }
        if (q.day) { await press(pull('soil')); await page.locator('.label-slot').waitFor(); await wait(900); await hang(['root']); }
      } else if (q.kind === 'words' || q.kind === 'soil') {
        if (q.kind === 'soil') { await press(pull('soil')); await page.locator('.label-slot').waitFor(); await wait(800); }
        await miss(wrong,tag(right));
        await hang(q.single || q.kind === 'soil' ? [right] : [...q.choices].reverse());
      } else if (q.kind === 'fallen' || q.kind === 'build') {
        const one = q.kind === 'fallen' || q.missing;
        await miss(wrong,tag(right));
        for (const name of one?[right]:q.choices) { await put(name,tag(name),true); await wait(930); }
      } else if (q.kind === 'labels') {
        for (const name of q.choices) await miss(name,tag(name==='seed'?'root':'seed'));
        for (const name of [...q.choices].reverse()) { await put(name,tag(name),true); await wait(800); }
      } else if (q.kind === 'planting') {
        for (const name of q.choices.slice(1)) await miss(name,'.bed');
        await put(right,'.bed',true);
        if (q.species === 'marigold') await water();
      } else if (q.kind === 'photos') {
        if (q.gap != null) { await miss(wrong,slot(q.gap)); await put(right,slot(q.gap),true); }
        else { await miss(wrong,slot(0)); await ordered(q.sequence); }
      } else {
        if (q.kind==='plantAgain') await put('seed','.scene-target',true);
        if (['plantAgain','nextSeed'].includes(q.kind)) { await page.locator(item(wrong)).waitFor(); await wait(540); }
        for (const name of q.choices.slice(1)) await miss(name);
        if (q.id === 'grow-marigold-next' && !flag('no-film')) await speed(1);
        await press(item(right));
      }
      if (q.id === 'grow-marigold-next' && !flag('no-film')) {
        await page.waitForFunction(() => LivingThingsGame.scene.w.S.len > 54);
        await still('7   Marigold shoot','.paper-scene');
        await speed(2);
      }
      await page.waitForFunction(() => sceneRecords.length > 0);
      if (q.id === 'grow-marigold-next') await still('8   First leaves','.paper-scene');
      if (await page.evaluate(looking => sceneRecords.length !== 1 || sceneRecords[0].clean!==looking ||
          sceneRecords[0].support !== (looking?'none':'prompted'),q.kind==='seek'||q.kind==='stopYear'))
        errors.push('The corrected answer was not recorded exactly once as helped');
      if (q.sequence && !q.gap && q.id!=='fruit-tomato' && await page.locator('.photo-slot canvas').count() !== q.sequence.length) errors.push('The album is incomplete');
      await press('#stripBtn');
    });
  }
  await close();
  if(errors.length)report({text:id+" cover",faults:errors.splice(0)});
  await sheet(id+'-goes.jpg',practice,4);
  const detail=id==='two-diets'&&flag('questions');
  const partial=process.env.GO&&shots.length<7;
  await sheet(id+(flag('goes')?'-goes.jpg':detail?'-bites.jpg':partial?'-selected.jpg':'-movement.jpg'),shots,4);
}

const report = r => {
  const faults = [...new Set(r.faults)];
  bad += faults.length;
  console.log((faults.length ? ' ✗ ' : ' ✓ ') + r.text + faults.map(f => '\n     ' + f).join(''));
};
for (const id of ids) {
  console.log('\n' + id + (flag('phone') ? ', phone' : ''));
  const errors = [], probe = await open(id,errors);
  if (probe.scene) { await sceneLesson(id,probe,errors); continue; }
  const { count, steps } = await probe.page.evaluate(id => ({ count: Lessons.questions[id].length, steps: Object.keys(Lessons.board[id].arrive || {}) }), id);
  await probe.close();
  if (!flag('questions')) {
    const turns = await pool([0, ...steps].map(step => () => ollie(id, step)));
    turns.forEach(report);
    await sheet(id + '-ollie.jpg', turns.flatMap(t => t.shots), 5);
  }
  if (!flag('ollie')) {
    const played = await pool(Array.from({ length: count }, (_, n) => () => question(id, n)));
    played.forEach(report);
    await sheet(id + '-questions.jpg', played, 5);
  }
}
await browser.close();
server.close();
console.log(ids.length ? bad ? '\n' + bad + ' faults' : '\nOK' : 'Name one or more lessons, such as: babies-grow');
process.exitCode = bad ? 1 : 0;
