/* Parent-only aggregates; no data leaves the device. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./math.js'),require('./kanji.js'));else root.StudyReport=factory(root.StudyMath,root.StudyKanji);})(typeof globalThis!=='undefined'?globalThis:this,function(M,K){
'use strict';
function shift(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
const point=(c,t)=>t?Math.round(c/t*100):null;
function mathInfo(s){if(!s)return null;const total=s.questions.length,answered=s.first.length,correct=s.first.reduce((n,a,i)=>n+Number(M.correct(s.questions[i],a||'')),0);return{id:s.id,total,answered,correct,score:answered===total?point(correct,total):null,done:s.phase==='done',elapsedMs:s.elapsedMs||0};}
function kanjiInfo(s){if(!s)return null;const total=s.questions.length,answered=s.answers.length,correct=s.answers.filter(a=>a.ok).length;return{id:s.id,total,answered,correct,score:answered===total?point(correct,total):null,done:s.phase==='done',elapsedMs:s.elapsedMs||0};}
function kanaInfo(s){if(!s)return null;return{id:s.id,total:s.questions.length,answered:Math.floor(s.steps.length/3),steps:s.steps.length,done:s.phase==='done',elapsedMs:s.elapsedMs||0};}
function analyze(state,p,through,days){const dates=Array.from({length:days},(_,i)=>shift(through,i-days+1)),start=dates[0];
 const filter=list=>(list||[]).filter(s=>s.profileId===p.id&&s.date>=start&&s.date<=through);
 const ms=filter(state.sessions),ks=filter(state.kanjiSessions),ns=filter(state.kanaSessions);
 const index=arr=>new Map(arr.map(s=>[s.date,s]));
 const m=index(ms.filter(s=>s.mode==='daily')),k=index(ks),n=index(ns);
 const rows=dates.map(date=>({date,math:mathInfo(m.get(date)),kanji:kanjiInfo(k.get(date)),kana:kanaInfo(n.get(date))}));
 const mw={},kw={};
 function add(store,key,title,ok,date,extra={}){const x=store[key]||(store[key]={key,title,attempts:0,wrong:0,last:'',lastOk:null,...extra});x.attempts++;x.wrong+=Number(!ok);if(date>=x.last){x.last=date;x.lastOk=!!ok;}}
 ms.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.created.localeCompare(b.created)).forEach(s=>s.first.forEach((ans,i)=>{const q=s.questions[i];add(mw,q.unit,M.byId[q.unit]?.label||q.unit,M.correct(q,ans||''),s.date);}));
 ks.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.created.localeCompare(b.created)).forEach(s=>s.answers.forEach((a,i)=>{const q=s.questions[i];add(kw,q.char+'|'+q.mode,q.char,!!a.ok,s.date,{mode:q.mode,grade:q.grade});}));
 const rank=store=>Object.values(store).filter(x=>x.wrong>0).map(x=>({...x,rate:point(x.wrong,x.attempts)})).sort((a,b)=>b.rate-a.rate||b.wrong-a.wrong||b.attempts-a.attempts||a.key.localeCompare(b.key));
 const avg=subject=>{const scores=rows.map(r=>r[subject]?.score).filter(Number.isFinite);return scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null;};
 const sumTime=[...ms,...ks,...ns].reduce((t,s)=>t+(s.elapsedMs||0),0);
 return{rows,today:rows.at(-1),mathWeak:rank(mw),kanjiWeak:rank(kw),averageMath:avg('math'),averageKanji:avg('kanji'),mathDays:rows.filter(r=>r.math?.done).length,kanjiDays:rows.filter(r=>r.kanji?.done).length,kanaDays:rows.filter(r=>r.kana?.done).length,totalKana:rows.reduce((sum,r)=>sum+(r.kana?.answered||0),0),sumTime};
}
return {shift,analyze,mathInfo,kanjiInfo,kanaInfo};
});
