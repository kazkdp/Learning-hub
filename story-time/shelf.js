'use strict';
const starShape='<path d="M30 2L39 20L59 23L44 37L48 57L30 47L12 57L16 37L1 23L21 20Z" fill="#ecad3e" stroke="#fff6da" stroke-width="3" stroke-linejoin="round"/><path d="M30 4L30 31L4 24L22 21M30 31L56 24L43 36L46 54Z" fill="#ffce63"/>'
const star='<svg viewBox="-3 -3 66 66" aria-hidden="true">'+starShape+'</svg>'
function theatre(){
 const wing=side=>`<svg class="wing ${side}" aria-hidden="true" viewBox="0 0 250 720" preserveAspectRatio="none">
 <path d="M-10 -5H247Q221 59 150 73Q140 221 63 415Q94 500 124 735H-10" fill="#927cae" stroke="#fff0cc" stroke-width="5"/>
 <path d="M-5 22L163 19Q155 204 51 418Q79 477 112 730L-10 730" fill="#b59acc"/>
 <path d="M-6 48L126 56Q127 180 43 420Q82 586 79 730H-5" fill="#d7c2e4"/>
 <path d="M-10 24H91Q81 227 29 421Q54 586 52 730H0" fill="#a58bbf"/>
 <path d="M-10 -8H249Q190 87 86 106Q32 112 -5 80" fill="#78659a"/>
 <path d="M-10 -8H249Q180 74 91 86Q31 95 -5 69" fill="#ccb2df" stroke="#fff2d0" stroke-width="4"/>
 <path d="M-10 -8H242Q158 48 81 54Q22 61 -6 38" fill="#a28aba"/>
 <path d="M-5 413Q33 418 66 390L72 412Q39 443 -6 439" fill="#efbc54" stroke="#ffedb2" stroke-width="3"/>
 <path d="M60 411Q94 451 71 475" stroke="#be8736" stroke-width="5" fill="none"/>
 <path d="M71 469Q87 484 96 524Q75 539 55 528Q58 488 71 469" fill="#ecb449" stroke="#fff0c7" stroke-width="3"/><circle cx="72" cy="472" r="10" fill="#ffe19b"/>
 </svg>`
 $('scenery').innerHTML=wing('')+wing('right')+`<svg aria-hidden="true" class="foot" viewBox="0 0 1440 95" preserveAspectRatio="none"><path d="M0 0Q113 75 302 40T690 54T1140 40T1440 0V100H0" fill="#edc7c0" stroke="#fff5d7" stroke-width="5"/><path d="M0 22Q160 93 346 69T769 73T1150 63T1440 21V100H0" fill="#aa93c4" stroke="#ffefcc" stroke-width="4"/></svg>`
 $('title').insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" class="ribbon" viewBox="0 0 500 122"><path d="M4 28L72 32V121L4 113L28 73ZM496 28L428 32V121L496 113L472 73Z" fill="#c8877b"/><path d="M51 96L72 121V85H426V121L449 96" fill="#945557"/><path d="M51 9Q250 -4 449 9V97Q250 83 51 97Z" fill="#f3b39c" stroke="#fff1d4" stroke-width="3"/><path d="M62 20Q235 7 438 20M62 85Q235 73 438 85" fill="none" stroke="#b35e5a" stroke-width="2" stroke-dasharray="6 5"/></svg>`)
 for(const side of ['left','right'])for(const [offset,len,size] of [[20,10,3.25],[24.4,5,1.8]]){
  $('scenery').insertAdjacentHTML('beforeend',`<div class="hanging" style="${side}:${offset}%;height:${len}vh;width:${size}vw">${star}</div>`)
 }
}

function modal(name,body){
 $('heading').textContent=name;$('details').innerHTML=body
 if(!$('modal').open)$('modal').showModal()
}
function settings(){
 const rows=[['speed','Voice speed'],['cc','Captions'],['calm','Less motion'],['sound','Sound effects'],['music','Music'],['read','Read questions aloud']]
 modal('Story settings',rows.map(([id,name])=>'<div class="setting">'+name+'<button class="pp-key" aria-label="'+name+'" id="set-'+id+'"></button></div>').join('')+(reader()?'':'<p>For questions without a recording, read aloud needs an English voice installed on this device.</p>'))
 for(const [id] of rows){
  const el=$('set-'+id)
  const refresh=()=>{el.textContent=id==='speed'?prefs.speed+'×':prefs[id]?'On':'Off';el.classList.toggle('is-lead',!!prefs[id]);if(id!=='speed')el.setAttribute('aria-pressed',prefs[id])}
  refresh();el.onclick=()=>{prefs[id]=id==='speed'?({.92:.85,.85:1,1:.92})[prefs.speed]:!prefs[id];savePrefs();refresh()}
 }
}
button('close','close','Close',()=>$('modal').close())

let library=[]
function shelf(){
 if(!unlocked())return
 const saved=Kit.rawStore().settings?.['progress:story-time/story.html']?.data?.episodes||{}
 const count=Kit.starSummary().total
 $('report').innerHTML=star+count
 $('posters').innerHTML=library.map((b,i)=>{
  const e=saved[b.id+'@'+b.version]||{},[p,pos,scale]=b.poster
  const status=e.seen&&e.round&&!e.round.finished?'Continue questions':e.time>1?'Continue '+clock(e.time*b.speed/prefs.speed):e.seen?'Watched':''
  return `<button class="tile pp-sheet" data-story="${i}" data-paper="${paperFor(i)}"><span class="poster"><img alt="" src="${'../'+b.image}" style="object-position:${pos};--scale:scale(${scale});transform:var(--scale);transform-origin:${pos}"></span><span class="pin"></span><span class="tileInfo"><span class="playMark">${icon('play')}</span><span><span class="tileName">${html(b.title)}</span><span class="runtime">${icon('clock')}${clock(b.total*b.speed/prefs.speed)}</span></span></span>${status?'<span class="tag">'+status+'</span>':''}</button>`
 }).join('')

 $('posters').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{
   location.href='story.html?s='+encodeURIComponent(library[i].id)
 })
}
theatre()
button('settings','options','Story settings',settings)
$('report').onclick=()=>location.href='../my-stars.html'
$('modal').onclose=shelf
window.addEventListener('pageshow',()=>{if(library.length)shelf()})
if(unlocked())json('catalog.json').then(rows=>{library=rows;shelf()}).catch(()=>{
 $('pick').textContent='The stories could not load. Please try again.'
})
