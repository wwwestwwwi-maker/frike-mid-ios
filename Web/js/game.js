/* Frike Mid: правила игры. Деньги, время, объявления, покупатели, налоги, районы. Без интерфейса. */
const {U,pick,cl,fmt,nice,condWord}=Brain;
let S=null;
const Game=(()=>{
const R=Math.random,chance=p=>R()<p,now=()=>S.day*1440+S.min,nid=()=>++S.nid,clock=(m=S.min)=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m)%60).padStart(2,'0');
let hook=()=>{};const ev=(k,v)=>hook(k,v);
const UP={
 tester:{n:'Тестер',d:'Плюс две проверки на встрече',c:[4000,12000,30000]},
 iron:{n:'Паяльная станция',d:'Открывает сложный ремонт и прощает ошибки',c:[3000,9000,25000]},
 wheels:{n:'Транспорт',lv:['метро','самокат','мопед','машина'],d:'Быстрее ездишь на встречи',c:[6000,25000,90000]},
 desk:{n:'Склад',d:'Плюс четыре места под телефоны',c:[3000,8000,20000,45000,90000]},
 photo:{n:'Фотобокс',d:'Хорошие фото приводят больше покупателей',c:[5000,20000]},
 nose:{n:'Чуйка',d:'Видишь, до скольки человек готов упасть',c:[7000,24000]},
 bot:{n:'Бот-продавец',d:'Сам отвечает покупателям и продаёт не дешевле твоей границы',c:[12000,40000]}
};
/* аксессуары: c цена пачки, s за сколько уходит штука */
const ACC={case:{n:'Чехлы',one:'чехол',c:900,s:[250,500]},glass:{n:'Плёнки',one:'плёнку',c:600,s:[150,350]},chg:{n:'Зарядки',one:'зарядку',c:1900,s:[400,800]}};
const BIZ={
 kiosk:{n:'Островок в торговом центре',d:'Сам продаёт телефоны, которые ты туда положишь',c:[60000,140000,320000],cap:[4,10,20],rent:[900,2200,4500]},
 shop:{n:'Мастерская',d:'Доход каждый день и ремонт в сервисе вдвое дешевле',c:[45000,120000,280000],inc:[[900,1900],[2400,4600],[5500,10500]]},
 site:{n:'Интернет-магазин',d:'Доход каждый день и больше покупателей на твои объявления',c:[90000,210000,500000],inc:[[1500,3300],[3900,7600],[9000,17000]]}
};
const APPS=[
 ['want','Скупка','тебе предлагают сами',1,'bag','#9be7c4'],['auc','Аукцион','живые торги',1,'hammer','#ffb3d1'],['quest','Задания','три на день',1,'list','#b5f0a0'],
 ['opt','Опт','закупка лотами',2,'box','#e3c172'],['black','Чёрный рынок','скидки 55–85%',3,'skull','#ffffff'],['bank','Финансы','кредит и вклад',1,'card','#5fd6a5'],
 ['biz','Бизнес','точка, мастерская, сайт',4,'shop','#ff9fce'],['tax','Государство','налоги и штрафы',1,'bank','#d9dbe6'],['cas','Казино','рулетка и слоты',2,'dice','#ff7866'],
 ['jail','Jailbreak','root, прошивка, аккаунт',2,'chip','#bfaaff'],['serv','Сервис','ремонт и диагностика',1,'wrench','#8fb2ff'],['lomb','Ломбард','деньги сразу, но мало',1,'coin','#ffc72e'],
 ['tool','Инструменты','прокачка и бот',1,'gear','#ffab6b'],['acc','Аксессуары','чехлы, плёнки, зарядки',1,'case','#f0b5ff'],['ord','Заказы','ищут одну модель',1,'tag','#86cbf5'],
 ['kurs','Курс брендов','что дорожает',1,'trend','#c5cc7d'],['alb','Альбом','собери все модели',1,'album','#a8d8ff'],['top','Рейтинг','лучшие за неделю',1,'cup','#ffd76a']
];
const LV=['Новичок','Барахольщик','Перекуп','Свой на рынке','Решала','Барыга со стажем','Торговец','Оптовик','Магнат','Король рынка'];
const need=l=>60*l*(l-1)/2,level=()=>{let l=1;while(S.xp>=need(l+1))l++;return l},title=()=>LV[Math.min(LV.length-1,Math.floor((level()-1)/1.4))];
const slots=()=>6+4*S.up.desk,used=()=>S.stock.filter(i=>i.st!=='kiosk').length,rating=()=>S.rev.length?S.rev.slice(-20).reduce((a,r)=>a+r.s,0)/Math.min(20,S.rev.length):5;

function fresh(){const idx={},tr={};Object.keys(BRANDS).forEach(b=>{idx[b]=U(.95,1.05);tr[b]=0});
 S={v:2,nid:100,day:1,min:560,money:6000,xp:0,name:'Перекуп',city:'Москва',fav:[],idx,prev:{...idx},news:[],ads:[],th:[],stock:[],log:[],hist:[6000],rev:[],up:{tester:0,iron:0,wheels:0,desk:0,photo:0,nose:0},
  biz:{kiosk:0,shop:0,site:0},loan:0,dep:0,tax:{mode:0,due:0,grey:0,next:7,paid:0},fines:[],orders:[],lots:[],black:[],promo:0,codes:[],ach:{},set:{snd:1,live:0,vib:1,tips:1,ac:'белый'},st:{buy:0,sell:0,profit:0,best:0,bestN:'',win:0,lose:0,trips:0,fix:0},hint:{},seen:0,cloud:0};
 const p={m:'redmi9a',mem:32,col:'синий',wear:47,batt:68,def:['batt'],seed:5};S.stock.push({...p,id:nid(),known:['batt'],cost:0,day:1,st:'home',main:1});
 for(let i=0;i<100;i++)S.ads.push(mkAd({old:Math.floor(R()*300)}));for(let i=0;i<6;i++)S.ads.push(mkAd({cheap:1}));mix();extra();daily();return S}
/* поля версии 1.2: их нет в старых сохранениях */
function extra(){S.lt=S.lt||0;S.fq=S.fq||[];S.sd=S.sd||[];S.lg=0;S.rm=null;S.reg=S.reg||[];S.want=Object.assign({on:1,b:'',max:0,br:0,n:0,cnt:0},S.want);if(S.want.nx==null)S.want.nx=S.lt+U(4500,8000);S.acc=Object.assign({case:0,glass:0,chg:0},S.acc);S.set=Object.assign({ntf:1,th:'black',bot:0,botk:.94},S.set);S.up=Object.assign({tester:0,iron:0,wheels:0,desk:0,photo:0,nose:0,bot:0},S.up);S.st=Object.assign({hag:0,auc:0,room:0,swap:0,want:0,accn:0,msg:0,five:0,bot:0},S.st);
 if(!S.alb){S.alb={};S.stock.forEach(i=>S.alb[i.m]=1);S.log.forEach(l=>{const m=MODELS.find(x=>x.n===l.n);if(m)S.alb[m.id]=1})}S.albR=S.albR||{};if(!S.q)quests();if(!S.auc)lots();if(!S.top)rivals()}
const mix=()=>S.ads.sort((a,b)=>b.t0-a.t0);
/* цена телефона при таком состоянии и поломках */
function worth(p,defs=p.def,b=p.batt){const m=MID[p.m],i=Math.max(0,m.mem.indexOf(p.mem)),w=p.wear;let v=m.p*(1+i*.12)*(S.idx[m.b]||1);
 v*=w>=95?1.06:w>=80?.95+(w-80)*.0045:w>=62?.83+(w-62)*.0066:w>=42?.68+(w-42)*.0075:w>=20?.48+(w-20)*.009:.3+w*.009;
 if(b<85)v*=1-(85-b)*.0055;for(const d of defs)if(d!=='batt')v*=1-DEF[d].pen;if(p.os)v*=1+p.os*.03;return nice(v)}
const known=it=>worth(it,it.known,it.known.includes('batt')||it.chk?it.batt:Math.max(86,it.batt));
function choose(o={}){const cap=Math.max(6000,S.money+S.stock.reduce((a,i)=>a+worth(i),0));const w=MODELS.map(m=>{let k=m.p<cap*1.2?1:m.p<cap*3?.8:m.p<cap*8?.36:.13;if(m.k==='btn')k*=.45;if(o.cheap&&(m.p>5200||m.p<1500))k=0;if(o.min&&m.p<o.min)k=0;if(o.max&&m.p>o.max)k=0;return k});let s=w.reduce((a,b)=>a+b,0),x=R()*s;for(let i=0;i<w.length;i++){x-=w[i];if(x<=0&&w[i])return MODELS[i]}return MODELS[30]}
function mkPhone(m,o={}){const wear=Math.round(cl(70+(R()+R()+R()-1.5)*34+(o.wear||0),6,100)),age=Math.max(0,2026-m.y),batt=Math.round(cl(101-age*U(1,4.2)-R()*7,58,100)),def=[];
 const pr=m.k==='btn'?{scr:.1,back:.08,spk:.12,net:.08}:{scr:.13,copy:.09,back:.11,cam:.08,spk:.1,port:.08,bio:.07,net:.05,wet:.05,lock:.02,imei:.015},q=(.35+(100-wear)/52)*(o.q||1);
 for(const d in pr)if(chance(pr[d]*q)&&!(d==='copy'&&def.includes('scr')))def.push(d);if(def.length>4)def.length=4;if(o.lock&&chance(o.lock)&&!def.includes('lock')&&m.k!=='btn')def.push('lock');if(o.imei&&chance(o.imei)&&!def.includes('imei'))def.push('imei');if(batt<80)def.push('batt');
 return{m:m.id,mem:m.mem[Math.min(m.mem.length-1,Math.floor(Math.pow(R(),1.5)*m.mem.length))],col:typeof PACK!=='undefined'&&PACK[m.id]?PACK[m.id][0]:pick(m.cols),wear,batt,def,seed:1+Math.floor(R()*9999)}}
function mkNpc(t){const P=PERS[t],x=P.sex==='x'?(chance(.5)?'m':'f'):P.sex,nm=pick(NAMES[(P.old?'o':'')+x]);return{t,x,n:nm,s:1+Math.floor(R()*9999),hon:chance(P.hon)?1:0,box:t==='mutn'?0:chance(.34)?2:chance(.6)?1:0,why:pick((WHY[t]||[]).concat(P.low||P.old?[]:WHY.any)),yr:t==='mutn'?2026:2013+Math.floor(R()*12),rt:t==='mutn'?U(2.6,3.9):U(3.9,5),tech:Math.round(cl(P.tech+U(-14,14),3,99))}}
function mkAd(o={}){const t=o.t||pick(SELLERS),P=PERS[t],npc=mkNpc(t);let m=o.m;if(!m&&S.orders.length&&chance(.1))m=MID[pick(S.orders).m];m=m||choose(o);
 const ph=mkPhone(m,t==='mutn'?{lock:.42,imei:.3}:{}),dec=ph.def.filter(d=>d==='scr'||d==='back'||npc.hon&&chance(.62)),city=!o.near&&chance(.3),at=city?{k:'city',n:pick(CITIES.filter(c=>c!==S.city))}:{k:'metro',n:pick(CITY[S.city].d)};
 const mk=worth(ph,dec,dec.includes('batt')?ph.batt:Math.max(ph.batt,86)),hot=chance(.13),ask=nice(Math.max(300,mk*(city?1:CITY[S.city].k)*U(P.over[0],P.over[1])*(hot?U(.62,.8):1))),lim=nice(Math.max(200,ask*(1-U(P.disc[0],P.disc[1])))),r=ask/mk;
 const stub={npc,ph,at,cur:ask};let txt=Brain.fill(pick(ADS[t]),stub);if(dec.length)txt+=(P.low?'. ':' ')+(P.low?'минус: ':'Минус: ')+dec.map(d=>DEF[d].s).join(', ')+(P.low?'':'.');
 return{id:nid(),ph,npc,dec,at,mk,ask,lim,txt,t0:now()-(o.old||0),ttl:(o.old||0)+Math.round(r<.68?U(90,300):r<.88?U(260,800):U(700,2600))}}
/* ---------- переписка с продавцом ---------- */
const post=(t,w,x,m)=>{t.log.push(m?[w,x,clock(),m]:[w,x,clock()]);if(t.log.length>60)t.log.splice(0,t.log.length-60);t.t=now()};
function open(ad){let t=S.th.find(x=>x.ad===ad.id);if(t)return t;const P=PERS[ad.npc.t];t={id:nid(),side:'sell',ad:ad.id,npc:ad.npc,ph:ad.ph,dec:ad.dec.slice(),kn:ad.dec.slice(),at:ad.at,cur:ad.ask,st:ad.ask,lim:ad.lim,mk:ad.mk,pat:cl(P.pat+U(-8,8),25,100),md:0,used:{},log:[],stage:'chat',un:0,t:now()};S.th.unshift(t);return t}
function applyTurn(t,r){
 (r.rev||[]).forEach(d=>{if(!t.kn.includes(d))t.kn.push(d)});if(r.battSeen)t.batt=1;if(t.hold){t.hold=0;const a=S.ads.find(x=>x.id===t.ad);if(a)a.ttl+=360}
 if(t.side==='sell'){if(r.act==='deal'){t.cur=r.price;if(t.stage!=='meet'){t.stage='deal';t.exp=now()+600}else t.agreed=1}else if(r.act==='leave')t.stage='dead'}
 else{if(r.act==='deal'||r.act==='swap'){t.cur=r.price;t.swd=r.act==='swap'?1:0;if(!t.swd)t.sw=null;t.stage='deal';t.cat=null}else if(r.act==='leave')t.stage='dead'}
 if(typeof Flow!=='undefined')Flow.touch(t)}
const tripTime=()=>Math.round(U(14,24)*[1,.7,.5,.32][S.up.wheels]),tripCost=()=>[130,60,110,260][S.up.wheels];
function go(t){t.stage='meet';t.meet=1;t.pat=Math.max(t.pat,48);t.chk=4+2*S.up.tester;t.done={};t.found=[];S.st.trips++;const c=t.near?0:tripCost();S.money=Math.max(0,S.money-c);adv(t.trip||18);post(t,2,t.at.k==='metro'?'Ты на месте, метро '+t.at.n:'Встреча');post(t,0,Brain.line(t,'meethi'))}
function check(t,k){const c=CHECKS.find(x=>x[0]===k);if(!c||t.done[k]!=null||t.chk<1)return null;t.chk--;adv(3);const f=c[2].filter(d=>t.ph.def.includes(d));t.done[k]=f.length;if(k==='batt')t.batt=1;f.forEach(d=>{if(!t.kn.includes(d))t.kn.push(d);t.found.push(d)});t.pat-=t.npc.t==='spes'||t.npc.t==='mutn'?7:3;if(t.pat<30&&!t.hur){t.hur=1;post(t,0,Brain.line(t,'hurry'))}
 const OK={screen:'Экран чистый, пикселей нет',batt:'Батарея '+t.ph.batt+'%',cam:'Камера резкая',spk:'Звук чистый',port:'Зарядка идёт',bio:'Лицо и палец узнаёт',net:'Сеть полная',wet:'Внутри сухо, пломбы целы',imei:'IMEI чистый',lock:'Аккаунт свободен'};return{ok:!f.length,txt:f.length?f.map(d=>d==='batt'?'Батарея '+t.ph.batt+'%':DEF[d].n).join(', '):OK[k],f}}
function addItem(p,cost,o={}){const it={m:p.m,mem:p.mem,col:p.col,wear:p.wear,batt:p.batt,def:p.def.slice(),seed:p.seed,os:p.os||0,id:nid(),known:o.known||[],chk:o.chk||0,cost,day:S.day,st:o.st||'home',at:o.at||0,from:o.from||''};S.stock.push(it);if(S.alb&&!S.alb[p.m]){S.alb[p.m]=1;ev('alb',p.m)}return it}
const rec=(k,p,sum,o={})=>{S.log.unshift({d:S.day,h:clock(),k,n:MID[p.m].n,mem:p.mem,c:p.col,s:sum,...o});if(S.log.length>140)S.log.length=140};
/* курьер привозит за час-полтора, после закрытия утром */
const eta=()=>{const x=now()+Math.round(U(45,95));return x%1440<1385&&x<(S.day+1)*1440?x:(S.day+1)*1440+560};
function buy(t){if(S.money<t.cur)return'Не хватает '+fmt(t.cur-S.money);if(used()>=slots())return'Склад полон. Продай что-нибудь или расширь его в «Инструментах»';const ship=t.at.k==='city';S.money-=t.cur;S.st.buy++;S.st.hag+=Math.max(0,t.st-t.cur);if(t.in)S.st.want++;
 const scam=ship&&t.npc.t==='mutn'&&chance(.25);if(ship)S.money=Math.max(0,S.money-450);
 if(scam){rec('scam',t.ph,-t.cur);S.xp+=4;t.stage='done';const at=eta();post(t,2,'Оплачено. Курьер привезёт к '+clock(at%1440));S.scam={at,d:S.day+1,s:t.cur,n:MID[t.ph.m].n}}
 else{addItem(t.ph,t.cur,{known:t.kn.slice(),chk:t.meet?0:0,st:ship?'ship':'home',at:ship?eta():0,from:t.npc.n});rec('buy',t.ph,-t.cur);S.xp+=6;t.stage='done';post(t,2,ship?'Оплачено. Курьер привезёт к '+clock(S.stock[S.stock.length-1].at%1440):'Куплено за '+fmt(t.cur))}
 S.ads=S.ads.filter(a=>a.id!==t.ad);ach();return null}
/* ---------- мои объявления ---------- */
const mine=()=>{const m=S.stock.find(i=>i.main);return m?Math.min(.25,worth(m)/220000):0};
function rate(it){const s=it.sale,r=s.p/Math.max(1,worth(it,s.tell,s.tell.includes('batt')?it.batt:Math.max(86,it.batt)));let q=cl((1.32-r)*1.55,0,1.25);q*=.55+.09*rating();q*=1+.3*S.up.photo+.25*S.biz.site+mine();if(S.promo>0)q*=S.promoK===2?4.2:2;if(S.rev.length>8)q*=1.1;return q*.55}
/* сколько людей напишет сразу после выставления */
const wave=it=>Math.round(cl(2+rate(it)*12+(S.promo>0?S.promoK===2?3:1:0),2,9));
function list(it,p,tell){const o=it.sale,n=nice(p),again=!o&&it.lw&&S.lt-it.lw<90000;it.st='sale';it.sale={p:n,tell:tell.slice(),t0:now(),v:o?o.v:0,n:o?o.n||0:0,nx:S.lt+U(2300,3000),w:0};it.sale.w=o?(o.n||0)+(n<o.p?Math.max(2,Math.round(wave(it)*.6)):1):again?2:wave(it);it.lw=S.lt}
/* цену снизили: объявление снова увидели */
function poke(it){const s=it.sale;s.w=Math.max(s.w||0,(s.n||0)+2);s.nx=Math.min(s.nx==null?1e15:s.nx,S.lt+U(2300,4200))}
/* фраза, которой недавно никто не писал */
function ln(t,k,v){let x='',h='';for(let i=0;i<8;i++){x=Brain.line(t,k,v);h=k+((t.said||[]).slice(-1)[0]||'');if(!S.sd.includes(h))break}S.sd.push(h);if(S.sd.length>80)S.sd.shift();return x}
const between=(a,b)=>{const m=choose({min:a,max:b});return m&&m.p>=a&&m.p<=b?m:null};
/* телефон, который предлагают в обмен: add доплата игроку (меньше нуля платит игрок), mx сколько человек готов добавить */
function mkSwap(it,told){const m=between(Math.max(1500,told*.4),told*1.3);if(!m||m.id===it.m)return null;const ph=mkPhone(m,{q:1.1}),dec=ph.def.filter(d=>d==='scr'||d==='back'||chance(.4)),v=worth(ph,dec,dec.includes('batt')?ph.batt:Math.max(86,ph.batt));if(v<told*.25)return null;let add=told*U(.84,.97)-v;add=Math.abs(add)<told*.05?0:Math.round(add/100)*100;if(add<0&&-add>S.money)return null;return{ph,dec,v,add,mx:Math.round((add+told*U(.04,.12))/100)*100}}
const swv=t=>({sm:MID[t.sw.ph.m].n,ad:fmt(Math.abs(t.sw.add))});
const freeNpc=L=>{const on=new Set(S.th.filter(t=>['chat','deal','hag','meet'].includes(t.stage)).map(t=>t.npc.n));let n=mkNpc(pick(L));for(let i=0;i<12&&on.has(n.n);i++)n=mkNpc(pick(L));return n};
function mkBuyer(it){const s=it.sale;let reg=S.reg.length&&chance(.15)?pick(S.reg):null;if(reg&&S.th.some(t=>t.npc.n===reg.npc.n&&['chat','deal','hag'].includes(t.stage)))reg=null;
 const npc=reg?reg.npc:freeNpc(BUYERS),t=npc.t,P=PERS[t],told=worth(it,s.tell,s.tell.includes('batt')?it.batt:Math.max(86,it.batt)),K={zhad:.86,pere:.78,koll:MID[it.m].k==='btn'||it.wear>90?1.3:1.02,spes:1.07,mama:1.06,shko:.92,hamm:.93,pros:1.07}[t]||1,lim=nice(told*U(.8,1.06)*K*CITY[S.city].k*(reg?1.06:1));
 const full=s.p<=lim&&chance(s.p<told*.93?.5:.2),cur=full?s.p:nice(Math.min(s.p*.97,lim*U(.74,.95)));if(cur<100)return null;
 const T={id:nid(),side:'buy',it:it.id,npc,ph:it,at:{k:'metro',n:pick(CITY[S.city].d)},cur,st:cur,lim:Math.max(cur,lim),ask:s.p,mk:told,pat:cl(P.pat+U(-8,8),25,100),md:reg?20:0,used:{},log:[],stage:'chat',un:1,t:now(),exp:now()+Math.round(U(800,1100)),told:s.tell.slice(),tru:it.known.filter(d=>!s.tell.includes(d)),dec:[],kn:[],fw:S.lt+U(15000,30000)};
 if(reg)T.reg=1;if(full)T.full=1;if(!full&&!reg&&told>2600&&chance(.15))T.sw=mkSwap(it,told);
 const x=[],v={o:cur,pm:reg?reg.m:''};if(T.sw){const w=T.sw;x.push(ln(T,w.add>0?'swp':w.add<0?'swm':'sw0',swv(T)));if(w.dec.length)x.push(ln(T,'swdef',{d:Brain.dnames(w.dec)}));T.ctx='sw'}else if(reg)x.push(ln(T,'breg',v));else if(full)x.push(ln(T,'bfull',v));else if(s.p>told*1.13&&chance(.8))x.push(ln(T,'bexp',v));else if(chance(.4))x.push(ln(T,'bhey',v),ln(T,'boff',v));else x.push(ln(T,'bopen',v));
 post(T,0,x[0]);S.th.unshift(T);s.v++;s.n=(s.n||0)+1;if(x[1])S.fq.push({k:'say',th:T.id,x:x[1],at:S.lt+U(1300,2600)});if(!T.sw&&!full&&chance(.4))S.fq.push({k:'ask',th:T.id,at:S.lt+U(3400,8000)});ev('msg',{t:T,x:x[0]});return T}
/* вопрос покупателя о телефоне */
function askX(t){if(t.q||t.sw||(t.asked||0)>=2)return'';t.asked=(t.asked||0)+1;const hid=t.tru.filter(d=>!t.told.includes(d));let d=hid.length&&chance(t.npc.tech/100*.7+.1)?pick(hid):pick(['any','batt','scr','wet','any','batt','cam','imei']);if(t['q'+d])return'';t['q'+d]=1;t.q=d;return Brain.line(t,'q'+(d==='copy'?'scr':d))}
function ask(t){const x=askX(t);if(x)post(t,0,x)}
/* ---------- скупка: люди сами несут телефоны ---------- */
const wantMax=()=>10+2*level();
function mkOffer(){const W=S.want,npc=freeNpc(['spes','spes','pros','pros','babu','mama','shko','shko','hamm','zhad','dush','somn','tehn','mutn']),t=npc.t,P=PERS[t],cap=W.max||Math.max(8000,S.money*1.1),L=MODELS.filter(m=>(!W.b||m.b===W.b)&&m.p>=1200&&m.p<=cap*1.2),m=L.length?pick(L):MODELS.filter(m=>!W.b||m.b===W.b).sort((a,b)=>a.p-b.p)[0];
 const ph=mkPhone(m,{q:W.br?2:.8,wear:W.br?-12:0,...(t==='mutn'?{lock:.42,imei:.3}:{})}),dec=ph.def.filter(d=>d==='scr'||d==='back'||chance(npc.hon?.7:.2)),mk=worth(ph,dec,dec.includes('batt')?ph.batt:Math.max(ph.batt,86)),ask=nice(Math.max(300,mk*CITY[S.city].k*(t==='mutn'?U(.4,.62):U(.7,1)))),lim=nice(Math.max(200,ask*(1-U(P.disc[0],P.disc[1]))));
 const a={id:nid(),ph,npc,dec,at:{k:'metro',n:pick(CITY[S.city].d)},mk,ask,lim,txt:'',t0:now(),ttl:600,priv:1};S.ads.push(a);const T=open(a);T.in=1;T.near=chance(.6)?1:0;T.fw=S.lt+U(16000,32000);T.ctx='price';a.txt=ln(T,dec.length?'wdef':'wopen',{p:ask,d:Brain.dnames(dec)});post(T,0,a.txt);T.un=1;if(chance(.55))S.fq.push({k:'pic',th:T.id,at:S.lt+U(1200,2400)});W.cnt++;W.n++;ev('msg',{t:T,x:a.txt});return T}
/* продавец заметил, что объявление в избранном */
function favOffer(id){const a=S.ads.find(x=>x.id===id);if(!a||!S.fav.includes(id)||S.th.some(t=>t.ad===id))return null;const T=open(a),p=nice(Math.max(a.lim,a.ask*U(.9,.97)));T.cur=p;T.ctx='price';T.fw=S.lt+U(20000,40000);const x=ln(T,'favs',{p});post(T,0,x);T.un=1;ev('msg',{t:T,x});return T}
/* что покупатель проверит и что при этом найдёт */
function look(t){const it=S.stock.find(i=>i.id===t.it);if(!it)return null;const hid=it.def.filter(d=>!t.told.includes(d)),k=t.npc.tech,f=hid.filter(d=>chance(d==='scr'||d==='back'?.98:.1+k/100*.62)),btn=MID[it.m].k==='btn',C=CHECKS.filter(c=>!btn||!['bio','lock'].includes(c[0])),must=C.filter(c=>c[2].some(d=>f.includes(d)||t.told.includes(d)&&it.def.includes(d))),n=Math.max(must.length,Math.round(cl(4+k/28,4,7))),rest=C.filter(c=>!must.includes(c)).sort((a,b)=>(a[0]==='screen'||a[0]==='batt'?-1:0)-(b[0]==='screen'||b[0]==='batt'?-1:0)||R()-.5),st=must.concat(rest).slice(0,n);
 return{it,hid,f,st:C.filter(c=>st.includes(c)).sort((a,b)=>a[2].some(d=>f.includes(d))-b[2].some(d=>f.includes(d)))}}
/* итог осмотра: деньги, обмен или спор о цене */
function settle(t,r){const{it,hid,f}=r;if(t.swd){if(!f.length)return swapped(t,it);t.swd=0;t.sw=null;post(t,0,Brain.line(t,'swbad'))}
 if(f.length){f.forEach(d=>{if(!it.known.includes(d))it.known.push(d)});const lied=(t.lied||[]).some(d=>f.includes(d));t.found=f;t.stage='hag';t.md-=lied?40:18;let k=1;f.forEach(d=>k*=1-(d==='batt'?.1:DEF[d].pen)*(lied?1.15:.95));t.off=nice(t.cur*k*.97);t.exp=now()+240;t.fnd=Brain.line(t,'bfound',{d:Brain.dnames(f)});post(t,0,t.fnd);post(t,0,Brain.line(t,'raise',{p:t.off}));ev('hag',t);return null}
 post(t,0,Brain.line(t,'btake'));return sold(t,it,t.cur,hid)}
/* то же без игрока: чат закрыт или отвечает бот */
function arrival(t){const r=look(t);if(!r){t.stage='dead';return}post(t,0,Brain.line(t,'come'));settle(t,r);if(t.stage==='hag')t.un=1}
/* обмен состоялся: в журнале это продажа и покупка */
function swapped(t,it){const w=t.sw;if(w.add<0&&S.money<-w.add){t.stage='dead';post(t,2,'На доплату не хватило денег');return}sold(t,it,Math.max(100,w.v+w.add),[],1);S.money-=w.v;addItem(w.ph,w.v,{known:w.dec.slice(),from:t.npc.n});rec('buy',w.ph,-w.v);S.st.buy++;S.st.swap++;ev('swap',{it,ph:w.ph,add:w.add,t});return{sw:w}}
/* вместе с телефоном берут мелочь */
function upsell(t){let sum=0;const n=[];for(const k in ACC)if(S.acc[k]>0&&chance(.42)){const v=nice(U(ACC[k].s[0],ACC[k].s[1]));S.acc[k]--;S.money+=v;sum+=v;n.push(ACC[k].one);S.st.accn++}if(sum){income(sum,sum*.35);S.st.profit+=Math.round(sum*.65);post(t,2,'Взял ещё '+n.join(', ')+', плюс '+fmt(sum))}return sum}
function income(p,cost){const x=S.tax;if(x.mode===0)x.grey+=p;else if(x.mode===1)x.due+=p*.06;else x.due+=Math.max(0,p-cost)*.15}
function sold(t,it,p,hid=[],swap=0){let up=0;const pr=p-it.cost;S.money+=p;S.stock=S.stock.filter(i=>i!==it);S.st.sell++;S.st.profit+=pr;if(pr>S.st.best){S.st.best=pr;S.st.bestN=MID[it.m].n}S.xp+=12+Math.max(0,Math.round(pr/170));income(p,it.cost);rec('sell',it,p,{pr,cost:it.cost});
 S.th.forEach(x=>{if(x.side==='buy'&&x.it===it.id&&x!==t&&['chat','deal','hag'].includes(x.stage)){x.stage='dead';x.un=0;post(x,2,'Телефон ушёл другому')}});
 if(t){t.stage='done';t.un=0;post(t,2,swap?'Обменялись: '+MID[it.m].n+' на '+MID[t.sw.ph.m].n:'Продано за '+fmt(p));if(!swap)up=upsell(t);const bad=hid.filter(d=>d!=='batt');let s=t.md<-25?3:t.md<0?4:5;if(bad.length&&chance(.55))s=chance(.6)?1:2;else if(t.honest||t.gift)s=5;if(s===5&&S.reg.length<14&&!t.reg&&chance(.5)&&!S.reg.some(r=>r.npc.n===t.npc.n))S.reg.push({npc:t.npc,m:MID[it.m].n});if(chance(.8)||s<3)(S.pend=S.pend||[]).push({d:S.day+(s<3?1:0),h:s<3?0:now()+U(30,200),s,n:t.npc.n,t:t.npc.t,f:s<3?bad[0]:null})}
 if(!swap)ev('sold',{it,p,pr,up,t});ach();return{p,pr,up,it}}
const RV={5:['Телефон отличный, продавец честный.','Приехал вовремя, всё показал. Рекомендую.','Всё как в описании. Спасибо!','Проверили вместе, вопросов нет.'],4:['Нормально, но торговался туго.','Телефон рабочий, продавец суховат.'],3:['Телефон ок, общаться неприятно.','Нагрубил, но не обманул.'],2:['Дома нашёл сюрприз: {d}. Предупреждать надо.'],1:['Скрыл поломку: {d}. Не связывайтесь!','Обман. {d}, а в объявлении ни слова.']};
function review(r){const x={s:r.s,n:r.n,t:r.t,d:S.day,x:pick(RV[r.s]).replace('{d}',r.f?DEF[r.f].s:'косяк').replace(/(^|\. )([а-я])/g,(_,a,b)=>a+b.toUpperCase())};S.rev.push(x);if(x.s===5)S.st.five++;if(S.rev.length>40)S.rev.shift();ev('review',x)}
/* ---------- ремонт ---------- */
const partCost=(it,d,copy)=>nice(Math.max(DEF[d].min,MID[it.m].p*DEF[d].fix*(copy?.42:1))),servCost=(it,d,copy)=>nice(partCost(it,d,copy)*(1+(S.biz.shop?.35:.8))+300);
function fixed(it,d,copy){it.def=it.def.filter(x=>x!==d);it.known=it.known.filter(x=>x!==d);if(d==='batt')it.batt=copy?92:100;if(d==='scr'&&copy){it.def.push('copy');it.known.push('copy')}S.st.fix++;S.xp+=4;ach()}
function clean(it){it.cl=1;it.wear=Math.min(97,it.wear+Math.round(U(6,12)))}
function diag(it){it.chk=1;const n=it.def.filter(d=>!it.known.includes(d));it.known=it.def.slice();return n}
/* ---------- время ---------- */
function adv(n){while(n>0){const k=Math.min(n,10-S.min%10);S.min+=k;n-=k;if(S.min%10===0)step()}}
function step(){const T=now();
 const gone=S.ads.filter(a=>T>a.t0+a.ttl);if(gone.length){S.ads=S.ads.filter(a=>T<=a.t0+a.ttl);gone.forEach(a=>{const t=S.th.find(x=>x.ad===a.id&&x.stage==='chat');if(t&&t!==Game.active){t.stage='dead';post(t,0,Brain.line(t,'sold'));t.un=1}else if(t){a.ttl+=60;S.ads.push(a)}})}
 S.ads.forEach(a=>{if(!a.dr&&!a.tut&&T-a.t0>a.ttl*.3&&chance(.016)){const o=a.ask,n=nice(Math.max(a.lim,a.ask*U(.86,.95)));if(n<o){a.dr=o;a.ask=n;const t=S.th.find(x=>x.ad===a.id&&x.stage==='chat');if(t&&n<t.cur){t.cur=n;if(t!==Game.active&&t.log.length){post(t,0,Brain.line(t,'drop'));t.un=1}}if(S.fav.includes(a.id))ev('drop',a)}}});
 if(S.ads.length<130&&chance(.8)){S.ads.unshift(mkAd());S.neu=(S.neu||0)+1}if(S.ads.length<90)S.ads.unshift(mkAd({old:Math.floor(R()*200)}));
 S.stock.forEach(i=>{if(i.at&&T>=i.at){i.at=0;if(i.st==='ship'){i.st='home';ev('ship',i)}else if(i.st==='fix'){(i.job||[]).forEach(j=>fixed(i,j[0],j[1]));i.job=null;i.st='home';ev('fixed',i)}}});
 S.th.forEach(t=>{if(t===Game.active)return;if(t.side==='buy'){if(t.stage==='chat'&&T>t.exp){t.stage='dead';post(t,0,Brain.line(t,'bleave'))}else if(t.stage==='hag'&&T>t.exp)t.stage='dead'}else if(t.stage==='deal'&&T>t.exp){t.stage='dead';post(t,0,Brain.line(t,'sold'));t.un=1}});
 if(S.scam&&S.scam.at&&T>=S.scam.at){ev('salt',S.scam);S.scam=null}
 if(S.pend)S.pend=S.pend.filter(r=>{if(r.h&&T>=r.h&&r.s>2){review(r);return false}return true});
 ev('step')}
const NEWS=[['вышла новая модель, старые дешевеют',-.09],['магазины подняли цены, вторичка тянется следом',.09],['завирусились в TikTok, спрос растёт',.11],['на рынок вывалили партию б/у, цены падают',-.12],['на складах пусто, перекупы довольны',.08],['покупатели смотрят на другие марки, цены просели',-.07],['в магазинах распродажа, б/у берут хуже',-.08],['блогеры хвалят, все хотят такой же',.07]];
function daily(){S.lots=[0,1].map(()=>{const n=3+Math.floor(R()*(2+level()/2)),hi=S.money*1.1+9000,ph=[...Array(n)].map(()=>mkPhone(choose({max:Math.max(9000,hi/2),min:1500}),{q:1.25,wear:-8}));const v=ph.reduce((a,p)=>a+worth(p),0);return{id:nid(),ph,price:nice(v*U(.56,.86))}});
 S.black=[...Array(5)].map(()=>{const ph=mkPhone(choose({min:4000}),{lock:.55,imei:.34});return{id:nid(),ph,price:nice(worth(ph,[],90)*U(.15,.45))}});
 S.orders=S.orders.filter(o=>o.till>=S.day);while(S.orders.length<3){const m=choose({min:3500}),w=pick([42,42,62,62,80]),t=pick(['mama','delo','dush','shko','koll','spes']),v=worth({m:m.id,mem:m.mem[0],wear:w+10,batt:95,def:[]});S.orders.push({id:nid(),m:m.id,w,pay:nice(v*U(1.12,1.34)),till:S.day+2+Math.floor(R()*4),npc:mkNpc(t)})}}
/* переезд в другой город: цены там свои */
function move(c){const f=CITY[c].fare||CITY[S.city].fare||2500;if(S.money<f)return'Не хватает '+fmt(f-S.money)+' на билет';S.money-=f;S.th.forEach(t=>{if(['chat','deal','hag','meet'].includes(t.stage))t.stage='dead'});const r=sleep();S.city=c;S.ads=[];for(let i=0;i<100;i++)S.ads.push(mkAd({old:Math.floor(R()*300)}));mix();return r}
function ring(t){t.called=1;adv(6);if(chance(.2)){post(t,2,'Не ответил на звонок');post(t,0,Brain.line(t,'callno'));return}post(t,2,'Звонок, '+(1+Math.floor(R()*4))+' мин');post(t,0,Brain.line(t,'call'));t.md=cl(t.md+14,-100,100);t.pat=cl(t.pat+8,0,100);t.lim=nice(t.lim*(t.side==='sell'?.965:1.03));if(t.side==='sell'&&t.lim>t.cur)t.lim=t.cur}
function sleep(){const r={day:S.day,l:[]};const m0=S.money;
 // бизнес
 if(S.biz.kiosk){const L=S.biz.kiosk-1;let n=0,s=0;S.stock.filter(i=>i.st==='kiosk').forEach(i=>{if(chance(.42+.1*L)){const p=nice(worth(i)*U(.9,1.02));sold(null,i,p);n++;s+=p}});const q=BIZ.kiosk.rent[L];S.money-=q;r.l.push(['Островок: продано '+n+', аренда '+fmt(q),s-q])}
 ['shop','site'].forEach(k=>{if(S.biz[k]){const a=BIZ[k].inc[S.biz[k]-1],v=nice(U(a[0],a[1]));S.money+=v;income(v,0);r.l.push([BIZ[k].n,v])}});
 if(S.dep){const v=Math.round(S.dep*.006);S.dep+=v;r.l.push(['Проценты по вкладу',v])}if(S.loan){const v=Math.round(S.loan*.018);S.loan+=v;r.l.push(['Проценты по кредиту',-v])}
 S.day++;S.min=540;if(S.promo>0)S.promo--;
 // налоговая
 const x=S.tax;if(x.mode===0&&x.grey>25000&&chance(cl(x.grey/900000,.02,.26))){const f=nice(x.grey*.13*1.35);S.fines.push({n:'Торговля без оформления',s:f,d:S.day});x.grey=0;r.l.push(['Налоговая выписала штраф',-f,1])}
 if(x.mode&&S.day>x.next){if(x.due>1){const f=nice(x.due*.2);S.fines.push({n:'Просрочка налога',s:f,d:S.day});r.l.push(['Налог не оплачен вовремя, штраф',-f,1])}x.next+=7}
 S.fines.forEach(f=>{if(S.day-f.d>6)f.s=nice(f.s*1.04)});
 if(S.scam&&S.day>=S.scam.d&&!S.scam.at){r.l.push(['Вместо '+S.scam.n+' пришла пачка соли',0,1]);S.scam=null}
 if(S.pend)S.pend=S.pend.filter(q=>{if(S.day>=q.d&&(q.s<3||!q.h||now()>=q.h)){review(q);return false}return true});
 // рынок
 S.prev={...S.idx};Object.keys(S.idx).forEach(b=>S.idx[b]=cl(S.idx[b]+U(-.022,.022)+(1-S.idx[b])*.06,.72,1.32));S.news=[];const bs=Object.keys(BRANDS).sort(()=>R()-.5).slice(0,chance(.45)?2:1);bs.forEach(b=>{const n=pick(NEWS);S.idx[b]=cl(S.idx[b]*(1+n[1]),.7,1.36);S.news.push([b,BRANDS[b].n+': '+n[0],n[1]])});
 const T=S.day*1440+540;S.ads=S.ads.filter(a=>a.tut||S.fav.includes(a.id)||chance(.6));S.ads.forEach(a=>{a.t0=Math.min(a.t0,T);a.ttl=Math.max(a.ttl,T-a.t0+Math.round(U(60,700)))});S.fav=S.fav.filter(f=>S.ads.some(a=>a.id===f));while(S.ads.length<110)S.ads.unshift(mkAd({old:Math.floor(R()*400)}));mix();S.neu=0;
 S.th.forEach(t=>{if(t.stage==='chat'&&now()-t.t>1900)t.stage='dead';if(t.side==='sell'&&t.stage==='deal')t.exp=Math.max(t.exp,S.day*1440+900)});
 S.th=S.th.filter(t=>!(['dead','done'].includes(t.stage)&&now()-t.t>2900));if(S.th.length>50)S.th.length=50;S.fq=[];S.rm=null;S.want.cnt=0;S.want.n=0;S.want.nx=S.lt+U(3500,8000);S.stock.forEach(i=>{if(i.st==='sale'){const q=i.sale;q.nx=S.lt+U(2000,8000);q.w=(q.n||0)+Math.max(2,Math.round(wave(i)*.7))}});week(r);quests();lots();daily();
 S.stock.forEach(i=>{if(i.at&&now()>=i.at){}});step();S.hist.push(S.money);if(S.hist.length>30)S.hist.shift();r.d=S.money-m0;ach();return r}
/* ---------- задания, аукцион, рейтинг, альбом ---------- */
const pl=(n,a,b,c)=>{const x=n%100,y=n%10;return x>4&&x<21||y===0||y>4?c:y===1?a:b};
const QT={msg:['msg',l=>12+3*Math.min(6,l),n=>`Напиши ${n} ${pl(n,'сообщение','сообщения','сообщений')}`,.7],buy:['buy',l=>1+Math.min(3,l>>1),n=>`Купи ${n} ${pl(n,'телефон','телефона','телефонов')}`,1],trips:['trips',l=>2,n=>`Съезди на ${n} встречи`,.8],hag:['hag',l=>nice(600+l*500),n=>`Собей цены на ${fmt(n)}`,1],
 sell:['sell',l=>1+Math.min(4,l>>1),n=>`Продай ${n} ${pl(n,'телефон','телефона','телефонов')}`,1.1],prof:['profit',l=>nice(1200+l*1300),n=>`Заработай на продажах ${fmt(n)}`,1.2],five:['five',l=>1,n=>'Получи отзыв на пять звёзд',1],accn:['accn',l=>3,n=>`Продай ${n} аксессуара`,1],
 want:['want',l=>1,n=>'Купи телефон в скупке',1.1],room:['room',l=>1,n=>'Устрой торг «Кто больше»',1.1],auc:['auc',l=>1,n=>'Выиграй лот на аукционе',1.3],swap:['swap',l=>1,n=>'Сделай обмен',1.4],fix:['fix',l=>1+(l>4?1:0),n=>`Почини ${n} ${pl(n,'поломку','поломки','поломок')}`,1]};
function quests(){const l=level();S.q={d:S.day,b:0,L:[['msg','buy','trips','hag'],['sell','sell','prof','five','accn'],['want','room','auc','swap','fix','room']].map(g=>{const k=pick(g),q=QT[k],n=q[1](l);return{k,n,b:S.st[q[0]]||0,rw:nice((400+l*220)*q[3]),ok:0}})}}
const qgot=q=>cl((S.st[QT[q.k][0]]||0)-q.b,0,q.n),qname=q=>QT[q.k][2](q.n);
function claim(i){const q=S.q.L[i];if(!q||q.ok||qgot(q)<q.n)return 0;q.ok=1;S.money+=q.rw;S.xp+=12;let x=0;if(!S.q.b&&S.q.L.every(z=>z.ok)){S.q.b=1;x=nice(S.q.L.reduce((a,z)=>a+z.rw,0)*.6);S.money+=x;for(const k in ACC)S.acc[k]+=2}return[q.rw,x]}
function lots(){S.auc={L:[0,1,2].map(()=>{const m=between(3000,Math.max(11000,S.money*1.25))||MID.redmi9a,ph=mkPhone(m,{q:1.1}),dec=ph.def.filter(d=>d==='scr'||d==='back'||chance(.5)),w=worth(ph,dec,dec.includes('batt')?ph.batt:Math.max(86,ph.batt));return{id:nid(),ph,dec,w,p:nice(w*U(.25,.42)),n:3+Math.floor(R()*3),done:0}})}}
const RIV=['trubka_77','МобилБаза','Склад на Южной','iБарыга','Лёха Сокол','Экран Экраныч','Кнопочный король','Нал и точка','Скупка 24','Зелёная рамка','Дядя Витя','ПростоЗвони'];
function rivals(){S.top={b:S.st.profit,d:S.day,L:RIV.slice().sort(()=>R()-.5).slice(0,9).map(n=>{const k=U(.35,1.7);return{n,k,v:nice((900+level()*750)*U(.05,.4)*k)}})}}
const myTop=()=>Math.max(0,S.st.profit-S.top.b),board=()=>S.top.L.map(x=>({n:x.n,v:x.v})).concat({n:S.name,v:myTop(),me:1}).sort((a,b)=>b.v-a.v);
const TOPR=[15000,8000,4000];
function week(r){const base=900+level()*750;S.top.L.forEach(x=>x.v+=nice(base*U(.3,1.7)*x.k));if(S.day-S.top.d>=7){const i=board().findIndex(x=>x.me),p=TOPR[i]?nice(TOPR[i]*(1+level()*.25)):0;S.money+=p;r.l.push(['Рейтинг недели: '+(i+1)+' место',p]);if(i===0)S.st.first=(S.st.first||0)+1;rivals()}}
const ALB=[[10,2000],[25,7000],[45,20000],[70,60000],[100,150000],[131,500000]],albN=()=>Object.keys(S.alb).filter(k=>MID[k]).length;
function albGet(n){const a=ALB.find(x=>x[0]===n);if(!a||S.albR[n]||albN()<n)return 0;S.albR[n]=1;S.money+=a[1];S.xp+=25;return a[1]}
function pack(k){const a=ACC[k];if(S.money<a.c)return 0;S.money-=a.c;S.acc[k]+=10;return 1}
/* ---------- налоги, банк, чёрный рынок, казино ---------- */
const payTax=()=>{const v=Math.round(S.tax.due);if(v<1)return'Платить пока нечего';if(S.money<v)return'Не хватает '+fmt(v-S.money);S.money-=v;S.tax.paid+=v;S.tax.due=0;S.xp+=5;ach();return null};
const fineNow=f=>S.day-f.d<=2?nice(f.s/2):f.s;
function payFine(i){const f=S.fines[i];if(!f)return null;const v=fineNow(f);if(S.money<v)return'Не хватает '+fmt(v-S.money);S.money-=v;S.fines.splice(i,1);return null}
const loanMax=()=>8000+level()*9000;
function raid(){if(chance(.07)){const f=nice(U(2500,6000)+S.money*.03);S.fines.push({n:'Облава на чёрном рынке',s:f,d:S.day});return f}return 0}
const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
function roulette(bet,kind){S.money-=bet;const n=Math.floor(R()*37),c=n===0?'zero':RED.includes(n)?'red':'black',win=kind===c?(c==='zero'?36:2)*bet:kind==='even'&&n&&n%2===0||kind==='odd'&&n%2===1?2*bet:0;S.money+=win;if(win)S.st.win+=win-bet;else S.st.lose+=bet;adv(4);ach();return{n,c,win}}
const SYM=['7','iP','SIM','₽','USB','АКБ'],SW=[1,2,3,4,5,5],SP=[250,70,25,14,7,5];
function slotsSpin(bet){S.money-=bet;const one=()=>{let x=R()*20;for(let i=0;i<6;i++){x-=SW[i];if(x<0)return i}return 5},a=[one(),one(),one()];let k=0;if(a[0]===a[1]&&a[1]===a[2])k=SP[a[0]];else if(a[0]===a[1]||a[1]===a[2]||a[0]===a[2])k=1;const win=Math.round(bet*k);S.money+=win;if(win>bet)S.st.win+=win-bet;else S.st.lose+=bet-win;adv(3);ach();return{a,win,k}}
/* ---------- достижения и промокоды ---------- */
const ACH=[['s1','Первая продажа','Продай один телефон',()=>S.st.sell>=1,500],['s10','Десятка','Продай десять телефонов',()=>S.st.sell>=10,3000],['s50','Конвейер','Продай пятьдесят телефонов',()=>S.st.sell>=50,20000],['p10','Жирная сделка','Заработай 10 000 с одного телефона',()=>S.st.best>=10000,2000],['m100','Сотка','Накопи 100 000',()=>S.money>=100000,5000],['m1','Миллион','Накопи 1 000 000',()=>S.money>=1e6,50000],['r5','Пять звёзд','Десять отзывов с рейтингом от 4,8',()=>S.rev.length>=10&&rating()>=4.8,4000],['fx','Золотые руки','Почини десять поломок',()=>S.st.fix>=10,3000],['tx','Честный гражданин','Заплати 10 000 налогов',()=>S.tax.paid>=10000,5000],['cs','Фартовый','Выиграй в казино 25 000',()=>S.st.win>=25000,2500],['bz','Предприниматель','Открой первый бизнес',()=>S.biz.kiosk+S.biz.shop+S.biz.site>0,5000],['rt','Антиквар','Держи три кнопочных телефона',()=>S.stock.filter(i=>MID[i.m].k==='btn').length>=3,3000]];
function ach(){ACH.forEach(a=>{if(!S.ach[a[0]]&&a[3]()){S.ach[a[0]]=S.day;S.money+=a[4];ev('ach',a)}})}
const CODES={FRIKE:()=>{S.money+=3000;return'Плюс 3 000 ₽'},FK2027:()=>{S.money+=7027;return'Плюс 7 027 ₽'},NOKIA:()=>{if(used()>=slots())return null;const m=MID.nokia3310;addItem({m:m.id,mem:1,col:'синий',wear:88,batt:96,def:[],seed:3},0,{chk:1});return'Nokia 3310 уже на складе'}};
function code(s){s=s.trim().toUpperCase();if(!CODES[s])return[0,'Такого промокода нет'];if(S.codes.includes(s))return[0,'Этот промокод уже использован'];const r=CODES[s]();if(!r)return[0,'Освободи место на складе'];S.codes.push(s);return[1,r]}
/* обучение: простой продавец с понятной поломкой и быстрый покупатель */
function tutAd(){const a=mkAd({t:'pros',m:MID.galaxya12||MID.redmi9a,near:1}),m=MID[a.ph.m];Object.assign(a.ph,{mem:m.mem[0],wear:70,batt:88,def:['spk'],seed:4});a.npc.hon=0;a.npc.x='m';a.npc.n='Игорь';a.dec=[];a.mk=worth(a.ph,[],88);a.ask=nice(Math.min(4900,a.mk*.86));a.lim=nice(a.ask*.72);a.txt='Телефон рабочий, пользовался аккуратно. Отдам недорого, торг у метро.';a.tut=1;a.ttl=99999;a.t0=now();S.ads.unshift(a);return a}
function tutBuyer(it){const s=it.sale,npc=mkNpc('dush');npc.x='m';npc.n='Марат';const lim=nice(Math.max(s.p*.97,it.cost*1.15)),cur=nice(s.p*.84),T={id:nid(),side:'buy',it:it.id,npc,ph:it,at:{k:'metro',n:pick(CITY[S.city].d)},cur,st:cur,lim,ask:s.p,mk:worth(it),pat:100,md:10,used:{},log:[],stage:'chat',un:1,t:now(),exp:now()+9999,told:s.tell.slice(),tru:[],dec:[],kn:[],tut:1};post(T,0,Brain.line(T,'bopen',{o:cur}));S.th.unshift(T);s.v++;ev('buyer',T);return T}
return{extra,ev,wave,poke,ln,swv,askX,mkNpc,freeNpc,mkBuyer,mkOffer,favOffer,wantMax,ACC,quests,qgot,qname,claim,lots,board,TOPR,ALB,albN,albGet,pack,pl,nid,income,tutAd,tutBuyer,move,ring,mine,UP,BIZ,APPS,ACH,SYM,SP,RED,fresh,now,clock,level,need,title,slots,used,rating,worth,known,mkAd,mkPhone,open,post,applyTurn,tripTime,tripCost,go,check,addItem,rec,buy,rate,list,ask,arrival,look,settle,sold,partCost,servCost,fixed,clean,diag,adv,step,sleep,payTax,payFine,fineNow,loanMax,raid,roulette,slotsSpin,ach,code,active:null,on:f=>hook=f}})();
