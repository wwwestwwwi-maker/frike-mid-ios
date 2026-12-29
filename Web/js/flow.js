/* Живая переписка. Люди пишут сами, через пару секунд после объявления, повышают цену, если молчать, и спорят друг с другом.
   S.lt это сколько миллисекунд идёт игра: пока она свёрнута или открыто окно, никто не пишет. */
const Flow=(()=>{
const {U,pick,cl,nice}=Brain,R=Math.random,LIVE=['chat','deal','hag'],on=t=>LIVE.includes(t.stage);
/* интерфейс подключается сам: here(t) открыт этот чат, free() можно ли в нём сейчас писать, live(t,fn) напечатать при игроке */
const ui={here:()=>false,free:()=>true,live:null};
const best=t=>S.th.reduce((a,x)=>x!==t&&x.side==='buy'&&x.it===t.it&&x.stage==='chat'&&!x.sw?Math.max(a,x.cur):a,0);
const rnd=n=>Math.round(n/100)*100;
/* игрок ответил: человек снова ждёт какое-то время */
function touch(t){t.fw=S.lt+U(15000,27000);t.fn=Math.min(t.fn||0,1);t.tp=0;if(t.side==='buy')t.rv=S.th.filter(x=>x.side==='buy'&&x.it===t.it&&x.stage==='chat').length}
/* что человек напишет, если ему не отвечают; сам он поднимается только до половины того, что готов дать, остальное надо выторговать */
function follow(t){const n=t.fn=(t.fn||0)+1,L=Game.ln,top=t.st+(t.lim-t.st)*.5,gap=top-t.cur;
 if(t.side==='buy'){
  if(n>3)return()=>{t.stage='dead';return[L(t,'bgone')]};
  if(t.sw){if(n===2&&t.sw.mx-t.sw.add>=200)return()=>{t.sw.add=rnd(t.sw.add+(t.sw.mx-t.sw.add)*U(.4,.8));return[L(t,t.sw.add>0?'swup':t.sw.add<0?'swdn':'sw0',Game.swv(t))]};return()=>[L(t,'swping',Game.swv(t))]}
  if(n===3)return()=>{if(gap>t.cur*.015&&(t.ups||0)<3){t.ups=3;t.cur=nice(Math.min(t.ask,t.cur+gap*U(.5,1)))}return[L(t,'blast',{p:t.cur})]};
  if((t.ups||0)<2&&gap>t.cur*.015&&t.cur<t.ask){const v=best(t);let p=0,k='bup';if(v>=t.cur&&top>v*1.008){p=nice(Math.min(top,v*U(1.01,1.04)));k='bover'}else if(R()<.7)p=nice(t.cur+gap*U(.35,.7));
   if(p>=t.ask)return()=>{t.cur=t.ask;t.ups=3;t.full=1;return[L(t,'bfull',{o:t.ask})]};if(p>t.cur)return()=>{t.ups=(t.ups||0)+1;t.cur=p;return[L(t,k,{p})]}}
  if(!t.q&&(t.asked||0)<2&&R()<.4)return()=>[Game.askX(t)||L(t,'bping2')];
  return()=>[L(t,ui.here(t)?'bwait':'bping2')]}
 if(n>3){if(t.in)return()=>{t.stage='dead';return[Brain.line(t,'sold')]};return null}
 if((t.ups||0)<2&&t.cur>t.lim*1.04&&R()<.55)return()=>{t.ups=(t.ups||0)+1;t.cur=nice(Math.max(t.lim,t.cur*U(.93,.975)));return[L(t,t.in?'wping2':'nudge2',{p:t.cur})]};
 return()=>[L(t,t.in&&!t.log.some(l=>l[0]===1)?'wping':'nudge')]}
const wait=t=>[1,1.45,1.8,2.1][Math.min(3,t.fn||0)]*U(15000,28000);
function say(t,fn){t.tp=0;t.fw=S.lt+wait(t);if(ui.live&&ui.here(t)){ui.live(t,fn);return}
 const L=fn().filter(Boolean);L.forEach(x=>Game.post(t,0,x));if(t.stage==='dead'){t.un=0;return}if(L.length){t.ctx=t.sw?'sw':'price';t.un=(t.un||0)+1;Game.ev('msg',{t,x:L[L.length-1]})}}
/* отложенное: вторая фраза, вопрос, фото, отклик на избранное */
function run(q){if(q.k==='fav')return!!Game.favOffer(q.ad);const t=S.th.find(x=>x.id===q.th);if(!t||t.stage!=='chat')return false;
 if(ui.here(t)&&!ui.free()){S.fq.push({...q,at:S.lt+700});return false}
 if(q.k==='say'){const k=t.fn,w=t.fw;say(t,()=>[q.x]);t.fn=k;t.fw=w}
 else if(q.k==='ask'){if(t.log.some(l=>l[0]===1)||t.q)return false;const w=t.fw;say(t,()=>[Game.askX(t)]);t.fw=w}
 else if(q.k==='pic'){Game.post(t,3,t.ph.def.includes('back')||MID[t.ph.m].k==='btn'?'back':'front');if(!ui.here(t))t.un=(t.un||0)+1;return true}
 return true}
/* сколько ждать следующего покупателя */
function gap(i){const s=i.sale,r=Game.rate(i);return s.n<s.w?(s.n<2?U(3000,6500):U(4000,11000)):cl(7000/Math.max(.05,r),13000,80000)*U(.7,1.35)}
/* ---------- бот-продавец ---------- */
const botMin=it=>nice(it.sale.p*(S.set.botk||.94));
function bot(t){const it=S.stock.find(i=>i.id===t.it);if(!it||!it.sale||S.th.some(x=>x!==t&&x.it===t.it&&(x.stage==='deal'||x.stage==='hag')))return 0;const m=botMin(it),n=t.bn=(t.bn||0)+1,F=Brain.fmt;let x,k;
 if(t.sw){x='Обмен не интересует, только деньги.';k={i:[],sw:0}}
 else if(t.q){const tr=t.tru.filter(d=>!t.told.includes(d)),d=t.q,ds=d==='any'?tr:t.tru.includes(d)?[d]:[];if(ds.length){x='Честно: '+Brain.dnames(ds)+'.';k={i:['flaw'],truth:1,ds}}else{x=d==='batt'?'Батарея '+t.ph.batt+'%.':d==='any'?(t.told.length?'Всё честно указано в объявлении, остальное работает.':'Всё работает, проверите сами.'):'С этим всё в порядке.';k={i:['good'],truth:0}}}
 else if(t.cur>=m){x='Забирайте за '+F(t.cur)+'.';k={i:['ok']}}
 else if(n<=1){x='Телефон в наличии, цена '+F(t.ask)+'.';k={i:['good','firm']}}
 else if(n===2&&S.up.bot>1){x='На него уже есть другие желающие.';k={i:['rush']}}
 else if(n<=(S.up.bot>1?6:4)){const p=nice(Math.max(m,(t.cur+t.ask)/2));x='Могу отдать за '+F(p)+'.';k={i:['disc'],p}}
 else{x='Дешевле не получится. Спасибо за интерес.';k={i:['no','bye']}}
 Game.post(t,1,x,'бот');const r=Brain.turn(t,x,k);r.say.forEach(z=>Game.post(t,0,z));Game.applyTurn(t,r);t.un=0;if(t.stage==='deal'){S.st.bot++;Game.ev('bot',t)}return 1}
/* ---------- торг в общем чате: «Кто больше» и аукцион ---------- */
const step=p=>p<2000?50:p<6000?100:p<20000?250:p<60000?500:p<150000?1000:2500;
const rl=(w,x)=>{S.rm.log.push([w,x,Game.clock()]);S.rm.ch=1};
const ra=i=>({npc:S.rm.ppl[i].npc,ph:S.rm.ph,at:{k:'metro',n:'Сокол'},cur:S.rm.p,said:S.rm.ppl[i].said=S.rm.ppl[i].said||[],used:{}});
const rs=(i,k,v)=>rl(i,Game.ln(ra(i),k,v));
function sellRoom(it){const L=S.th.filter(t=>t.side==='buy'&&t.it===it.id&&t.stage==='chat'&&!t.sw).sort((a,b)=>b.cur-a.cur).slice(0,6);if(L.length<2)return 0;
 const ppl=L.map(t=>({npc:t.npc,lim:nice(Math.max(t.cur,t.lim*U(.96,1.02))),th:t.id})),nm=new Set(ppl.map(p=>p.npc.n));for(let i=cl(5-ppl.length,1,3);i>0;i--){const n=Game.freeNpc(BUYERS);if(nm.has(n.n))continue;nm.add(n.n);ppl.push({npc:n,lim:nice(L[0].mk*U(.72,.95))})}
 S.rm={k:'sell',it:it.id,ph:it,p:L[0].cur,s0:L[0].cur,top:0,ppl,log:[],n:0,push:0,hi:0,nx:S.lt+900,end:0,wait:0};rl(-2,'Торг открыт. Участников: '+ppl.length+', начинаем с '+Brain.fmt(S.rm.p));return 1}
function aucRoom(l){const nm=new Set(),ppl=[];while(ppl.length<l.n){const n=Game.mkNpc(pick(['pere','pere','zhad','koll','delo','hamm','dush','shko','tehn','spes']));if(nm.has(n.n))continue;nm.add(n.n);ppl.push({npc:n,lim:nice(l.w*U(.45,.97))})}
 S.rm={k:'auc',lot:l.id,ph:l.ph,dec:l.dec,p:l.p,s0:l.p,top:-1,own:0,ppl,log:[],n:0,push:0,hi:0,nx:S.lt+1100,end:0,wait:0};rl(-2,'Лот открыт. Старт '+Brain.fmt(l.p)+', в зале '+l.n+' '+Game.pl(l.n,'человек','человека','человек'));return 1}
function rtick(){const r=S.rm;if(!r||r.end||r.wait||S.lt<r.nx)return;const T=S.lt,st=step(r.p),I=r.ppl.map((_,i)=>i).filter(i=>!r.ppl[i].out),can=I.filter(i=>(i!==r.top||r.own)&&r.ppl[i].lim>=r.p+st);
 if(r.hi<2&&I.length>r.hi){rs(I[r.hi],'rstart');r.hi++;r.nx=T+U(650,1300);return}
 if(can.length&&(r.n<2||R()<.5)){if(R()<.12&&!r.jb){r.jb=1;rs(pick(I),'rchat');r.nx=T+U(700,1400);return}r.jb=0;const i=pick(can),room=r.ppl[i].lim-r.p,k=room>st*6&&R()<.35?3:room>st*3&&R()<.4?2:1;r.p+=st*k;r.top=i;r.ppl[i].b=r.p;r.own=0;r.n=0;rs(i,'bid',{p:r.p});r.nx=T+U(850,2200);return}
 const lose=I.filter(i=>(i!==r.top||r.own)&&!can.includes(i));
 if(lose.length&&r.n<1){const i=pick(lose);r.ppl[i].out=1;if(R()<.8)rs(i,'pass');else r.ch=1;r.nx=T+U(500,1200);return}
 if(r.k==='sell'){r.wait=1;rl(-2,'Больше никто не даёт. Лучшая цена '+Brain.fmt(r.p));return}
 if(r.top<0&&!r.own){if(++r.n>3){r.end=1;rl(-2,'Лот никто не взял');mark()}else{rl(-2,'Кто начнёт? Старт '+Brain.fmt(r.p));r.nx=T+2200}return}
 r.n++;if(r.n<3){rl(-2,r.n===1?'Раз...':'Два...');r.nx=T+1700}else finish()}
const mark=()=>{const l=S.auc.L.find(x=>x.id===S.rm.lot);if(l)l.done=1};
function finish(){const r=S.rm;r.end=1;mark();if(r.own){S.money-=r.p;Game.addItem(r.ph,r.p,{known:r.dec.slice(),from:'аукцион'});Game.rec('buy',r.ph,-r.p);S.st.buy++;S.st.auc++;S.xp+=12;r.win=1;rl(-2,'Продано! Лот твой за '+Brain.fmt(r.p));rs(pick(r.ppl.map((_,i)=>i)),'rlose');Game.ach();Game.ev('auc',r)}else{rl(-2,'Продано за '+Brain.fmt(r.p));rs(r.top,'rwin')}}
/* ставка игрока */
function bid(p){const r=S.rm;if(!r||r.end||r.k!=='auc')return'Торг окончен';if(r.own)return'Ты и так лидируешь';p=nice(p);if(p<r.p+step(r.p)&&!(r.top<0&&!r.own&&p>=r.p))return'Минимум '+Brain.fmt(r.p+step(r.p));if(S.money<p)return'Не хватает '+Brain.fmt(p-S.money);if(Game.used()>=Game.slots())return'Склад полон';r.p=p;r.top=-1;r.own=1;r.n=0;rl(-1,Brain.fmt(p));r.nx=S.lt+U(900,2300);return''}
/* «кто больше»: на первый раз накидывают охотнее */
function push(x){const r=S.rm;if(!r||r.end)return;rl(-1,x||pick(['Кто больше?','Есть кто выше?','Мало, давайте ещё','Кто накинет?']));r.push++;const k=[.035,.02,.008,0][Math.min(3,r.push-1)];r.ppl.forEach(q=>{q.lim=nice(q.lim*(1+U(0,k)));if(q.lim>=r.p+step(r.p))q.out=0});const I=r.ppl.map((_,i)=>i).filter(i=>i!==r.top&&r.ppl[i].lim>=r.p+step(r.p));if(I.length)rs(pick(I),'rmore');else rs(pick(r.ppl.map((_,i)=>i)),'pass');r.wait=0;r.nx=S.lt+U(900,1700)}
/* продать лучшему */
function take(){const r=S.rm;if(!r||r.end||r.k!=='sell')return'';const it=S.stock.find(i=>i.id===r.it);if(!it||it.st!=='sale'){r.end=1;return'Телефон уже продан'}r.end=1;const q=r.ppl[r.top];rl(-1,'Продано! '+q.npc.n+', '+Brain.fmt(r.p));rs(r.top,'rwin');
 let t=S.th.find(x=>x.id===q.th);if(!t){t={id:Game.nid(),side:'buy',it:it.id,npc:q.npc,ph:it,at:{k:'metro',n:pick(CITY[S.city].d)},cur:r.p,st:r.p,lim:r.p,ask:it.sale.p,mk:Game.worth(it),pat:70,md:10,used:{},log:[],stage:'chat',un:0,t:Game.now(),exp:Game.now()+900,told:it.sale.tell.slice(),tru:it.known.filter(d=>!it.sale.tell.includes(d)),dec:[],kn:[]};S.th.unshift(t);it.sale.v++}
 t.cur=r.p;t.lim=Math.max(t.lim,r.p);t.q=null;t.stage='deal';t.cat=null;Game.post(t,2,'Победа в торге: '+Brain.fmt(r.p));Game.post(t,0,Brain.line(t,'baccept',{o:r.p}));
 S.th.forEach(x=>{if(x!==t&&x.side==='buy'&&x.it===it.id&&x.stage==='chat'&&r.ppl.some(p=>p.th===x.id)){x.stage='dead';x.un=0;Game.post(x,2,'Телефон ушёл другому в торге')}});S.st.room++;S.xp+=8;r.win=t.id;return''}
/* игрок вышел раньше: покупатели остаются в чатах с последними ставками; если он лидирует на аукционе, торг идёт дальше без него */
function close(){const r=S.rm;if(!r)return;if(r.k==='sell'){if(!r.end)r.ppl.forEach(q=>{const t=q.th&&S.th.find(x=>x.id===q.th);if(t&&t.stage==='chat'&&q.b>t.cur){t.cur=q.b;t.lim=Math.max(t.lim,q.b)}});S.rm=null}else if(r.end||!r.own){if(!r.end)mark();S.rm=null}}
/* игрок написал в общий чат своими словами */
function text(x){const r=S.rm;x=x.trim();if(!r||!x)return'';if(r.end){rl(-1,x);return''}const u=Brain.nlu(x,r.p,null,{ph:r.ph,ctx:'price',log:[1]}),has=k=>u.i.has(k),z=x.toLowerCase().replace(/ё/g,'е');
 if(r.k==='auc'){if(u.p!=null&&!has('no'))return bid(u.p);if(/(^| )(я пас|пас|сдаюсь|без меня)/.test(z)){rl(-1,x);r.nx=Math.min(r.nx,S.lt+600);return''}}
 else{if(/продан|забирай|по рукам|отдаю|твой|ваш /.test(z)||has('ok')&&!u.soft&&u.p==null){rl(-1,x);return take()}if(u.p!=null||has('more')||has('firm')||has('last')||has('rush')||/больше|мало|накин|добав|подним|выше|еще/.test(z)){push(x);return''}}
 rl(-1,x);const I=r.ppl.map((_,i)=>i).filter(i=>!r.ppl[i].out);if(I.length&&R()<.8){r.jb=1;rs(pick(I),'rchat')}r.nx=Math.max(r.nx,S.lt+900);return''}
/* ---------- ход времени ---------- */
let lastG=0;
function tick(dt){if(!S||!S.on)return 0;S.lt+=dt;const T=S.lt,night=S.min>=1395;let ch=0;
 if(S.rm&&!S.rm.end){rtick();if(S.rm.ch){S.rm.ch=0;Game.ev('room')}if(S.rm.end&&!(ui.room&&ui.room()))S.rm=null;if(ui.room&&ui.room())return 0}
 /* договорились, а игрок ушёл из чата: покупатель проверяет и забирает сам через пару секунд */
 for(const t of S.th)if(t.side==='buy'&&t.stage==='deal'&&!ui.here(t)){if(t.cat==null)t.cat=T+U(2200,4200);if(T>=t.cat){t.cat=null;Game.arrival(t);ch=1;break}}
 /* во время обучения молчат, но если игрок застрял или ушёл от подсказок, жизнь идёт дальше */
 if(S.tut){if(S.tut.t==null)S.tut.t=T;if(T-S.tut.t<45000)return 0}
 if(S.fq.length){const d=S.fq.filter(q=>q.at<=T);if(d.length){S.fq=S.fq.filter(q=>q.at>T);d.forEach(q=>{if(run(q))ch=1})}}
 if(night)return ch;
 /* новые покупатели: первый через две-три секунды после объявления */
 const all=S.th.filter(t=>t.side==='buy'&&on(t)).length;
 for(const i of S.stock){const s=i.sale;if(i.st!=='sale'||!s||S.tut&&i.from==='Игорь'&&i.id>=S.tut.id0)continue;if(s.nx==null||s.w==null){s.n=s.n||0;s.w=s.n+Game.wave(i);s.nx=T+U(1200,9000)}
  if(T<s.nx||T<lastG&&lastG-T<5000)continue;const n=S.th.filter(t=>t.it===i.id&&on(t)).length;if(n>=(S.promo>0?7:5)||all>=15){s.nx=T+U(3000,6000);continue}
  if(Game.mkBuyer(i))ch=1;s.nx=T+gap(i);lastG=T+U(700,1500);break}
 /* скупка */
 const W=S.want;if(W.on&&T>=W.nx&&!(T<lastG&&lastG-T<5000)){const n=S.th.filter(t=>t.in&&t.stage==='chat').length;if(n>=5||W.cnt>=Game.wantMax())W.nx=T+U(9000,16000);else{Game.mkOffer();ch=1;lastG=T+U(700,1500);W.nx=T+(W.n<3?U(9000,17000):U(32000,75000))}}
 /* молчание: люди пишут ещё раз, накидывают, уходят */
 for(const t of S.th){if(t.stage!=='chat'||t.tut)continue;const l=t.log[t.log.length-1];if(!l||l[0]===1&&t.side==='buy'&&!t.bn)continue;if(t.side==='sell'&&!t.in&&!t.log.some(x=>x[0]===0))continue;if(t.fw==null)t.fw=T+U(4000,30000);
  if(t.side==='buy'&&S.up.bot&&S.set.bot&&!ui.here(t)){if(t.bt==null)t.bt=T+U(2200,4600);if(T>=t.bt&&!S.fq.some(q=>q.th===t.id)){t.bt=T+U(2600,5200);if(bot(t))ch=1}continue}
  if(ui.here(t)&&!ui.free()){if(t.fw-T<5000)t.fw=T+5000;continue}
  if(T>=t.fw){if(T<lastG&&lastG-T<5000&&!ui.here(t))continue;const f=follow(t);if(f){say(t,f);ch=1;if(!ui.here(t))lastG=T+U(500,1200)}else t.fw=T+9e8}
  else if(!t.tp&&t.fw-T<1500&&!(t.side==='sell'&&(t.fn||0)>2)){t.tp=1;ch=1}}
 if(S.th.length>90){for(let i=S.th.length-1;i>0&&S.th.length>70;i--){const t=S.th[i];if(['dead','done'].includes(t.stage)&&t!==Game.active)S.th.splice(i,1)}}
 return ch}
return{ui,touch,tick,sellRoom,aucRoom,bid,push,take,close,text,step,botMin,best}})();
