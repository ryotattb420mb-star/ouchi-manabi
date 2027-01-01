/* Original offline study planning and geometric handwriting matching.
   No ML model, no external requests; handwriting judgment is advisory. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./kanji-data.js'),require('./kanji-strokes.js'));else root.StudyKanji=factory(root.KANJI_DATA,root.KANJI_STROKES);})(typeof globalThis!=='undefined'?globalThis:this,function(data,strokes){
'use strict';
const byChar=Object.fromEntries(data.map(row=>[row.char,row]));
const list=grade=>data.filter(r=>r.grade<=Number(grade));
function rng(seed){let h=2166136261;for(const x of String(seed)){h^=x.codePointAt(0);h=Math.imul(h,16777619);}return()=>{h+=0x6d2b79f5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const key=(c,mode)=>c+'|'+mode;
function defaults(grade){return {enabled:[],readCount:grade==='4'?10:5,writeCount:grade==='4'?10:5};}
function settings(p){const base=defaults(p.grade);return p.kanji?{...base,...p.kanji,enabled:p.kanji.enabled.filter(c=>byChar[c]&&byChar[c].grade<=Number(p.grade))}:base;}
function shift(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
const intervals=[3,7,14,30,60,90];
function mastery(sessions){const m={};for(const s of sessions.filter(s=>s.phase==='done').slice().sort((a,b)=>a.date.localeCompare(b.date)||a.created.localeCompare(b.created))){s.questions.forEach((q,i)=>{const a=s.answers[i];if(!a)return;const id=key(q.char,q.mode),old=m[id]||{correct:0,wrong:0,streak:0,due:s.date,last:null};const streak=a.ok?old.streak+1:0;const delay=a.ok?intervals[Math.min(streak-1,intervals.length-1)]:1;m[id]={correct:old.correct+(a.ok?1:0),wrong:old.wrong+(a.ok?0:1),streak,due:shift(s.date,delay),last:s.date,lastOk:a.ok};});}return m;}
function progress(c,stats){const a=stats[key(c,'read')],b=stats[key(c,'write')];if(!a&&!b)return'new';if(a?.lastOk===false||b?.lastOk===false)return'weak';if((a?.streak||0)>=3&&(b?.streak||0)>=3)return'mastered';return'learning';}
function options(row,r,grade){const all=Array.from(new Set(list(grade).map(a=>a.reading))).filter(a=>a!==row.reading);const near=shuffle(all.filter(x=>Math.abs(x.length-row.reading.length)<=1),r);const rest=shuffle(all.filter(x=>!near.includes(x)),r);return shuffle([row.reading,...near.concat(rest).slice(0,3)],r);}
function makeSession(p,date,history){const cfg=settings(p),pool=Array.from(new Set(cfg.enabled)).map(c=>byChar[c]).filter(Boolean);const stats=mastery(history),questions=[];
 for(const [mode,count] of [['read',cfg.readCount],['write',cfg.writeCount]]){const r=rng(p.id+'|'+date+'|'+mode+'|kanji-v1'),rank=shuffle(pool,r);
 // Overdue first, then unseen, then already practiced (closest due date first).
 rank.sort((a,b)=>{const aa=stats[key(a.char,mode)],bb=stats[key(b.char,mode)];
 const bucket=t=>t&&t.due<=date?0:!t?1:2;
 return bucket(aa)-bucket(bb)||((aa?.due||'').localeCompare(bb?.due||''));});
 for(const row of rank.slice(0,Math.min(count,pool.length)))questions.push({char:row.char,grade:row.grade,mode,reading:row.reading,example:row.example,options:mode==='read'?options(row,r,p.grade):[]});}
 return questions;
}
function bounds(lines){let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;for(const line of lines)for(const [x,y] of line){xmin=Math.min(xmin,x);ymin=Math.min(ymin,y);xmax=Math.max(xmax,x);ymax=Math.max(ymax,y);}return {cx:(xmin+xmax)/2,cy:(ymin+ymax)/2,scale:Math.max(xmax-xmin,ymax-ymin,0.02)};}
function resample(line,n=24){if(!line.length)return Array.from({length:n},()=>[0,0]);const cum=[0];for(let i=1;i<line.length;i++)cum.push(cum[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const len=cum.at(-1);if(len<1e-9)return Array.from({length:n},()=>line[0].slice());let j=0;const out=[];for(let i=0;i<n;i++){const target=len*i/(n-1);while(j<cum.length-2&&cum[j+1]<target)j++;const d=cum[j+1]-cum[j];const f=d>0?(target-cum[j])/d:0;out.push([line[j][0]+(line[j+1][0]-line[j][0])*f,line[j][1]+(line[j+1][1]-line[j][1])*f]);}return out;}
function norm(lines){const b=bounds(lines);return lines.map(line=>resample(line).map(([x,y])=>[(x-b.cx)/b.scale,(y-b.cy)/b.scale]));}
const normalized={};
function ref(c){if(!strokes[c])return null;return normalized[c]||(normalized[c]=norm(strokes[c].samples));}
function dist(a,b,rev=false){let e=0;for(let i=0;i<a.length;i++){const j=rev?a.length-1-i:i;const dx=a[i][0]-b[j][0],dy=a[i][1]-b[j][1];e+=dx*dx+dy*dy;}return Math.sqrt(e/a.length);}
// Minimum-cost square bipartite matching (Hungarian algorithm).
function assignment(cost){const n=cost.length,u=Array(n+1).fill(0),v=Array(n+1).fill(0),p=Array(n+1).fill(0),way=Array(n+1).fill(0);for(let i=1;i<=n;i++){p[0]=i;let j0=0;const min=Array(n+1).fill(Infinity),used=Array(n+1).fill(false);do{used[j0]=true;let i0=p[j0],delta=Infinity,j1=0;for(let j=1;j<=n;j++)if(!used[j]){const c=cost[i0-1][j-1]-u[i0]-v[j];if(c<min[j]){min[j]=c;way[j]=j0;}if(min[j]<delta){delta=min[j];j1=j;}}for(let j=0;j<=n;j++){if(used[j]){u[p[j]]+=delta;v[j]-=delta;}else min[j]-=delta;}j0=j1;}while(p[j0]!==0);do{const j1=way[j0];p[j0]=p[j1];j0=j1;}while(j0!==0);}
const a=Array(n);for(let j=1;j<=n;j++)a[p[j]-1]=j-1;return a;}
function match(a,b){const n=a.length;if(!n||b.length!==n)return null;const f=a.map(x=>b.map(y=>dist(x,y))),r=a.map(x=>b.map(y=>dist(x,y,true))),cost=f.map((row,i)=>row.map((e,j)=>Math.min(e,r[i][j]))),m=assignment(cost);let error=0,ordered=0,direction=true;for(let i=0;i<n;i++){const j=m[i];error+=cost[i][j];ordered+=cost[i][i];if(r[i][j]+.035<f[i][j])direction=false;}error/=n;ordered/=n;return {error,order:ordered-error<.025,direction,assignment:m,ordered};}
function validLines(lines){return Array.isArray(lines)?lines.filter(line=>Array.isArray(line)&&line.length>0&&line.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))):[];}
function evaluate(char,lines){lines=validLines(lines);const target=ref(char),actualCount=lines.length,expectedCount=target?.length||0;if(!target||!actualCount||actualCount>40)return {available:!!target,actualCount,expectedCount,shape:null,order:null,direction:null,candidates:[],suggestion:'review'};
const a=norm(lines),same=actualCount===expectedCount;const own=same?match(a,target):null;
const candidates=[];for(const row of data){const r=strokes[row.char];if(r.samples.length!==actualCount)continue;const m=row.char===char&&own?own:match(a,ref(row.char));if(m)candidates.push({char:row.char,error:m.error});}
candidates.sort((x,y)=>x.error-y.error);const top=candidates.slice(0,3).map(x=>({char:x.char,similarity:Math.round(100*Math.max(0,1-x.error/.30))}));
const clear=own&&candidates[0]?.char===char&&(candidates[1]?.error??1)-own.error>.025;
const quality=own?Math.round(100*Math.max(0,1-own.error/.30)):null;
return {available:true,actualCount,expectedCount,shape:quality,order:own?.order??null,direction:own?.direction??null,candidates:top,suggestion:own&&clear&&own.error<.10&&own.order&&own.direction?'looks-good':'review'};
}
function score(s){const correct=s.answers.filter(a=>a.ok).length,total=s.questions.length;return {correct,total,point:total?Math.round(correct*100/total):0};}
function validateProfile(p){if(p.kanji===undefined)return true;const k=p.kanji;return k&&Array.isArray(k.enabled)&&new Set(k.enabled).size===k.enabled.length&&k.enabled.every(c=>byChar[c])&&['readCount','writeCount'].every(n=>Number.isInteger(k[n])&&k[n]>=0&&k[n]<=100);}
function validEvaluation(e){if(e==null)return true;return typeof e==='object'&&typeof e.available==='boolean'&&Number.isInteger(e.actualCount)&&e.actualCount>=0&&e.actualCount<=10000&&Number.isInteger(e.expectedCount)&&e.expectedCount>=0&&e.expectedCount<=30&&(e.shape===null||Number.isInteger(e.shape)&&e.shape>=0&&e.shape<=100)&&[e.order,e.direction].every(v=>v===null||typeof v==='boolean')&&['looks-good','review'].includes(e.suggestion)&&Array.isArray(e.candidates)&&e.candidates.length<=3&&e.candidates.every(c=>c&&byChar[c.char]&&Number.isInteger(c.similarity)&&c.similarity>=0&&c.similarity<=100);}
function validateSessions(sessions,ids){if(!Array.isArray(sessions)||sessions.length>100000)return false;const seen=new Set(),days=new Set();for(const s of sessions){if(!s||typeof s.id!=='string'||seen.has(s.id)||!ids.has(s.profileId)||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||!['1','4'].includes(s.grade)||!['first','done'].includes(s.phase)||!Array.isArray(s.questions)||!s.questions.length||s.questions.length>200||!Array.isArray(s.answers)||s.answers.length>s.questions.length||(s.phase==='done')!==(s.answers.length===s.questions.length)||!Number.isFinite(s.elapsedMs)||s.elapsedMs<0||typeof s.created!=='string'||!Array.isArray(s.memo)||s.memo.some(a=>!Array.isArray(a)||a.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n)||n<0||n>1))))return false;seen.add(s.id);const day=s.profileId+'|'+s.date;if(days.has(day))return false;days.add(day);const qids=new Set();for(const q of s.questions){if(!q||!byChar[q.char]||!['read','write'].includes(q.mode)||q.grade!==byChar[q.char].grade||q.grade>Number(s.grade)||typeof q.reading!=='string'||q.reading.length>20||typeof q.example!=='string'||q.example.length>200||!q.example.includes('['+q.char+']')||!Array.isArray(q.options)||(q.mode==='read'&&(q.options.length!==4||!q.options.includes(q.reading)||q.options.some(x=>typeof x!=='string'||x.length>20)||new Set(q.options).size!==4))||qids.has(key(q.char,q.mode)))return false;qids.add(key(q.char,q.mode));}
if(s.answers.some((a,i)=>!a||typeof a.ok!=='boolean'||typeof a.response!=='string'||a.response.length>100||!validEvaluation(a.evaluation)||(s.questions[i].mode==='read'&&a.ok!==(a.response===s.questions[i].reading))))return false;
if(s.evaluation!=null&&(!validEvaluation(s.evaluation)||s.answers.length===s.questions.length||s.questions[s.answers.length]?.mode!=='write'))return false;
}return true;}
return {data,strokes,byChar,list,key,defaults,settings,shift,mastery,progress,makeSession,evaluate,score,validateProfile,validateSessions,resample,match,norm};
});
