'use strict';
// State-machine test. Browser APIs are minimal in-memory doubles, NOT a real browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),M=require('../math.js'),crypto=require('node:crypto').webcrypto;
const code=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
const init=code.lastIndexOf('(async()=>{try{db=await openDB();');
assert(init>0);
const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},addEventListener(){}});return nodes.get(id);};
let stored;const fakeDB={transaction(){const tx={objectStore(){return {put(data){stored=JSON.parse(JSON.stringify(data));queueMicrotask(()=>tx.oncomplete());}};}};return tx;}};
const ctx=vm.createContext({StudyMath:M,crypto,TextEncoder,URL,location:{href:'https://example.test/demo/'},Intl,Date,performance,console,setTimeout,clearTimeout,setInterval:()=>0,document:{getElementById:node,querySelectorAll:()=>[],addEventListener(){}},navigator:{},window:{addEventListener(){},scrollTo(){}},dbMock:fakeDB});
vm.runInContext(code.slice(0,init),ctx);
const run=x=>vm.runInContext(x,ctx),snap=()=>JSON.parse(JSON.stringify(run('state')));
(async()=>{
 run("db=dbMock;state=blankState();globalThis.actualQuiz=quiz;globalThis.actualResult=result;quiz=()=>{view='quiz'};result=done=>{view=done?'finished':'review'};snd=()=>{};");
 await run("setPin('2468')");assert.equal(stored.pin.hash.length,64);assert.equal(await run("digest('2468',state.pin.salt).then(v=>v===state.pin.hash)"),true);assert.equal(await run("digest('0000',state.pin.salt).then(v=>v===state.pin.hash)"),false);
 run("state.profiles.push({id:'a',name:'テスト',grade:'4',icon:'🐶',count:50,enabled:M.getUnits('4').map(u=>u.id)},{id:'b',name:'テスト2',grade:'1',icon:'🐱',count:20,enabled:M.getUnits('1').map(u=>u.id)},{id:'c',name:'テスト3',grade:'k',icon:'🐻',count:5,enabled:[]});activeProfile=state.profiles[0];");
 await run("startSession('daily')");let first=snap().sessions[0];assert.equal(first.questions.length,50);assert.equal(first.subject,'math');assert.equal(first.phase,'first');assert.equal(stored.sessions[0].questions.length,50);
 // Exercise real UI template for a first problem (not a DOM/layout test).
 run('actualQuiz()');assert(node('app').innerHTML.includes('のこり 50 もん'));assert(node('app').innerHTML.includes('data-key="0"'));assert(!node('app').innerHTML.includes('<input'));assert(!node('app').innerHTML.includes('さいしょの けっか'));
 run("tapKey('0')");await run('saveQueue');assert.equal(stored.sessions[0].draft,'0');
 await run("submit(false)");assert.equal(stored.sessions[0].first[0],'0');assert.equal(stored.sessions[0].phase,'first');
 // Simulated reload from the persisted snapshot; generated session is unchanged.
 ctx.restoredData=JSON.parse(JSON.stringify(stored));run("state=restoredData;activeProfile=state.profiles[0];activeSession=dailyFor(activeProfile.id);");
 await run("startSession('daily')");assert.equal(snap().sessions.length,1);assert.deepEqual(snap().sessions[0].questions,first.questions);
 for(let i=1;i<50;i++){
  if(i===7){await run('submit(true)');continue;}
  run('activeSession.draft=M.answerText(questionAt()).split(" または ")[0]');await run('submit(false)');
 }
 let s=snap().sessions[0];assert.equal(s.phase,'review');assert.deepEqual(s.wrong,[0,7]);assert.equal(s.initialCorrect,48);assert.equal(s.initialScore,96);assert.equal(run('score(activeSession).point'),96);
 run('actualResult(false)');assert(node('app').innerHTML.includes('もういちど やってみよう'));assert(!node('app').innerHTML.includes('せいかい：'));
 run("activeSession.phase='retry'");
 for(let i=0;i<2;i++){run('activeSession.draft=M.answerText(questionAt()).split(" または ")[0]');await run('submit(false)');}
 s=snap().sessions[0];assert.equal(s.phase,'done');assert.equal(s.initialScore,96);assert.equal(run('doneDates("a").size'),1);assert.equal(run('score(activeSession).correct'),48);
 run('actualResult(true)');assert(node('app').innerHTML.includes('せいかい：'));assert(node('app').innerHTML.includes('96'));
 await run("startSession('practice')");assert.equal(snap().sessions.length,2);assert.equal(new Set(snap().sessions.flatMap(x=>x.questions.map(M.key))).size,60);
 await run("startSession('practice')");assert.equal(snap().sessions.length,2);
 run("state.profiles[0].grade='1';state.profiles[0].count=20;state.profiles[0].enabled=M.getUnits('1').map(u=>u.id);state.lastBackup=new Date().toISOString();");await run('persist()');assert.deepEqual(snap().sessions[0].questions,first.questions);
 const backup={format:'ouchi-manabi-backup',version:1,data:snap()};ctx.backup=backup;
 assert.deepEqual(JSON.parse(JSON.stringify(run('validateBackup(backup)'))),backup.data);
 ctx.bad=JSON.parse(JSON.stringify(backup));ctx.bad.data.sessions[0].wrong=[1,7];assert.throws(()=>run('validateBackup(bad)'));
 ctx.bad=JSON.parse(JSON.stringify(backup));ctx.bad.data.sessions[0].questions[1]=ctx.bad.data.sessions[0].questions[0];assert.throws(()=>run('validateBackup(bad)'));
 ctx.bad=JSON.parse(JSON.stringify(backup));ctx.bad.data.profiles[0].enabled=['unlearned'];assert.throws(()=>run('validateBackup(bad)'));
 run("parentAuthorized=true;parentTab='records';parentChild='a';parent()");assert(node('app').innerHTML.includes('96点'));assert(node('app').innerHTML.includes('苦手な単元'));
 // Cache policy exercise with fake Service Worker / CacheStorage. No browser/offline assertion.
 const events={},cacheOps=[],keys=['unrelated','ouchi-manabi-shell:/demo/:previous'],cache={addAll:async assets=>{cacheOps.push(['addAll',Array.from(assets)]);},match:async x=>({cached:typeof x==='string'?x:x.url})};
 const sw=vm.createContext({URL,fetch:()=>{throw Error('unexpected network');},self:{location:{origin:'https://example.test'},registration:{scope:'https://example.test/demo/'},clients:{claim:async()=>cacheOps.push(['claim'])},addEventListener:(name,fn)=>events[name]=fn},caches:{open:async()=>cache,keys:async()=>keys,delete:async n=>cacheOps.push(['delete',n])}});
 vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../sw.js'),'utf8'),sw);
 let promise;events.install({waitUntil:x=>promise=x});await promise;assert(cacheOps[0][1].includes('./app.js'));assert(cacheOps[0][1].includes('./math.js'));assert(cacheOps[0][1].includes('./index.html'));
 events.activate({waitUntil:x=>promise=x});await promise;assert(cacheOps.some(x=>x[0]==='delete'&&x[1]==='ouchi-manabi-shell:/demo/:previous'));assert(!cacheOps.some(x=>x[1]==='unrelated'));
 events.fetch({request:{method:'GET',mode:'navigate',url:'https://example.test/demo/'},respondWith:x=>promise=x});assert.equal((await promise).cached,'./index.html');
 console.log('PASS 状態遷移：暗証番号ハッシュ、3プロフィール、途中保存／復元、1回目一括採点、誤答2問再挑戦、96点保持、日次固定、追加練習、同日重複防止、学年変更、バックアップ形式検証、保護者記録テンプレート');
 console.log('PASS Service Workerロジック：必要ファイルの登録、旧キャッシュの削除、無関係なキャッシュ保持、ナビゲーションのキャッシュ応答');
 console.log('注：IndexedDBとService Workerはテスト用モック。実ブラウザによる動作検証ではありません。');
})().catch(e=>{console.error(e);process.exitCode=1;});
