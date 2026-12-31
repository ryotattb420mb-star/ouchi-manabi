/* Original daily math generator. All arithmetic uses integers or rational pairs. */
(function(root,factory){const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api; else root.StudyMath=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const units=[
['g1_add','小1','10までのたし算・ひき算'],['g1_parts','小1','いくつといくつ'],['g1_three','小1','3つの数の計算'],['g1_carry','小1','くり上がりのたし算'],['g1_borrow','小1','くり下がりのひき算'],['g1_100','小1','100までの数の計算'],
['r_carry','復習','くり上がり・くり下がり'],['r_table','復習','九九'],['r_addsub','復習','たし算・ひき算の筆算'],['r_mul','復習','かけ算の筆算'],['r_rem','復習','あまりのあるわり算'],
['g4_div1','小4','わり算の筆算（÷1けた）'],['g4_div2','小4','わり算の筆算（÷2けた）'],['g4_decadd','小4','小数のたし算・ひき算'],['g4_decmul','小4','小数 × 整数'],['g4_decdiv','小4','小数 ÷ 整数'],['g4_frac','小4','分数のたし算・ひき算'],['g4_mix','小4','（ ）と四則の計算'],['g4_rule','小4','計算のきまり'],['g4_large','小4','大きな数'],['g4_round','小4','がい数']
].map(([id,group,label])=>({id,group,label}));
const getUnits=grade=>units.filter(u=>grade==='1'?u.group==='小1':grade==='4'?u.group!=='小1':false);
const byId=Object.fromEntries(units.map(u=>[u.id,u]));
const BASE_VERSION=1;
function seed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(key){let s=seed(key);return ()=>{s=(s+0x6D2B79F5)|0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;}
function rational(n,d=1){const g=gcd(n,d);return [n/g,d/g];}
function decimal(n,places){const p=String(n).padStart(places+1,'0');return places?p.slice(0,-places)+'.'+p.slice(-places):p;}
function formatRatio(n,d){if(d===1)return String(n);let p=1;for(let i=0;i<4;i++,p*=10){if(p%d===0)return decimal(n*p/d,i);}return n+'/'+d;}
function question(unit,r){
const int=(a,b)=>a+Math.floor(r()*(b-a+1)), pick=a=>a[int(0,a.length-1)], coin=()=>int(0,1);
const q=(prompt,n,d=1,opts={})=>({unit,prompt,answer:rational(n,d),kind:'number',memo:false,...opts});
const rem=(a,b,memo)=>q(a+' ÷ '+b,Math.floor(a/b),1,{kind:'remainder',remainder:a%b,memo,meta:{a,b}});
const binary=(a,b,op,memo=false)=>q(a+' '+op+' '+b,op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b,1,{memo,meta:{a,b,op}});
let a,b,c,d,op,n,t,p,m;
switch(unit){
case'g1_add':if(coin()){a=int(0,10);b=int(0,10-a);return binary(a,b,'+');}a=int(0,10);b=int(0,a);return binary(a,b,'−');
case'g1_parts':a=int(2,10);b=int(0,a);return q(coin()?a+' = '+b+' + □':a+' = □ + '+b,a-b,1,{meta:{a,b}});
case'g1_three':a=int(1,10);op=coin()?'+':'−';b=op==='+'?int(0,10-a):int(0,a);n=op==='+'?a+b:a-b;let op2=coin()?'+':'−';c=op2==='+'?int(0,10-n):int(0,n);return q(a+' '+op+' '+b+' '+op2+' '+c,op2==='+'?n+c:n-c,1,{meta:{a,b,c,op,op2}});
case'g1_carry':a=int(2,9);b=int(11-a,9);return binary(a,b,'+');
case'g1_borrow':a=int(11,18);b=int(a-9,9);return binary(a,b,'−');
case'g1_100':a=int(1,9)*10;if(coin()){b=int(1,10-a/10)*10;return binary(a,b,'+');}if(coin()){b=int(1,a/10)*10;return binary(a,b,'−');}a=int(1,9)*10+int(1,8);if(coin()){b=int(1,9-a%10);return binary(a,b,'+');}b=int(1,a%10);return binary(a,b,'−');
case'r_carry':if(coin()){a=int(2,9);b=int(11-a,9);return binary(a,b,'+');}a=int(11,18);b=int(a-9,9);return binary(a,b,'−');
case'r_table':return binary(int(1,9),int(1,9),'×');
case'r_addsub':a=int(100,9999);b=int(10,999);if(coin())return binary(a,b,'+',true);return binary(Math.max(a,b),Math.min(a,b),'−',true);
case'r_mul':return binary(int(10,999),coin()?int(2,9):int(10,99),'×',true);
case'r_rem':b=int(2,9);a=b*int(1,9)+int(1,b-1);return rem(a,b,false);
case'g4_div1':b=int(2,9);a=b*int(10,999)+int(0,b-1);return rem(a,b,true);
case'g4_div2':b=int(10,99);a=b*int(2,99)+int(0,b-1);return rem(a,b,true);
case'g4_decadd':p=int(1,2);d=10**p;a=int(1,999);b=int(1,999);op=coin()?'+':'−';if(op==='−'&&a<b)[a,b]=[b,a];return q(decimal(a,p)+' '+op+' '+decimal(b,p),op==='+'?a+b:a-b,d,{memo:true,meta:{a,b,p,op}});
case'g4_decmul':p=int(1,2);d=10**p;a=int(1,999);b=int(2,25);return q(decimal(a,p)+' × '+b,a*b,d,{memo:true,meta:{a,b,p}});
case'g4_decdiv':p=int(1,2);d=10**p;n=int(1,999);b=int(2,12);a=n*b;return q(decimal(a,p)+' ÷ '+b,n,d,{memo:true,meta:{a,b,p}});
case'g4_frac':d=int(2,12);a=int(1,d*2);b=int(1,d*2);op=coin()?'+':'−';if(op==='−'&&a<b)[a,b]=[b,a];const display=x=>x>d&&x%d&&coin()?Math.floor(x/d)+' '+x%d+'/'+d:x+'/'+d;return q(display(a)+' '+op+' '+display(b),op==='+'?a+b:a-b,d,{kind:'fraction',memo:false,meta:{a,b,d,op},fractionDen:d});
case'g4_mix':a=int(2,15);b=int(2,12);c=int(2,9);t=int(0,4);if(t===0)return q(a+' + '+b+' × '+c,a+b*c,1,{memo:true});if(t===1)return q('（'+a+' + '+b+'） × '+c,(a+b)*c,1,{memo:true});if(t===2)return q(a*b+' ÷ '+b+' + '+c,a+c,1,{memo:true});if(t===3)return q('（'+(a+b)+' − '+b+'） × '+c,a*c,1,{memo:true});return q((a*b+c)+' − '+a+' × '+b,c,1,{memo:true});
case'g4_rule':t=int(0,3);a=int(2,99);b=int(2,12);if(t===0)return q('25 × '+(b*4),25*b*4,1,{memo:true});if(t===1)return q('99 × '+a,99*a,1,{memo:true});if(t===2)return q(a+' × '+(b+10)+' + '+a+' × '+(20-b),a*30,1,{memo:true});return q(a+' × 5 × 2',a*10,1,{memo:true});
case'g4_large':p=int(0,4);a=int(1,9999);if(p===0)return q(a+' 万 は、いくつ？',a*10000,1,{meta:{a,mult:10000}});if(p===1){a=int(1,9999);b=int(0,9999);return q(a+' 億 '+b+' 万 は、いくつ？',a*100000000+b*10000,1,{memo:true,meta:{a,b}});}if(p===2){a=int(1,999);return q(a+' 億 は、何万？',a*10000,1,{meta:{a,mult:10000}});}if(p===3){a=int(1,999);b=int(0,9999);return q(a+' 兆 '+b+' 億 は、いくつ？',a*1000000000000+b*100000000,1,{memo:true,meta:{a,b}});}a=int(1,999);return q(a+' 兆 は、何億？',a*10000,1,{meta:{a,mult:10000}});
case'g4_round':p=int(1,5);d=10**p;a=int(d,Math.min(d*999,99999999));return q(a.toLocaleString('en-US')+' を '+({1:'十',2:'百',3:'千',4:'一万',5:'十万'}[p])+' の位までのがい数に（四捨五入）',Math.floor((a+d/2)/d)*d,1,{memo:true,meta:{a,d}});
default:throw Error('不明な単元: '+unit);
}}
function key(q){return q.prompt.replace(/(\d+)\s+(\d+)\/(\d+)/g,(_,a,b,d)=>(Number(a)*Number(d)+Number(b))+'/'+d).replace(/(\d+)\.(\d+)/g,(_,a,b)=>{b=b.replace(/0+$/,'');return b?a+'.'+b:a;}).replace(/\s+/g,'').replace(/,/g,'');}
function parse(input){const s=String(input).trim().replace(/,/g,'').replace(/　/g,' ');let m;if((m=s.match(/^(\d+)\s+(\d+)\/(\d+)$/))){const [a,b,c]=m.slice(1).map(Number);if(c===0||b>=c||![a,b,c,a*c+b].every(Number.isSafeInteger))return null;return rational(a*c+b,c);}
if((m=s.match(/^(\d+)\/(\d+)$/))){const [a,b]=m.slice(1).map(Number);return b&&Number.isSafeInteger(a)&&Number.isSafeInteger(b)?rational(a,b):null;}
if((m=s.match(/^(\d+)(?:\.(\d{1,6}))?$/))){const n=Number(m[1]+(m[2]||'')),d=10**(m[2]||'').length;return Number.isSafeInteger(n)?rational(n,d):null;}return null;}
function validInput(q,input){if(q.kind==='remainder'){const m=String(input).trim().match(/^(\d+)(?:\s*あまり\s*(\d+))?$/);return !!m&&m.slice(1).filter(x=>x!==undefined).every(x=>Number.isSafeInteger(Number(x)));}if(q.kind==='fraction')return /^\d+(?: \d+\/\d+|\/\d+)?$/.test(String(input).trim())&&!!parse(input);return /^\d+(?:\.\d{1,6})?$/.test(String(input).trim())&&!!parse(input);}
function correct(q,input){if(!validInput(q,input))return false;if(q.kind==='remainder'){const m=String(input).trim().match(/^(\d+)(?:\s*あまり\s*(\d+))?$/);return Number(m[1])===q.answer[0]&&Number(m[2]||0)===q.remainder;}const p=parse(input);return p[0]===q.answer[0]&&p[1]===q.answer[1];}
function answerText(q){if(q.kind==='remainder')return q.answer[0]+(q.remainder?' あまり '+q.remainder:' あまり 0');if(q.kind==='fraction'){const d=q.fractionDen,n=q.answer[0]*d/q.answer[1];if(n%d===0)return String(n/d);return n+'/'+d+(n>d?' または '+Math.floor(n/d)+' '+(n%d)+'/'+d:'');}return formatRatio(...q.answer);}
function allocate(ids,count,weak){let totals=Object.fromEntries(ids.map(id=>[id,0]));const w=ids.map(id=>1+Math.min(.75,Math.max(0,weak[id]||0)*.75));for(let i=0;i<count;i++){let best=0;for(let j=1;j<ids.length;j++)if((totals[ids[j]]+1)/w[j]<(totals[ids[best]]+1)/w[best])best=j;totals[ids[best]]++;}return totals;}
function weaknesses(sessions){let total={},wrong={};for(const s of sessions.filter(s=>s.mode==='daily'&&s.phase==='done').sort((a,b)=>b.date.localeCompare(a.date)).slice(0,14)){s.questions.forEach((q,i)=>{total[q.unit]=(total[q.unit]||0)+1;if(!correct(q,s.first[i]||''))wrong[q.unit]=(wrong[q.unit]||0)+1;});}return Object.fromEntries(Object.keys(total).map(id=>[id,(wrong[id]||0)/total[id]]));}
function makeSession({grade,enabled,count,profileId,date,weak={},exclude=[],nonce='daily'}){
const allowed=getUnits(grade).filter(u=>enabled.includes(u.id));if(!allowed.length)throw Error('ならった単元を1つ以上チェックしてください。');if(!Number.isInteger(count)||count<1||count>200)throw Error('問題数は1〜200問にしてください。');
const rev=allowed.filter(u=>u.group==='復習'),current=allowed.filter(u=>u.group!=='復習');let nRev=rev.length?(current.length?Math.round(count*.3):count):0;
const quotas={...allocate(rev.map(u=>u.id),nRev,weak),...allocate(current.map(u=>u.id),count-nRev,weak)};
const random=rng([BASE_VERSION,profileId,date,nonce,grade,count,enabled.slice().sort().join(',')].join('|'));const used=new Set(exclude.map(x=>typeof x==='string'?x:key(x)));const out=[];
for(const u of allowed){let target=quotas[u.id]||0;for(let j=0;j<target;j++){let q;for(let i=0;i<1500;i++){let candidate=question(u.id,random);if(!used.has(key(candidate))){q=candidate;break;}}if(!q)throw Error('選んだ単元だけでは重ならない問題を '+count+' 問作れません。単元を増やすか、問題数を減らしてください。');out.push(q);used.add(key(q));}}
return out; // grouped by unit; no random change to unit structure
}
return {units,getUnits,byId,rng,question,key,parse,validInput,correct,answerText,weaknesses,makeSession,BASE_VERSION};
});
