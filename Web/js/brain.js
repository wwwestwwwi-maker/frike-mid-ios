/* Встроенная нейросеть: понимает сообщение игрока, решает как человек, работает без интернета. */
const Brain=(()=>{
const i8=s=>{const b=atob(s),a=new Int8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const {D,H,L:LAB,s1,s2,b1,b2}=BRAIN,K=LAB.length,W1=i8(BRAIN.w1),W2=i8(BRAIN.w2);
const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h};
const KZ={қ:'к',ғ:'г',ә:'а',і:'и',ң:'н',ө:'о',ұ:'у',ү:'у',һ:'х'};
const clean=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[қғәіңөұүһ]/g,c=>KZ[c]).replace(/\d+([.,]\d+)?/g,'#').replace(/(.)\1{2,}/g,'$1');
function feats(s){s=clean(s);const q=s.includes('?'),w=s.replace(/[^a-zа-я# ]+/g,' ').split(' ').filter(Boolean).slice(0,40),o=new Set();
 w.forEach((x,i)=>{o.add(fnv('w'+x)%D);const b='_'+x+'_';for(let n=3;n<6;n++)for(let j=0;j+n<=b.length;j++)o.add(fnv(b.substr(j,n))%D);if(i)o.add(fnv('b'+w[i-1]+'_'+x)%D)});
 if(q)o.add(fnv('?')%D);if(w.length<3)o.add(fnv('short')%D);return o}
/* прямой проход сети: 8192 признака, 96 нейронов, 87 смыслов торга и 73 темы */
function infer(s){const f=feats(s),h=new Float32Array(H),k=f.size?s1/Math.sqrt(f.size):0;f.forEach(i=>{for(let j=0;j<H;j++)h[j]+=W1[i*H+j]*k});
 const o={};for(let c=0;c<K;c++){let z=b2[c];for(let j=0;j<H;j++){const a=h[j]+b1[j];if(a>0)z+=a*W2[j*K+c]*s2}o[LAB[c]]=1/(1+Math.exp(-z))}return o}
/* числа словами и цифрами */
const NW={один:1,одна:1,одну:1,два:2,две:2,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,одиннадцать:11,двенадцать:12,тринадцать:13,четырнадцать:14,пятнадцать:15,шестнадцать:16,семнадцать:17,восемнадцать:18,девятнадцать:19,двадцать:20,тридцать:30,сорок:40,пятьдесят:50,шестьдесят:60,семьдесят:70,восемьдесят:80,девяносто:90,сто:100,двести:200,триста:300,четыреста:400,пятьсот:500,шестьсот:600,семьсот:700,восемьсот:800,девятьсот:900,полторы:1.5,полтора:1.5,полторашка:1500,полторашку:1500};
const SL={пятерка:5000,пятерку:5000,пятерик:5000,десятка:10000,десятку:10000,двадцатка:20000,двадцатку:20000,пятихатка:500,пятихатку:500,косарь:1000,косаря:1000,штуку:1000,тысячу:1000};
function wordsToNum(s){const w=s.split(/\s+/),o=[];for(let i=0;i<w.length;){const c=w[i].replace(/[^а-я]/g,'');if(NW[c]!==undefined){let n=0,t=0,j=i;for(;j<w.length;j++){const x=w[j].replace(/[^а-я]/g,'');if(NW[x]!==undefined){if(NW[x]>=100&&n>0&&n<100&&!t){t=n*1000;n=0}n+=NW[x]}else if(/^(тысяч[аиу]?|тыс|тыщ[аи]?|косар(ь|я|ей)|штук[аи]?|к)$/.test(x)&&n&&!(x.startsWith('штук')&&/возьм|(^|\s)бер|забер|купл|сразу|есть/.test(w[i-1]||''))){t+=n*1000;n=0}else break}o.push(String(Math.round(t+n))+(t?' р':''));i=j}else if(SL[c]&&!(i&&/\d/.test(w[i-1]))){o.push(SL[c]+' р');i++}else o.push(w[i++])}return o.join(' ')}
const MODW=/(?:^|[^а-яa-z])(айфон[а-я]*|iphone|нот|ноте|ноут|note|редми|redmi|поко|poco|самсунг[а-я]*|галакси|galaxy|хонор[а-я]*|honor|пиксел[а-я]*|pixel|реалми|realme|нова|nova|рено|reno|ксиаоми|xiaomi|ванплас|oneplus|спарк|текно|xr|se|про|pro|андроид[а-я]*|android|ios|айос|[sxaасхмm])\s*$/;
function money(text,cur){
 let s=wordsToNum(text.toLowerCase().replace(/ё/g,'е').replace(/[\u00a0\u202f]/g,' ')).replace(/(\d+)(?: р| тыс[а-я]*)? с половиной(?: тыс[а-я]*)?/g,(_,a)=>(+a)*1000+500+' р');
 if(/(^|[^а-я])(полцены|пол цены|половину цены|половина цены)|(в|во) (два|2) раза (дешевле|меньше|ниже)|вдвое (дешевле|меньше)|половину (скинь|сбрось|скинешь)|(скинь|сбрось|скинешь|уступи) половину/.test(text))return{p:Math.round(cur/2)};
 const re=/(\d{1,3}(?:[ .]\d{3})+(?!\d)|\d+(?:[.,]\d+)?)\s*(кк|к(?![а-я])|k|тыс[а-я]*|тыщ[а-я]*|тр(?![а-я])|т\.?\s?р|косар[а-я]*|штук[аи]?(?![а-я])|р(?:уб[а-я]*|\.)?(?![а-я])|₽|%|процент[а-я]*|гб|gb|г(?![а-я])|мин[а-я]*|час[а-я]*|вечера|утра|ночи|лет|год[а-я]*|дн[а-я]*|день|дня|мес[а-я]*|шт|раз[а-я]*)?/g;
 let m,r=null;while(m=re.exec(s)){const raw=m[1],un=m[2]||'';let v=/^\d{1,3}([ .]\d{3})+$/.test(raw)?+raw.replace(/[ .]/g,''):+raw.replace(',','.');
  const pre=s.slice(Math.max(0,m.index-28),m.index),post=s.slice(re.lastIndex,re.lastIndex+16);
  /* «возьму 2 штуки» и «5 звёзд» это не цена */
  if(v<6&&(!un&&(/(возьму|беру|заберу|куплю|сразу|есть)\s*$/.test(pre)||/^\s*(телефон|звезд|фот|сим|раз|вопрос|балл|камер|человек)/.test(post))||/^штук/.test(un)&&/(возьму|беру|заберу|куплю|сразу|есть|фот[а-я]*)\s*$/.test(pre)))continue;
  /* «айфон 13» и «завтра в 6» это не цена */
  if(!un&&v<100&&(MODW.test(pre)||/(чем|лучше|или|от)\s*$/.test(pre)&&/лучше|или|чем|отлич/.test(s)||/^[:.]\d\d/.test(post)||v<24&&/(^|\s)(в|к|после|около|часов в)\s*$/.test(pre)&&/встре|приед|подъед|подойд|завтра|сегодня|вечер|утром|буду|смогу|удобно|метро|суббот|воскрес|пятниц|понедел|вторник|сред|четверг|можно|час/.test(s)))continue;
  if(/^(%|проц)/.test(un)){if(/батар|акб|аккум|заряд|износ/.test(s))continue;r={off:Math.round(cur*v/100)};continue}
  if(/^(гб|gb|г$|мин|час|вечера|утра|ночи|лет|год|дн|день|дня|мес|шт$|раз)/.test(un))continue;
  if(/^(к$|k|тыс|тыщ|тр|т\.?\s?р|косар|штук)/.test(un))v*=1000;
  else if(!un&&v<100&&cur>=2000){if(v*1000>=cur*.12&&v*1000<=cur*2.5)v*=1000;else continue}
  else if(!un&&v<100)continue;
  const off=(/(скин|скид|сброс|уступ|минус|подвин|сниз|скост|опуст|дешевле|ниже|меньше|сбав|убав|урежь|срежь)[^\d]{0,22}$/.test(pre)&&!/(до|за|по)\s*$/.test(pre)||/(^|\s)на\s*$/.test(pre)&&/^\s*(дешевле|ниже|меньше|скин|скид|уступ|вниз|сброс)/.test(post)||!/(до|за|по)\s*$/.test(pre)&&/^\s*(скин|сброс|уступ|сбав|долой)/.test(post))&&v<cur*.55||/(накин|добав|доплат|сверху|плюс)[^\d]{0,14}$/.test(pre);
  if(off)r=/(накин|добав|доплат|сверху|плюс)/.test(pre)?{p:Math.round(cur+v)}:{off:v};else if(v>=cur*.08&&v<=cur*5)r={p:Math.round(v)}}
 return r}
const BAD=/(^|[^а-я])(бля|хуй|хуе|хуё|пизд|еба|ебл|ёб|сук[аи]|мудак|мудил|гандон|долбо|нахуй|нахер|заеб|уеб)/;
/* о какой детали речь */
const PART=[['batt',/батар|акб|аккум|заряд держ|садит|разряж/],['scr',/экран|диспле|стекл|матриц|пиксел/],['cam',/камер|фотк|снима|фокус|мыл|объектив|линз|фронталк/],['spk',/динамик|звук|хрип|микрофон|слышно|колонк/],['port',/разъ[её]м|заряжа|зарядк|гнезд/],['bio',/отпечат|сканер|палец|фейс|лицо/],['net',/сеть|сети|связь|ловит|симк|вайфай|блютуз|интернет/],['wet',/вод[аыеу]|влаг|тонул|топил|утоп|купал/],['back',/крышк|корпус|задн/],['lock',/аккаунт|учетк|привязан|блокир|пароль|облак/],['imei',/imei|имей|имеи|краден|розыск|ворован|палён|палены/]];
function part(s,p){s=s.toLowerCase();for(const[k,re]of PART)if(re.test(s)){if(k==='scr'&&p)return p.def.includes('scr')?'scr':p.def.includes('copy')?'copy':'scr';return k}return null}
const TR=[['shch','щ'],['sch','щ'],['zh','ж'],['ch','ч'],['sh','ш'],['kh','х'],['ts','ц'],['yu','ю'],['ya','я'],['yo','е'],['ju','ю'],['ja','я']],TL={a:'а',b:'б',c:'к',d:'д',e:'е',f:'ф',g:'г',h:'х',i:'и',j:'й',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'к',r:'р',s:'с',t:'т',u:'у',v:'в',w:'в',x:'кс',y:'ы',z:'з'},KQ="qwertyuiop[]asdfghjkl;'zxcvbnm,.",KR='йцукенгшщзхъфывапролджэячсмитьбю';
const topP=o=>{let m=0;for(const l in o)if(o[l]>m)m=o[l];return m};
/* «privet» и «ghbdtn» тоже понимает */
function fixText(x){const t=x.toLowerCase();if(/[а-яё]/.test(t)||!/[a-z]{2,}/.test(t)||/iphone|galaxy|redmi|poco|pixel|honor|imei|nfc/.test(t))return x;let a=t;TR.forEach(q=>a=a.split(q[0]).join(q[1]));a=a.replace(/[a-z]/g,c=>TL[c]);const b=[...t].map(c=>{const i=KQ.indexOf(c);return i<0?c:KR[i]}).join('');const pa=topP(infer(a)),pb=topP(infer(b));return pb>pa?b:a}
/* согласие твёрдое («беру») и мягкое («ок»): мягкое закрывает сделку, только если только что шла речь о цене */
const OKC='договор|по рукам|согласен|согласна|заметано|лады|решено|идет|принято|сделка|устраивает|подходит|уговорил|убедил|уболтал|годится|жму руку|дай пять|забились|сойд|сошлись|порешал|остановимся на|так и быть|черт с тобой|бог с тобой|жарайды|макул|келистик|болды|норм цена|добро';
const OKB=new RegExp('(^|[^а-я])('+OKC+'|беру|возьму|возьмем|забираю|заберу|заберем|покупаю|куплю|купим|оформля|заверн|упаков|пакуй|вези|встречай|аламын|твоя взяла|ваша взяла|сдаюсь)'),OKS=new RegExp('(^|[^а-я])('+OKC+'|отдаю|отдам|продаю|продам|забирай|бери|берите|продано|твой|ваш|уступлю|приезжай)');
const NOX=/(^|[^а-я])(не|нет|нету|неа|ни|отказ|пас|мимо|передумал|раздумал|отбой|отмен|стоп|против|исключено|никогда|жок|мало|маловато|копейки|смешн|забудь|разошлись|увы|несерьезно)/,BYX=/(^|[^а-я])(пока|свидан|встречи|связи|прощай|удачи|подума|напиш|отпиш|поищу|посмотрю|погляжу|другой раз|не сейчас|не сегодня|позже|попозже|потом|всего|чао|сау бол|завтра|бывай|счастлив|судьба|проехали|вернусь|решу|спокойной|увидимся|пойду|ночи|бай|посовет)/;
/* слова, которые почти всегда значат одно: подстраховка для сети */
const ANCHOR=[[/(^| )(дешевле|подешевле|скидк[а-я]*|скидочк[а-я]*|скидон|скидос|уступ[а-я]*|скинь|скиньте|скинешь|скинете|сбрось|сбросишь|сбавь|торг|торгуешься|торгуетесь|поторгуемся|дорого|дороговато|накладно|кымбат|арзандат)( |$)/,'disc','last market whyp firm cheapq fixq goodp half photo prove num meet'],
[/батаре|акб|аккум/,'batt','flaw good fixq prove cheapq'],[/экран|диспле|сенсор/,'scr','flaw good fixq photo prove spec cond rep'],[/камер|фоткает|фотограф(ирует|ирует)/,'cam','flaw good fixq photo spec'],[/динамик|микрофон|вайфай|вай фай|wifi|блютуз|вибраци|отпечат/,'func','flaw good fixq cond'],[/(^| )(чек|чека|коробк[а-я]*|документ[а-я]*)( |$)/,'docs','flaw good imei'],[/аккаунт|айклауд|пароль|учетк/,'lock','good flaw'],[/(^| )(имей|имеи|краден|ворован|розыск)/,'imei','good rude'],[/гаранти/,'warr','docs sure flaw'],[/доставк|почтой|сдэк|посылк/,'ship','bring pay'],[/(^| )(адрес|метро|встретимся|пересеч|увидимся)/,'meet','bring late bye threat love talk kin'],[/обмен|меняеш|махнем|бартер/,'swap','warr'],[/предоплат|задат|аванс|залог/,'pre',''],[/(^| )(памят|процессор|оперативк|гигабайт|гигов|герц|дюйм)/,'spec','forwho cmp'],[/ремонт|вскры|чинил/,'rep','fixq flaw good chkq talk'],[/оригинал|реплик|подделк/,'orig','scr good'],[/(^| )(фото|фотку|фотки|видео)( |$)/,'photo','cam blog prove talk'],[/греет|лагает|тормозит|глючит|виснет|тупит|зависает/,'heat','flaw good cond talk'],[/чехол|наушник/,'acc','docs flaw'],[/(^| )(привет|здравствуй|здравствуйте|салам|салем|здарова|добрый (день|вечер))( |$)/,'hi',''],[/спасибо|благодар|рахмет/,'thx','no bye gotit'],[/(^| )(рассрочк|в кредит|в долг)/,'inst',''],
[/(^| )(включается|работает|рабочий|рабочая|исправен|битый|убитый)( |$)/,'cond','func scr cam batt spec sim good sure heat photo warr talk chkq flaw prove rep'],[/докаж|подтверди|пруф/,'prove','bot'],[/(две|два|три|пару|несколько|\d) (штук|телефон)/,'two','spec'],[/последн(ее|ие)( деньги)? (отда|трач)|последние деньги/,'pity',''],[/(^| )как нов(ый|енький|ая)( |$)/,'good','cond'],[/не (мошенник|обманщик|кидала|аферист)/,'sure','']];
const SF='да|ага|угу|окей|ок|ладно|хорошо|давай|давайте|нормально|пойдет|супер|отлично|класс|круто|можно|конечно|ну|тогда|все|бро|брат|друг|добро|понятно|ясно|понял',SOFT=new RegExp('^('+SF+')( ('+SF+'))*$');
const LI=LAB.filter(l=>l.slice(0,2)!=='t.'),LT=LAB.filter(l=>l.slice(0,2)==='t.');
/* узкие смыслы: если в сообщении нет ни одного слова по делу, догадка сети отбрасывается */
const EVID={cash:/сегодня|сейчас|сразу|нал|деньг|денежк|прие[дх]|подъе|час|минут|быстр|рядом|недалеко|кэш|бабк|бабл|(^| )еду|выезж|готов|расплач|рассчита|оплачу|заплачу|мигом|немедл|скоро|на руках|карман|при мне|с собой|мчу|лечу|бегу|такси|вечером|за углом|вопросов|разговоров/,threat:/найду|найдем|устрою|покажу|пожал|полици|суд|жалоб|накаж|урою|закоп|ответи|поплат|доигр|по другому|по мужски|иначе|разбер|бандит|спортсмен|боксер|гони|верни|вычисл|заблок|налогов|участков|репорт|припомн|достану|получишь|хуже будет/,heat:/гре|лаг|тормоз|глюч|глюк|завис|висн|(^| )туп|быстр|шустр|плавн|перезагр|выключ|выруб|отключ|подвис|скорост|производит|баг|гасн|тухн|вылет/,two:/друг(ие|ой|их|ая|ую|ого)|модел|штук|(^| )(два|две|три|пять)( |$)|пару|нескольк|опт|еще|втор(ой|ого)|партия|такой же|такие же/,warr:/гарант|слома|верн|возврат|обменять|расписк|договор|дней|проверк|подойдет|включ|умрет|сдать|заглюч|манибэк/,ship:/достав|почт|сдэк|сдек|посыл|отправ|вышл|высл|пришл|курьер|город|шлете|регион|област|озон|боксберри|яндекс|пересыл|( |^)в [а-я]+(е|и|у|ы|ах)( |$)/,swap:/обмен|мен(я|ю)|махн|бартер|сменя|трейд/,imei:/име[йи]|imei|краден|ворован|укра|розыск|тво[йя]|ваш|чей|чуж|откуда|где|взял|баз|вор|наш[её]л|пал[ье]|хозяин|владел|серийн|стырил|спер|отжал|легальн|законн|левый/,photo:/фот|видео|покаж|скин|пришл|снимк|картин|кинь|сними|вид/,blog:/блог|канал|тикток|ютуб|подпис|видео|сторис|реклам|выложу|сниму|обзор|инст|стрим|пост|тебя|вас/,treat:/с меня|за мной|угощ|куплю|привез|пив|кофе|шаурм|ча[йя]|торт|шокол|конфет|пицц|обед|подгон|магарыч|проставл|принес|продукт|вкусн|чебурек|морожен|подар/,kin:/сосед|земляк|брат|сво[йие]|друж|друг|знаком|местн|родн|район|город|двор|клиент|коллег|братск/,love:/свидан|красив|люб|нрав|встреча|парень|девушк|замуж|женат|гуля|кино|кафе|обним|целу|знаком|мил|влюб|одинок|свобод|симпат|отношен|обожа/,num:/номер|телег|ватсап|вацап|созвон|звон|набер|инст|контакт|ник|директ/,aged:/лет|возраст|взросл|школьник|студент|год|класс|пенсион|молод|стар|курс|сколько/,curr:/доллар|евро|тенге|бакс|валют|крипт|биткоин|гривн|сом|юан|лир|руб|зелен|курс/,time:/врем|час|день|дня|числ|дат|месяц|год/,pre:/предоплат|задат|аванс|залог|брон|вперед/,inst:/рассроч|кредит|долг|част|половин|потом|позже|зарплат|платеж|отсроч|месяц|недел/,hold:/придерж|отлож|брон|остав|подерж|никому|не прода|не отда|сохран|подожд|дожд|за мной|прибер|жди/,bring:/привез|подвез|довез|достав|подъед|приед|приех|принес|подгон|ко мне|к нам|завез|сам/,rev:/отзыв|рейтинг|оценк|репутац|звезд|сделок|продаж/,dealer:/перекуп|магазин|частн|барыг|торгаш|ломбард|фирм|спекулян|скупк|посредник|личный|прода|бизнес|торгуе/,fixq:/чин|ремонт|замен|помен|менять|восстанов|паять|лечит/,cam:/камер|фото|фотк|снима|фокус|объектив|вспышк|зум|съемк|селфи|мегапикс|фронтал|линз|мыл/,scr:/экран|диспле|стекл|пиксел|сенсор|тач|модуль|матриц|трещин|полос|выгор|засвет|пятн|желт|царап/,batt:/батар|акб|аккум|заряд|процент|сад|разряж|держит|цикл|емкост|износ|дожив|хватает|вздул|дох/,lock:/аккаунт|учет|айклауд|облак|парол|блок|отвяз|привяз|залоч|профил|вы[шй]|код|активац|сброс|гугл/,docs:/чек|короб|докумен|комплект|бумаг|гарант|инструкц|упаков|доки|заряд|блок|шнур|кабель|вместе|полный/,acc:/чех|стекл|наушник|заряд|кабель|бонус|подар|придач|сверху|пленк|блок|шнур|плюшк|флеш/,sim:/сим|оператор|залоч|билайн|мтс|мегафон|теле|йот|актив|кселл|алтел|изи/,upd:/обнов|устар|поддерж|прошив|андроид|верси/,prove:/доказ|подтверд|скрин|пруф|покаж|процент|тест/,bot:/бот|робот|нейро|человек|живой|программ|компьютер|интеллект|гпт|(^| )ии( |$)|автоответ|машин|искусств|инструкц|настоящ/,rep:/ремонт|чин|вскры|мен|падал|рон|утоп|топил|вод|серви|мастер|разбир|паян|пломб|запчаст|тонул|залит|купал|бит|бил|дела/,spec:/памят|гиг|гб|проц|оператив|цвет|андроид|айос|экран|герц|дюйм|верси|систем|прошив|модел|камер|чип|игр|тян|нфс|nfc|нфц|характер|парам|размер|вес|фпс|пабг|стандофф|роблокс|геншин|дот|танк|бравл|майнкрафт|колд|место|места|разъем|сим|5g|зарядк|заряд|слот|есим|начинк|диагонал|мощн|идут|идет|летает|радио|зум/};
/* кому берут телефон, когда приедут, как зовут */
const WHO=[['мам','мамы'],['мамул','мамы'],['бабушк','бабушки'],['дедушк','дедушки'],['дед','дедушки'],['папе','папы'],['отцу','отца'],['сыну','сына'],['сынишк','сына'],['дочк','дочки'],['дочер','дочери'],['жене','жены'],['мужу','мужа'],['брат','брата'],['сестр','сестры'],['ребенк','ребёнка'],['ребен','ребёнка'],['племянни','племянника'],['внуку','внука'],['внучк','внучки'],['девушк','девушки'],['подруг','подруги'],['другу','друга'],['теще','тёщи'],['тете','тёти'],['дяде','дяди'],['родител','родителей'],['учительниц','учительницы']];
const DAYS='сегодня|завтра|послезавтра|вечером|утром|днем|ночью|в понедельник|во вторник|в среду|в четверг|в пятницу|в субботу|в воскресенье|на выходных|в выходные|через час|через полчаса|после работы|после школы|после учебы|после обеда|к вечеру|к обеду';
function slots(t,raw){const o={};let m;
 if(/(для|на подарок|в подарок|подар|маме|бер[уе]|ищу|хочу|нужен|нужна|день рожд|юбиле|^)/.test(t)){const w=t.split(/[^а-я]+/);for(const[a,b]of WHO)if(w.some(x=>x.startsWith(a)&&/[еуиыая]$/.test(x)&&!/^(брат|дед)$/.test(x)&&!(a==='брат'&&!/^брат(у|ик|иш)/.test(x))&&!(a==='мам'&&!/^мам(е|ы|уле|очке)$/.test(x)))){o.fw=b;break}}
 const d=[...t.matchAll(new RegExp('(^|[^а-я])('+DAYS+')(?![а-я])','g'))].map(x=>x[2]).slice(0,2),h=t.match(/(?:^|\s)(в|к|после|около)\s(\d{1,2})(?:[:.](\d\d))?(?:\s?(час[а-я]*|утра|вечера|дня))?(?![\d%])(?!\s?(тыс|к\b|р\b|руб|косар|гб|%|проц|лет))/);
 if(d.length||h&&+h[2]<=23){let hr='';if(h&&+h[2]<=23&&+h[2]>0){let n=+h[2];if(n<12&&(/вечер|дня/.test((h[4]||'')+' '+d.join(' '))||n<9&&!/утр|ноч/.test(t)))n+=12;hr=h[1]+' '+n+':'+(h[3]||'00')}o.wh=[...d,hr].filter(Boolean).join(' ')}
 if(m=raw.match(/(?:м[а-я]{1,3} з[ао]вут|мое имя|зовите меня|называй меня|я просто|можно просто)\s+([а-я]{2,14})/))o.me=m[1];else if((m=raw.match(/(?:^|[\s,.!])(?:я|это)\s+([а-я]{3,12})(?=$|[\s,.!])/))&&MYN.has(m[1]))o.me=m[1];
 if(o.me&&/^(не|твой|ваш|так|как|и|а|зови)$/.test(o.me))delete o.me;if(o.me)o.me=o.me[0].toUpperCase()+o.me.slice(1);
 return o}
const MYN=new Set((NAMES.m.concat(NAMES.f).join(' ')+' Саша Дима Миша Коля Вова Серёга Сергей Андрей Алексей Лёша Максим Макс Антон Кирилл Данил Даня Егор Юра Слава Толя Гена Петя Ваня Иван Никита Рустам Ринат Азамат Ерлан Нурлан Асан Арман Тимур Данияр Алихан Санжар Айдар Дамир Аня Анна Маша Мария Катя Лена Оля Ольга Таня Надя Люда Галя Света Аня Даша Соня Аида Асель Айгерим Динара Мадина Камила Сабина').toLowerCase().replace(/ё/g,'е').split(' '));
const mixp=(a,b)=>{if(a===b)return a;const o={};for(const l of LAB)o[l]=a[l]*.42+b[l]*.58;return o};
const read=s=>{const f=Spell.text(s),n=wordsToNum(f),a=infer(s);return[f,mixp(a,n===s?a:infer(n))]};
function nlu(text,cur,k,T){
 if(k&&k.i)return{i:new Set(k.i),p:k.p??null,part:k.def||null,k,sl:{},ord:{},tp:null};
 if(/^\s*\d{1,4}\s*[+*x×х:\/-]\s*\d{1,4}\s*=?\s*\??\s*$/i.test(text))return{i:new Set(),p:null,part:null,txt:text.toLowerCase(),sl:{},ord:{},tp:null};
 text=fixText(text);const raw=text.toLowerCase().replace(/ё/g,'е').replace(/[қғәіңөұүһ]/g,c=>KZ[c]);let[t,o]=read(raw);const i=new Set(LI.filter(l=>o[l]>.5)),ord={},q=raw.includes('?');
 /* длинное сообщение читается ещё и по частям, чтобы ответить на всё */
 const C=t.replace(/([?!.])/g,'$1\u0001').split(/[\u0001;,\n]+| (?:а|и|но|или|еще|плюс) (?=[а-я]{3})/).map(x=>x.trim()).filter(x=>/[а-я]{3}|\d/.test(x));
 if(C.length>1&&t.split(' ').length>3)C.slice(0,6).forEach((c,n)=>{const p=infer(c+(q&&!c.includes('?')&&n===C.length-1?' ?':''));LI.forEach(l=>{if(p[l]>(c.split(' ').length>1?.72:.85))i.add(l);if(p[l]>.4&&ord[l]==null)ord[l]=n})});
 const gr=t.match(/^(?:ну |о )?(?:привет[а-я]*|здравствуй[а-я]*|здрасте|салам(?: алейкум)?|салем|здаров[а-я]*|здорово|хай|добр(?:ый|ое|ого) (?:день|вечер|утро|дня|вечера))(?: (?:брат|бро|друг|братан|дружище))?[ ,.!)]+(.{5,})$/);if(gr){i.add('hi');const p=infer(gr[1]);LI.forEach(l=>{if(p[l]>.5)i.add(l);o[l]=Math.max(o[l],p[l])});LT.forEach(l=>o[l]=Math.max(o[l],p[l]))}
 let top=LI[0],tt=LT[0];for(const l of LI)if(o[l]>o[top])top=l;for(const l of LT)if(o[l]>o[tt])tt=l;
 if(!i.size&&o[top]>.3&&o[top]>=o[tt])i.add(top);let tp=o[tt]>(i.size?.5:.3)?tt.slice(2):null;
 const m=money(t,cur)||money(raw,cur),sl=slots(t,raw),w=t.replace(/\d+/g,'#').replace(/[^а-я# ]/g,' ').replace(/ +/g,' ').trim(),has=x=>i.has(x),BUY=T&&T.side==='buy';let p=null;
 /* сделка, отказ и ссора слишком важны, чтобы верить одной догадке: нужны ещё и сами слова */
 if(has('rude')&&o.rude<.7)i.delete('rude');if(has('threat')&&o.threat<.7)i.delete('threat');if(BAD.test(raw))i.add('rude');
 if(has('ok')&&(!(BUY?OKS:OKB).test(t)||has('pity')||sl.fw||/^(как|на как|за сколько|сколько|когда|где|почему|что|че|может|можно)/.test(w)||q&&!/договорились|по рукам|беру|забираю|отдаю|идет/.test(t)))i.delete('ok');
 if(has('no')&&(!NOX.test(t.replace(/или (нет|не)/g,''))||has('firm')))i.delete('no');if(has('threat')&&q)i.delete('threat');if(has('bye')&&(!BYX.test(t)||has('hi')&&o.hi>o.bye||has('wait')))i.delete('bye');
 if(has('ok')&&has('no'))i.delete(o.ok>o.no?'no':'ok');if(has('no')&&has('more')&&!/(^| )(нет|не|неа)( |$)/.test(w))i.delete('no');
 if(q&&has('flaw')&&/(^| )(битый|целый|живой|рабочий|убитый|поцарапан|потерт)/.test(t)&&!/(экран|батаре|камер|корпус|крышк|акб)/.test(t)){i.delete('flaw');i.add('cond')}
 if(/не (мошенник|обманщик|кидала|аферист)/.test(t))i.delete('rude');if(/последн(ее|ие)( деньги)? (отда|трач)/.test(t))i.delete('last');
 if(has('pity')&&has('bye')&&!/(^| )(пока|подумаю|напишу|свидан|поищу)/.test(t))i.delete('bye');if(has('swap'))i.delete('cmp');if(BUY&&!has('more')&&!m&&/(^| )(мало|маловато)( |$)/.test(w)&&i.size<2)i.add('more');
 if(has('two')&&has('avail')&&!/другие|другой|других|модел|сколько|какие|штук|два|две|еще что|что еще|что то еще|что нибудь/.test(t))i.delete('two');
 if(has('pity')&&has('forwho'))i.delete('forwho');
 for(const l in EVID)if(has(l)&&o[l]<.95&&!EVID[l].test(t))i.delete(l);
 if(has('no')&&(has('goodp')||/не против/.test(t)))i.delete('no');if(has('more')&&!BUY&&!/больше|добав|накин|подним|дороже|выше|докин|прибав|повыс/.test(t))i.delete('more');
 if(/(сам|сами|кто им?|кто) пользовал/.test(t)){i.add('age');i.delete('good');i.delete('flat')}
 ANCHOR.forEach(a=>{if(!has(a[1])&&a[0].test(' '+w+' ')&&!a[2].split(' ').some(x=>x&&has(x)))i.add(a[1])});
 if(has('disc')&&!m&&i.size>1&&!/дешевл|скид|скин|уступ|сброс|сбав|сбрас|сниз|пониз|подвин|торг|дорог|цен|накладно|бюджет|потяну|карман|перебор|кымбат|арзан|опуст|урежь|срежь|жирно|много|космос|загнул|задрал|перегн|ниже|меньше|минус|рассчитыв|кусает|оверпрайс|дисконт|стоит|за #|скост|убав|тяну|осилю|скромн|выгодн/.test(w))i.delete('disc');
 /* одно слово: смысл берётся из разговора */
 if(/^(почему|зачем|а почему|с чего|а зачем|чего так|почему так|и почему)$/.test(w)){i.clear();i.add(T&&(T.ctx==='price'||!T.log.length)?'whyp':'why')}
 if(/^(где|а где|куда|когда|а когда|во сколько)$/.test(w)){i.clear();i.add('meet')}
 if(/^(кто|кто это|кто ты|кто вы)$/.test(w)){i.clear();i.add('name')}
 if(/^(и|ну|ну и|и что|ну что|так что|и как|ну так что|ну как)$/.test(w)){i.clear();i.add('ping')}
 if(m){p=m.p??Math.max(1,cur-m.off);i.add('disc');['ok','market','price','more','no','meet','age'].forEach(x=>{if(!(x==='meet'&&sl.wh))i.delete(x)});if(/видел|нашел|объявлен|рынок|рынк|магазин|соседн|днс|авито|олх|юле|лежит|висит|другие|у других|люди (отдают|продают)|продают/.test(t)){i.add('market');if(m.p&&!/давай|дам|готов|заберу|возьму|отдай|отдад|предлаг|пойдет|устроит/.test(t))p=null}}
 if(has('ok')&&p==null){if(/(^| )(если|только|при условии|но сначала)( |$)/.test(t)&&i.size>1)i.delete('ok');else if(/(^| )не (беру|возьму|куплю|согласен|согласна|устраивает|подходит|заберу|надо)/.test(t)){i.delete('ok');i.add('no')}}
 const soft=SOFT.test(w)&&!/^да ладно/.test(w);if(soft){const g=/понятно|ясно|понял/.test(w);i.clear();i.add('ok');if(/^(да|ага|угу|конечно)/.test(w))i.add('yes');if(g){i.clear();i.add('gotit')}}
 if(/^(нет|не|неа|не а|нет нет)$/.test(w)){i.clear();i.add('no')}
 EMO.forEach(e=>{if(e[0].test(text)){if(!/[а-я]{3}/.test(t))i.clear();i.add(e[1])}});
 if(sl.me&&!/телефон|цена/.test(t)&&i.size<2){i.clear();i.add('name')}
 if(sl.fw&&!has('forwho')&&!has('pity')&&(/подар|рожд|юбил|маме|бабушк|дочк|сыну|жене/.test(t)))i.add('pity');
 if(sl.wh&&!has('meet')&&!has('free')&&!has('cash')&&!has('hold')&&!has('ship')&&!has('talk')&&/встре|подъед|приед|заед|забер|буду|смогу|давай|можно|можем|увид|удобно|устроит|подойдет/.test(t))i.add('meet');
 const md=findModel(raw,T&&T.ph.m);if(md&&/лучше|хуже|чем|или|против|сравн|отлич|вместо/.test(t))i.add('cmp');
 /* посторонняя тема побеждает, если про телефон ничего ясного нет */
 const weak=['joke','age','adv','again','flat','spec','name','cam','wait','good','yes','sure','kin','blog','time','talk','hmm','wow','from','photo'];if(tp&&p==null&&!m&&o[tt]>.55&&[...i].every(x=>weak.includes(x)&&o[x]<o[tt]))i.clear();
 if(tp&&!i.size)i.add('talk');else if(tp&&o[tt]<.62)tp=null;
 /* «пусть будет по-твоему», «ладно, уговорила» */
 if(p==null&&!has('no')&&(/(пусть|будь|будет|давай|согласен|ладно|хорошо).{0,16} по[- ]?(твоему|вашему|твоей цене|вашей цене)|по[- ]?(твоему|вашему) .{0,8}(ладно|хорошо|пусть|давай|согласен)/.test(t)||/^((ладно|ну|хорошо|ок|все|эх),? )*(уговорил|убедил|уболтал)[аи]?[.! ]*$/.test(t))){i.clear();i.add('ok');tp=null}
 /* особые обороты: про злость, историю телефона, «ведро» */
 const qk=QUIRK.find(x=>x[0].test(t)&&!(x[2]||'').split(' ').some(l=>l&&has(l)));if(qk&&(qk[3]||'').length)qk[3].split(' ').forEach(l=>i.delete(l));
 return{i,p,qk:qk&&qk[1],part:part(t,null),top,raw:o,txt:t,src:raw,tp,sl,ord,md,soft}}
/* какая модель названа: «айфон 13 про», «самсунг а54», «редми ноут 12» */
const AL={айфон:'iphone',афон:'iphone',эпл:'iphone',эппл:'iphone',яблоко:'iphone',самсунг:'galaxy',самс:'galaxy',гэлакси:'galaxy',галакси:'galaxy',samsung:'galaxy',ксиаоми:'xiaomi',ксяоми:'xiaomi',сяоми:'xiaomi',сяо:'xiaomi',ксиоми:'xiaomi',ми:'xiaomi',редми:'redmi',рэдми:'redmi',ноут:'note',нот:'note',ноте:'note',поко:'poco',хонор:'honor',онор:'honor',хонар:'honor',хуавей:'huawei',хуавэй:'huawei',реалми:'realme',рилми:'realme',оппо:'oppo',виво:'vivo',ванплас:'oneplus',уанплас:'oneplus',пиксель:'pixel',гугл:'pixel',нокиа:'nokia',нокия:'nokia',моторола:'moto',мото:'moto',motorola:'moto',инфиникс:'infinix',текно:'tecno',блэкшарк:'black',натинг:'phone',насинг:'phone',nothing:'phone',про:'pro',макс:'max',плюс:'plus',мини:'mini',ультра:'ultra',лайт:'lite',фолд:'fold',флип:'flip',турбо:'turbo',нова:'nova',зенфон:'zenfone',рог:'rog',сони:'sony',эксперия:'xperia',сименс:'siemens',моторолла:'moto',эйр:'air',хр:'xr',икс:'x',хс:'xs',се:'se',сэ:'se'},LT2={а:'a',с:'s',м:'m',х:'x',з:'z',ф:'f',т:'t',в:'v',г:'g',е:'e',р:'r',н:'n',к:'k'};
let MX=null;const mtok=s=>s.toLowerCase().replace(/\+/g,' plus ').replace(/[()"'.,!?;:%-]/g,' ').split(/\s+/).filter(Boolean).flatMap(w=>{for(const e of['','ы','у','а','ом','е','ик','чик']){const b=e&&w.endsWith(e)?w.slice(0,-e.length):e?'':w;if(b&&AL[b])return[AL[b]]}const m=w.match(/^([а-я])(\d{1,3})([а-я]?)$/);if(m&&LT2[m[1]])return[LT2[m[1]]+m[2]+(LT2[m[3]]||'')];const g=w.match(/^([а-я]+)(\d+)([а-я]*)$/);if(g&&AL[g[1]])return[AL[g[1]],g[2],...(AL[g[3]]?[AL[g[3]]]:[])];return[w]});
const FAM=new Set(['iphone','galaxy','xiaomi','redmi','poco','honor','huawei','realme','oppo','vivo','oneplus','pixel','nokia','moto','infinix','tecno','phone','nova','rog','sony','xperia','siemens','zenfone']);
function findModel(s,not){if(!MX)MX=MODELS.map(m=>[m.id,mtok(m.n)]);const w=new Set(mtok(s)),fam=[...w].some(x=>FAM.has(x)),num=[...w].some(x=>/^[a-z]?\d{1,3}[a-z]?$/.test(x)&&/[a-z]/.test(x));if(!fam&&!num)return null;let b=null,bs=0;for(const[id,k]of MX){let h=0,d=0;k.forEach(x=>{if(w.has(x)){h+=FAM.has(x)?1.2:/\d/.test(x)?2:1;if(/\d/.test(x))d=1}});const v=h-(k.length-k.filter(x=>w.has(x)).length)*.35;if((d||fam&&h>1)&&v>bs){bs=v;b=id}}return b&&b!==not&&bs>1.4?b:null}
/* поиск в ленте: русские названия и ошибки тоже подходят */
function seek(q){return mtok(q)}
/* ---------- речь ---------- */
const U=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
Spell.keep(Object.keys(AL).concat('полцены','днюха','днюху','скупаю','скупка','скупку','скупаете','меняюсь','меняемся','махнемся','махнем','махну','доплата','доплату','доплати','доплатите','доплачу','докинь','докиньте','накинь','накиньте','приплачу','аукцион','чехол','чехле','чехлом','пленка','пленку','зарядка','зарядку'));
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽';
function nice(v){const s=v<1000?10:v<3000?50:v<50000?100:500;return Math.max(s,Math.round(v/s)*s)}
function fill(s,t,v={}){const P=PERS[t.npc.t],f=t.npc.x==='f';const mn=n=>P.low?String(Math.round(n)):fmt(n);
 s=s.replace(/\[([^\]|]*)\|([^\]]*)\]/g,(_,a,b)=>P.reg?b:a).replace(/<([^<>|]*)\|([^<>]*)>/g,(_,a,b)=>f?b:a);
 s=s.replace(/\{(\w+)\}/g,(_,k)=>k==='p'?mn(v.p??t.cur):k==='o'?mn(v.o??t.cur):k==='d'?(v.d||'износ'):k==='b'?t.ph.batt:k==='m'?MID[t.ph.m].n:k==='c'?condWord(t.ph.wear):k==='nm'?t.npc.n:k==='y'?(MID[t.ph.m].y):k==='n'?ages(t):k==='mem'?memN(t.ph.mem):k==='col'?t.ph.col:k==='os'?MID[t.ph.m].os:k==='t'?(typeof S!=='undefined'&&S?Game.clock():'13:15'):k==='w'?(v.w||'это'):k==='r'?v.r:k==='me'?(t.me||''):k==='fw'?v.fw:k==='FW'?v.fw:k==='wh'?v.wh:k==='cm'?v.cm:k==='rt'?t.npc.rt.toFixed(1).replace('.',','):k==='mt'?t.at.n:k==='ct'?t.at.n:v[k]??'');
 s=s.replace(/ {2,}/g,' ').trim();if(P.low){s=s.toLowerCase().replace(/\.$/,'')}else s=s.replace(/(^|[.!?…] )([а-яё])/g,(_,a,b)=>a+b.toUpperCase());return s}
const ages=t=>{const n=1+(t.npc.s%Math.max(1,Math.min(5,2027-MID[t.ph.m].y)));return n===1?'год':n<5?n+' года':n+' лет'};
function condWord(w){return w>=95?'как новый':w>=80?'отличное':w>=62?'хорошее':w>=42?'среднее':w>=20?'плохое':'на запчасти'}
/* в сообщениях, которые люди пишут первыми, общие фразы подмешиваются чаще, чтобы не повторяться */
const MIXK=/^(b(hey|off|open|exp|full|up|over|ping2|last|gone)|w(open|def|ping|ping2)|bid|pass|rchat|r(win|lose))$/;
function line(t,k,v){const o=LINES[t.npc.t]||{},a=o[k],b=LINES.base[k];let set=a?(b&&(a.length<2&&Math.random()<.3||MIXK.test(k)&&t.npc.t!=='mutn'&&Math.random()<.42)?b:a):b;if(!set)return'';t.said=t.said||[];let f=set.filter(x=>!t.said.includes(x.slice(0,18)));if(!f.length)f=set;const s=pick(f);t.said.push(s.slice(0,18));if(t.said.length>14)t.said.shift();return fill(s,t,v)}
function topic(t,tp){const a=TOPIC[tp];if(!a)return'';const f=a.filter(z=>!(t.said||[]).includes(z.slice(0,18))),s=pick(f.length?f:a);(t.said=t.said||[]).push(s.slice(0,18));return fill(s,t)}
const STOP=new Set('есть был была были было него нему ними себе быть стал стала такой такая такое такие какой какая какое какие который которая потом почему сейчас тоже очень если когда только просто можно нужно будет этого этот эта этой твой твоя ваша ваше меня тебя себя нами вами всего всех чтобы хотя пока даже может надо здесь туда сюда тогда снова опять кстати вообще теперь через после перед около один одна много мало больше меньше давай давайте ладно хорошо конечно нормально правда точно человек люди друг братан брат бабуля сынок привет спасибо пожалуйста телефон телефона телефону телефоном айфон'.split(' '));
function unknown(t,x){const m=x.match(/^\s*(\d{1,4})\s*([+\-*x×х:\/])\s*(\d{1,4})\s*=?\s*\??\s*$/);if(m){const a=+m[1],b=+m[3],r=m[2]==='+'?a+b:m[2]==='-'?a-b:/[*x×х]/.test(m[2])?a*b:b?Math.round(a/b*100)/100:0;return line(t,'math',{r:String(r).replace('.',',')})}
 const w=(x.match(/[а-я]{4,14}/g)||[]).filter(z=>Spell.has(z)&&!STOP.has(z)&&!/(ешь|ете|ишь|ите|ует|ают|ить|ать|еть|ого|ому|ая|ый|ий|ое|ые|ой|ла|ли|ло|но)$/.test(z)).sort((a,b)=>b.length-a.length)[0];if(x.includes('?')&&Math.random()<.4)return line(t,'huhq');return w&&Math.random()<.6?line(t,'huhw',{w}):line(t,'huh')}
const dnames=a=>a.map(d=>DEF[d].s).join(', ');
/* ответ на вопрос о телефоне */
function answer(t,q,u,rev){
 const p=t.ph,P=PERS[t.npc.t],h=t.npc.hon,un=P.tech<35;
 const one=(d,ok)=>{const ds=[].concat(d).filter(x=>p.def.includes(x));if(!ds.length)return line(t,ok);if(h){ds.forEach(x=>rev.push(x));return line(t,'own',{d:dnames(ds)})}if(un&&Math.random()<.6)return line(t,'dunno');return line(t,ok)};
 if(q==='avail')return line(t,'avail');
 if(q==='batt'){if(!h&&p.batt<85)return line(t,'battlie');rev.push('batt?');return line(t,p.batt>=85?'battok':'battbad')}
 if(q==='cond'){const kn=p.def.filter(d=>h||t.dec.includes(d));if(kn.length){kn.forEach(x=>rev.push(x));return line(t,'condbad',{d:dnames(kn)})}return line(t,'condok')}
 if(q==='scr')return one(['scr','copy'],'scrok');if(q==='cam')return one('cam','camok');
 if(q==='func'){const d=u.part&&['spk','port','bio','net'].includes(u.part)?[u.part]:['spk','port','bio','net'];return one(d,'funcok')}
 if(q==='lock')return one('lock','lockok');if(q==='imei')return one('imei','imeiok');if(q==='rep')return one(['wet','copy','back'],'repok');
 if(q==='docs')return line(t,'docs'+t.npc.box);if(q==='why')return fill(t.npc.why,t);
 const hid=p.def.filter(d=>!t.dec.includes(d)&&!(t.kn||[]).includes(d));
 if(q==='price')return line(t,t.cur<(t.st||t.cur)?'pricedn':'price');
 if(q==='cheapq'||q==='sure'){if(h&&hid.length){rev.push(hid[0]);return line(t,q==='sure'?'surebad':'cheapqown',{d:DEF[hid[0]].s})}return line(t,q+(!h&&p.def.length?'lie':'ok'))}
 if(q==='spec')return line(t,/игр|пабг|геншин|роблокс|фпс|тян|стандофф|бравл/.test(u.t||'')?'specg':'spec');
 if(q==='orig'){if(p.def.includes('copy')&&h){rev.push('copy');return line(t,'origbad')}return line(t,'orig')}
 if(q==='acc'){const y=t.npc.box>0||t.npc.s%2;if(y)t.md+=5;return line(t,y?'acc':'accno')}
 if(q==='hold'){if(['zhad','pere','hamm','mutn','spes'].includes(t.npc.t))return line(t,'holdno');t.hold=1;return line(t,'hold')}
 if(q==='sorry'){if(t.md<0){t.md=Math.min(5,t.md+26);t.pat+=14}return line(t,'sorry')}if(q==='love'){t.md-=8;t.pat-=6;return line(t,'love')}
 if(q==='photo'){t.pic=1;p.def.filter(d=>d==='scr'||d==='back').forEach(d=>rev.push(d));return line(t,'pic')}
 const city=t.at.k==='city',btn=MID[p.m].k==='btn';
 if(q==='talk')return topic(t,u.tp)||line(t,'talk');
 if(q==='whyp')return line(t,t.cur<(t.st||t.cur)*.97?'whypno':'whyp');
 if(q==='heat')return line(t,MID[p.m].y<2019&&!btn?'heatold':'heat');if(q==='upd'&&btn)return line(t,'specg');
 if(q==='fixq')return line(t,p.def.some(d=>t.dec.includes(d)||(t.kn||[]).includes(d))?'fixq':'fixqok');
 if(q==='chkq')return line(t,city?'chkqcity':'chkq');if(q==='bring'||q==='free')return line(t,city?'shipcity':q);
 if(q==='forwho')return u.sl.fw?line(t,'forfw',u.sl):line(t,'forwho');
 if(q==='cmp'){const c=u.md&&MID[u.md];return c?line(t,c.p>MID[p.m].p?'cmpup':'cmpdn',{cm:c.n}):line(t,'cmp')}
 if(q==='liar')return line(t,!h&&p.def.length?'liarlie':'liar');
 if(q==='prove'){if(h||p.batt>84){rev.push('batt?');t.pic=1;return line(t,'prove')}return line(t,'proveno')}
 if(q==='free0'){t.md-=3;return line(t,'free0')}if(q==='from')return line(t,city?'fromcity':'from');if(q==='more')return line(t,'moreno');
 if(q==='name'){if(u.sl.me){const n=!t.me;t.me=u.sl.me;t.md+=n?5:0;return line(t,'nicename')}return line(t,'name')}
 if(q==='ship')return line(t,t.at.k==='city'?'shipcity':'ship');if(q==='meet')return line(t,city?'shipcity':u.sl.wh?'meetday':'meet',u.sl);
 return line(t,q)}
const QS=['sorry','avail','price','whyp','cheapq','cond','batt','scr','cam','func','heat','lock','imei','orig','rep','fixq','docs','why','age','spec','upd','sim','acc','photo','prove','warr','chkq','ship','bring','meet','free','pay','hold','swap','two','inst','pre','cmp','forwho','sure','liar','dealer','rev','adv','goodp','love','name','from','aged','num','time','curr','free0','more','late','wait','again','ping','hmm','wow','talk','bot'];
const LOOSE=new Set(['again','wait','sorry','talk','time','bot','price','photo','name','love','sure','ping','hmm','wow','late','goodp','whyp','meet']),MILD=new Set(['ping','hmm','wow','again','wait','goodp','late']);
const wt=(t,a)=>{const n=t.used[a]||0;t.used[a]=n+1;return[1,.32,0][Math.min(n,2)]};
/* человек продаёт игроку */
function sellTurn(t,u){
 const P=PERS[t.npc.t],W=P.w,p=t.ph,has=x=>u.i.has(x),a1=[],a2=[],rev=[];let per=0,act='talk',spoke=null;const c0=t.cur;
 const J=a=>P.low?a.map((x,i)=>i<a.length-1&&/[а-яё0-9]$/.test(x)?x+'.':x).join(' '):a.join(' ');
 const done=(a,pr)=>({say:[J(a1),J(a2)].filter(Boolean),act:a||act,price:pr??t.cur,rev:rev.filter(x=>x!=='batt?'),battSeen:rev.includes('batt?'),drop:c0-t.cur});
 const quit=()=>{a2.length=0;a2.push(line(t,'leave'));return done('leave')};
 /* те же слова от покупателя значат другое: «больше не дам» это «какая последняя», «решай быстрее» это спешка с деньгами */
 if(!u.k&&u.p==null){if(has('firm')&&!has('last'))u.i.add('last');if(has('rush')&&!has('cash'))u.i.add('cash');if(has('good')&&u.i.size===1)u.i.add('flat')}
 if(has('rude')||has('threat')){const hm=t.npc.t==='hamm';t.md-=hm?6:30;t.pat-=hm?9:t.npc.t==='babu'?48:26;a1.push(line(t,'rude'));if(t.pat<=0||t.md<-75)return quit();if(u.p==null)return done()}
 if(has('hi')){if(!t.used.hi)a1.push(line(t,'hi'));else if(u.i.size===1)a1.push(line(t,'hi2'));t.used.hi=1}
 const caught=u.k&&u.k.def&&t.meet;
 if(has('ok')&&u.p==null&&u.soft&&t.ctx!=='price'&&!has('no')){u.i.delete('ok');u.i.add('gotit')}
 const oq=q=>u.ord[q]??9;
 QS.filter(has).filter(q=>!(has('flaw')&&['batt','scr','cam','func','docs','rep','heat'].includes(q))&&!(u.p!=null&&['price','spec','age','time','whyp','more','goodp','num'].includes(q))&&!(['price','whyp'].includes(q)&&has('disc'))&&!(q==='price'&&has('last'))&&!(MILD.has(q)&&u.i.size>1)&&!(q==='meet'&&has('cash')&&!u.sl.wh)).sort((a,b)=>oq(a)-oq(b)).slice(0,3).forEach(q=>{const n=t.used['q'+q]||0;t.used['q'+q]=n+1;if(n>1&&!LOOSE.has(q)){a1.push(line(t,'again'));t.pat-=5}else a1.push(answer(t,q,u,rev));t.pat-=MILD.has(q)?1:2});
 if(u.qk&&a1.length<2&&!u.k){a1.unshift(line(t,u.qk));if(u.qk==='junk')t.md-=4}
 if(has('thx')&&(!a1.length&&u.i.size<3))a1.push(line(t,'thx'));if(has('gotit')&&!a1.length&&u.p==null&&!has('disc')&&!has('bye')&&!has('no'))a1.push(line(t,'gotit'));
 /* доводы */
 const A=[];
 if(has('cash'))A.push(['cash',.36*W.cash*wt(t,'cash')]);
 if(has('pity'))A.push([W.pity>.45?(u.sl.fw?'pityfor':'pity'):'pityno',W.pity>.45?.26*W.pity*wt(t,'pity'):(wt(t,'pity'),W.pity*.1)]);
 if(has('market')){const over=t.cur>t.mk*.93;A.push([over?'market':'marketno',(over?.34:.08)*W.market*wt(t,'market')])}
 if(has('flaw')){const d=u.part==='scr'?(p.def.includes('scr')?'scr':p.def.includes('copy')?'copy':'scr'):u.part;
  if(d&&DEF[d]){if(p.def.includes(d)){t.arg=t.arg||[];if(t.arg.includes(d))A.push(['deaf',0]);else{t.arg.push(d);const pen=d==='batt'?cl((85-p.batt)*.006,.03,.16):DEF[d].pen;const hid=!t.dec.includes(d);if(hid)t.lim=nice(t.lim*(1-pen*(caught?.85:.6)));if(caught&&hid){t.cur=nice(Math.max(t.lim,t.cur*(1-pen*(.55+.3*W.defect))));A.push([t.npc.hon||P.tech<35?'caught':'caughtlie',.05])}else A.push(['flaw',.22+pen*W.defect,d])}}
   else{A.push(['flawno',-.03]);t.md-=6}}
  else A.push(['flawold',.2*W.defect*wt(t,'flaw')])}
 if(has('flat')){const v=wt(t,'flat')*W.flat;t.md+=9*v;A.push(['flat',.13*v])}
 if(has('joke')){const v=wt(t,'joke')*W.joke;t.md+=W.joke>.5?9*v:-3;A.push([W.joke>.5?'joke':(LINES[t.npc.t].joke?'joke':'jokeno'),W.joke>.5?.14*v:0])}
 if(has('plz')){const v=wt(t,'plz')*W.polite;t.md+=5*v;per+=.09*v}
 if(has('blog')){const y=t.npc.t==='shko'||W.joke>1.7;A.push([y?'blogok':'blog',y?.28*wt(t,'blog'):.02])}if(has('treat')){const y=W.flat>=1||W.polite>1.2;t.md+=y?8:0;A.push([y?'treat':'treatno',y?.2*wt(t,'treat'):.01])}if(has('kin')){const y=W.flat>=1;A.push([y?'kin':'kinno',y?.2*wt(t,'kin'):.01])}
 if(A.length){A.sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]));A.forEach(x=>per+=x[1]);const[k,,d]=A[0];spoke=k;if(k!=='caught'&&k!=='caughtlie')a1.push(line(t,A[0][1]===0&&['cash','pity','pityfor','market','flaw','flat'].includes(k)?'deaf':k,{d:d?DEF[d].s:'',...u.sl}));else a2.push(line(t,k))}
 per*=1+cl(t.md,-90,90)/150;
 const gap=t.cur-t.lim,barg=has('disc')||has('last')||per>.04||u.p!=null||A.some(x=>['cash','pity','pityfor','market','flaw','flawold','deaf'].includes(x[0]));
 t.pat-=barg?6:2;t.pat+=cl((t.md>25?2:0),0,3);t.md=cl(t.md,-100,100);
 if(spoke==='caught'||spoke==='caughtlie'){if(t.pat<=0)return quit();return done('price')}
 if(has('ok')&&u.p==null&&!has('no')){a2.push(line(t,'accept',{o:t.cur}));return done('deal',t.cur)}
 if(u.p!=null)t.last=nice(u.p);
 if(has('half')&&u.p==null){const n=wt(t,'half');if(n===1&&gap>0){const l=t.last&&t.last<t.cur?t.last:t.cur*.84;t.cur=nice(Math.max(t.lim,(t.cur+l)/2));a2.push(line(t,'half'))}else a2.push(line(t,'halfno'));if(t.pat<=0)return quit();return done('price')}
 if(u.p!=null){const o=nice(u.p);
  if(o>=t.cur){const pr=['zhad','mutn','pere'].includes(t.npc.t)?o:t.cur;t.cur=pr;a2.push(line(t,'accept',{o:pr}));return done('deal',pr)}
  if(o<t.lim*.66){t.pat-=11;t.md-=9;a2.push(line(t,'low',{o}));if(t.pat<=0)return quit();if(!t.used.lowstep){t.used.lowstep=1;t.cur=nice(Math.max(t.lim,t.cur-gap*U(.1,.2)));if(t.cur<c0)a2.push(line(t,'counter'))}return done('price')}
  const c=t.cur-gap*cl(per+U(.16,.32),.05,.85);
  if(o>=t.lim&&(o>=c*.985||Math.random()<Math.pow((o-t.lim)/(gap+1),1.4)*.45+per*.3)){t.cur=o;a2.push(line(t,'accept',{o}));return done('deal',o)}
  t.cur=nice(cl(Math.max(c,o),t.lim,t.cur));if(t.cur<=o){t.cur=o;a2.push(line(t,'accept',{o}));return done('deal',o)}
  if(t.pat<20||t.cur-t.lim<t.cur*.012){if(t.fin&&Math.random()<.4)return quit();t.fin=1;a2.push(line(t,'final'))}else a2.push(line(t,t.cur<c0?'counter':'nomove'));if(t.pat<=0)return quit();return done('price')}
 if(has('last')){const n=wt(t,'last');t.cur=nice(Math.max(t.lim,t.cur-gap*U(.28,.5)*n*(W.cash>0?1:1)));a2.push(line(t,t.cur<c0?'last':'nomove'));if(t.pat<=0)return quit();return done('price')}
 if(has('no')||has('bye')){if(!t.used.walk&&gap>t.cur*.02&&Math.random()<.8){t.used.walk=1;t.cur=nice(Math.max(t.lim,t.cur-gap*U(.3,.55)));if(t.cur<c0){a2.push(line(t,'walk'));return done('price')}}a2.push(line(t,'bye'));return done()}
 if(barg){let st=per;if(has('disc'))st+=[.2,.08,0][Math.min(2,t.used.disc||0)]*U(.7,1.3);t.used.disc=(t.used.disc||0)+(has('disc')?1:0);
  t.cur=nice(cl(t.cur-gap*cl(st,0,.8),t.lim,t.cur));if(t.pat<=0)return quit();
  if(t.pat<20){if(t.fin&&Math.random()<.4)return quit();t.fin=1;a2.push(line(t,'final'))}else a2.push(line(t,t.cur<c0?'counter':'nomove'));return done('price')}
 if(!a1.length)a1.push(unknown(t,u.t||''));if(t.pat<=0)return quit();return done()}
/* человек покупает у игрока; t.q заданный им вопрос */
function buyTurn(t,u){
 const P=PERS[t.npc.t],W=P.w,p=t.ph,has=x=>u.i.has(x),a1=[],a2=[];const c0=t.cur;let per=0;
 const J=a=>P.low?a.map((x,i)=>i<a.length-1&&/[а-яё0-9]$/.test(x)?x+'.':x).join(' '):a.join(' ');
 const done=(a,pr)=>({say:[J(a1),J(a2)].filter(Boolean),act:a||'talk',price:pr??t.cur,rev:[],drop:0});
 const quit=()=>{a2.length=0;a2.push(line(t,'bleave'));return done('leave')};
 if(has('rude')||has('threat')){const hm=t.npc.t==='hamm';t.md-=hm?8:34;t.pat-=hm?10:34;a1.push(line(t,'rude'));if(t.pat<=0||t.md<-60)return quit();if(u.p==null)return done()}
 if(has('hi')){if(u.i.size===1)a1.push(line(t,t.used.hi?'hi2':'bhi'));t.used.hi=1}
 /* обмен: человек предложил свой телефон; w.add больше нуля доплачивает он, меньше нуля игрок */
 if(t.sw&&!has('rude')){const w=t.sw,tx=u.k?'':u.t||'',sv=()=>({sm:MID[w.ph.m].n,ad:fmt(Math.abs(w.add))});
  const plus=/доплат|доплач|приплач|приплат|сверху|докин|накин|добав|с меня/.test(tx),cash=/без обмен|обмен (не|мне не)|не мен|только (деньг|нал|за деньг|рубл)|деньгами|за деньги/.test(tx);
  const yes=u.k?u.k.sw===1:!cash&&!plus&&!has('no')&&(/меняюсь|меняемся|махн[уе]|поменя|(давай|согласен|согласна|устраивает|подходит|идет|ок) .{0,12}обмен|обмен .{0,14}(подходит|устраивает|интерес|давай|годится)|на обмен (готов|согласен)/.test(tx)||(has('ok')||has('yes'))&&u.p==null);
  if(yes){a1.push(line(t,'swok'));return{say:a1,act:'swap',price:t.cur,rev:[],drop:0}}
  if(u.k&&u.k.sw===0||cash||has('no')&&u.p==null){t.sw=null;t.md-=2;a1.push(line(t,'swno'));return done('price')}
  if(plus||has('more')||u.p!=null&&u.p<t.cur*.5){const me=/доплачу|приплачу|с меня|я (добавлю|докину|накину)/.test(tx),more=/еще|больше|сверх/.test(tx),to=u.p==null?w.add+(w.mx-w.add)*U(.35,.75):me?-u.p:w.add>0?(more||u.p<=w.add?w.add+u.p:u.p):more||/скин|скид|меньше|уступ|минус/.test(tx)?w.add+u.p:/доплати|доплатишь|докинь|накинь|с тебя|с вас/.test(tx)?u.p:-u.p;t.pat-=6;
   if(to<=w.mx){w.add=Math.round(to/100)*100;a1.push(line(t,w.add>0?'swup':w.add<0?'swdn':'sw0',sv()))}else if(w.mx-w.add>=200&&!t.used.swmx){t.used.swmx=1;w.add=Math.floor(w.mx/100)*100;a1.push(line(t,w.add>0?'swmax':w.add<0?'swdn':'sw0',sv()))}else{t.pat-=14;if(t.pat<=0)return quit();a1.push(line(t,w.add>0?'swmax':'swping',sv()))}return done('price')}
  const Q=['cond','batt','scr','cam','func','heat','lock','imei','orig','rep','docs','age','spec','upd','sure'].filter(has);
  if(Q.length&&u.p==null){const z={...t,ph:w.ph};if(t.npc.hon)w.ph.def.forEach(d=>{if(!w.dec.includes(d))w.dec.push(d)});a1.push(w.dec.length?line(z,'own',{d:dnames(w.dec)}):line(z,has('batt')?(w.ph.batt<82?'battbad':'battok'):'condok'));a2.push(line(t,'swping',sv()));return done()}
  if(u.p!=null)t.sw=null;else if(u.i.size<=1&&!has('hi')&&!has('talk')){a1.push(line(t,'swping',sv()));return done()}}
 let ans=false;
 /* «забирай» закрывает сделку, даже если покупатель что-то спросил */
 if(t.q&&has('ok')&&!u.soft&&!u.k&&u.p==null&&!has('no'))t.q=null;
 if(t.q){const d=t.q,bad=d!=='any'&&t.tru.includes(d),anyBad=t.tru.filter(x=>!t.told.includes(x));const txt=u.k?'':u.t||'';
  const adm=u.k?u.k.truth:has('flaw')||has('no')&&/не (работ|читает|ловит)/.test(txt)||/(слаб|дохл|трещин|треснут|хрип|менял|не родн|копи|болта|разбит|мыл|тонул|вод|плохо|есть нюанс|есть косяк|есть минус)/.test(txt)||d==='batt'&&/\d{2}/.test(txt)&&+txt.match(/\d{2}/)[0]<85;
  const okk=u.k?u.k.truth===0:has('yes')||has('good')||has('no')||has('ok')||has('gotit')||has('batt')||/\d{2,3}\s*%/.test(txt)||/норм|хорош|отлич|идеал|работа|родн|чист|цел/.test(txt);
  if(!u.k&&!adm&&/не (проверял|знаю|смотрел|уверен|в курсе|пробовал|тестил)|без понятия|понятия не имею|(^| )хз( |$)/.test(txt)){t.q=null;a1.push(line(t,'bunk'));a2.push(line(t,'bnomove'));return done('price')}
  if(adm||okk){t.q=null;ans=true;if(adm){const ds=d==='any'?(u.k&&u.k.ds||anyBad):[d];ds.forEach(x=>{if(!t.told.includes(x))t.told.push(x);if(t.tru.includes(x)){const pen=x==='batt'?.06:DEF[x].pen*.75;t.lim=nice(t.lim*(1-pen));t.cur=nice(Math.min(t.cur,t.lim)*(1-pen*.35))}});t.md+=14;t.pat+=10;t.honest=(t.honest||0)+1;a1.push(line(t,ds.length&&ds.some(x=>t.tru.includes(x))?'honest':'good'))}
   else{if(d==='any')t.lied=(t.lied||[]).concat(anyBad);else if(bad)t.lied=(t.lied||[]).concat([d]);t.md+=6;per+=.18;a1.push(line(t,'good'))}}}
 if(has('ok')&&u.p==null&&u.soft&&t.ctx!=='price'&&!ans&&!t.q){u.i.delete('ok');u.i.delete('yes');u.i.add('gotit')}
 if(u.qk&&!u.k&&!ans&&LINES.base['b'+u.qk])a1.push(line(t,'b'+u.qk));
 if(has('bot'))a1.push(line(t,'bot'));else if(has('talk')){a1.push(topic(t,u.tp)||line(t,'talk'));t.md+=3}
 [['sorry','sorry'],['love','love'],['name','name'],['time','time'],['inst','binst'],['hold','bphold'],['wait','bphold'],['sure','bsure'],['adv','badv'],['again','bprice'],['price','bprice'],['swap','swap'],['whyp','bwhy'],['cash','bpay'],['pay','bpay'],['chkq','bchk'],['free','bfree'],['bring','bfree'],['age','bfree'],['liar','bliar'],['dealer','bdealer'],['forwho','bforwho'],['why','bforwho'],['rev','bdealer'],['prove','bliar'],['from','from'],['aged','aged'],['num','num'],['curr','curr'],['free0','free0'],['cmp','bcmp'],['ping','bping'],['late','bping'],['hmm','bhmm'],['wow','wow'],['goodp','bgotit'],['gotit','bgotit'],['thx','thx']].filter(q=>has(q[0])&&!(u.p!=null)&&!ans&&!(MILD.has(q[0])&&u.i.size>1)).slice(0,2).forEach(q=>{if(q[0]==='sorry'&&t.md<0){t.md=Math.min(5,t.md+26);t.pat+=14}if(q[0]==='love'){t.md-=8;t.pat-=6}if(q[0]==='name'&&u.sl.me){t.me=u.sl.me;t.md+=4;a1.push(line(t,'nicename'));return}a1.push(line(t,q[1]))});
 const A=[];
 if(has('good')&&!ans)A.push(['goodarg',.3*(P.tech>70?.7:1)*wt(t,'good')]);
 if(u.gift){t.used.gift=1;t.md+=10;A.push(['gift',.46])}
 if(has('rush')){const v=W.cash>1.2&&t.npc.t!=='zhad'?1:.45;A.push([v>.5?'rush':'rushno',v*.32*wt(t,'rush')*(t.rv>1?1.4:1)])}
 if(has('firm'))A.push(['firm',.2*wt(t,'firm')]);if(has('market'))A.push(['goodarg',.22*W.market*wt(t,'market')]);
 if(has('flat')){const v=wt(t,'flat')*W.flat;t.md+=8*v;A.push(['flat',.1*v])}if(has('joke')){const v=wt(t,'joke')*W.joke;t.md+=W.joke>.5?8*v:-2;A.push([W.joke>.5?'joke':'jokeno',.1*v])}
 if(has('pity'))A.push([W.pity>.45?'pity':'pityno',W.pity>.45?.2*W.pity*wt(t,'pity'):0]);if(has('plz')){per+=.07*W.polite;t.md+=4*W.polite}
 if(has('last'))A.push(['',.42*wt(t,'last')]);if(has('more'))A.push(['',.34*wt(t,'more')]);if(has('half'))A.push(['',.5*wt(t,'half')]);if(has('kin')||has('treat'))A.push([W.flat>=1?(has('kin')?'kin':'treat'):'kinno',W.flat>=1?.16:0]);
 if(has('meet')&&!a1.length)a1.push(line(t,u.sl.wh?'bmeet':'bfree',u.sl));if(has('docs')||has('acc')||has('orig')||has('warr')||has('meet')||has('cond')&&!ans)A.push(['goodarg',.16*wt(t,'docs')]);
 if(A.length){A.sort((x,y)=>y[1]-x[1]);A.forEach(x=>per+=x[1]);if(!a1.length&&A[0][0])a1.push(line(t,A[0][0]))}
 per*=1+cl(t.md,-80,90)/150;t.md=cl(t.md,-100,100);t.pat-=5;const gap=Math.max(0,t.lim-t.cur);
 /* «мне уже дают больше»: верят не всегда, но если конкурент настоящий, перебивают */
 if(u.p!=null&&(u.k?u.k.riv:/(^| )(дают|дает|давали|предлагают|предлагает|предложили|предложил|берут|берет|забирают|забирает|готов взять|готовы взять)( |$)|друг(ой|ие|ому|им)( .{0,24})? \d/.test(u.t||''))){const o=nice(u.p),real=typeof Flow!=='undefined'&&typeof S!=='undefined'&&S&&S.th&&Flow.best(t)>=o*.99,n=t.used.riv=(t.used.riv||0)+1;a1.length=0;
  if(o<=t.cur){a2.push(line(t,'brlow'));return done('price')}
  if(!real&&Math.random()<cl(t.npc.tech/130+.12*(n-1),.08,.8)){t.md-=7;t.pat-=9;if(t.pat<=0)return quit();a2.push(line(t,'brbluff'));return done('price')}
  if(t.lim>=o*1.004){t.cur=nice(Math.min(t.lim,o+Math.max(50,(t.lim-o)*U(.08,.3))));a2.push(line(t,'bover',{p:t.cur}));return done('price')}
  t.pat-=8;if(t.pat<=0)return quit();if(t.lim-t.cur>t.cur*.02)t.cur=nice(t.cur+(t.lim-t.cur)*U(.4,.8));a2.push(line(t,'brgive'));return done('price')}
 if(u.p!=null){const o=nice(u.p);
  if(o<=t.cur*1.004){a2.push(line(t,'baccept',{o}));t.cur=o;return done('deal',o)}
  const need=(o-t.cur)/(gap+1);
  if(o<=t.lim&&(need<.38||Math.random()<(1-need)*.55+per*.5)){t.cur=o;a2.push(line(t,'baccept',{o}));return done('deal',o)}
  if(o>t.lim*1.22){t.pat-=11;t.md-=6;a2.push(line(t,'high',{o}))}
  t.cur=nice(cl(t.cur+gap*cl(per+U(.2,.4),.1,.85),c0,Math.min(t.lim,o)));if(t.pat<=0)return quit();
  if(gap<t.cur*.02||t.lim-t.cur<t.cur*.012||t.pat<18){if(t.fin&&Math.random()<.45)return quit();t.fin=1;a2.push(line(t,'bfinal'))}else a2.push(line(t,t.cur>c0?'raise':'bnomove'));return done('price')}
 if(has('ok')&&!has('no')&&!ans||has('yes')&&!ans&&!t.q){a2.push(line(t,'baccept',{o:t.cur}));return done('deal',t.cur)}
 if(has('disc')&&!ans&&!has('no')&&!has('bye')){a2.push(line(t,'bdisc'));return done('price')}
 if((has('no')||has('bye'))&&!ans){if(!t.used.walk&&gap>t.cur*.015&&Math.random()<.8){t.used.walk=1;t.cur=nice(Math.min(t.lim,t.cur+gap*U(.35,.6)));a2.push(line(t,'bwalk'));return done('price')}if(has('bye')||t.fin||Math.random()<.35)return quit();a2.push(line(t,'bnomove'));return done('price')}
 if(per>.03){t.cur=nice(Math.min(t.lim,t.cur+gap*cl(per,0,.7)));if(t.pat<=0)return quit();a2.push(line(t,t.cur>c0?'raise':ans?'bnomove':'bfinal'));return done('price')}
 if(ans){a2.push(line(t,'bnomove'));return done('price')}
 if(!a1.length)a1.push(unknown(t,u.t||''));if(t.pat<=0)return quit();return done()}
/* подарок к телефону: чехол, плёнка, зарядка */
const GFT=[['case',/чехол|чехл/],['glass',/пленк|защитн|стекло .{0,14}(подар|придач|бонус)/],['chg',/зарядк|зарядн|кабел|провод/]],GFV=/подар|бесплатн|придач|комплект|положу|отдам|(^| )дам|добавлю|докину|бонус|сверху|с чехл|с пленк|с зарядк|вместе с|плюс/;
const giftOf=x=>{if(!GFV.test(x))return'';const g=GFT.find(q=>q[1].test(x));return g?g[0]:''};
/* о чём закончил собеседник: цена, вопрос или просто слова */
const about=s=>/₽|\d{3}|бер[её]т?е?ш?ь?[^.!?]*\?|по рукам|забира|жду (вашего|твоего) слова|по цене/i.test(s)?'price':/\?\s*$/.test(s)?'q':'';
function turn(t,text,k){if(t.ctx==null)t.ctx=t.side==='buy'?'price':'';const u=nlu(text,t.cur,k,t);u.t=u.txt||text.toLowerCase().replace(/ё/g,'е');t.pic=0;if(t.side==='buy'&&!t.used.gift&&typeof S!=='undefined'&&S&&S.acc){const g=k&&k.gift||(k?'':giftOf(u.t));if(g&&S.acc[g]>0){S.acc[g]--;u.gift=t.gift=g}}const r=t.side==='sell'?sellTurn(t,u):buyTurn(t,u);r.u=u;t.ctx=t.sw?'sw':about(r.say[r.say.length-1]||'');if(t.side==='sell'?t.cur<t.lim:t.cur>t.lim)t.lim=t.cur;t.pat=cl(t.pat,0,100);return r}
return{infer,nlu,money,part,turn,giftOf,findModel,seek,mtok,about,line,fill,fmt,nice,condWord,U,pick,cl,dnames,means:LAB.length,params:D*H+H+H*K+K};
})();
if(typeof module!=='undefined')module.exports={Brain};
