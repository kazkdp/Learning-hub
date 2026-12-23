'use strict';
// Stars owns all awards and session records. Save just the latest bookmark and quiz per book.
const guard=Guard.create()
const skills={who:'Who',what:'What happened',where:'Where',when:'When',why:'Why',feelings:'Feelings',sequence:'Story order',evidence:'Proof sentence'}
function episodeKey(b){return b.id+'@'+b.version}
function persist(){
 const saved=Stars.load()||{}
 saved.episodes??={}
 saved.episodes[episodeKey(book)]=entry
 Stars.save(saved)
}
function currentSession(entry){
 if(!entry.round||entry.round.finished)entry.round={questions:[],index:0}
 return entry.round
}
function scoreItem(q,item){
 if(item.result)return
 const first=!item.tried.length
 const g=guard.finishItem(first)
 const meta={
  band:book.band,stageId:book.id,branch:q.part,prompt:q.q,
  skillTag:['who','what','when','where'].includes(q.type)?'literal':q.type,
  support:item.before?'prompted':'none',hints:item.tried.length+(item.before?1:0),
  impulsive:g.impulsive,ms:g.ms
 }
 const id=book.id+':'+q.id
 if(first)Stars.win(skills[q.type],id,meta)
 else Stars.miss(skills[q.type],id,{...meta,errorType:q.type})
 item.result={firstTry:first,impulsive:g.impulsive,support:meta.support}
 persist()
}
function finishRound(){
 if(round.finished)return
 round.finished=true
 persist()
 const tried=round.questions.filter(x=>x.result&&!x.result.impulsive).length
 Stars.done({kind:'story',storyId:book.id,tried,fullSitting:true,quiet:true})
}
