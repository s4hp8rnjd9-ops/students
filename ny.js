/* Новогоднее оформление: ветки ели по углам, живая гирлянда, снежинки, снег на карточках и кнопке.
   Картинки — в папке ny/. Включается: на всём сайте — владельцем (таблица site_flags, k='ny');
   в своём кабинете — тумблером «Новогодняя тема». */
(function(){
const H=document.documentElement,me=document.currentScript,CAB=me&&me.hasAttribute('data-cab'),CAPS=(me&&me.dataset.caps)||'';const FRONT=(me&&me.dataset.front)||'';const SNOWIN=(me&&me.dataset.snowin)||'';const BEHIND=(me&&me.dataset.behind)||'',COUNT=(me&&me.dataset.count)||'',GMOB=(me&&me.dataset.gnomeMob)||'';const GNOME=me&&me.hasAttribute('data-gnome'),GAT=(me&&me.dataset.gnome)||'';
const BASE=new URL('ny/',me&&me.src?me.src:location.href).href,IMG=n=>BASE+n+'.webp';
const C=window.STUDENTS_CONFIG||{};const light=()=>H.classList.contains('light');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const season=(d=new Date())=>{const m=d.getMonth(),q=d.getDate();return (m===11&&q>=15)||(m===0&&q<=15)};
const NY=window.NY={site:ls('nySite')==='1',auto:ls('nyAuto')==='1',me:CAB&&ls('nyMe')==='1',on:false,season,
  setAuto(v){NY.auto=!!v;ls('nyAuto',v?'1':'0');NY.update()},
  setSite(v){NY.site=!!v;ls('nySite',v?'1':'0');NY.update()},setMe(v){NY.me=!!v;ls('nyMe',v?'1':'0');NY.update()},
  update(){const want=NY.site||(NY.auto&&season())||(CAB&&NY.me);if(want&&!NY.on)build();else if(!want&&NY.on)destroy()}};
// общий флаг сайта
if(C.url&&C.key)fetch(C.url+'/rest/v1/site_flags?k=in.(ny,ny_auto)&select=k,v',{headers:{apikey:C.key}}).then(r=>r.ok?r.json():null).then(a=>{if(!Array.isArray(a))return;const g=k=>a.some(x=>x.k===k&&x.v===true);NY.auto=g('ny_auto');ls('nyAuto',NY.auto?'1':'0');NY.setSite(g('ny'))}).catch(()=>{});

let L=null,snowStop=null,ro=null,mo=null,capT=0;
const CSS=`
#ny-layer{position:absolute;left:0;top:0;width:100%;pointer-events:none;z-index:30;overflow:hidden}
html.ny tbody tr:hover .av{animation:nySw 2.2s ease-in-out infinite;transform-origin:50% -11px}
@keyframes nySw{0%,100%{transform:rotate(0)}25%{transform:rotate(9deg)}75%{transform:rotate(-9deg)}}
html.ny .stl:not(select)::before{width:11px;height:11px;border-radius:0;box-shadow:none;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cg stroke='%23000' stroke-width='1.4' stroke-linecap='round'%3E%3Cpath d='M6 .8v10.4M1.5 3.4l9 5.2M1.5 8.6l9-5.2M4.6 1.6 6 2.8l1.4-1.2M4.6 10.4 6 9.2l1.4 1.2'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cg stroke='%23000' stroke-width='1.4' stroke-linecap='round'%3E%3Cpath d='M6 .8v10.4M1.5 3.4l9 5.2M1.5 8.6l9-5.2M4.6 1.6 6 2.8l1.4-1.2M4.6 10.4 6 9.2l1.4 1.2'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat}
html.ny .paid::before{content:"";display:inline-block;width:13px;height:13px;margin-right:5px;vertical-align:-1px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill-rule='evenodd' d='M4 11h24v6H4zM6 18h20v11H6zM14.8 11h2.4v6h-2.4zM14.8 18h2.4v11h-2.4z'/%3E%3Cpath d='M16 10.6c-3 0-7.4-1.4-7.4-4.3 0-2.1 2.7-2.8 4.5-1.1 1.4 1.3 2.9 3.7 2.9 5.4zm0 0c3 0 7.4-1.4 7.4-4.3 0-2.1-2.7-2.8-4.5-1.1-1.4 1.3-2.9 3.7-2.9 5.4z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill-rule='evenodd' d='M4 11h24v6H4zM6 18h20v11H6zM14.8 11h2.4v6h-2.4zM14.8 18h2.4v11h-2.4z'/%3E%3Cpath d='M16 10.6c-3 0-7.4-1.4-7.4-4.3 0-2.1 2.7-2.8 4.5-1.1 1.4 1.3 2.9 3.7 2.9 5.4zm0 0c3 0 7.4-1.4 7.4-4.3 0-2.1-2.7-2.8-4.5-1.1-1.4 1.3-2.9 3.7-2.9 5.4z'/%3E%3C/svg%3E") center/contain no-repeat}
html.ny #tmsg::before{content:"❄";color:#7da3cf;margin-right:8px;font-size:1.1em}
.ny-cnt{display:inline-flex!important;align-items:center;gap:7px;margin:8px 0 0!important;padding:4px 12px;border-radius:999px;font:600 12.5px/1.3 system-ui,sans-serif!important;color:#f2d898!important;background:rgba(217,180,106,.1);border:1px solid rgba(217,180,106,.3)}
html.light .ny-cnt{color:#8a6a2e!important;background:rgba(138,106,46,.08);border-color:rgba(138,106,46,.3)}
@media (prefers-reduced-motion:reduce){html.ny tbody tr:hover .av{animation:none}}
#ny-top{position:absolute;left:0;top:0;width:100%;height:0;overflow:visible;pointer-events:none;z-index:4}
#ny-layer img,#ny-top img{position:absolute;display:block;height:auto;max-width:none;user-select:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.ny-tl{left:-10px;top:-8px;width:var(--nys)}.ny-tr{right:-10px;top:-8px;width:var(--nys)}
.ny-bl{left:-8px;bottom:calc(100vw * 260 / 3840 * .1);width:calc(var(--nys) * 1.15)}.ny-br{right:-8px;bottom:calc(100vw * 260 / 3840 * .1);width:calc(var(--nys) * 1.15)}
html.ny .av{position:relative;overflow:visible!important}html.ny:not(.light) .av{background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.75) 0,rgba(255,255,255,.18) 18%,rgba(255,255,255,0) 34%),radial-gradient(circle at 70% 80%,rgba(0,0,0,0) 45%,rgba(0,0,0,.22) 100%),var(--pri)!important}html.ny.light .av{background-image:radial-gradient(circle at 32% 26%,rgba(255,255,255,.75) 0,rgba(255,255,255,.18) 18%,rgba(255,255,255,0) 34%),radial-gradient(circle at 70% 80%,rgba(0,0,0,0) 45%,rgba(0,0,0,.22) 100%)!important}
html.ny .av::before{content:"";position:absolute;left:50%;top:-5px;width:12px;height:7px;margin-left:-6px;border-radius:2px 2px 1px 1px;background:linear-gradient(90deg,#8a6a2c,#f3dc9a 45%,#a8833a);box-shadow:inset 0 -1px 0 rgba(0,0,0,.3);z-index:1}
html.ny .av::after{content:"";position:absolute;left:50%;top:-11px;width:7px;height:7px;margin-left:-4.5px;border:1.5px solid #d6b56a;border-radius:50%;box-sizing:content-box}
html.ny .av.big::before{width:16px;height:9px;margin-left:-8px;top:-7px}html.ny .av.big::after{top:-15px;width:9px;height:9px;margin-left:-5.5px}
#ny-layer .ny-gn,.ny-gn{position:absolute;pointer-events:none;z-index:5;left:calc(var(--nys) * 1.05);bottom:calc(100vw * 195 / 2880 * .42);width:clamp(170px,19vw,260px);aspect-ratio:260/130}#ny-layer .ny-gn.at,.ny-gn.at{bottom:auto}
#ny-layer .ny-gn svg,.ny-gn svg{display:block;width:100%;height:100%;overflow:visible;transform:scaleX(-1)}
@media (max-width:700px){#ny-layer .ny-gn:not(.at){left:auto;right:4%}}
#ny-layer .ny-drift{position:absolute;left:0;right:0;bottom:0;aspect-ratio:3840/260;background:url(${IMG('drift')}) 0 100%/100% 100% no-repeat}
#ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:29}
body>#ny-snow{z-index:-1}
html.ny body{padding-bottom:calc(var(--nys) * 1.15 * 235 / 382 + 100vw * 260 / 3840 * .1)!important}
.ny-gar{position:absolute;left:0;top:0;width:100%;height:90px}
.ny-gar svg{position:absolute;left:0;top:0;width:100%;height:90px;overflow:visible}
.ny-gar ny-b{display:block;position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;padding:0;border:0;
  background:radial-gradient(circle at 45% 40%,#fffef6 0,#fff1c4 35%,#ffc25a 75%,#c98a24 100%);box-shadow:0 0 6px 2px rgba(255,200,95,.9),0 0 18px 6px rgba(255,180,70,.35);animation:nyB 5s ease-in-out infinite}
.ny-gar ny-b.nyb{animation-delay:-2.5s}
.ny-gar.chase ny-b{animation:nyB 4.5s ease-in-out infinite;animation-delay:calc(var(--k) * -.35s)}
@keyframes nyB{0%,30%,100%{opacity:1;transform:scale(1)}55%,70%{opacity:.3;transform:scale(.82)}}
html.light .ny-gar path{stroke:#8a6a2e}
ny-cap.ny-cap{box-shadow:none!important;background:none!important;outline:0!important;transform:none;position:absolute!important;display:block!important;margin:0!important;padding:0!important;bottom:auto!important;pointer-events:none;z-index:3;box-sizing:border-box;border-style:solid;color:transparent}
ny-cap.ny-cap.card{--s:.29;z-index:auto;left:calc(-20px * var(--s));right:calc(-20px * var(--s));top:calc(-140px * var(--s) + 8px);height:calc(520px * var(--s));border:0;background:url(${IMG('card')}) right 0 top 0/auto 100% no-repeat,url(${IMG('card')}) left 0 top 0/auto 100% no-repeat!important}) 0 0/100% 100% no-repeat!important}) 0 122 0 70 fill / 0 68px 0 38px round}
ny-cap.ny-cap.card.flip{transform:scaleX(-1)}
ny-cap.ny-cap.btn{z-index:0;border:0;background:url(${IMG('btn')}) 0 0/100% 100% no-repeat!important}) 0 40 fill / 0 18px round}
html.ny .ny-capped,html.ny button.kpi.ny-capped{overflow:visible!important}
#add ny-cap.ny-cap{filter:none!important}#add.ny-capped::after{display:none!important}
html.light ny-cap.ny-cap{filter:none}
@media (max-width:700px){ny-cap.ny-cap.card{--s:.26}}
@media (prefers-reduced-motion:reduce){.ny-gar ny-b{animation:none!important}}
`;

/* снег на карточках и кнопке */
function caps(){if(!CAPS)return;let n=0;document.querySelectorAll(CAPS).forEach(el=>{if(el.offsetWidth<40)return;
  const btn=el.matches('button,#add,.ny-btn')&&!el.matches('.kpi');
  if(btn){// снег за кнопкой: отдельный слой позади неё, выглядывает из-за верхнего края
    let c=el._nyCap;const par=el.parentElement;if(!c||!c.isConnected){if(getComputedStyle(par).position==='static')par.style.position='relative';
      if(getComputedStyle(el).position==='static')el.style.position='relative';el.style.zIndex='1';el.classList.add('ny-capped');
      c=document.createElement('ny-cap');c.className='ny-cap btn';c.setAttribute('aria-hidden','true');par.insertBefore(c,el);el._nyCap=c}
    const k=el.offsetWidth/1280;c.style.left=(el.offsetLeft-20*k)+'px';c.style.width=(1320*k)+'px';c.style.height=(300*k)+'px';c.style.top=(el.offsetTop-200*k+3)+'px';c.style.right='auto';return}
  if(el.querySelector(':scope>ny-cap.ny-cap'))return;
  if(getComputedStyle(el).position==='static')el.style.position='relative';el.classList.add('ny-capped');el.style.setProperty('overflow','visible','important');const c=document.createElement('ny-cap');
  c.className='ny-cap card'+(n++%2?' flip':'');c.setAttribute('aria-hidden','true');el.prepend(c)})}

/* гирлянда: тёплые огоньки на золотом проводе, мигают через одну, иногда — бегущей волной */
function garland(){const g=document.createElement('div');g.className='ny-gar';const W=innerWidth;let sd=7;const r=()=>(sd=(sd*9301+49297)%233280)/233280;
  // точки крепления на разной высоте и на разном расстоянии, провисание разное и чуть несимметричное
  const pts=[[-20,2]];let x=-20;while(x<W+20){x+=Math.min(W*.4,170+r()*190);pts.push([x,r()*12])}
  let d='',bulbs='',k=0;
  for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],len=x1-x0,sag=Math.max(y0,y1)+len*(.13+r()*.12),cx=x0+len*(.38+r()*.24);
    d+=`M${x0.toFixed(1)} ${y0.toFixed(1)} Q${cx.toFixed(1)} ${(sag*2-(y0+y1)/2).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} `;
    const cy=sag*2-(y0+y1)/2,n=Math.max(3,Math.round(len/36));
    for(let j=1;j<n;j++){const t=(j+(r()-.5)*.35)/n,xx=(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1,yy=(1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1;if(xx<0||xx>W)continue;
      bulbs+=`<ny-b class="${k%2?'nyb':'nya'}" style="left:${(xx/W*100).toFixed(3)}%;top:${(yy+3).toFixed(1)}px;--k:${k}"></ny-b>`;k++}}
  g.innerHTML=`<svg viewBox="0 0 ${W} 90" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#a07a35" stroke-width="1.3" stroke-opacity=".85"/></svg>`+bulbs;
  if(!RM){let m=0;g._t=setInterval(()=>{m^=1;g.classList.toggle('chase',!!m)},24000)}return g}

/* снежинки разного размера + золотые искорки */
function snow(){const c=document.createElement('canvas');c.id='ny-snow';(SNOWIN&&document.querySelector(SNOWIN)||document.body).appendChild(c);const x=c.getContext('2d');const d=Math.min(2,devicePixelRatio||1);let W,Hh,F=[],raf=0;
  const im={};for(const n of ['f1','f2','star']){const i=new Image();i.src=IMG(n);im[n]=i}
  const spr={};function drawn(R,col){const k=R+col;if(spr[k])return spr[k];const s=document.createElement('canvas'),z=Math.ceil(R*2+4);s.width=s.height=z;const q=s.getContext('2d');q.translate(z/2,z/2);q.strokeStyle=col;q.lineCap='round';q.lineWidth=Math.max(.9,R*.13);
    q.beginPath();for(let i=0;i<6;i++){q.moveTo(0,0);q.lineTo(0,-R);q.moveTo(0,-R*.55);q.lineTo(R*.28,-R*.8);q.moveTo(0,-R*.55);q.lineTo(-R*.28,-R*.8);q.rotate(Math.PI/3)}q.stroke();return spr[k]=s}
  function rs(){W=c.width=Math.round(innerWidth*d);Hh=c.height=Math.round(innerHeight*d);const n=Math.round(Math.min(110,Math.max(36,innerWidth*innerHeight/15000)));
    while(F.length<n){const u=Math.random();F.push({x:Math.random(),y:Math.random(),t:u<.5?0:u<.8?1:u<.92?2:3,R:u<.5?1+Math.random()*1.3:u<.8?5+Math.random()*4:u<.92?10+Math.random()*9:6+Math.random()*6,a:Math.random()*6.28,va:(Math.random()-.5)*.01,w:Math.random()*6.28,al:.5+Math.random()*.5,ph:Math.random()*6.28,img:Math.random()<.5?'f1':'f2'})}F.length=n}
  rs();addEventListener('resize',rs);let T=0;
  function frame(){if(document.hidden){raf=0;return}T+=.016;x.clearRect(0,0,W,Hh);const Lg=light();
    for(const f of F){if(!RM&&f.t!==3){const sp=f.t===0?.22:f.t===1?.34:.5;f.y+=sp*(1+f.R*.02)/innerHeight;f.w+=.01;f.a+=f.va;if(f.y>1.05){f.y=-.05;f.x=Math.random()}}
      const px=(f.x+Math.sin(f.w)*.01*(1+f.t))*W,py=f.y*Hh,R=f.R*d;
      if(f.t===0){x.globalAlpha=f.al*(Lg?.8:.85);x.fillStyle=Lg?'rgb(130,160,195)':'#fff';x.beginPath();x.arc(px,py,R,0,6.29);x.fill();continue}
      if(f.t===3){const s=im.star;if(!s.complete||!s.naturalWidth)continue;x.globalAlpha=Math.max(0,Math.sin(T*1.3+f.ph))**3*(Lg?.8:.9);const z=R*3.2;x.drawImage(s,px-z/2,py-z/2,z,z*s.naturalHeight/s.naturalWidth);if(x.globalAlpha<.01&&Math.random()<.02){f.x=Math.random();f.y=Math.random()}continue}
      x.globalAlpha=f.al*(f.t===2?.75:.9);x.save();x.translate(px,py);x.rotate(f.a);
      if(Lg){const s=drawn(Math.round(R),'rgb(120,150,185)');x.drawImage(s,-s.width/2,-s.height/2)}
      else{const s=im[f.img];if(s.complete&&s.naturalWidth){const z=R*2.4;x.drawImage(s,-z/2,-z/2,z,z*s.naturalHeight/s.naturalWidth)}}
      x.restore()}
    x.globalAlpha=1;if(!RM)raf=requestAnimationFrame(frame)}
  const vis=()=>{if(!document.hidden&&!raf&&!RM)raf=requestAnimationFrame(frame)};document.addEventListener('visibilitychange',vis);
  frame();return()=>{cancelAnimationFrame(raf);raf=-1;document.removeEventListener('visibilitychange',vis);removeEventListener('resize',rs);c.remove()}}

// гномик катается с горки: поднимается с санками, садится, съезжает — и так по кругу
function gnome(){const W=document.createElement('div');W.className='ny-gn';
  const SURF='M84,41 C97,35 111,41 130,58 C165,92 215,117 258,129.4';
  W.innerHTML=`<svg viewBox="0 0 260 130"><defs>
   <linearGradient id="nyh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfdff"/><stop offset=".6" stop-color="#e6edf5"/><stop offset="1" stop-color="#c9d6e4"/></linearGradient>
   <linearGradient id="nyhs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fb3cb" stop-opacity=".55"/><stop offset=".5" stop-color="#9fb3cb" stop-opacity="0"/></linearGradient></defs>
   <path class="hill" d="M0,130 C26,129 50,60 82,42 C96,34 111,40 130,58 C165,92 215,117 260,129.6 L260,130 Z" fill="url(#nyh)"/>
   <path class="hsh" d="M0,130 C26,129 50,60 82,42 C88,39 92,38 96,38 C80,60 70,100 66,130 Z" fill="url(#nyhs)"/>
   <path d="M84,41 C97,35 111,41 130,58 C165,92 215,117 258,129.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
   <path id="nyp" d="${SURF}" fill="none" stroke="none"/>
   <line class="rope" stroke="#c9a46a" stroke-width=".9" stroke-linecap="round"/>
   <g class="sled"><path d="M-13,-1.2 L9,-1.2 Q15,-1.2 15,-6" fill="none" stroke="#d6b06a" stroke-width="1.6" stroke-linecap="round"/>
    <line x1="-8" y1="-1.5" x2="-8" y2="-4.5" stroke="#8d5a35" stroke-width="1.4"/><line x1="5" y1="-1.5" x2="5" y2="-4.5" stroke="#8d5a35" stroke-width="1.4"/>
    <rect x="-13" y="-7.5" width="23" height="3.4" rx="1.4" fill="#a0522d"/></g>
   <g class="gn"><g class="legs"><line class="l1" x1="-2.5" y1="-6" x2="-3" y2="-1" stroke="#3a4a5c" stroke-width="2.6" stroke-linecap="round"/><line class="l2" x1="2.5" y1="-6" x2="3" y2="-1" stroke="#3a4a5c" stroke-width="2.6" stroke-linecap="round"/>
     <ellipse class="b1" cx="-3" cy="-.8" rx="2.6" ry="1.5" fill="#3b2a20"/><ellipse class="b2" cx="3" cy="-.8" rx="2.6" ry="1.5" fill="#3b2a20"/></g>
    <g class="legsF"><path d="M-1,-9 L8,-9" stroke="#3a4a5c" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="9.5" cy="-9.6" rx="1.6" ry="2.4" fill="#3b2a20"/></g>
    <g class="up"><path d="M-7.5,-4.5 Q-8.5,-16 0,-19 Q8.5,-16 7.5,-4.5 Z" fill="#2f6b4a"/><rect x="-7.8" y="-9.2" width="15.6" height="2" fill="#3b2a20"/><rect x="-1.4" y="-9.6" width="2.8" height="2.8" rx=".5" fill="none" stroke="#e0b866" stroke-width=".8"/>
     <path class="arm" d="M2,-15 L7,-11" stroke="#2f6b4a" stroke-width="2.4" stroke-linecap="round"/><circle class="hand" cx="7.3" cy="-10.8" r="1.4" fill="#f2c9a5"/>
     <path d="M-6,-19 Q-7,-9.5 0,-7.5 Q7,-9.5 6,-19 Z" fill="#f4f1eb"/><circle cx=".5" cy="-21" r="4.4" fill="#f2c9a5"/><circle cx="2.2" cy="-20.2" r="1.6" fill="#e3907f"/>
     <path d="M-6.4,-21.5 Q-5,-33 4,-39 Q2.4,-31 6.4,-21.5 Z" fill="#c8372d"/><rect x="-6.8" y="-23.2" width="13.6" height="2.6" rx="1.3" fill="#f4f1eb"/><circle cx="4" cy="-39" r="1.9" fill="#f4f1eb"/></g></g></svg>`;
  const $=q=>W.querySelector(q),P=$('#nyp'),gn=$('.gn'),sled=$('.sled'),rope=$('.rope'),legs=$('.legs'),legsF=$('.legsF'),up=$('.up');
  const len=P.getTotalLength(),U0=.03,U1=.8,PER=11;
  const at=u=>{const l=Math.max(0,Math.min(len,u*len)),a=P.getPointAtLength(l),b=P.getPointAtLength(Math.min(len,l+1)),c=P.getPointAtLength(Math.max(0,l-1));return{x:a.x,y:a.y,ang:Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI}};
  const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,cl=t=>Math.max(0,Math.min(1,t));
  const leg=(sw)=>{$('.l1').setAttribute('x2',-3+sw);$('.b1').setAttribute('cx',-3+sw);$('.l2').setAttribute('x2',3-sw);$('.b2').setAttribute('cx',3-sw)};
  function pose(T){let u,ride=false,face=-1,sledOff=.075,bob=0,sw=0,lean=0;
    if(T<5.6){const k=T/5.6;u=U1-(U1-U0)*k;const st=Math.sin(T*9);sw=st*2.2;bob=-Math.abs(Math.cos(T*9))*.9;lean=8}
    else if(T<6.6){u=U0;const k=cl((T-5.6)/.6);sledOff=.075*(1-io(k));face=T<6.1?-1:1;ride=T>6.3}
    else if(T<8.6){u=U0+(U1-U0)*io(cl((T-6.6)/2));ride=true;face=1;sledOff=0}
    else if(T<9.6){u=U1;ride=T<9.2;face=1;sledOff=T<9.2?0:.075*io(cl((T-9.2)/.4))}
    else{u=U1;face=-1;sledOff=.075}
    const g=at(u),s=at(Math.min(1,u+sledOff));
    sled.setAttribute('transform',`translate(${s.x},${s.y}) rotate(${s.ang}) scale(${sledOff>0&&!ride?-1:1},1)`);
    if(ride){gn.setAttribute('transform',`translate(${g.x},${g.y}) rotate(${g.ang}) translate(-2,-4.2) scale(.92)`);legs.style.display='none';legsF.style.display='';up.setAttribute('transform','rotate(-6)');rope.style.display='none'}
    else{gn.setAttribute('transform',`translate(${g.x},${g.y+bob}) scale(${face},1) rotate(${face<0?lean:0})`);legs.style.display='';legsF.style.display='none';up.removeAttribute('transform');leg(sw);
      if(sledOff>.01){rope.style.display='';const hx=g.x+face*7.3,hy=g.y+bob-10.8;rope.setAttribute('x1',hx);rope.setAttribute('y1',hy);const a=s.ang*Math.PI/180,fx=s.x-13*Math.cos(a)+6*Math.sin(a),fy=s.y-13*Math.sin(a)-6*Math.cos(a);rope.setAttribute('x2',fx);rope.setAttribute('y2',fy)}else rope.style.display='none'}}
  let raf=0,t0=performance.now();const fr=now=>{if(document.hidden){raf=0;return}pose(((now-t0)/1000)%PER);raf=requestAnimationFrame(fr)};const vis=()=>{if(!document.hidden&&!raf&&!RM&&W.isConnected)raf=requestAnimationFrame(fr)};document.addEventListener('visibilitychange',vis);
  if(RM)pose(9.9);else raf=requestAnimationFrame(fr);W._corner=R=>{const h=$('.hill');R=Math.max(0,R);if(!R){h.setAttribute('d','M0,130 C26,129 50,60 82,42 C96,34 111,40 130,58 C165,92 215,117 260,129.6 L260,130 Z');return}const o=1.6;$('.hsh').setAttribute('d',`M${R+2},128.2 C${R+22},126 50,60 82,42 C88,39 92,38 96,38 C80,60 70,100 66,130 L${R},130 Z`);h.setAttribute('d',`M${-o},${130+R} C${-o},${130+R*.35} ${R*.35},${128.4-o*.4} ${R+2},${128.2} C${R+22},126 50,60 82,42 C96,34 111,40 130,58 C165,92 215,117 260,129.6 L260,130 L${R},130 A${R},${R} 0 0 0 0,${130+R} Z`)};W._stop=()=>{cancelAnimationFrame(raf);raf=-1;document.removeEventListener('visibilitychange',vis)};W._pose=pose;return W}

function gpos(){const g=L&&document.querySelector('.ny-gn');if(!g||!GAT)return;const off=()=>{g.style.display='none'};g.style.display='';
  const vis=q=>q&&[...document.querySelectorAll(q)].find(e=>e.offsetParent);let x,y,w;
  if(innerWidth<760){const K=vis(GMOB);if(!K)return off();const kr=K.getBoundingClientRect();w=130;x=kr.right-w-16;y=kr.bottom-1-w/2}
  else{const a=vis(GAT),F=document.querySelector('#folders');if(!a)return off();const ai=a.querySelector('input')||a,r=ai.getBoundingClientRect(),rad=parseFloat(getComputedStyle(ai).borderTopRightRadius)||0;w=220;x=r.right-w-rad;y=r.top-w/2;
    if(F&&F.offsetParent&&F.getBoundingClientRect().right>x-8)return off()}
  g.classList.add('at');g._corner&&g._corner(0);const cr=(g.offsetParent||g.parentElement).getBoundingClientRect();g.style.width=w+'px';g.style.left=(x-cr.left)+'px';g.style.top=(y-cr.top)+'px'}
function size(){if(!L)return;gpos();const h=Math.max(document.body.offsetHeight,innerHeight);if(Math.abs(L.offsetHeight-h)>2)L.style.height=h+'px'}
function relayout(){if(!L)return;H.style.setProperty('--nys',Math.round(Math.max(130,Math.min(270,innerWidth*.16)))+'px');const og=document.querySelector('.ny-gar');if(og){clearInterval(og._t);og.replaceWith(garland())}}
function icons(on){[['.kpi','i-users','i-snowmen'],['.kpi','i-clock','i-alarm'],['.kpi','i-coins','i-gift'],['.fbar','i-folder','i-sled'],['.empty','i-cap','i-snowman1']].forEach(([w,a,b])=>{if(!document.getElementById(b))return;document.querySelectorAll(`${w} use[href="#${on?a:b}"]`).forEach(u=>u.setAttribute('href','#'+(on?b:a)))});
  document.querySelectorAll('select.stl').forEach(e=>{if(!on){if(e._nyBg){e.style.removeProperty('background');e._nyBg=0}return}const c=e.style.getPropertyValue('--c').trim();if(!c||e._nyBg===c)return;e._nyBg=c;const v=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'><g stroke='${c}' stroke-width='1.4' stroke-linecap='round'><path d='M6 .8v10.4M1.5 3.4l9 5.2M1.5 8.6l9-5.2M4.6 1.6 6 2.8l1.4-1.2M4.6 10.4 6 9.2l1.4 1.2'/></g></svg>`;e.style.setProperty('background',`color-mix(in srgb,${c} 13%,transparent) url("data:image/svg+xml,${encodeURIComponent(v)}") 8px 50%/11px no-repeat`,'important')});
  cnt(on)}
function cnt(on){let el=document.querySelector('.ny-cnt');if(!on||!COUNT){el&&el.remove();return}const a=document.querySelector(COUNT);if(!a)return;
  const d=new Date(),t0=new Date(d.getFullYear(),d.getMonth(),d.getDate());let txt;
  if(d.getMonth()===0&&d.getDate()<=15)txt='❄ С Новым годом!';else if(d.getMonth()===11&&d.getDate()===31)txt='❄ С наступающим!';
  else if(d.getMonth()!==11){el&&el.remove();return}
  else{const n=Math.round((new Date(d.getFullYear()+1,0,1)-t0)/864e5),m10=n%10,m100=n%100,w=m10===1&&m100!==11?'день':m10>=2&&m10<=4&&(m100<12||m100>14)?'дня':'дней';txt=`❄ До Нового года ${n} ${w}`}
  if(!el){el=document.createElement('p');el.className='ny-cnt';a.after(el)}if(el.textContent!==txt)el.textContent=txt}
function build(){NY.on=true;H.classList.add('ny');icons(1);if(!document.getElementById('ny-css')){const s=document.createElement('style');s.id='ny-css';s.textContent=CSS+(FRONT?`html.ny :is(${FRONT}){position:relative;z-index:31}`:'');document.head.appendChild(s)}
  const go=()=>{if(!NY.on||L)return;L=document.createElement('div');L.id='ny-layer';L.setAttribute('aria-hidden','true');
    const BH=BEHIND&&document.querySelector(BEHIND);L.innerHTML=(BH?['bl','br']:['tl','tr','bl','br']).map(n=>`<img class="ny-${n}" src="${IMG(n)}" alt="" decoding="async">`).join('')+'<div class="ny-drift"></div>';
    if(BH){const T=document.createElement('div');T.id='ny-top';T.setAttribute('aria-hidden','true');T.innerHTML=['tl','tr'].map(n=>`<img class="ny-${n}" src="${IMG(n)}" alt="" decoding="async">`).join('');T.appendChild(garland());BH.parentNode.insertBefore(T,BH);if(BH.parentNode===document.body)T.style.zIndex='-1';const cs=getComputedStyle(BH);if(cs.zIndex==='auto'){if(cs.position==='static')BH.style.position='relative';BH.style.zIndex='5'}}else L.appendChild(garland());if(GNOME){const gc=(BEHIND&&document.querySelector(BEHIND))||(SNOWIN&&document.querySelector(SNOWIN));if(gc)gc.appendChild(gnome());else L.insertBefore(gnome(),L.querySelector('.ny-drift'))}document.body.appendChild(L);relayout();size();snowStop=snow();caps();
    ro=new ResizeObserver(size);ro.observe(document.body);let rt;const onRs=()=>{clearTimeout(rt);rt=setTimeout(()=>{relayout();size();caps()},200)};addEventListener('resize',onRs);NY._rs=onRs;
    mo=new MutationObserver(()=>{clearTimeout(capT);capT=setTimeout(()=>{caps();icons(1);size()},150)});mo.observe(document.body,{childList:true,subtree:true})};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go)}
function destroy(){NY.on=false;H.classList.remove('ny');icons(0);{const T=document.getElementById('ny-top');if(T){const g=T.querySelector('.ny-gar');g&&clearInterval(g._t);T.remove()}}if(L){const g=L.querySelector('.ny-gar');g&&clearInterval(g._t);const gm=document.querySelector('.ny-gn');if(gm){gm._stop&&gm._stop();gm.remove()}L.remove();L=null}snowStop&&snowStop();snowStop=null;ro&&ro.disconnect();mo&&mo.disconnect();NY._rs&&removeEventListener('resize',NY._rs);
  document.querySelectorAll('ny-cap.ny-cap').forEach(c=>c.remove());document.querySelectorAll('.ny-capped').forEach(e=>{e.classList.remove('ny-capped');e.style.removeProperty('overflow');if(e._nyCap){e.style.zIndex='';e._nyCap=null}})}
NY.update();
})();
