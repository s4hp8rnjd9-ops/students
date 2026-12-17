/* Новогоднее оформление: ветки ели с золотыми шарами по углам, живая гирлянда, снежинки, снег на карточках.
   Включается: на всём сайте — владельцем (таблица site_flags, k='ny'); в своём кабинете — тумблером «Новогодняя тема». */
(function(){
const H=document.documentElement,me=document.currentScript,CAB=me&&me.hasAttribute('data-cab'),CAPS=(me&&me.dataset.caps)||'';
const C=window.STUDENTS_CONFIG||{};const light=()=>H.classList.contains('light');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const NY=window.NY={site:ls('nySite')==='1',me:CAB&&ls('nyMe')==='1',on:false,
  setSite(v){NY.site=!!v;ls('nySite',v?'1':'0');NY.update()},setMe(v){NY.me=!!v;ls('nyMe',v?'1':'0');NY.update()},
  update(){const want=NY.site||(CAB&&NY.me);if(want&&!NY.on)build();else if(!want&&NY.on)destroy()}};
// общий флаг сайта
if(C.url&&C.key)fetch(C.url+'/rest/v1/site_flags?k=eq.ny&select=v',{headers:{apikey:C.key}}).then(r=>r.ok?r.json():null).then(a=>{if(Array.isArray(a))NY.setSite(!!(a[0]&&a[0].v===true))}).catch(()=>{});

let L=null,snowStop=null,ro=null,mo=null,capT=0;
const CSS=`
#ny-layer{position:absolute;left:0;top:0;width:100%;pointer-events:none;z-index:30;overflow:hidden}
#ny-layer canvas{position:absolute;display:block}
.ny-tl{left:-2%;top:-1%}.ny-tr{right:-2%;top:-1%;transform:scaleX(-1)}.ny-bl{left:0;bottom:0}.ny-br{right:0;bottom:0;transform:scaleX(-1)}
.ny-drift{left:0;bottom:0;width:100%}
#ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:29}
.ny-gar{position:absolute;left:0;top:0;width:100%;height:70px}
.ny-gar svg{position:absolute;left:0;top:0;width:100%;height:70px;overflow:visible}
.ny-gar ny-b{display:block;position:absolute;padding:0;border:0;width:9px;height:14px;margin:-2px 0 0 -4.5px;border-radius:45% 45% 50% 50%/40% 40% 60% 60%;transform:rotate(var(--r,0deg));transform-origin:50% 0;
  background:radial-gradient(circle at 45% 60%,#fffdf0 0,#ffe7a3 30%,#f2b84b 65%,#9a6418 100%);animation:nyB 2.4s ease-in-out infinite}
.ny-gar ny-b:before{content:"";position:absolute;left:2px;top:-4px;width:5px;height:5px;border-radius:1.5px;background:linear-gradient(#3a3226,#6d5d3e)}
.ny-gar ny-b:after{content:"";position:absolute;left:50%;top:60%;width:60px;height:60px;margin:-30px;border-radius:50%;background:radial-gradient(circle,rgba(255,206,110,.55),rgba(255,190,80,.16) 35%,transparent 68%);opacity:var(--g,1)}
.ny-gar ny-b.nyb{animation-delay:-1.2s}
.ny-gar.chase i{animation:nyB 1.8s ease-in-out infinite;animation-delay:calc(var(--k) * -.16s)}
@keyframes nyB{0%,100%{filter:brightness(1.15);--g:1;opacity:1}50%{filter:brightness(.42) saturate(.7);--g:0;opacity:.75}}
@property --g{syntax:'<number>';inherits:true;initial-value:1}
html.light .ny-gar path{stroke:#5d5443}
html.light .ny-gar ny-b:after{background:radial-gradient(circle,rgba(240,170,50,.45),rgba(240,170,50,.12) 35%,transparent 68%)}
.ny-cap{position:absolute;left:-5px;right:-5px;top:-9px;height:40px;pointer-events:none;z-index:3}
.ny-cap svg{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;opacity:1!important;transform:none!important;margin:0!important;overflow:visible}
html.light .ny-cap{filter:drop-shadow(0 1px 1.5px rgba(70,100,140,.35))}
.ny-capped{overflow:visible!important}
#add .ny-cap svg{filter:none!important}#add.ny-capped::after{display:none!important}.ny-cap{filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
@media (max-width:700px){.ny-cap .ic2{display:none}}
@media (prefers-reduced-motion:reduce){.ny-gar ny-b{animation:none!important}}
`;

/* ---------- ель с шарами ---------- */
function rnd(seed){let s=seed;return()=>(s=(s*9301+49297)%233280)/233280}
function corner(cv,S,bottom,seed){const d=Math.min(2,devicePixelRatio||1);cv.width=cv.height=Math.round(S*d);cv.style.width=cv.style.height=S+'px';
  const x=cv.getContext('2d');x.scale(d,d);const r=rnd(seed),k=S/260;
  const G=['#0f2416','#15301c','#1c3d24','#24492c','#2f5a36'];
  const tips=[];const hangs=[];
  function br(x0,y0,a,len,w,dep){const bend=(r()-.5)*.35,N=Math.max(6,Math.round(len/3.2));let px=x0,py=y0;const pts=[];
    for(let i=0;i<=N;i++){const t=i/N,aa=a+bend*t;px=x0+Math.cos(a)*len*t+Math.cos(aa+1.57)*bend*len*t*t*.25;py=y0+Math.sin(a)*len*t+Math.sin(aa+1.57)*bend*len*t*t*.25;pts.push([px,py,aa,t])}
    x.strokeStyle='#3a2a1a';x.lineWidth=w;x.lineCap='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
    // хвоя
    const bucket=G.map(()=>new Path2D()),snowP=new Path2D();
    pts.forEach(([px,py,aa,t])=>{const nl=(17-t*7)*k*(dep>1?1:.82);for(const sd of [-1,1])for(let j=0;j<3;j++){const an=aa+sd*(.75+r()*.45)-.0,l=nl*(.7+r()*.5),ex=px+Math.cos(an)*l,ey=py+Math.sin(an)*l;
      const bi=Math.min(G.length-1,Math.floor(r()*G.length*.6+t*G.length*.5));bucket[bi].moveTo(px,py);bucket[bi].lineTo(ex,ey);
      const up=bottom?ey>py:ey<py;if(!up&&r()<.11){snowP.moveTo(px+(ex-px)*.7,py+(ey-py)*.7);snowP.lineTo(ex,ey)}}});
    x.lineWidth=1.25*k+.35;bucket.forEach((p,i)=>{x.strokeStyle=G[i];x.stroke(p)});
    x.strokeStyle='rgba(232,241,250,.7)';x.lineWidth=1.1*k+.3;x.stroke(snowP);
    // снег сверху на ветке
    pts.forEach(([px,py,aa,t],i)=>{if(i%5||t<.1||r()<.35)return;const R=(4.5-t*2.5)*k*(dep>1?1:.7)*(.6+r()*.6);const oy=bottom?-R*.5:-R*.35;
      const g=x.createRadialGradient(px-R*.2,py+oy-R*.3,R*.1,px,py+oy,R*1.1);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#e9f1f9');g.addColorStop(1,'rgba(200,218,236,0)');x.fillStyle=g;x.beginPath();x.ellipse(px,py+oy,R*1.4,R*.75,aa,0,6.29);x.fill()});
    const tp=pts[N];tips.push(tp);
    if(dep>1){const n=2+Math.floor(r()*2);for(let i=0;i<n;i++){const p=pts[Math.floor(N*(.3+.5*(i+r()*.5)/n))];const sd=i%2?1:-1;br(p[0],p[1],p[2]+sd*(.55+r()*.3),len*(.38+r()*.18),w*.6,dep-1);if(r()<.6)hangs.push(p)}}
    else if(r()<.5)hangs.push(pts[Math.floor(N*.6)])}
  // ветки из угла
  const cy0=bottom?S:0,base=bottom?-1:1;
  const angs=bottom?[-.15,-.45,-.8,-1.15,-1.4]:[.12,.42,.75,1.08,1.38];
  angs.forEach((a,i)=>br(-6*k,cy0+base*(-6*k),a+(r()-.5)*.1,(150+r()*70)*k*(i===2?1.1:1),3.2*k,2));
  // огоньки на ветках
  for(let i=0;i<9;i++){const px=(30+r()*170)*k,py=bottom?S-(20+r()*170)*k:(20+r()*170)*k;if(Math.hypot(px,bottom?S-py:py)>210*k)continue;
    const g=x.createRadialGradient(px,py,0,px,py,9*k);g.addColorStop(0,'rgba(255,246,210,1)');g.addColorStop(.25,'rgba(255,205,110,.8)');g.addColorStop(1,'rgba(255,190,80,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,9*k,0,6.29);x.fill()}
  // шары
  const used=[];const nb=bottom?2:2+Math.floor(r()*2);let made=0;
  for(const h of hangs.sort(()=>r()-.5)){if(made>=nb)break;const [hx,hy]=h;if(hx<40*k||hy<(bottom?60*k:15*k))continue;if(used.some(u=>Math.hypot(u[0]-hx,u[1]-hy)<55*k))continue;
    const R=(12+r()*7)*k,str=bottom?8*k:(14+r()*26)*k,bx=hx,by=hy+str+R;if(by+R>S-2||bx+R>S-2)continue;used.push([hx,hy]);made++;
    x.strokeStyle='rgba(214,178,103,.8)';x.lineWidth=.9;x.beginPath();x.moveTo(hx,hy);x.lineTo(bx,by-R);x.stroke();
    ball(x,bx,by,R,r()<.4)}
  function ball(x,cx,cy,R,drop){x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=6*k;x.shadowOffsetY=2*k;
    const g=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.05,cx,cy,R*1.05);g.addColorStop(0,'#fffbe6');g.addColorStop(.18,'#f6dd96');g.addColorStop(.55,'#d6a64a');g.addColorStop(.85,'#8a5d1a');g.addColorStop(1,'#4d3108');
    x.fillStyle=g;x.beginPath();if(drop){x.moveTo(cx,cy-R*1.25);x.bezierCurveTo(cx+R*.9,cy-R*.6,cx+R,cy+R*.6,cx,cy+R);x.bezierCurveTo(cx-R,cy+R*.6,cx-R*.9,cy-R*.6,cx,cy-R*1.25)}else x.arc(cx,cy,R,0,6.29);x.fill();x.restore();
    // узор
    x.save();x.beginPath();if(drop){x.ellipse(cx,cy,R*.9,R*1.1,0,0,6.29)}else x.arc(cx,cy,R,0,6.29);x.clip();
    x.strokeStyle='rgba(255,240,200,.55)';x.lineWidth=.9*k;for(const o of drop?[-.35,0,.35]:[-.15,.15]){x.beginPath();x.ellipse(cx,cy+o*R*1.6,R*1.05,R*.22,0,0,3.14);x.stroke()}
    x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(cx-R*.38,cy-R*.42,R*.22,R*.13,-.6,0,6.29);x.fill();x.restore();
    const cg=x.createLinearGradient(cx-R*.3,0,cx+R*.3,0);cg.addColorStop(0,'#7a5a22');cg.addColorStop(.5,'#f0d595');cg.addColorStop(1,'#7a5a22');x.fillStyle=cg;
    const ct=drop?cy-R*1.25:cy-R;x.fillRect(cx-R*.28,ct-R*.28,R*.56,R*.32)}
}
/* сугроб снизу */
function drift(cv,W){const d=Math.min(2,devicePixelRatio||1),Hh=56;cv.width=Math.round(W*d);cv.height=Hh*d;cv.style.width=W+'px';cv.style.height=Hh+'px';const x=cv.getContext('2d');x.scale(d,d);const r=rnd(7);
  x.beginPath();x.moveTo(0,Hh);let px=0;x.lineTo(0,30);while(px<W){const nx=Math.min(W,px+80+r()*140);x.quadraticCurveTo((px+nx)/2,14+r()*22,nx,24+r()*16);px=nx}x.lineTo(W,Hh);x.closePath();
  const g=x.createLinearGradient(0,10,0,Hh);g.addColorStop(0,light()?'#ffffff':'#f4f8fc');g.addColorStop(1,light()?'#dfe8f2':'#b9c9da');x.fillStyle=g;x.shadowColor=light()?'rgba(80,110,150,.35)':'rgba(200,225,255,.25)';x.shadowBlur=10;x.fill();
  x.shadowBlur=0;for(let i=0;i<W/6;i++){x.fillStyle=`rgba(255,255,255,${.4+r()*.6})`;x.fillRect(r()*W,30+r()*24,1,1)}}

/* снежная шапка на карточке */
function capSVG(W,seed){const r=rnd(seed),h=14;let d='M0 '+(h+1)+' C -3 '+(h-8)+', 5 3, 14 3';let x=14;
  while(x<W-16){const nx=Math.min(W-16,x+18+r()*34);d+=' S '+((x+nx)/2).toFixed(1)+' '+(-1+r()*3).toFixed(1)+', '+nx.toFixed(1)+' '+(2+r()*4).toFixed(1);x=nx}
  d+=' C '+(W-4)+' 3, '+(W+3)+' '+(h-8)+', '+W+' '+(h+1)+' Q '+(W*.5)+' '+(h+4)+' 0 '+(h+1)+'Z';
  let ice='';const n=Math.max(1,Math.round(W/170));for(let i=0;i<n;i++){const cx=(i+.3+r()*.5)*W/n,hh=7+r()*13,w=2+r()*2.5;
    ice+=`<path d="M${(cx-w).toFixed(1)} ${h} Q${(cx-w*.3).toFixed(1)} ${(h+hh*.5).toFixed(1)} ${cx.toFixed(1)} ${(h+hh).toFixed(1)} Q${(cx+w*.3).toFixed(1)} ${(h+hh*.5).toFixed(1)} ${(cx+w).toFixed(1)} ${h}Z" fill="url(#nyi${seed})"/>`;
    if(r()<.5){const c2=cx+8+r()*10,h2=4+r()*6;ice+=`<path d="M${c2-1.6} ${h} Q${c2} ${h+h2} ${c2} ${h+h2} Q${c2} ${h+h2} ${c2+1.6} ${h}Z" fill="url(#nyi${seed})"/>`}}
  let fr='';const nf=W>260?2:1;for(let i=0;i<nf;i++){const fx=(i?.78:.18+r()*.1)*W,fy=6,s=.8+r()*.5;
    fr+=`<g class="ic2" transform="translate(${fx.toFixed(1)} ${fy}) scale(${s.toFixed(2)})" stroke="#eaf4ff" stroke-width=".9" stroke-linecap="round" opacity=".9"><path d="M0 0V-14M0-5l-4-4M0-5l4-4M0-10l-3-3M0-10l3-3M0 0l-10-6M-5-3l-1-5M-5-3l-5 0M0 0l10-6M5-3l1-5M5-3l5 0"/></g>`}
  let sp='';for(let i=0;i<W/40;i++)sp+=`<circle cx="${(r()*W).toFixed(1)}" cy="${(4+r()*8).toFixed(1)}" r="${(.5+r()*.6).toFixed(2)}" fill="#fff"/>`;
  return `<svg viewBox="0 0 ${W} 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="nyc${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#eef4fa"/><stop offset="1" stop-color="#c9d9ea"/></linearGradient><linearGradient id="nyi${seed}" x1="0" x2="1"><stop offset="0" stop-color="#dcefff" stop-opacity=".55"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#9cc3e6" stop-opacity=".6"/></linearGradient></defs>${fr}${ice}<path d="${d}" fill="url(#nyc${seed})"/>${sp}</svg>`}
function caps(){if(!CAPS)return;document.querySelectorAll(CAPS).forEach((el,i)=>{if(el.querySelector(':scope>.ny-cap'))return;const W=Math.round(el.offsetWidth);if(W<40)return;
  if(getComputedStyle(el).position==='static')el.style.position='relative';el.classList.add('ny-capped');const c=document.createElement('span');c.className='ny-cap';c.innerHTML=capSVG(W+10,11+i*7);el.prepend(c)})}

/* гирлянда */
function garland(){const g=document.createElement('div');g.className='ny-gar';const W=innerWidth,seg=Math.max(4,Math.round(W/230)),per=Math.max(5,Math.round(W/seg/42));let d='',bulbs='',k=0;
  for(let s=0;s<seg;s++){const x0=s*W/seg,x1=(s+1)*W/seg,sag=26+((s*37)%9);d+=`M${x0} 2 Q${(x0+x1)/2} ${sag*2} ${x1} 2 `;
    for(let j=1;j<per;j++){const t=j/per,xx=(1-t)*(1-t)*x0+2*(1-t)*t*((x0+x1)/2)+t*t*x1,yy=(1-t)*(1-t)*2+2*(1-t)*t*sag*2+t*t*2,ang=Math.atan2(2*(1-t)*(sag*2-2)+2*t*(2-sag*2),2*(1-t)*((x1-x0)/2)+2*t*((x1-x0)/2));
      bulbs+=`<ny-b class="${k%2?'nyb':'nya'}" style="left:${(xx/W*100).toFixed(3)}%;top:${yy.toFixed(1)}px;--k:${k};--r:${(ang*57.3*.6).toFixed(1)}deg"></ny-b>`;k++}}
  g.innerHTML=`<svg viewBox="0 0 ${W} 70" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#2a2418" stroke-width="1.6"/><path d="${d}" fill="none" stroke="rgba(214,178,103,.35)" stroke-width=".6"/></svg>`+bulbs;
  if(!RM){let m=0;g._t=setInterval(()=>{m^=1;g.classList.toggle('chase',!!m)},9000)}return g}

/* снежинки разного размера */
function snow(){const c=document.createElement('canvas');c.id='ny-snow';document.body.appendChild(c);const x=c.getContext('2d');const d=Math.min(2,devicePixelRatio||1);let W,Hh,F=[],raf=0,spr={};
  function sprite(R,col){const k=R+'|'+col;if(spr[k])return spr[k];const s=document.createElement('canvas'),z=Math.ceil(R*2+4);s.width=s.height=z;const q=s.getContext('2d');q.translate(z/2,z/2);q.strokeStyle=col;q.lineCap='round';q.lineWidth=Math.max(.9,R*.13);
    q.shadowColor=col;q.shadowBlur=R>6?2:0;q.beginPath();for(let i=0;i<6;i++){q.moveTo(0,0);q.lineTo(0,-R);q.moveTo(0,-R*.55);q.lineTo(R*.28,-R*.8);q.moveTo(0,-R*.55);q.lineTo(-R*.28,-R*.8);if(R>5){q.moveTo(0,-R*.3);q.lineTo(R*.18,-R*.45);q.moveTo(0,-R*.3);q.lineTo(-R*.18,-R*.45)}q.rotate(Math.PI/3)}q.stroke();return spr[k]=s}
  function rs(){W=c.width=Math.round(innerWidth*d);Hh=c.height=Math.round(innerHeight*d);const n=Math.round(Math.min(120,Math.max(40,innerWidth*innerHeight/14000)));
    while(F.length<n){const u=Math.random();F.push({x:Math.random(),y:Math.random(),t:u<.5?0:u<.85?1:2,R:u<.5?1+Math.random()*1.4:u<.85?3+Math.random()*3.5:7+Math.random()*6,a:Math.random()*6.28,va:(Math.random()-.5)*.012,w:Math.random()*6.28,al:.45+Math.random()*.5})}F.length=n}
  rs();addEventListener('resize',rs);
  function frame(){x.clearRect(0,0,W,Hh);const Lg=light(),col=Lg?'rgb(120,150,185)':'rgb(244,249,255)';
    for(const f of F){if(!RM){const sp=f.t===0?.25:f.t===1?.38:.55;f.y+=sp*(1+f.R*.03)/innerHeight;f.w+=.01;f.a+=f.va;if(f.y>1.04){f.y=-.04;f.x=Math.random()}}
      const px=(f.x+Math.sin(f.w)*.01*(1+f.t))*W,py=f.y*Hh,R=f.R*d,al=f.t===2?f.al*.7:f.al;x.globalAlpha=Lg?al*.9:al;
      if(f.t===0){x.fillStyle=col;x.beginPath();x.arc(px,py,R,0,6.29);x.fill()}else{const s=sprite(Math.round(R),col);x.save();x.translate(px,py);x.rotate(f.a);x.drawImage(s,-s.width/2,-s.height/2);x.restore()}}
    x.globalAlpha=1;if(!RM)raf=requestAnimationFrame(frame)}
  frame();return()=>{cancelAnimationFrame(raf);removeEventListener('resize',rs);c.remove()}}

function size(){if(!L)return;const h=Math.max(document.body.offsetHeight,innerHeight);if(Math.abs(L.offsetHeight-h)>2)L.style.height=h+'px'}
function draw(){if(!L)return;const S=Math.round(Math.max(110,Math.min(230,innerWidth*.15)));L.querySelectorAll('canvas[data-c]').forEach(cv=>{const t=cv.dataset.c;corner(cv,S,t[0]==='b',t==='tl'?3:t==='tr'?17:t==='bl'?29:41)});drift(L.querySelector('.ny-drift'),innerWidth);
  const og=L.querySelector('.ny-gar');if(og){clearInterval(og._t);og.replaceWith(garland())}}
function build(){NY.on=true;H.classList.add('ny');if(!document.getElementById('ny-css')){const s=document.createElement('style');s.id='ny-css';s.textContent=CSS;document.head.appendChild(s)}
  const go=()=>{if(!NY.on||L)return;L=document.createElement('div');L.id='ny-layer';L.setAttribute('aria-hidden','true');
    L.innerHTML='<canvas data-c="tl" class="ny-tl"></canvas><canvas data-c="tr" class="ny-tr"></canvas><canvas data-c="bl" class="ny-bl"></canvas><canvas data-c="br" class="ny-br"></canvas><canvas class="ny-drift"></canvas>';
    L.appendChild(garland());document.body.appendChild(L);draw();size();snowStop=snow();caps();
    ro=new ResizeObserver(size);ro.observe(document.body);let rt;addEventListener('resize',onRs);function onRs(){clearTimeout(rt);rt=setTimeout(()=>{draw();size()},200)}NY._rs=onRs;
    mo=new MutationObserver(()=>{clearTimeout(capT);capT=setTimeout(()=>{caps();size()},150)});mo.observe(document.body,{childList:true,subtree:true});
    NY._th=new MutationObserver(()=>draw());NY._th.observe(H,{attributes:true,attributeFilter:['class']})};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go)}
function destroy(){NY.on=false;H.classList.remove('ny');if(L){const g=L.querySelector('.ny-gar');g&&clearInterval(g._t);L.remove();L=null}snowStop&&snowStop();snowStop=null;ro&&ro.disconnect();mo&&mo.disconnect();NY._th&&NY._th.disconnect();NY._rs&&removeEventListener('resize',NY._rs);
  document.querySelectorAll('.ny-cap').forEach(c=>c.remove());document.querySelectorAll('.ny-capped').forEach(e=>e.classList.remove('ny-capped'))}
NY.update();
})();
