/* One-device, reversible answer commits. No changes to question sets or old data formats. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.StudyRevision=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const LIMIT=5,POINT_LIMIT=30000,AFTER_STROKE=320,AFTER_ADVANCE=500;
const copy=x=>JSON.parse(JSON.stringify(x));
function validMemo(m){return Array.isArray(m)&&m.length<=1000&&m.reduce((n,l)=>n+(Array.isArray(l)?l.length:POINT_LIMIT+1),0)<=POINT_LIMIT&&m.every(l=>Array.isArray(l)&&l.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1)));}
function captureMemo(m){if(!Array.isArray(m))return [];let out=m.slice(0,1000).map(l=>l.slice()),total=out.reduce((n,l)=>n+l.length,0);if(total>POINT_LIMIT){const stride=Math.ceil(total/(POINT_LIMIT-2000));out=out.map(l=>l.filter((_,i)=>i===0||i===l.length-1||i%stride===0));}return copy(out);}
function record(s,kind){let index;if(kind==='math-first')index=s.first.length;else if(kind==='math-retry')index=s.retry.length;else if(kind==='kanji')index=s.answers.length;else if(kind==='kana')index=s.steps.length;else throw Error('revision kind');
 const e={kind,index,memo:captureMemo(s.memo)};
 if(kind.startsWith('math'))e.draft=String(s.draft||'');
 if(kind==='kana'){e.tries=s.tries||0;e.assisted=!!s.assisted;}
 const log=(s.undoLog||[]).slice(-LIMIT+1);log.push(e);s.undoLog=log;
}
function canUndo(s){const e=s?.undoLog?.at(-1);if(!e)return false;
 switch(e.kind){case'math-first':return s.first?.length===e.index+1&&s.retry?.length===0;case'math-retry':return s.retry?.length===e.index+1;case'kanji':return s.answers?.length===e.index+1;case'kana':return s.steps?.length===e.index+1;default:return false;}}
function undo(s){if(!canUndo(s))return false;const e=s.undoLog.pop();
 s.finished=null;s.memo=copy(e.memo);
 if(e.kind==='math-first'){s.first.pop();s.retry=[];s.wrong=[];s.initialCorrect=null;s.initialScore=null;s.phase='first';s.draft=e.draft;}
 else if(e.kind==='math-retry'){s.retry.pop();s.phase='retry';s.draft=e.draft;}
 else if(e.kind==='kanji'){s.answers.pop();s.phase='first';s.evaluation=null;s.draft='';}
 else {s.steps.pop();s.phase='first';s.assessment=null;s.tries=e.tries;s.assisted=e.assisted;}
 if(!s.undoLog.length)delete s.undoLog;
 return true;
}
function validateLog(s,subject){
 if(s.undoLog===undefined)return true;if(!Array.isArray(s.undoLog)||s.undoLog.length>LIMIT)return false;
 let lastFirst=-1,lastRetry=-1,last=-1,seenRetry=false;
 for(const e of s.undoLog){if(!e||!Number.isInteger(e.index)||e.index<0||!validMemo(e.memo))return false;
 if(subject==='math'){
   if(!['math-first','math-retry'].includes(e.kind)||typeof e.draft!=='string'||e.draft.length>40)return false;
   if(e.kind==='math-first'){if(seenRetry||e.index>=s.first.length||(lastFirst>=0&&e.index!==lastFirst+1))return false;lastFirst=e.index;}
   else{if(e.index>=s.retry.length||(lastRetry>=0&&e.index!==lastRetry+1))return false;seenRetry=true;lastRetry=e.index;}
 }else {
   if(e.kind!==subject||(last>=0&&e.index!==last+1)||e.index>=(subject==='kanji'?s.answers.length:s.steps.length))return false;last=e.index;
   if(subject==='kana'&&(!Number.isInteger(e.tries)||e.tries<0||e.tries>100000||typeof e.assisted!=='boolean'||(e.index%3!==2&&(e.tries!==0||e.assisted))))return false;
 }}
 if(s.undoLog.length&&!canUndo(s))return false;
 if(subject==='math'&&lastFirst>=0&&lastRetry>=0&&lastFirst!==s.first.length-1)return false;
 return true;
}
function prune(state,day){for(const list of [state.sessions||[],state.kanjiSessions||[],state.kanaSessions||[]])for(const s of list)if(s.date!==day&&s.undoLog)delete s.undoLog;}
function shouldBlock({drawing=false,canvasOrigin=false,keyboard=false,sinceStroke=Infinity,sinceAdvance=Infinity,advances=false}){
 if(drawing)return true;if(canvasOrigin&&!keyboard)return true;
 return advances&&(sinceStroke<AFTER_STROKE||sinceAdvance<AFTER_ADVANCE);
}
return{LIMIT,POINT_LIMIT,AFTER_STROKE,AFTER_ADVANCE,record,canUndo,undo,validateLog,prune,shouldBlock};
});
