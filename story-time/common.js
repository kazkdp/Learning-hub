'use strict';
const $=id=>document.getElementById(id),canvas=$('canvas')
const html=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={
 play:'<path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5V19M16 5V19" stroke-width="5"/>',
 again:'<path d="M3 9A9 9 0 1 1 3.8 16 M3 3V9H9"/>',
 prev:'<path d="M3 12H21M11 4L3 12L11 20"/>',next:'<path d="M3 12H21M13 4L21 12L13 20"/>',
 shelf:'<path d="M4 5v13m5-14v14m5-12 5 12M2 21h20" stroke-width="3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 options:'<path d="M2 7H6 M11 7H22 M2 17H13 M18 17H22"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 close:'<path d="M5 5L19 19M5 19L19 5"/>',
 volume:'<path d="M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19"/>',
 mute:'<path d="M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15"/>',
 cc:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M10 10C5 6 5 18 10 14 M18 10C13 6 13 18 18 14"/>',
 quiz:'<path d="M5 18Q2 18 2 15V6Q2 3 5 3H19Q22 3 22 6V15Q22 18 19 18H11L6 22V18Z M9.5 8C9.5 5 15 5 15 8Q15 9 13 10L12 11.5M12 14.5H12.1"/>',
 full:'<path d="M3 9V4H9 M15 4H21V9 M21 15V20H15 M9 20H3V15"/>',
 key:'<circle cx="8" cy="9" r="5"/><path d="M11.5 12.5L20 21M18 19L21 16M15 16L18 13"/>',
 check:'<path d="M4 12L10 18L21 6" stroke-width="3"/>'
}
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>'
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function button(id,k,name,fn,label=false){
 const el=$(id)
 el.title=name;el.setAttribute('aria-label',name);el.innerHTML=icon(k)+(label?'<span>'+html(name)+'</span>':'')
 el.onclick=fn
}

let mode='idle',view=canvas?'watch':'shelf'
const sensory=Kit.sensory()
const prefs={music:true,cc:true,sound:true,speed:.92,calm:false,...Kit.setting('storyTimePrefs'),
 mute:!Kit.soundsOn(),read:Kit.setting('readAloud')===true}
if(sensory.calmVisuals||matchMedia('(prefers-reduced-motion:reduce)').matches)prefs.calm=true
if(sensory.voiceRate===.85)prefs.speed=.85
function savePrefs(){
 const {music,cc,sound,speed,calm,read}=prefs
 Kit.setting('storyTimePrefs',{music,cc,sound,speed,calm})
 Kit.setting('readAloud',read)
}
function mute(){
 prefs.mute=!prefs.mute
 Kit.setting('sounds',!prefs.mute)
 soundButton()
 if(canvas&&book){
  controls()
  if(view==='quiz'){endClue();questionAudio()}
 }
 if(prefs.mute)Kit.stopSpeaking()
}
function soundButton(){
 button('sounds',prefs.mute?'mute':'volume',prefs.mute?'Sound off':'Sound on',mute,true)
}
soundButton()
function unlocked(){
 const plan=Kit.getPlan()
 if(!plan?.lockToPlan||!HubCore.checkPlanAccess(plan,Kit.activity()).locked)return true
 location.replace('../index.html')
 return false
}
async function json(url){
 const res=await fetch(url,{cache:'no-cache'})
 if(!res.ok)throw Error('Story unavailable')
 return res.json()
}
function modal(name,body){
 $('heading').textContent=name;$('details').innerHTML=body
 if(!$('modal').open)$('modal').showModal()
}
function settings(){
 if(mode==='film')pause()
 const rows=[['speed','Voice speed'],['cc','Captions'],['calm','Less motion'],['sound','Sound effects'],['music','Music'],['read','Read questions aloud']]
 modal('Story settings',rows.map(([id,name])=>'<div class="setting">'+name+'<button class="pp-key" aria-label="'+name+'" id="set-'+id+'"></button></div>').join('')+(reader()?'':'<p>For questions without a recording, read aloud needs an English voice installed on this device.</p>'))
 for(const [id] of rows){
  const el=$('set-'+id)
  const refresh=()=>{el.textContent=id==='speed'?prefs.speed+'×':prefs[id]?'On':'Off';el.classList.toggle('is-lead',!!prefs[id]);if(id!=='speed')el.setAttribute('aria-pressed',prefs[id])}
  refresh();el.onclick=()=>{prefs[id]=id==='speed'?({.92:.85,.85:1,1:.92})[prefs.speed]:!prefs[id];savePrefs();refresh();if(view==='watch'){controls();draw()}}
 }
}
button('close','close','Close',()=>$('modal').close())
function reader(){
 return window.speechSynthesis?.getVoices().filter(v=>v.localService&&/^en[-_]/i.test(v.lang)).sort((a,b)=>Number(/GB/i.test(b.lang))-Number(/GB/i.test(a.lang)))[0]
}
