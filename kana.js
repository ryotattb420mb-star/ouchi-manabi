/* Original daily kana practice. All recognition and scheduling are local. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./kana-data.js'),require('./kana-strokes.js'),require('./kanji.js'));else root.StudyKana=factory(root.KANA_DATA,root.KANA_STROKES,root.StudyKanji);})(typeof globalThis!=='undefined'?globalThis:this,function(data,strokes,K){
'use strict';
const byChar=Object.fromEntries(data.map(r=>[r.char,r]));
const groups=[['hira-basic','ひらがな：基本46字'],['kata-basic','カタカナ：基本46字'],['hira-voiced','ひらがな：濁音・半濁音'],['kata-voiced','カタカナ：濁音・半濁音'],['hira-small','ひらがな：小さい文字'],['kata-small','カタカナ：小さい文字']];
const modes=['trace','copy','listen'];
const defaults=()=>({groups:['hira-basic'],count:5,guide:true});
function settings(p){return p.kana?{...defaults(),...p.kana,groups:p.kana.groups.slice()}:defaults();}
const pool=cfg=>data.filter(r=>cfg.groups.includes(r.script+'-'+r.level));
function rng(seed){let x=2166136261;for(const c of String(seed)){x^=c.codePointAt(0);x=Math.imul(x,16777619);}return()=>{x+=0x6d2b79f5;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function soundKey(c){const r=byChar[c];if(!r)return '';if(r.level==='small')return r.spoken;return ({'ぢ':'じ','づ':'ず','を':'お'}[r.spoken]||r.spoken);}
function historyStats(sessions){const stats={};for(const s of sessions.filter(s=>s.phase==='done').slice().sort((a,b)=>a.date.localeCompare(b.date))){for(let i=0;i<s.questions.length;i++){const char=s.questions[i].char,steps=s.steps.slice(i*3,i*3+3),rec=stats[char]||{count:0,last:'',needs:false};rec.count++;rec.last=s.date;rec.needs=steps.some(st=>st.mode==='listen'?(st.tries>1||st.assisted):!st.assessment?.close);stats[char]=rec;}}return stats;}
function options(row,allowed,rand){const other=allowed.filter(x=>x.script===row.script&&x.char!==row.char&&soundKey(x.char)!==soundKey(row.char));const same=other.filter(x=>x.level===row.level),rest=other.filter(x=>x.level!==row.level);
 const choices=[],sounds=new Set([soundKey(row.char)]);for(const x of shuffle(same,rand).concat(shuffle(rest,rand))){const k=soundKey(x.char);if(sounds.has(k))continue;sounds.add(k);choices.push(x.char);if(choices.length===2)break;}return shuffle([row.char,...choices],rand);}
function makeQuestions(p,day,history=[]){const cfg=settings(p),allowed=pool(cfg),stats=historyStats(history),rand=rng(p.id+'|'+day+'|kana-v1');
 // Introduce the familiar table order first, with a gentle repeat after a missed sound or uncertain tracing.
 // Never allow one difficult character to monopolize the day; fill the other slots with least-practiced characters.
 const sorted=allowed.slice().sort((a,b)=>(stats[a.char]?.count||0)-(stats[b.char]?.count||0)||a.index-b.index);
 const review=allowed.filter(r=>stats[r.char]?.needs&&stats[r.char].last!==day).sort((a,b)=>stats[a.char].last.localeCompare(stats[b.char].last)||a.index-b.index);
 const preferred=review.slice(0,Math.min(1,Math.max(0,cfg.count-1)));
 const selected=preferred.concat(sorted.filter(r=>!preferred.includes(r))).slice(0,cfg.count);
 return selected.map(row=>({char:row.char,options:options(row,allowed,rand)}));}
function assess(char,lines,mode){const target=strokes[char]?.samples;if(!target)return{close:false,count:false,order:null,direction:null};
 const valid=Array.isArray(lines)?lines.filter(l=>Array.isArray(l)&&l.length&&l.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))):[];
 if(valid.length!==target.length)return{close:false,count:false,order:null,direction:null};
 const match=K.match(K.norm(valid),K.norm(target));if(!match)return{close:false,count:true,order:null,direction:null};
 let absolute=0,n=0;for(let i=0;i<valid.length;i++){const a=K.resample(valid[i]);for(let j=0;j<a.length;j++){absolute+=Math.hypot(a[j][0]-target[i][j][0],a[j][1]-target[i][j][1]);n++;}}absolute/=Math.max(1,n);
 // Hints, not grades: do not block or penalize a child if their letter differs.
 const close=match.error<.14&&match.order&&match.direction&&(mode!=='trace'||absolute<.16);
 return {close,count:true,order:match.order,direction:match.direction};}
function next(s){if(s.steps.length===s.questions.length*3)return null;const i=Math.floor(s.steps.length/3);return {i,mode:modes[s.steps.length%3],q:s.questions[i]};}
const validAssessment=a=>a!==null&&typeof a==='object'&&typeof a.close==='boolean'&&typeof a.count==='boolean'&&[a.order,a.direction].every(x=>x===null||typeof x==='boolean');
function validateProfile(p){if(p.kana===undefined)return true;const cfg=p.kana;return !!cfg&&Array.isArray(cfg.groups)&&cfg.groups.length>0&&new Set(cfg.groups).size===cfg.groups.length&&cfg.groups.every(id=>groups.some(g=>g[0]===id))&&Number.isInteger(cfg.count)&&cfg.count>=1&&cfg.count<=10&&typeof cfg.guide==='boolean';}
function validMemo(a){return Array.isArray(a)&&a.length<=1000&&a.every(l=>Array.isArray(l)&&l.length<=100000&&l.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1)));}
function validateSessions(sessions,ids){if(!Array.isArray(sessions)||sessions.length>100000)return false;const days=new Set(),keys=new Set();for(const s of sessions){if(!s||typeof s.id!=='string'||keys.has(s.id)||!ids.has(s.profileId)||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||typeof s.created!=='string'||!Number.isFinite(s.elapsedMs)||s.elapsedMs<0||!['first','done'].includes(s.phase)||!Array.isArray(s.questions)||s.questions.length<1||s.questions.length>10||!Array.isArray(s.steps)||s.steps.length>s.questions.length*3||(s.phase==='done')!==(s.steps.length===s.questions.length*3)||!validMemo(s.memo)||!Number.isInteger(s.tries)||s.tries<0||s.tries>100000||typeof s.assisted!=='boolean'||(s.assessment!==null&&!validAssessment(s.assessment)))return false;
 const dateKey=s.profileId+'|'+s.date;if(days.has(dateKey))return false;days.add(dateKey);keys.add(s.id);
 const chars=new Set();for(const q of s.questions){if(!q||!byChar[q.char]||chars.has(q.char)||!Array.isArray(q.options)||q.options.length!==3||!q.options.includes(q.char)||new Set(q.options).size!==3||new Set(q.options.map(soundKey)).size!==3||q.options.some(c=>!byChar[c]||byChar[c].script!==byChar[q.char].script))return false;chars.add(q.char);}
 for(let i=0;i<s.steps.length;i++){const a=s.steps[i],q=s.questions[Math.floor(i/3)],mode=modes[i%3];if(!a||a.char!==q.char||a.mode!==mode)return false;if(mode==='listen'){if(a.choice!==q.char||!Number.isInteger(a.tries)||a.tries<1||a.tries>100001||typeof a.assisted!=='boolean')return false;}else if(!validAssessment(a.assessment))return false;}
 const n=next(s);if(s.assessment!==null&&(!n||n.mode==='listen'))return false;
 if((s.tries||s.assisted)&&(!n||n.mode!=='listen'))return false;
 }return true;}
return {data,strokes,byChar,groups,modes,defaults,settings,pool,soundKey,historyStats,makeQuestions,assess,next,validateProfile,validateSessions};
});
