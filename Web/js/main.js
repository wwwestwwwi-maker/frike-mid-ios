/* Frike Mid: запуск, сохранение, время. */
const KEY='fk.save';let last=0,cloud=null,cloudT=0;
function save(f){if(!S)return;S.ts=Date.now();const s=JSON.stringify(S);try{localStorage.setItem(KEY,s)}catch(e){}try{if(window.FKNative)FKNative.save(s)}catch(e){}if(cloud&&(f||Date.now()-cloudT>25000)){cloudT=Date.now();cloud.set({j:s.length<90000?s:slim(),ts:S.ts}).catch(()=>{})}}
/* в облако уходит без длинных закрытых переписок */
const slim=()=>{const on=t=>!['dead','done'].includes(t.stage);return JSON.stringify({...S,sd:[],fq:[],th:S.th.filter(on).map(t=>({...t,log:t.log.slice(-16)})).concat(S.th.filter(t=>!on(t)).slice(0,12).map(t=>({...t,log:t.log.slice(-4)})))})};
const good=o=>o&&o.v===2&&Array.isArray(o.stock)&&o.idx?o:null,rd=s=>{try{return good(JSON.parse(s))}catch(e){return null}};
/* старое сохранение дополняется тем, что появилось позже */
function fixSave(){if(!S)return;S.city=CITY[S.city]?S.city:'Москва';S.fav=S.fav||[];S.set=Object.assign({snd:1,live:0,vib:1,tips:1,ac:'белый'},S.set);S.up=Object.assign({tester:0,iron:0,wheels:0,desk:0,photo:0,nose:0},S.up);S.hint=S.hint||{};const c=p=>{if(p&&PACK[p.m])p.col=PACK[p.m][0]};S.stock.forEach(c);S.ads.forEach(a=>c(a.ph));S.th.forEach(t=>{c(t.ph);if(t.side==='buy'){const i=S.stock.find(x=>x.id===t.it);if(i)t.ph=i}else{const a=S.ads.find(x=>x.id===t.ad);if(a)t.ph=a.ph}});if(S.tut===undefined)S.tut=null;Game.extra();paint()}
function load(){let a=null,b=null;try{a=rd(localStorage.getItem(KEY))}catch(e){}try{if(window.FKNative)b=rd(FKNative.load())}catch(e){}return a&&b?(a.ts>=b.ts?a:b):a||b}
/* облачное сохранение, когда игра открыта страницей в Claude */
async function sync(){if(!window.claude||!claude.use)return;try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const ref=db.doc('data/users/'+id+'/save'),sn=await ref.get();if(sn.exists){const d=sn.data(),o=rd(d.j);if(o&&o.on&&(!S.on||d.ts>(S.ts0||0)&&o.xp>=S.xp&&(o.day>S.day||o.day===S.day&&d.ts>S.ts+1000))){S=o;fixSave();Game.active=null;shut();goTab('feed')}}cloud=ref;save(1)}catch(e){}}
/* покупатель приехал, пока открыта его переписка: экран показывает это сразу, набранный текст не теряется */
const chatSync=it=>setTimeout(()=>{const t=cur().s==='chat'&&T();if(!t||t.it!==it)return;const m=$('#msg'),x=m?m.value:'';lvT++;lvOn=0;draw();if(x&&$('#msg'))$('#msg').value=x},0);
Game.on((k,v)=>{
 if(k==='sold'||k==='swap'||k==='hag'){if(quiet)return;chatSync(k==='hag'?v.it:v.it.id)}
 if(k==='msg')note(v.t,v.x);
 else if(k==='buyer')note(v,v.log[0][1]);
 else if(k==='room')rupd();
 else if(k==='swap'){toast('Обмен: '+MID[v.ph.m].n+' твой'+(v.add?', '+(v.add>0?'плюс ':'минус ')+fmt(Math.abs(v.add)):''),'g',3400);Snd('coin');setTimeout(()=>money(),0)}
 else if(k==='auc'){if(cur().s!=='room'){toast('Лот твой: '+MID[v.ph.m].n+' за '+fmt(v.p),'g',3600);Snd('win')}setTimeout(()=>money(),0)}
 else if(k==='alb'){const n=Game.albN();if(Game.ALB.some(a=>a[0]===n))toast('В альбоме '+n+' моделей, забери награду','g',3400)}
 else if(k==='sold'){toast('Продан '+MID[v.it.m].n+' за '+fmt(v.p)+', прибыль '+(v.pr<0?'−':'')+fmt(Math.abs(v.pr))+(v.up?', плюс мелочь '+fmt(v.up):''),'g',3400);Snd('coin');setTimeout(()=>money(),0)}
 else if(k==='hag'){toast(v.npc.n+(v.npc.x==='f'?' нашла':' нашёл')+' поломку и спорит','r');Snd('bad');buzz(50)}
 else if(k==='salt'){toast('Вместо '+v.n+' в посылке пачка соли','r',4200);Snd('bad');buzz(120)}
 else if(k==='ship'){toast('Посылка пришла: '+MID[v.m].n,'g');Snd('msg')}
 else if(k==='fixed'){toast('Ремонт готов: '+MID[v.m].n,'g');Snd('msg')}
 else if(k==='review'&&v.s<3){toast('Плохой отзыв от '+v.n,'r');Snd('bad')}
 else if(k==='ach'){toast('Награда «'+v[1]+'», плюс '+fmt(v[4]),'g',3600);Snd('win')}
 else if(k==='drop'){toast('Подешевел '+MID[v.ph.m].n+': теперь '+fmt(v.ask),'g',3400);Snd('msg')}
 else if(k==='step'&&S.on){const c=cur().s;if(c==='feed')pill();else if(['stock','item'].includes(c))redraw()}});
const LIVE_S=c=>['chats','ads','item'].includes(c.s)||c.s==='app'&&c.id==='want';
let touching=0;addEventListener('pointerdown',()=>touching=1,true);['pointerup','pointercancel'].forEach(e=>addEventListener(e,()=>setTimeout(()=>touching=0,250),true));
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b){if(e.target.id==='sheet'&&!$('#sheet').dataset.hard)shut();return}if(b.disabled)return;const f=A[b.dataset.a];/* телефон могли забрать, пока открыта его страница */if(cur().s==='item'&&!I()&&!['back','shut','tab','nt'].includes(b.dataset.a)){shut();draw();toast('Этот телефон уже забрали');return}if(f){if(!['spin','pull','hit','check'].includes(b.dataset.a))Snd('tap');f(b.dataset.v)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f;if(f==='room'){const x=$('#msg').value;$('#msg').value='';roomSay(x)}else if(f==='say'){const t=S.th.find(x=>x.id===cur().id);if(t)sayMsg(t,$('#msg').value)}else if(f==='find'){F.q=$('#q').value;shown=16;$('#q').blur();if(cur().s==='feed')grabF();goTab('feed')}else if(f==='name'){const n=$('#nm').value.trim();if(n){S.name=n;save();toast('Имя сохранено','g');$('#nm').blur()}}else if(f==='test'){testNlu($('#tst').value);$('#tst').blur()}else if(f==='code'){const r=Game.code($('#cd').value);toast(r[1],r[0]?'g':'r');Snd(r[0]?'win':'bad');save();draw({keep:1})}});
/* живая переписка идёт в реальном времени */
let flT=Date.now();
setInterval(()=>{const n=Date.now(),dt=Math.min(900,n-flT);flT=n;if(!S||!S.on||document.hidden)return;const c=cur();if(['start','help','test'].includes(c.s)||$('#sheet').classList.contains('on'))return;if(Flow.tick(dt)){if(LIVE_S(cur()))redraw();else chrome()}},300);
/* одна секунда это одна игровая минута; в переписке время идёт вдвое медленнее, в окнах и казино стоит */
setInterval(()=>{if(!S||!S.on||document.hidden)return;const c=cur(),q=c.s==='chat'||c.s==='room';if(c.s==='help'||c.s==='test'||c.s==='app'&&c.id==='cas'||$('#sheet').classList.contains('on'))return;last++;if(q&&(last%2||S.min>=1398))return;if(S.min>=1400){sheet(`<h2>23:20, все спят</h2><p>Покупатели больше не пишут. Утром напишут снова.</p><button class="b" data-a="sleep">${ic('moon')}Закончить день</button>`,1);return}Game.adv(1);$('#clk b').textContent=Game.clock();$('#cash').textContent=fmt(S.money);if(S.tut)coach();if(last%8===0)save()},1000);
addEventListener('visibilitychange',()=>{if(document.hidden)save(1)});addEventListener('pagehide',()=>save(1));
/* открылась клавиатура: последние сообщения остаются на виду */
addEventListener('resize',()=>{const l=$('#log');if(l)l.scrollTop=l.scrollHeight});
addEventListener('keydown',e=>{if(e.key==='Escape')back()});
function boot(d){const o=load();if(d&&d.j&&(!o||d.ts>o.ts))S=rd(d.j)||o;else S=o;if(!S)Game.fresh();fixSave();S.ts0=S.ts||0;nav=[{s:S.on?'feed':'start'}];$('#si').innerHTML=ic('search',20);$('#pin').innerHTML=ic('pin',22);$('#cd0').innerHTML=ic('down',12);$('.rf').innerHTML=ic('refresh',20);if(!Live.cfg().k||!Live.native())S.set.live=0;draw({top:1});Spell.warm();sync();if(S.on&&S.ver!==VER)setTimeout(()=>{if(S.ver!==VER&&!$('#sheet').classList.contains('on'))A.news12()},500)}
const hot=window.claude&&claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>S?{j:JSON.stringify(S),ts:Date.now()}:{});if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
