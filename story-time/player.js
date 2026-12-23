'use strict';
let book,entry,round,art,images={},raf,lastStore=0
const tracks=[new Audio(),new Audio(),new Audio()],voice=tracks[0],spoken=new Audio()
function show(id){
 view=id
 for(const k of ['watch','quiz','finish'])$(k).hidden=k!==id
 window.scrollTo(0,0)
}

const artwork=Object.create(null)
function shelf(){bookmark();location.href='./'}
function stop(){
 cancelAnimationFrame(raf);mode='idle';tracks.forEach(a=>a.pause());spoken.pause()
 Kit.stopSpeaking()
 clearTimeout(window.clueTimer)
}
function canResumeQuiz(){
 return entry?.seen && round && !round.finished
}
function controls(){
 const on=mode==='film'
 $('quizBtn').hidden=on||!canResumeQuiz()
 button('toggle',on?'pause':'play',on?'Pause':'Play',toggle)
 button('playCenter','play','Play',toggle,true);$('playCenter').hidden=on||mode==='loading'
 button('volume',prefs.mute?'mute':'volume',prefs.mute?'Unmute':'Mute',mute)
 $('cc').setAttribute('aria-pressed',prefs.cc)
 tracks.forEach((a,i)=>{a.playbackRate=prefs.speed/book.speed;a.muted=prefs.mute||(i===1&&!prefs.sound)||(i===2&&!prefs.music)})
}
// Only let the child seek within the part already watched on their first viewing.
function rememberPosition(){
 if(mode==='film'&&!entry.seen)entry.watched=Math.max(entry.watched,voice.currentTime)
}
function bookmark(){
 if(view!=='watch'||!entry||mode==='loading')return
 rememberPosition()
 entry.time=voice.ended?0:voice.currentTime;persist()
}
function pause(){bookmark();stop();controls()}
function toggle(){if(mode==='film')pause();else if(art&&mode!=='loading')play(voice.ended?0:voice.currentTime)}
function draw(){
 if(!art||view!=='watch')return
 const t=voice.currentTime
 art.render(t,prefs.cc||prefs.mute,prefs.calm)
 $('seek').value=t;$('time').textContent=clock(t*book.speed/prefs.speed)+' / '+clock(book.total*book.speed/prefs.speed)
}
function tick(){
 if(mode!=='film'&&mode!=='clue')return
 for(const a of tracks.slice(1)){
  if(mode==='clue'&&a===tracks[2])continue
  if(!a.seeking&&!voice.seeking&&Math.abs(a.currentTime-voice.currentTime)>.1)a.currentTime=voice.currentTime
 }
 if(mode==='film'){
  rememberPosition();draw();if(performance.now()-lastStore>5000){bookmark();lastStore=performance.now()}
 }else{
  if(voice.currentTime>=clueEnd){endClue();return}
  art.render(voice.currentTime,prefs.cc||prefs.mute,prefs.calm)
 }
 raf=requestAnimationFrame(tick)
}
function play(t,clue=false){
 stop();mode=clue?'clue':'film';controls()
 for(const a of tracks.slice(0,clue?2:3)){
  a.currentTime=t
  a.play().catch(e=>{if(e.name!=='AbortError'&&a===voice){if(clue)endClue();else pause()}})
 }
 tick()
}
voice.onended=()=>{
 if(mode==='clue'){endClue();return}
 if(mode!=='film')return
 entry.seen=true;entry.time=0
 questions()
}
function returnFilm(restart=false){
 stop();show('watch');$('screen').prepend(canvas)
 if(restart)entry.time=0
 if(entry.time>0||restart)play(entry.time)
 else{tracks.forEach(a=>a.currentTime=0);controls();draw()}
}
canvas.onclick=()=>{if(view==='watch')toggle()}
button('leave','shelf','Story shelf',shelf)
button('startOver','again','Restart story',()=>play(0))
button('cc','cc','Captions',()=>{prefs.cc=!prefs.cc;savePrefs();controls();draw()})
button('quizBtn','quiz','Back to questions',()=>{if(canResumeQuiz()){bookmark();questions()}},true)
button('full','full','Full screen',()=>document.fullscreenElement?document.exitFullscreen():$('main').requestFullscreen())
$('full').hidden=!document.fullscreenEnabled
let messageTimer
$('seek').oninput=e=>{
 rememberPosition()
 const target=+e.target.value
 const allowed=entry.seen?target:Math.min(target,entry.watched)
 if(target>allowed+.1){
  $('message').textContent='Watch this part first.'
  $('message').hidden=false
  clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>{$('message').hidden=true},1800)
 }
 tracks.forEach(a=>a.currentTime=allowed)
 draw();bookmark()
}
window.addEventListener('pagehide',bookmark)
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='film')pause();if(mode==='clue')endClue()}})
document.addEventListener('keydown',e=>{if(view==='watch'&&e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();toggle()}})
let q,item,n,clueEnd=0
function shuffle(){
 const a=[0,1,2]
 for(let k=2;k>0;k--){const r=Math.floor(Math.random()*(k+1));[a[k],a[r]]=[a[r],a[k]]}
 return a
}
function questions(){
 if(!entry.seen)return
 $('message').hidden=true
 stop();show('quiz')
 round=currentSession(entry);n=round.index||0
 present()
}
function present(){
 stop()
 q=book.questions[n]
 item=round.questions[n]??={order:q.recorded?[0,1,2]:shuffle(),tried:[],replays:0,before:false}
 round.index=n;persist()
 $('quiz').innerHTML=`<div class="bar"><button id="home" class="pp-key"></button><strong>${html(book.title)}</strong><div><button id="back" class="pp-key"></button> <button id="audio"></button></div></div>
 <div class="question"><div class="step"><span>Question ${n+1} of ${book.questions.length}</span><div class="dots" aria-hidden="true"></div></div>
 <h2 id="ask" tabindex="-1" class="pp-ask points-left">${html(q.q)}</h2>
 <div class="media"><div class="matte" id="matte"><span class="pin"></span></div>
 <div id="codes" hidden></div>
 <div class="actions"><button id="listen" class="pp-key is-lead"></button><button id="read" class="pp-key"></button><button id="key" class="pp-key" hidden></button></div></div>
 <div id="answers"></div><div class="outcome"><p id="feedback" role="status"></p><button id="advance" class="pp-key is-lead" hidden></button></div></div>`
 $('matte').prepend(canvas)
 const still=book.scenes.find(s=>s.page===(q.poster||q.page))
 art.paint(still,q.still||0,true,q.view)
 button('home','shelf','Shelf',shelf,true)
 button('back','play','Story',()=>returnFilm(),true)
 questionAudio();replayButton()
 button('read','volume','Read aloud',readQuestion,true)
 $('read').hidden=!q.recorded&&!window.speechSynthesis
 if(q.code){
  $('key').hidden=false
  button('key','key','Code key',()=>{
   if(!item.keyOpen&&!item.result&&!item.tried.length)item.before=true
   item.keyOpen=!item.keyOpen;code();persist()
  },true)
  code()
 }
 item.order.forEach((k,i)=>{
  const b=document.createElement('button');b.className='pp-card'
  b.innerHTML='<span>'+String.fromCharCode(65+i)+'</span>'+html(q.a[k])
  b.onclick=()=>answer(k,i);$('answers').append(b)
 })
 button('advance','next',n===book.questions.length-1?'Finish':'Next',()=>{
  if(!item.result)return
  if(n===book.questions.length-1){finishRound();complete()}
  else{n++;present()}
 },true)
 feedback();guard.startItem();window.scrollTo(0,0);$('ask').focus({preventScroll:true})
 if(prefs.read&&!prefs.mute)readQuestion()
}
function code(){
 const open=item.keyOpen||!!item.result
 $('key').setAttribute('aria-expanded',open);$('codes').hidden=false;$('codes').className='codes'
 $('codes').innerHTML=q.code.map(v=>'<b>'+v+(open?'<span>'+String.fromCharCode(v+64)+'</span>':'')+'</b>').join('')
}
function feedback(){
 document.querySelector('.dots').innerHTML=book.questions.map((_,i)=>'<i class="'+(i<n||i===n&&item.result?'done':i===n?'active':'')+'"></i>').join('')
 ;[...$('answers').children].forEach((b,i)=>{
  let k=item.order[i],correct=k===q.right&&item.result
  b.disabled=!!item.result||item.tried.includes(k)
  if(correct){b.classList.add('correct');b.firstChild.innerHTML=icon('check')}
  if(item.tried.includes(k))b.classList.add('tried')
 })
 $('feedback').textContent=item.result?q.reply:item.tried.length?q.hint:''
 $('advance').hidden=!item.result
 if(item.result&&q.code)code()
}
function answer(k,i){
 if(item.result||item.tried.includes(k))return
 const chk=guard.checkTap('choice-'+i)
 if(!chk.allow){if(chk.reason==='rapid')$('feedback').textContent=chk.message;return}
 endClue()
 if(k===q.right){scoreItem(q,item);}
 else{guard.recordMiss('choice-'+i);if(!prefs.mute)Kit.chime(false);item.tried.push(k);persist()}
 feedback()
 if(item.result)$('advance').focus({preventScroll:true})
 if($('feedback').getBoundingClientRect().bottom>innerHeight)$('feedback').scrollIntoView({block:'nearest'})
 if(prefs.read)speak($('feedback').textContent)
}
function replayButton(){
 const active=mode==='clue'
 button('listen',active?'pause':'again',active?'Stop replay':'Replay clue',active?endClue:replay,true)
}
function endClue(){
 stop();if(view==='quiz')replayButton()
}
function replay(){
 const s=book.scenes.find(v=>v.page===q.page),[lo,hi]=q.clip
 const from=s.start+(q.window?.[0]??Math.max(0,s.words[lo].s/1000-.2))
 const end=s.words[hi].e/1000,next=s.words[hi+1]?.s/1000||s.duration
 clueEnd=s.start+(q.window?.[1]??Math.min(s.duration,end+Math.max(.04,Math.min(.32,(next-end)*.61))))
 if(!item.result&&!item.tried.length)item.before=true
 item.replays++;persist()
 play(from,true);replayButton()
 // Guard against throttled frames in the background.
 function limit(){
  if(mode!=='clue')return
  if(voice.currentTime>=clueEnd)endClue()
  else window.clueTimer=setTimeout(limit,Math.max(20,(clueEnd-voice.currentTime)*1000/voice.playbackRate))
 }
 window.clueTimer=setTimeout(limit,100)
}

function speak(text){if(!prefs.mute)Kit.speak(text)}
function questionAudio(){button('audio',prefs.mute?'mute':'volume',prefs.mute?'Unmute':'Mute',mute)}
function readQuestion(){
 endClue()
 if(prefs.mute){$('feedback').textContent='Turn on sound to listen.';return}
 if(q.recording){spoken.src=q.recording;spoken.playbackRate=prefs.speed;spoken.play().catch(()=>{});return}
 speak(q.q+' '+item.order.map(k=>q.a[k]).join('. ')+'.')
}
window.speechSynthesis?.addEventListener('voiceschanged',()=>{if(view==='quiz')$('read').hidden=!q.recording&&!reader()})
function complete(){
 stop();show('finish')
 $('finish').innerHTML=`<div><div class="matte"><img src="${book.pictures[book.scenes.at(-1).page]}" alt=""><span class="pin"></span></div>
 <h2 tabindex="-1">That’s 10 questions!</h2><p>Shall we keep going?</p>
 <div class="actions"><button class="pp-key" id="goHome"></button><button class="pp-key is-lead" id="more"></button></div></div>`
 button('goHome','shelf','Home',()=>location.href='../index.html',true)
 button('more','next','Next',shelf,true)
 document.querySelector('#finish h2').focus({preventScroll:true})
}

async function loadStory(){
 if(!unlocked())return
 mode='loading'
 const id=new URLSearchParams(location.search).get('s')
 const rows=await json('catalog.json')
 if(!rows.some(row=>row.id===id)){
  location.replace('./')
  return
 }
 document.body.dataset.paper=paperFor(rows.findIndex(row=>row.id===id))
 const base='stories/'+id+'/',source='../books/'+id+'/'
 const [episode,original]=await Promise.all([json('stories/'+id+'.json'),json(source+'book.json')])
 if(episode.id!==id||original.id!==id)throw Error('Story mismatch')
 book=episode
 entry=Stars.load()?.episodes?.[episodeKey(book)]||{seen:false,time:0}
 entry.watched??=entry.time
 round=entry.round
 document.title=book.title+' – Story Time'
 $('gameTitle').textContent=book.title
 canvas.setAttribute('aria-label',book.title)
 book.pictures={}
 for(const sc of book.scenes){
  const p=original.pages[sc.page-1]
  sc.words=p.words.map(w=>({...w,s:Math.round(w.s*sc.scale),e:Math.round(w.e*sc.scale)}))
  book.pictures[sc.page]=source+p.image
 }
 for(const name of book.extras||[])book.pictures[name]=base+'artwork/'+name+'.webp'
 for(const q of book.questions)if(q.recorded)q.recording=source+'talk-1.mp3'
 const ready=Object.entries(book.pictures).map(async([p,src])=>{
  const im=new Image;im.src=src;await im.decode();images[p]=im
 })
 const revision='?v='+book.version
 ready.push(new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src=base+'effects.js'+revision;script.onload=resolve;script.onerror=reject;document.head.append(script)
 }))
 // Load the selected production only. All three tracks use the same clock and gap lengths.
 for(const [i,name] of ['voice','atmosphere','music'].entries()){
  const a=tracks[i]
  // Blob URLs keep exact replay and seeking available even without HTTP range requests.
  ready.push((async()=>{
   const response=await fetch(base+name+'.mp3'+revision)
   if(!response.ok)throw Error('Missing '+name)
   const blob=await response.blob()
   await new Promise((resolve,reject)=>{
    a.onloadedmetadata=resolve
    a.onerror=reject
    a.preload='auto'
    a.src=URL.createObjectURL(blob)
   })
  })())
 }
 await Promise.all([...ready,document.fonts.load('600 24px Lexend')])
 if(voice.error)return
 art=renderer(book,canvas,images)
 $('seek').max=book.total
 $('loading').hidden=true
 show('watch');mode='idle';controls()
 if(canResumeQuiz())questions()
 else{
  voice.currentTime=entry.time
  draw()
  if(document.referrer && new URL(document.referrer).pathname===new URL('./',location.href).pathname)play(entry.time)
 }
}
function loadError(){
 stop();$('watch').hidden=true;$('loading').hidden=false
 $('loading').innerHTML='This story could not load. <a href="./">Back to the shelf</a>'
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
loadStory().catch(loadError)
