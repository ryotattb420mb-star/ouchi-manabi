/* Original one-minute learning tips. Only local text and diagram data. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.StudyColumns=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const num=(text,label='')=>({kind:'num',text,label});
const dots=(n,label='',second=0,capacity=10)=>({kind:'dots',n,second,capacity,label});
const blocks=(values,label='')=>({kind:'blocks',values,label});
const frac=(parts,fill,label='',other=0)=>({kind:'fraction',parts,fill,other,label});
const stack=(lines,label='')=>({kind:'stack',lines,label});
const glyph=(char,label='')=>({kind:'glyph',char,label});
const f=(caption,...panels)=>({caption,panels});
const math=(id,grade,unit,title,body,frames)=>({id,subject:'math',grade,units:[unit],title,body,frames});
const kanji=(id,grade,chars,title,body,frames)=>({id,subject:'kanji',grade,chars,title,body,frames});
const kana=(id,group,chars,title,body,frames)=>({id,subject:'kana',grade:0,groups:[group],chars,title,body,frames});
const data=[
math('add-ten',1,'g1_add','10の まとまり','たすときは、あわせる。ひくときは、のこりを かぞえる。10の わくを つかうと わかりやすいよ。',[
 f('3こと 4こを あわせよう。',dots(3,'3'),num('+'),dots(4,'4')),f('ぜんぶで 7こ。',dots(3,'7',4),num('3 + 4 = 7')),f('7こから 4こを とると、3こ。',dots(3,'のこり'),num('7 − 4 = 3'))]),
math('parts-ten',1,'g1_parts','いくつと いくつ？','おなじ かずを ふたつに わけて みよう。ぜんぶの かずは かわらないよ。',[
 f('8こを、5こと のこりに わける。',dots(8,'はじめの 8こ')),f('5こと 3こ。',dots(5,'5'),num('+'),dots(3,'3')),f('8は 5と 3。',num('8 = 5 + 3'))]),
math('three-steps',1,'g1_three','3つの かずは じゅんばんに','ひだりから ふたつずつ けいさんしよう。とちゅうの こたえを メモすると らくだよ。',[
 f('さいしょに 4 + 3。',num('4 + 3 − 2'),dots(4,'4',3)),f('7 − 2に なるね。',num('7 − 2'),dots(7,'7')),f('のこりは 5。',dots(5,'5'),num('= 5'))]),
math('carry-ten',1,'g1_carry','さくらんぼ けいさん','8に あと 2で 10。5を 2と 3に わけよう。10の まとまりを つくると かんたん！',[
 f('8 + 5。あと 2こで 10。',dots(8,'8'),dots(5,'5')),f('5を 2と 3に わける。',blocks(['5','2','3'],'わける'),dots(8,'10',2)),f('10に 3を たす。',dots(10,'10'),dots(3,'3'),num('= 13'))]),
math('borrow-ten',1,'g1_borrow','10から ひいて みよう','13 − 8なら、13を 10と 3に わけよう。10から 8を ひいて、のこりの 3を たすよ。',[
 f('13は 10と 3。',dots(10,'10'),dots(3,'3')),f('10 − 8 = 2。',dots(2,'2'),num('+'),dots(3,'3')),f('2 + 3 = 5。',dots(5,'5'),num('13 − 8 = 5'))]),
math('hundred-tens',1,'g1_100','十の まとまり','10を ひとつの まとまりと みると、おおきな かずも かんたん。30は 10が 3つだよ。',[
 f('30は 10が 3つ。',blocks(['10','10','10'],'30')),f('20は 10が 2つ。',blocks(['10','10'],'20')),f('10が 5つで 50。',blocks(['10','10','10','10','10'],'50'),num('30 + 20 = 50'))]),
math('review-carry',4,'r_carry','10を つくる くふう','9 + 6なら、6を1と5に分けて10を作る。14 − 8なら10から8を引いて4を足すとよい。',[
 f('9 + 6',dots(9,'9'),dots(6,'6')),f('10 + 5',dots(9,'10',1),dots(5,'5')),f('14 − 8 = 6',num('10 − 8 = 2'),num('+ 4 = 6'))]),
math('times-array',4,'r_table','九九は まとまりで','6 × 4は、6こ入りのまとまりが4つ。5 × 4に1 × 4を足しても同じになるよ。',[
 f('6こが4つ。',blocks(['6','6','6','6'],'4つ')),f('5こずつと、1こずつに分ける。',blocks(['5','5','5','5'],'20'),blocks(['1','1','1','1'],'4')),f('20 + 4。',num('6 × 4 = 24'))]),
math('stack-add',4,'r_addsub','一の位を そろえる','筆算は、一の位、十の位、百の位をそろえる。右から計算し、くり上がりやくり下がりを小さく書こう。',[
 f('一の位をそろえる。',stack(['  268','+  57','─────'],'筆算')),f('8 + 7 = 15。5を書き、1を十の位へ。',stack(['   1','  268','+  57','─────','    5'])),f('十、百の位も計算。',stack(['  268','+  57','─────','  325']))]),
math('stack-multiply',4,'r_mul','かけ算の 筆算','一の位と十の位を分けてかける。十の位の答えは10倍なので、一けた左にずらして足そう。',[
 f('23 × 14。',stack(['   23','×  14','─────'])),f('23 × 4 = 92、23 × 10 = 230。',stack(['   23','×  14','─────','   92','  230'])),f('92 + 230 = 322。',stack(['   92','+ 230','─────','  322']))]),
math('remainder',4,'r_rem','あまりは わる数より 小さい','17を5ずつに分けると、3つのまとまりと2こ。あまりが5以上なら、まだまとまりを作れるね。',[
 f('17こを5こずつ。',blocks(['5','5','5','2'],'17')),f('5が3つ、あまり2。',num('17 ÷ 5 = 3 あまり 2')),f('たしかめよう。',num('5 × 3 + 2 = 17'))]),
math('divide-one',4,'g4_div1','わり算の 筆算（1けた）','わり算の筆算は、たてる・かける・ひく・おろすのくり返し。まず、左の大きな位から計算しよう。',[
 f('84 ÷ 3。8 ÷ 3は2あまり2。',stack(['   2','3 )84','   6','  ──','   2'])),f('4をおろす。24 ÷ 3 = 8。',stack(['   28','3 )84','   6','  ──','   24','   24','  ──','    0'])),f('3 × 28 = 84。',num('84 ÷ 3 = 28'))]),
math('divide-two',4,'g4_div2','商の 見当を つけよう','156 ÷ 24なら、24を20ぐらいと考える。156 ÷ 20から7ぐらいと見当をつけ、24をかけて大きすぎたら商を小さくする。',[
 f('24を20ぐらいと見て、商は7ぐらい。',num('156 ÷ 24'),num('≈ 7')),f('24 × 7 = 168。大きすぎる。',num('168 > 156'),num('7 → 6')),f('24 × 6 = 144。あまり12は24より小さい。',num('156 ÷ 24 = 6'),num('あまり 12'))]),
math('decimal-align',4,'g4_decadd','小数点を そろえよう','小数のたし算・ひき算では、小数点をそろえる。空いている位を0と考えると、整数の筆算と同じように計算できる。',[
 f('3.4を3.40と考える。',num('3.4 = 3.40')),f('小数点の位をそろえる。',stack(['  3.40','+ 0.27','──────'])),f('小数点は同じ場所。',stack(['  3.40','+ 0.27','──────','  3.67']))]),
math('decimal-times',4,'g4_decmul','小数を 整数に 直す くふう','2.4を10倍すると24。整数でかけ算してから答えを10分の1にすると、小数点の場所をまちがえにくいよ。',[
 f('2.4 × 3。2.4を10倍。',num('2.4 → 24')),f('24 × 3 = 72。',num('24 × 3 = 72')),f('72を10分の1にする。',num('72 → 7.2'),num('2.4 × 3 = 7.2'))]),
math('decimal-divide',4,'g4_decdiv','小数の わり算','6.4は0.1が64こ。64こを4つに等しく分けると16こ。1こは0.1なので、答えは1.6になる。',[
 f('6.4は0.1が64こ。',num('6.4 → 64'),num('0.1が64こ')),f('64 ÷ 4 = 16。',blocks(['16','16','16','16'],'64こ')),f('0.1が16こで1.6。',num('6.4 ÷ 4 = 1.6'))]),
math('fraction-same',4,'g4_frac','分母は そのまま','同じ大きさに分けた分数は、いくつ分かを足したり引いたりする。分母は変えない。4分の5は、1と4分の1だよ。',[
 f('4分の2と4分の1。',frac(4,2,'2/4'),num('+'),frac(4,1,'1/4')),f('4分の1が3こ。',frac(4,2,'3/4',1),num('2/4 + 1/4 = 3/4')),f('4分の5は1と4分の1。',frac(4,4,'4/4'),frac(4,1,'1/4'),num('5/4 = 1 1/4'))]),
math('order',4,'g4_mix','計算の 順番','（ ）の中を先に計算する。かっこがなければ、かけ算・わり算を先に。たし算とひき算は左から進めよう。',[
 f('3 + 2 × 4。かけ算が先。',num('3 + (2 × 4)'),num('3 + 8 = 11')),f('（3 + 2）× 4は、かっこが先。',num('(3 + 2) × 4'),num('5 × 4 = 20')),f('同じ数でも順番で答えが変わる。',num('11 ≠ 20'))]),
math('rule-25',4,'g4_rule','25 × 4は 100','25 × 4 = 100。25 × 12なら、12を4 × 3と見て、25と4を先にかけると暗算が楽になるよ。',[
 f('25 × 12を分ける。',num('25 × (4 × 3)')),f('25 × 4 = 100。',blocks(['25','25','25','25'],'100')),f('100 × 3 = 300。',num('300'))]),
math('rule-99',4,'g4_rule','99を かける コツ','99は100より1小さい。99 × 7なら、100 × 7から7を引けばよい。',[
 f('99 × 7。',num('(100 − 1) × 7')),f('100 × 7 = 700。',num('700')),f('7を引いて693。',num('700 − 7 = 693'))]),
math('rule-split',4,'g4_rule','まとめて 計算','同じ数をかける式は、まとめてから計算できる。7 × 12 + 7 × 18なら、12と18を先に足そう。',[
 f('同じ7がかけられている。',num('7 × 12 + 7 × 18')),f('12 + 18 = 30。',blocks(['12','18'],'30')),f('7 × 30 = 210。',num('210'))]),
math('large-place',4,'g4_large','四けたずつ まとめる','大きな数は右から4けたずつ区切ると読みやすい。万の次は億。その次は兆。',[
 f('12345678を4けたずつ分ける。',blocks(['1234','5678'])),f('左は万、右は一の位からのまとまり。',blocks(['1234 万','5678'])),f('1億は1万が1万こ。',num('1億 = 10000万'))]),
math('round',4,'g4_round','がい数の 見方','百の位までのがい数なら、一つ下の十の位を見る。0〜4なら切りすて、5〜9なら切り上げるよ。',[
 f('347を百の位まで。十の位は4。',blocks(['3','4','7']),num('347 → 300')),f('351なら十の位は5。',blocks(['3','5','1']),num('351 → 400')),f('350が300と400のまん中。',num('300  ←  350  →  400'))]),
{...math('check-answer',4,'g4_div1','答えを たしかめよう','わり算は、わる数 × 商 + あまりで元の数になるかをたしかめる。たし算はひき算、ひき算はたし算でもたしかめられる。',[
 f('89 ÷ 7 = 12 あまり5。',num('89 ÷ 7 = 12 あまり 5')),f('7 × 12 + 5。',num('84 + 5 = 89')),f('元の数になった。あまりも7より小さい。',num('89 = 89'),num('5 < 7'))]),units:['g4_div1','g4_div2','r_rem','r_addsub']},
kanji('kanji-parts-1',1,['木','本','林','森'],'木が いくつ ある？','木を ふたつ ならべると 林。三つなら 森。おなじ かたちを さがすと おぼえやすいよ。',[
 f('木を ひとつ。',glyph('木')),f('木が ふたつ。',glyph('林')),f('木が 三つ。',glyph('森'))]),
kanji('kanji-shape-1',1,['山','川','田','日'],'かたちから おぼえよう','山は 山の かたちを もとに できたと いわれる 字だよ。字を みて えを おもいうかべよう。',[
 f('山を みてね。',num('⛰️'),glyph('山')),f('川を みてね。',num('🏞️'),glyph('川')),f('田は まわりと 中を よく みよう。',num('🌾'),glyph('田'))]),
kanji('kanji-human-1',1,['人','入'],'人と 入を くらべよう','にている 字は、せんの ながさや むきを よく みよう。かきじゅんも くらべて みると いいね。',[
 f('人の かきかた。',glyph('人')),f('入の かきかた。',glyph('入')),f('ふたつを くらべよう。',glyph('人'),glyph('入'))]),
kanji('kanji-root-tree',4,['林','森','村','校','板','根','材'],'木の 形が ある字','木へんがある字には、木に関係する意味を持つものが多いよ。字の形を分けて見ると、覚える手がかりになる。',[
 f('左が木の形。',glyph('村'),glyph('木')),f('板や根にも木の形がある。',glyph('板'),glyph('根')),f('意味と形をいっしょに覚えよう。',glyph('材'),num('🌳'))]),
kanji('kanji-water',3,['海','池','泳','波','洋','湖','温'],'水が かくれている 字','さんずいは、水とつながる意味の手がかりになることが多いよ。左の3つの点に気をつけて書こう。',[
 f('海と池。左に同じ形がある。',glyph('海'),glyph('池')),f('泳ぐ、波にもある。',glyph('泳'),glyph('波')),f('水を思いうかべてみよう。',num('🌊'),glyph('水'))]),
kanji('kanji-similar-4',4,['未','末'],'にている 字の ちがい','未と末は、横の線の長さがちがう。未は上の線が短く、末は上の線が長い。細かい所をくらべて覚えよう。',[
 f('未。上の横の線は短い。',glyph('未')),f('末。上の横の線は長い。',glyph('末')),f('線の長さをくらべてね。',glyph('未'),glyph('末'))]),
kanji('kanji-read-tip',1,[],'文の なかで よもう','ひとつの かんじでも、まえや うしろの ことばで よみが かわることが あるよ。文を さいごまで よんで みよう。',[
 f('山に のぼる。',glyph('山'),num('やま')),f('火山を みる。',glyph('火'),glyph('山'),num('かざん')),f('文に あう よみを えらぼう。',num('文を よむ → よみを えらぶ'))]),
kanji('kanji-write-tip',1,[],'じゅんばんを みて かこう','字を かくときは、おてほんの はじめの まるや すうじを みよう。おなじ じゅんばんで ゆっくり かこう。',[
 f('一の はじめを みよう。',glyph('一')),f('十も はじめから。',glyph('十')),f('かいた 字を おてほんと くらべよう。',glyph('十'),num('👍'))]),
kana('kana-hira-start','hira-basic',[],'まるから はじめよう','みどりの まるが かきはじめ。すうじの じゅんばんに ゆっくり かいてみよう。',[
 f('あを かこう。',glyph('あ'),num('🐜')),f('いを かこう。',glyph('い'),num('🐶')),f('おてほんを みて もういちど。',glyph('う'),num('🐰'))]),
kana('kana-kata-start','kata-basic',[],'カタカナの かきはじめ','カタカナも みどりの まるから かいてね。ながい せんと みじかい せんを よく みよう。',[
 f('アの かきはじめ。',glyph('ア')),f('イの かきはじめ。',glyph('イ')),f('ウも ゆっくり。',glyph('ウ'))]),
kana('kana-sa-ki','hira-basic',['さ','き'],'さ と き','さときは にているね。よこに かく せんの かずを みよう。',[
 f('さは よこせんが ひとつ。',glyph('さ'),num('☂️','さ')),f('きは よこせんが ふたつ。',glyph('き'),num('🦊','き')),f('ふたつを みくらべてね。',glyph('さ'),glyph('き'))]),
kana('kana-nu-me','hira-basic',['ぬ','め'],'ぬ と め','ぬには おわりに くるんと まるい ところが あるよ。めと くらべよう。',[
 f('ぬの おわりを みよう。',glyph('ぬ'),num('🧸')),f('めは くるんが ないね。',glyph('め'),num('👓')),f('どっちも ゆっくり かこう。',glyph('ぬ'),glyph('め'))]),
kana('kana-shi-tsu','kata-basic',['シ','ツ'],'シ と ツ','シは てんが たてに ならぶ。ツは てんが よこに ならぶ。ながい せんの かきはじめも みよう。',[
 f('シ。てんの いちを みよう。',glyph('シ'),num('🦓')),f('ツ。うえの てんを みよう。',glyph('ツ'),num('🌙')),f('かきだしの まるを みよう。',glyph('シ'),glyph('ツ'))]),
kana('kana-so-n','kata-basic',['ソ','ン'],'ソ と ン','ソとンは ながい せんの かきはじめが ちがうよ。みどりの まるを よく みよう。',[
 f('ソの かきはじめ。',glyph('ソ')),f('ンの かきはじめ。',glyph('ン')),f('ふたつを くらべよう。',glyph('ソ'),glyph('ン'))]),
kana('kana-hira-voice','hira-voiced',[],'てんてん と まる','はに てんてんを つけると ば。まるを つけると ぱ。おとが かわるね。',[
 f('は。',glyph('は'),num('🌷')),f('ば。てんてん。',glyph('ば'),num('🍌')),f('ぱ。まる。',glyph('ぱ'),num('🍞'))]),
kana('kana-kata-voice','kata-voiced',[],'てんてん と まる','カタカナも てんてんや まるで おとが かわるよ。ハ、バ、パを きいてみよう。',[
 f('ハ。',glyph('ハ')),f('バ。てんてん。',glyph('バ'),num('🍌')),f('パ。まる。',glyph('パ'),num('🍞'))]),
kana('kana-hira-small','hira-small',[],'ちいさい もじ','やと ちいさい ゃを くらべてね。きゃは ひとつづきの おとで よむよ。',[
 f('やと ちいさい ゃ。',glyph('や'),glyph('ゃ')),f('きと ちいさい ゃ。',glyph('き'),glyph('ゃ')),f('きゃ。',num('きゃ'))]),
kana('kana-kata-small','kata-small',[],'ちいさい カタカナ','ユと ちいさい ュ。キュは ひとつづきの おとで よむよ。',[
 f('ユと ちいさい ュ。',glyph('ユ'),glyph('ュ')),f('キと ちいさい ュ。',glyph('キ'),glyph('ュ')),f('キュ。',num('キュ'))])
];
const byId=Object.fromEntries(data.map(c=>[c.id,c]));
function eligible(grade,filter='all'){return data.filter(c=>(grade==='k'?c.subject==='kana':c.subject!=='kana'&&c.grade<=Number(grade))&&(filter==='all'||c.subject===filter));}
function relatedMath(q){const list=data.filter(c=>c.subject==='math'&&c.units.includes(q.unit));if(q.unit==='g4_rule'){const str=String(q.prompt).trim();const id=/^25 × \d+$/.test(str)?'rule-25':/^99 × \d+$/.test(str)?'rule-99':'rule-split';return list.find(c=>c.id===id)||list[0];}return list[0];}
function relatedKanji(q,grade){const list=eligible(grade,'kanji'),match=list.filter(c=>c.chars.includes(q?.char));return match.at(-1)||list.find(c=>c.id===(q?.mode==='read'?'kanji-read-tip':'kanji-write-tip'))||list[0];}
function relatedKana(c,N){const row=N.byChar[c];if(!row)return null;const list=data.filter(x=>x.subject==='kana'&&x.groups.includes(row.script+'-'+row.level));return list.find(x=>x.chars.includes(c))||list.find(x=>!x.chars.length)||list[0];}
function seed(str){let h=2166136261;for(const x of String(str)){h^=x.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function pick(p,date,candidates,history=[]){const valid=Array.from(new Set(candidates.map(x=>x?.id))).map(id=>byId[id]).filter(c=>c&&eligible(p.grade).includes(c));if(!valid.length)return null;
 const seen=new Map();for(const r of history.filter(r=>r.profileId===p.id).sort((a,b)=>a.date.localeCompare(b.date)))seen.set(r.id,r.date);
 const offset=seed(p.id+'|'+date)%valid.length;const rotated=valid.slice(offset).concat(valid.slice(0,offset));
 return rotated.sort((a,b)=>(seen.get(a.id)||'').localeCompare(seen.get(b.id)||''))[0];}
function validateDaily(log,ids){if(log===undefined)return true;if(!Array.isArray(log)||log.length>100000)return false;const seen=new Set();for(const r of log){if(!r||!ids.has(r.profileId)||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!byId[r.id])return false;const key=r.profileId+'|'+r.date;if(seen.has(key))return false;seen.add(key);}return true;}
return{data,byId,eligible,relatedMath,relatedKanji,relatedKana,pick,validateDaily};
});
