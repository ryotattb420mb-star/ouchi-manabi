'use strict';
// Node.js standard library only. Run: node tests/math.test.cjs
const assert=require('node:assert/strict'),M=require('../math.js');
const rational=(n,d=1n)=>({n:BigInt(n),d:BigInt(d)});
const add=(a,b)=>rational(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a,b)=>rational(a.n*b.d-b.n*a.d,a.d*b.d);
const mul=(a,b)=>rational(a.n*b.n,a.d*b.d);
const div=(a,b)=>rational(a.n*b.d,a.d*b.n);
function expression(text){
  const normalized=text.replace(/（/g,'(').replace(/）/g,')').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,':').replace(/(\d+) (\d+)\/(\d+)/g,'($1+$2/$3)').replace(/\s/g,'');
  const tokens=normalized.match(/\d+(?:\.\d+)?|[+\-*:()/]/g)||[];
  assert.equal(tokens.join(''),normalized,'Unparsed input '+text);
  let i=0;
  function atom(){let t=tokens[i++];if(t==='('){let x=sum();assert.equal(tokens[i++],')');return x;}assert.match(t,/^\d+(\.\d+)?$/);let [a,b='']=t.split('.');return rational(BigInt(a+b),10n**BigInt(b.length));}
  function prod(){let x=atom();while(['*',':','/'].includes(tokens[i])){const t=tokens[i++],y=atom();x=t==='*'?mul(x,y):div(x,y);}return x;}
  function sum(){let x=prod();while(['+','-'].includes(tokens[i])){const t=tokens[i++],y=prod();x=t==='+'?add(x,y):sub(x,y);}return x;}
  let x=sum();assert.equal(i,tokens.length);return x;
}
function equalRational(q,x){assert.equal(BigInt(q.answer[0])*x.d,x.n*BigInt(q.answer[1]),q.prompt);assert(q.answer[0]>=0&&q.answer[1]>0);}
function verify(q){
 const s=q.prompt, u=q.unit, nums=(s.match(/\d+/g)||[]).map(Number);
 assert(!s.includes('undefined'));assert(M.byId[u]);
 if(u==='g1_parts'){const [a,b]=nums;assert(a>=2&&a<=10&&b>=0&&b<=a);equalRational(q,rational(a-b));}
 else if(u==='g4_large'){let x;if(s.includes('兆')&&s.includes('億 は、いくつ')){assert(nums[0]<=999&&nums[1]<=9999);x=BigInt(nums[0])*1000000000000n+BigInt(nums[1])*100000000n;}else if(s.includes('億')&&s.includes('万 は、いくつ')){assert(nums[0]<=9999&&nums[1]<=9999);x=BigInt(nums[0])*100000000n+BigInt(nums[1])*10000n;}else{assert(nums[0]>=1&&nums[0]<=9999);x=BigInt(nums[0])*10000n;}equalRational(q,rational(x));}
 else if(u==='g4_round'){const n=BigInt(s.split(' を ')[0].replace(/,/g,'')),name=s.match(/を (.+?) の位/)[1],d=BigInt({'十':10,'百':100,'千':1000,'一万':10000,'十万':100000}[name]);assert(n>=d&&n<=99999999n);let r=n%d;equalRational(q,rational(n-r+(r*2n>=d?d:0n)));}
 else if(q.kind==='remainder'){const [a,b]=nums;assert(b>=2);let x=BigInt(a)/BigInt(b);equalRational(q,rational(x));assert.equal(q.remainder,a%b);assert(q.remainder>=0&&q.remainder<b);if(u==='r_rem'){assert(b<=9&&x<=9n&&q.remainder>0);}if(u==='g4_div1')assert(b<=9&&x>=10n&&x<=999n);if(u==='g4_div2')assert(b>=10&&b<=99&&x<=99n);}
 else equalRational(q,expression(s));
 // Independent unit-specific bounds
 if(u==='g1_add'){const [a,b]=nums;assert(a<=10&&b<=10&&q.answer[0]<=10);}
 if(u==='g1_three'){const [a,b,c]=nums;assert(a<=10&&b<=10&&c<=10);const first=s.match(/^(\d+) ([+−]) (\d+)/);const n=first[2]==='+'?+first[1]+ +first[3]:+first[1]- +first[3];assert(n>=0&&n<=10&&q.answer[0]<=10);}
 if(u==='g1_carry'||(u==='r_carry'&&s.includes('+'))){const [a,b]=nums;assert(a>=2&&a<=9&&b>=2&&b<=9&&a+b>=11&&a+b<=18);}
 if(u==='g1_borrow'||(u==='r_carry'&&s.includes('−'))){const [a,b]=nums;assert(a>=11&&a<=18&&b<=9&&q.answer[0]>=0&&q.answer[0]<10);}
 if(u==='g1_100'){assert(nums.every(x=>x<=100)&&q.answer[0]<=100);}
 if(u==='r_table')assert(nums.every(x=>x>=1&&x<=9));
 if(u==='r_addsub')assert(nums[0]<=9999&&nums[1]<=999);
 if(u==='r_mul')assert(nums[0]>=10&&nums[0]<=999&&nums[1]<=99);
 if(u==='g4_decadd'||u==='g4_decmul'||u==='g4_decdiv'){assert(s.includes('.'));assert(s.match(/\.\d+/g).every(x=>x.length<=3));assert(q.answer[1]===1||100%q.answer[1]===0);}
 if(u==='g4_frac'){const denominators=Array.from(s.matchAll(/\/(\d+)/g),x=>Number(x[1]));assert.equal(denominators.length,2);assert.equal(denominators[0],denominators[1]);assert(denominators[0]>=2&&denominators[0]<=12);assert.equal(q.fractionDen,denominators[0]);}
 const text=M.answerText(q).split(' または ')[0];assert(M.correct(q,text),'generated accepted answer '+q.prompt+' -> '+text);
 if(q.kind==='fraction'&&q.answer[0]>=q.answer[1]){let n=q.answer[0]*q.fractionDen/q.answer[1],d=q.fractionDen;let m=Math.floor(n/d),r=n%d;if(r)assert(M.correct(q,m+' '+r+'/'+d));}
 assert(!M.correct(q,''));
}
let verified=0;
for(const u of M.units){
 const grade=u.group==='小1'?'1':'4';
 // 1,000 independent day batches of 10 questions. A unit may have fewer than 10,000
 // mathematical variants, so uniqueness is checked WITHIN each day, not across dates.
 for(let day=0;day<1000;day++){
  const date=new Date(Date.UTC(2027,0,1+day)).toISOString().slice(0,10);
  const qs=M.makeSession({grade,enabled:[u.id],count:10,profileId:'unit-test',date});
  assert.equal(qs.length,10);assert.equal(new Set(qs.map(M.key)).size,10);
  for(const q of qs){verify(q);verified++;}
 }
 console.log('PASS '+u.id+' '+u.label+' : 10,000問 / 1,000日バッチ');
}
const groups={};
for(const grade of ['1','4']){
 const enabled=M.getUnits(grade).map(u=>u.id),count=grade==='1'?20:50;
 for(let day=0;day<1000;day++){
  const date=new Date(Date.UTC(2027,0,1+day)).toISOString().slice(0,10);
  const input={grade,enabled,count,profileId:'family-a',date};
  const q=M.makeSession(input);assert.deepEqual(q,M.makeSession(input));assert.equal(q.length,count);assert.equal(new Set(q.map(M.key)).size,count);
  if(grade==='4')assert.equal(q.filter(x=>M.byId[x.unit].group==='復習').length,15);
  const p=M.makeSession({...input,count:10,nonce:'practice-0',exclude:q});
  assert.equal(new Set([...q,...p].map(M.key)).size,count+10);
  for(const a of [...q,...p])verify(a);
 }
 console.log('PASS '+grade+'年 : 1,000日 × 通常'+count+'問＋追加10問、固定生成、重複なし');
 groups[grade]=enabled;
}
const q4={grade:'4',enabled:groups['4'],count:50,profileId:'family',date:'2027-01-01'};
const before=M.makeSession(q4),after=M.makeSession({...q4,weak:{g4_div2:1}});
assert(after.filter(q=>q.unit==='g4_div2').length>before.filter(q=>q.unit==='g4_div2').length);
assert.equal(after.filter(q=>M.byId[q.unit].group==='復習').length,15);
const frac={kind:'fraction',answer:[7,3],fractionDen:6};assert(M.correct(frac,'14/6'));assert(M.correct(frac,'2 1/3'));assert(!M.correct(frac,'2 3/3'));assert(!M.correct(frac,'7/0'));assert(!M.correct(frac,'2.333333'));
const decimal={kind:'number',answer:[3,10]};assert(M.correct(decimal,'0.30'));assert(!M.correct(decimal,'0.300001'));
const remainder={kind:'remainder',answer:[3,1],remainder:2};assert(M.correct(remainder,'3 あまり 2'));assert(!M.correct(remainder,'3'));
assert.throws(()=>M.makeSession({...q4,count:200,enabled:['r_table']}));
assert.throws(()=>M.makeSession({...q4,enabled:[]}));
assert.equal(M.key({prompt:'1 2/3 + 2/3'}),M.key({prompt:'5/3 + 2/3'}));
assert.equal(M.key({prompt:'1.0 + 2.0'}),M.key({prompt:'1.00 + 2.00'}));
console.log('PASS 苦手配分・分数同値・小数厳密判定・あまり・生成上限');
console.log('合計: '+verified+'問（各単元10,000問）＋90,000問（実運用日次・追加練習）');
