/* Frike Mid: графика. Фото моделей с наложенными повреждениями и рисованный вид спереди. */
const Art=(()=>{
const cache=new Map();
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dark=(c,t)=>mix(c,'#000000',t),lite=(c,t)=>mix(c,'#ffffff',t);
/* ---------- телефоны: реалистичный рисунок, камеры у всех условные ---------- */
const HID={apple:['sq','cap'],samsung:['cap'],xiaomi:['sq'],honor:['cir'],oppo:['cir'],one:['cir'],google:['bar'],nothing:['cap','hor'],moto:['sq'],game:[],tecno:['cir'],retro:[]};
const hash=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return Math.abs(h)};
function layout(m){const t=m.p<12000?['cap','hor']:m.p<34000?['hor','sq','cap','cir']:['cir','bar','hor','sq'],a=t.filter(x=>!HID[m.b].includes(x));return(a.length?a:['hor'])[hash(m.n)%(a.length||1)]}
const f1=n=>Math.round(n*10)/10;
function lens(x,y,r){return`<g transform="translate(${f1(x)} ${f1(y)})"><circle r="${r+1.6}" fill="#000" opacity=".28" cy="1.6"/><circle r="${r}" fill="url(#ri)"/><circle r="${f1(r*.88)}" fill="#0a0b0f"/><circle r="${f1(r*.72)}" fill="url(#le)"/><circle r="${f1(r*.27)}" fill="#010103"/><path d="M${f1(-r*.6)} ${f1(-r*.1)}A${f1(r*.62)} ${f1(r*.62)} 0 0 1 ${f1(r*.1)} ${f1(-r*.6)}" fill="none" stroke="#dfe8ff" stroke-width="${f1(r*.1)}" stroke-linecap="round" opacity=".5"/><circle cx="${f1(-r*.26)}" cy="${f1(-r*.28)}" r="${f1(r*.12)}" fill="#fff" opacity=".9"/><circle cx="${f1(r*.28)}" cy="${f1(r*.3)}" r="${f1(r*.08)}" fill="#a9b9ff" opacity=".6"/></g>`}
const flash=(x,y,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#fl)"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#000" stroke-opacity=".25"/>`;
function plate(x,y,w,h,r,c){return`<rect x="${x-1}" y="${y+3}" width="${w+2}" height="${h+2}" rx="${r}" fill="#000" opacity=".22" filter="url(#s3)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#pl)"/><rect x="${x+.7}" y="${y+.7}" width="${w-1.4}" height="${h-1.4}" rx="${r-.7}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.1"/>`}
function camsv(m,X,Y,W){const n=Math.min(4,m.cam),k=layout(m);let o='';if(n<1)return o;
 if(n===1)return plate(X+13,Y+14,46,46,23)+lens(X+36,Y+37,17)+flash(X+74,Y+37);
 if(k==='cap'){const h=14+n*41;o=plate(X+13,Y+14,48,h,24);for(let i=0;i<n;i++)o+=lens(X+37,Y+41+i*41,i<2?17:14);return o+flash(X+78,Y+38)}
 if(k==='hor'){const q=Math.min(3,n),w=14+q*42;o=plate(X+13,Y+15,w,50,25);for(let i=0;i<q;i++)o+=lens(X+41+i*42,Y+40,i<2?17.5:15);return o+(n>3?lens(X+30,Y+86,10):'')+(q<3?flash(X+w+30,Y+40):flash(X+W-20,Y+80,5))}
 if(k==='sq'){o=plate(X+13,Y+14,92,92,26);const P=n===2?[[37,60],[81,60]]:n===3?[[38,39],[80,39],[38,81]]:[[38,39],[80,39],[38,81],[80,81]];P.forEach(a=>o+=lens(X+a[0],Y+a[1],16.5));return o+(n===2?flash(X+59,Y+34,5):flash(X+(n===3?80:59),Y+(n===3?81:60),n===3?7:4.5))}
 if(k==='bar'){o=plate(X+10,Y+34,W-20,54,27);const q=Math.min(3,n);for(let i=0;i<q;i++)o+=lens(X+40+i*41,Y+61,18);return o+flash(X+W-26,Y+61,5)+(n>3?lens(X+38,Y+108,10):'')}
 const cx=X+W/2,cy=Y+72;o=`<circle cx="${cx}" cy="${cy+4}" r="55" fill="#000" opacity=".25" filter="url(#s3)"/><circle cx="${cx}" cy="${cy}" r="54" fill="url(#ri)"/><circle cx="${cx}" cy="${cy}" r="50.5" fill="url(#pl)"/>`;
 const A=n===2?[[-22,0],[22,0]]:n===3?[[0,-23],[-22,16],[22,16]]:[[-21,-21],[21,-21],[-21,21],[21,21]];A.forEach(a=>o+=lens(cx+a[0],cy+a[1],16.5));return o+flash(cx,cy+(n===3?0:n===2?28:0),4.5)}
function cracks(r,X,Y,W,H,cx,cy,n){let a='',b='';for(let i=0;i<n;i++){let t=i/n*6.283+r()*.5,x=cx,y=cy,d=`M${f1(x)} ${f1(y)}`;for(let k=0;k<6;k++){const l=12+r()*26;t+=(r()-.5)*.7;x+=Math.cos(t)*l;y+=Math.sin(t)*l;d+=`L${f1(x)} ${f1(y)}`;if(r()<.4){const q=t+(r()<.5?.9:-.9),z=8+r()*22;b+=`M${f1(x)} ${f1(y)}l${f1(Math.cos(q)*z)} ${f1(Math.sin(q)*z)}`}}a+=d}
 for(let k=1;k<4;k++){let d='';for(let i=0;i<=n;i++){const t=i/n*6.283,q=k*9+r()*6;d+=(i&&r()<.75?'L':'M')+f1(cx+Math.cos(t)*q)+' '+f1(cy+Math.sin(t)*q)}b+=d}
 return`<g fill="none" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#cl)"><path d="${a}" stroke="#000" stroke-opacity=".45" stroke-width="2.4"/><path d="${a}" stroke="#fff" stroke-opacity=".85" stroke-width="1.1"/><path d="${b}" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/><circle cx="${cx}" cy="${cy}" r="5" fill="#fff" fill-opacity=".55" stroke="none"/></g>`}
function wearsv(p,r,X,Y,W,H){let o='';const n=p.wear<35?16:p.wear<62?8:p.wear<82?3:0;let d='';for(let i=0;i<n;i++){const a=r()*6.283,l=8+r()*34,x=X+14+r()*(W-28),y=Y+110+r()*(H-130);d+=`M${f1(x)} ${f1(y)}l${f1(Math.cos(a)*l)} ${f1(Math.sin(a)*l)}`}if(d)o+=`<path d="${d}" stroke="#fff" stroke-opacity=".38" stroke-width=".9" clip-path="url(#cl)"/>`;
 if(p.wear<45)o+=`<path d="M${X+3} ${Y+H-34}q4 26 26 31M${X+W-24} ${Y+3}q18 4 21 20" fill="none" stroke="#c9ccd2" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>`;return o}
function wall(m,X,Y,W,H,r,scr){const T=BRANDS[m.b].tile;
 if(scr==='off')return`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${r}" fill="#0b0c10"/>`;
 if(scr&&scr[0]==='r')return`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${r}" fill="${['#ff2a2a','#20d85c','#2b5cff'][+scr[3]]}"/>`;
 const h=hash(m.n)%4,q=[[.2,.3,.75],[.85,.25,.7],[.5,.8,.9],[.15,.7,.8]][h];
 return`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${r}" fill="url(#wa)"/><g clip-path="url(#cs)"><circle cx="${f1(X+W*q[0])}" cy="${f1(Y+H*q[1])}" r="${f1(W*q[2])}" fill="${T[0]}" opacity=".5"/><circle cx="${f1(X+W*(1-q[0]))}" cy="${f1(Y+H*.62)}" r="${f1(W*.52)}" fill="${T[1]}" opacity=".6"/><circle cx="${f1(X+W*.55)}" cy="${f1(Y+H*.95)}" r="${f1(W*.6)}" fill="#fff" opacity=".22"/></g><text x="${X+W/2}" y="${Y+88}" font-family="Onest,Arial,sans-serif" font-weight="600" font-size="42" fill="#fff" text-anchor="middle">13:15</text><rect x="${X+W/2-26}" y="${Y+H-10}" width="52" height="3" rx="1.5" fill="#fff" opacity=".85"/>`}
function phoneSVG(p,side='back',scr=null){
 const m=MID[p.m],r=rng((p.seed||1)*7919+13),c=COLORS[p.col]||'#7c8087',D=p.def||[],k=m.k;let VW=220,VH=420,W=180,H=376,X=20,Y=20,R=30;
 if(k==='mini'){W=164;H=338;X=28;Y=40;R=27}if(k==='flip'&&side==='back'){W=184;H=196;X=18;Y=118;R=26}if(k==='fold'){VW=330;W=290;H=344;Y=34;R=20}if(k==='btn'){W=118;H=300;X=51;Y=58;R=22}
 const fr=mix(c,'#c9ccd2',m.y>2019?.45:.25),g=(id,a,s)=>`<linearGradient id="${id}" ${a}>${s.map(q=>`<stop offset="${q[0]}" stop-color="${q[1]}"${q[2]!=null?` stop-opacity="${q[2]}"`:''}/>`).join('')}</linearGradient>`;
 let o=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}"><defs>`+
 g('fr','x1="0" x2="1"',[[0,dark(fr,.5)],[.025,lite(fr,.55)],[.07,fr],[.5,dark(fr,.2)],[.93,fr],[.975,lite(fr,.45)],[1,dark(fr,.55)]])+
 g('ba','x1="0" y1="0" x2=".85" y2="1"',[[0,lite(c,.24)],[.3,lite(c,.05)],[.62,dark(c,.06)],[1,dark(c,.3)]])+
 g('sh','x1="0" y1="0" x2="1" y2=".35"',[[0,'#fff',0],[.4,'#fff',.05],[.55,'#fff',.3],[.62,'#fff',.08],[1,'#fff',0]])+
 g('pl','x1="0" y1="0" x2="1" y2="1"',[[0,lite(c,.3)],[.5,dark(c,.02)],[1,dark(c,.24)]])+
 g('ri','x1="0" y1="0" x2="1" y2="1"',[[0,'#f4f5f8'],[.35,mix(c,'#8b8f98',.6)],[.7,'#3b3e46'],[1,'#a9adb6']])+
 g('wa','x1="0" y1="0" x2=".4" y2="1"',[[0,dark(BRANDS[m.b].tile[1],.35)],[1,dark(BRANDS[m.b].tile[1],.68)]])+
 `<radialGradient id="le"><stop offset="0" stop-color="#0b0a16"/><stop offset=".36" stop-color="#06070d"/><stop offset=".52" stop-color="#26306b"/><stop offset=".68" stop-color="#141b3c"/><stop offset=".84" stop-color="#2a1d45"/><stop offset="1" stop-color="#040509"/></radialGradient><radialGradient id="fl"><stop offset="0" stop-color="#fffef4"/><stop offset=".6" stop-color="#f5e7bd"/><stop offset="1" stop-color="#b9a878"/></radialGradient><filter id="s3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter><filter id="s9" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter><clipPath id="cl"><rect x="${X+3}" y="${Y+3}" width="${W-6}" height="${H-6}" rx="${R-3}"/></clipPath><clipPath id="cs"><rect x="${X+8}" y="${Y+8}" width="${W-16}" height="${H-16}" rx="${R-8}"/></clipPath></defs>`;
 o+=`<rect x="${X+4}" y="${Y+10}" width="${W-4}" height="${H-2}" rx="${R}" fill="#000" opacity=".42" filter="url(#s9)"/>`;
 if(k==='btn'){const on=!D.includes('scr'),kc=lite(c,.35);o+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${R}" fill="url(#fr)"/><rect x="${X+2.5}" y="${Y+2.5}" width="${W-5}" height="${H-5}" rx="${R-2.5}" fill="url(#ba)"/><rect x="${X+44}" y="${Y+11}" width="30" height="3.4" rx="1.7" fill="#000" opacity=".6"/><rect x="${X+10}" y="${Y+22}" width="${W-20}" height="98" rx="7" fill="#0a0b0e"/><rect x="${X+16}" y="${Y+28}" width="${W-32}" height="84" rx="3" fill="${on?'#b7cf86':'#454f3a'}"/>${on?`<text x="${X+W/2}" y="${Y+80}" font-family="Onest,Arial" font-weight="700" font-size="26" fill="#1e2a12" text-anchor="middle">13:15</text>`:''}<rect x="${X+38}" y="${Y+130}" width="42" height="26" rx="13" fill="${kc}" stroke="#000" stroke-opacity=".3"/><rect x="${X+12}" y="${Y+134}" width="20" height="17" rx="6" fill="#4cae5a"/><rect x="${X+W-32}" y="${Y+134}" width="20" height="17" rx="6" fill="#d0433a"/>`;
  for(let i=0;i<12;i++){const x=X+11+(i%3)*33,y=Y+166+(i/3|0)*31;o+=`<rect x="${x}" y="${y+1.6}" width="29" height="24" rx="7" fill="#000" opacity=".4"/><rect x="${x}" y="${y}" width="29" height="24" rx="7" fill="${kc}"/><rect x="${x+1}" y="${y+1}" width="27" height="10" rx="5" fill="#fff" opacity=".2"/><text x="${x+14.5}" y="${y+17}" font-family="Onest,Arial" font-weight="600" font-size="13" fill="${hx(kc)[0]>140?'#17181c':'#fff'}" text-anchor="middle">${'123456789*0#'[i]}</text>`}
  o+=wearsv(p,r,X,Y,W,H);if(!on)o+=cracks(r,X,Y,W,H,X+W*.6,Y+64,6);return o+'</svg>'}
 if(k!=='fold'&&!(k==='flip'&&side==='back'))o+=`<rect x="${X+W-1}" y="${Y+88}" width="3.6" height="34" rx="1.6" fill="${dark(fr,.3)}"/><rect x="${X+W-1}" y="${Y+138}" width="3.6" height="54" rx="1.6" fill="${dark(fr,.3)}"/>`;
 o+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${R}" fill="url(#fr)"/>`;
 if(side==='back'){
  o+=`<rect x="${X+3}" y="${Y+3}" width="${W-6}" height="${H-6}" rx="${R-3}" fill="url(#ba)"/><rect x="${X+3}" y="${Y+3}" width="${W-6}" height="${H-6}" rx="${R-3}" fill="url(#sh)"/><rect x="${X+3.8}" y="${Y+3.8}" width="${W-7.6}" height="${H-7.6}" rx="${R-4}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>`;
  if(k==='flip')o+=`<rect x="${X+66}" y="${Y+12}" width="${W-80}" height="${H-34}" rx="16" fill="#07080b"/><text x="${X+66+(W-80)/2}" y="${Y+94}" font-family="Onest,Arial" font-weight="600" font-size="34" fill="#fff" text-anchor="middle">13:15</text>`+lens(X+36,Y+40,18)+lens(X+36,Y+86,18)+flash(X+36,Y+120,5)+`<rect x="${X}" y="${Y+H-12}" width="${W}" height="10" rx="5" fill="${dark(fr,.35)}"/>`;
  else if(k==='fold')o+=`<rect x="${X+W/2+5}" y="${Y+9}" width="${W/2-14}" height="${H-18}" rx="12" fill="#07080b"/><text x="${X+W*.75}" y="${Y+86}" font-family="Onest,Arial" font-weight="600" font-size="36" fill="#fff" text-anchor="middle">13:15</text><rect x="${X+W/2-4}" y="${Y}" width="8" height="${H}" fill="url(#fr)"/>`+plate(X+14,Y+14,48,14+41*Math.min(3,m.cam),24)+[0,1,2].slice(0,m.cam).map(i=>lens(X+38,Y+41+i*41,16)).join('')+flash(X+80,Y+38);
  else o+=camsv(m,X,Y,W);
  o+=wearsv(p,r,X,Y,W,H);if(D.includes('back'))o+=cracks(r,X,Y,W,H,X+W*.62,Y+H*.7,8);
 }else{
  o+=`<rect x="${X+2.5}" y="${Y+2.5}" width="${W-5}" height="${H-5}" rx="${R-2.5}" fill="#050608"/>`+wall(m,X+8,Y+8,W-16,H-16,R-8,scr);
  if(k==='fold')o+=`<rect x="${X+W/2-3}" y="${Y+8}" width="6" height="${H-16}" fill="#000" opacity=".22"/>`;
  o+=m.y<2018?`<rect x="${X+W/2-20}" y="${Y+13}" width="40" height="4" rx="2" fill="#000" opacity=".5"/>`:m.b==='apple'?`<rect x="${X+W/2-24}" y="${Y+16}" width="48" height="13" rx="6.5" fill="#000"/>`:`<circle cx="${X+W/2}" cy="${Y+22}" r="5.5" fill="#000"/>`;
  if(D.includes('copy')&&scr&&scr[0]==='r'){let q='';for(let i=0;i<16;i++)q+=`<rect x="${f1(X+18+r()*(W-36))}" y="${f1(Y+40+r()*(H-80))}" width="3" height="3" fill="#fff36b"/>`;o+=q+`<rect x="${X+8}" y="${Y+H-60}" width="${W-16}" height="2.5" fill="#fff36b" opacity=".9"/>`}
  o+=`<path d="M${X+W*.55} ${Y+8}h${W*.3}L${X+W*.4} ${Y+H-8}h${-W*.28}Z" fill="#fff" opacity=".07" clip-path="url(#cs)"/>`;
  if(D.includes('scr'))o+=cracks(r,X,Y,W,H,X+W*.7,Y+H*.28,9);
 }
 return o+'</svg>'}
/* свои фото игрока */
const PHOTO={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('fkimg:'))PHOTO[k.slice(6)]=localStorage.getItem(k)}}catch(e){}
const setPhoto=(id,d)=>{try{if(d){localStorage.setItem('fkimg:'+id,d);PHOTO[id]=d}else{localStorage.removeItem('fkimg:'+id);delete PHOTO[id]}return true}catch(e){if(d){PHOTO[id]=d}return false}};
const PM=26;
/* следы износа поверх фото: тот же контур, что у телефона */
function over(p){const k=PACK[p.m],m=MID[p.m],D=p.def||[],face=['btn','fold','flip'].includes(m.k),cr=D.includes('back')||face&&D.includes('scr');if(!cr&&p.wear>=82)return'';const key=['ov',p.m,cr,p.wear<35?0:p.wear<45?1:p.wear<62?2:3,p.seed%9].join('|');let u=cache.get(key);if(u)return u;
 const s=k[1]/180,X=PM/s,Y=PM/s,W=180,H=k[2]/s,r=rng((p.seed%9+1)*7919+13),sq=/ultra/i.test(m.n)&&m.b==='samsung';u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f1((k[1]+PM*2)/s)} ${f1((k[2]+PM*2)/s)}"><defs><clipPath id="cl"><rect x="${f1(X+2)}" y="${f1(Y+2)}" width="${W-4}" height="${f1(H-4)}" rx="${sq?4:m.k==='btn'?30:18}"/></clipPath></defs>${wearsv(p,r,X,Y,W,H).replace(/<path d="M[\d.]+ [\d.]+q4[^>]*>/,'')}${cr?cracks(r,X,Y,W,H,X+W*.6,Y+H*(face?.3:.68),8):''}</svg>`);cache.set(key,u);return u}
function pic(p,side='back',alt=''){if(side!=='back'||PHOTO[p.m]||!PACK[p.m])return`<img src="${phone(p,side)}" alt="${alt}">`;const o=over(p);return`<span class="pw"><img src="ph/${p.m.replace('+','plus')}.webp" alt="${alt}">${o?`<img src="${o}" alt="">`:''}</span>`}
function phone(p,side='back',scr=null){if(PHOTO[p.m]&&!scr&&side==='back')return PHOTO[p.m];const b=x=>(p.def||[]).includes(x)?1:0,key=[p.m,p.col,side,p.wear<35?0:p.wear<45?1:p.wear<62?2:p.wear<82?3:4,b('scr'),b('back'),b('copy'),b('scr')||b('back')||p.wear<82?p.seed%7:0,scr].join('|');
 let u=cache.get(key);if(!u){u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(phoneSVG({...p,seed:p.seed%7+1},side,scr));cache.set(key,u)}return u}
return{phone,pic,phoneSVG,setPhoto,PHOTO,mix,dark,lite};
})();
