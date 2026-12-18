/* Новогоднее оформление: ветки ели по углам, живая гирлянда, снежинки, снег на карточках и кнопке.
   Картинки — в папке ny/. Включается: на сайте (главная, новости, юр. консультации, страница студента) — само с 15 декабря по 15 января,
   если владелец включил «Включать само» (таблица site_flags, k='ny_auto'); в кабинетах — только личным тумблером «Новогодняя тема». */
(function(){
const H=document.documentElement,me=document.currentScript,CAB=me&&me.hasAttribute('data-cab'),CAPS=(me&&me.dataset.caps)||'';const FRONT=(me&&me.dataset.front)||'';const SNOWIN=(me&&me.dataset.snowin)||'';const BEHIND=(me&&me.dataset.behind)||'',COUNT=(me&&me.dataset.count)||'',GMOB=(me&&me.dataset.gnomeMob)||'';const GNOME=me&&me.hasAttribute('data-gnome'),GAT=(me&&me.dataset.gnome)||'';
const BASE=new URL('ny/',me&&me.src?me.src:location.href).href,IMG=n=>BASE+n+'.webp';
const C=window.STUDENTS_CONFIG||{};const light=()=>H.classList.contains('light');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const season=(d=new Date())=>{const m=d.getMonth(),q=d.getDate();return (m===11&&q>=15)||(m===0&&q<=15)};
const NY=window.NY={auto:ls('nyAuto')==='1',me:CAB&&ls('nyMe')==='1',on:false,season,
  setAuto(v){NY.auto=!!v;ls('nyAuto',v?'1':'0');NY.update()},
  welcome(id){clearTimeout(NY._wt);NY._wt=setTimeout(()=>welcome(id),350)},setMe(v){NY.me=!!v;ls('nyMe',v?'1':'0');NY.update()},
  update(){const want=CAB?NY.me:(NY.auto&&season());if(want&&!NY.on)build();else if(!want&&NY.on)destroy()}};
// общий флаг сайта
if(C.url&&C.key)fetch(C.url+'/rest/v1/site_flags?k=eq.ny_auto&select=k,v',{headers:{apikey:C.key}}).then(r=>r.ok?r.json():null).then(a=>{if(Array.isArray(a))NY.setAuto(a.some(x=>x.k==='ny_auto'&&x.v===true))}).catch(()=>{});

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
.ny-say{position:absolute;z-index:2;transform:translate(-72%,-100%) scale(.9);transform-origin:72% 100%;opacity:0;transition:opacity .25s,transform .25s;width:max-content;max-width:230px;padding:7px 11px;border-radius:12px;background:#f6ecd6;color:#1a1405;font:600 12.5px/1.35 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);pointer-events:none;white-space:normal;text-align:left}
.ny-say.on{opacity:1;transform:translate(-72%,-100%) scale(1)}
.ny-say::after{content:"";position:absolute;left:72%;bottom:-5px;width:10px;height:10px;margin-left:-5px;background:inherit;transform:rotate(45deg);border-radius:2px}
.ny-gar.allon ny-b{animation:none!important;opacity:1!important;transform:scale(1.25)!important;box-shadow:0 0 6px 2px rgba(255,214,140,.95),0 0 18px 6px rgba(255,190,90,.6)!important}
.ny-gn .dleaf{transform-origin:80px 110px;transition:transform .5s cubic-bezier(.3,1.3,.5,1),filter .5s}.ny-gn.dopen .dleaf{transform:scaleX(-.18) skewY(-6deg);filter:brightness(.8)}
.ny-gn .dglow{opacity:.35;transition:opacity .4s}.ny-gn.dopen .dglow{opacity:1}
.ny-gn .fc{transition:fill .3s}.ny-gn.mad .fc{fill:#f08a72}
.ny-gn.shake svg{animation:nyShake .32s linear}@keyframes nyShake{0%,100%{translate:0 0}20%{translate:-2px 0}40%{translate:2px -1px}60%{translate:-1.5px 0}80%{translate:1px 0}}
.ny-visit{position:absolute;z-index:40;width:100px;height:110px;margin:-96px 0 0 -50px;pointer-events:none;transform-origin:50% 87%}.ny-visit.drop{animation:nyVin .45s cubic-bezier(.3,1.6,.5,1) both}
.ny-puff{position:absolute;z-index:39;width:9px;height:9px;margin:-6px 0 0 -4px;border-radius:50%;background:#f4f7fb;pointer-events:none;animation:nyPuff .65s ease-out forwards}@keyframes nyPuff{from{opacity:.85;transform:scale(.5)}to{opacity:0;transform:translateY(-10px) scale(1.8)}}
.ny-visit.run .vb{animation:nyHop .2s ease-in-out infinite alternate}.ny-visit.run .legs line:first-child,.ny-visit.run .legs ellipse:nth-of-type(1){animation:nyLegA .2s linear infinite alternate;transform-box:view-box;transform-origin:-2.5px -6px}.ny-visit.run .legs line:nth-child(2),.ny-visit.run .legs ellipse:nth-of-type(2){animation:nyLegB .2s linear infinite alternate;transform-box:view-box;transform-origin:2.5px -6px}
.ny-visit.run .aL{animation:nyLegB .2s linear infinite alternate;transform-origin:-2px -15px}.ny-visit.run .aR{animation:nyLegA .2s linear infinite alternate;transform-origin:2px -15px}.ny-visit.run .ny-say,.ny-visit.jsrun .ny-say{font-size:.92em}.ny-visit.sad .aL{transform:rotate(-70deg);transform-origin:-2px -15px}.ny-visit.sad .aR{transform:rotate(70deg);transform-origin:2px -15px}
.ny-visit.walk .legs line:first-child,.ny-visit.walk .legs ellipse:nth-of-type(1),.ny-visit.kick .legs line:first-child,.ny-visit.kick .legs ellipse:nth-of-type(1){animation:nyLegA .3s linear infinite alternate;transform-origin:-2.5px -6px}
.ny-visit.walk .legs line:nth-child(2),.ny-visit.walk .legs ellipse:nth-of-type(2),.ny-visit.kick .legs line:nth-child(2),.ny-visit.kick .legs ellipse:nth-of-type(2){animation:nyLegB .3s linear infinite alternate;transform-origin:2.5px -6px}
.ny-visit.kick .legs *{animation-duration:.12s!important}
.ny-visit.grip .aL{transform:rotate(14deg) scale(1.65);transform-origin:-2px -15px}.ny-visit.grip .aR{transform:rotate(-14deg) scale(1.65);transform-origin:2px -15px}.ny-visit.grip .aL path,.ny-visit.grip .aR path{stroke-width:2.8}
.ny-visit.flail .aL{animation:nyFlL .09s linear infinite alternate;transform-origin:-2px -15px}.ny-visit.flail .aR{animation:nyFlR .09s linear infinite alternate;transform-origin:2px -15px}
.ny-visit.flail .legs line:first-child,.ny-visit.flail .legs ellipse:nth-of-type(1){animation:nyLegA .1s linear infinite alternate;transform-origin:-2.5px -6px}.ny-visit.flail .legs line:nth-child(2),.ny-visit.flail .legs ellipse:nth-of-type(2){animation:nyLegB .1s linear infinite alternate;transform-origin:2.5px -6px}
@keyframes nyFlL{from{transform:rotate(-30deg)}to{transform:rotate(60deg)}}@keyframes nyFlR{from{transform:rotate(30deg)}to{transform:rotate(-60deg)}}
@keyframes nyLegA{from{transform:rotate(-32deg)}to{transform:rotate(32deg)}}@keyframes nyLegB{from{transform:rotate(32deg)}to{transform:rotate(-32deg)}}
.ny-visit.out{animation:nyVout .45s ease-in both}
.ny-visit svg{width:100%;height:100%;overflow:visible}.ny-visit.joy .vb{animation:nyHop .38s ease-in-out 8 alternate}
.ny-visit.joy .aL{animation:nyWL .19s ease-in-out 16 alternate;transform-origin:-2px -15px}.ny-visit.joy .aR{animation:nyWR .19s ease-in-out 16 alternate;transform-origin:2px -15px}
.ny-visit .fx circle{animation:nyPop 1.1s ease-out forwards}
.ny-visit .ny-say{position:absolute;left:50%;top:-4px;transform:translate(-50%,-100%)}.ny-visit .ny-say::after{left:50%}
@keyframes nyVin{0%{opacity:0;transform:translateY(-70px) scale(.4)}100%{opacity:1;transform:none}}
@keyframes nyVout{to{opacity:0;transform:translateY(-30px) scale(.6)}}
@keyframes nyHop{from{transform:translateY(0)}to{transform:translateY(-9px)}}
@keyframes nyWL{to{transform:rotate(-25deg)}}@keyframes nyWR{to{transform:rotate(25deg)}}
@keyframes nyPop{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--x),var(--y))}}
html.ny tr.ny-new td{background:rgba(242,216,152,.07);transition:background .6s}
@media (prefers-reduced-motion:reduce){.ny-visit,.ny-visit *,.ny-puff{animation:none!important}}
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
   <linearGradient id="nyhs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fb3cb" stop-opacity=".55"/><stop offset=".5" stop-color="#9fb3cb" stop-opacity="0"/></linearGradient>
   <radialGradient id="nyin" cx=".5" cy=".78" r=".75"><stop offset="0" stop-color="#ffd27e"/><stop offset=".45" stop-color="#c8702c"/><stop offset="1" stop-color="#3a2214"/></radialGradient>
   <linearGradient id="nyice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f8fd"/><stop offset="1" stop-color="#c3d3e6"/></linearGradient></defs>
   <path class="hill" d="M0,130 C26,129 50,60 82,42 C96,34 111,40 130,58 C165,92 215,117 260,129.6 L260,130 Z" fill="url(#nyh)"/>
   <path class="hsh" d="M0,130 C26,129 50,60 82,42 C88,39 92,38 96,38 C80,60 70,100 66,130 Z" fill="url(#nyhs)"/>
   <path d="M84,41 C97,35 111,41 130,58 C165,92 215,117 258,129.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
   <g class="house">
   <path d="M80,130 L80,88 A15,15 0 0 1 110,88 L110,130 Z" fill="url(#nyin)"/>
   <g class="dglow"><circle cx="95" cy="112" r="3.2" fill="#ffe3a3"/><path d="M93.6,108.6 L96.4,108.6 L96,106 L94,106 Z" fill="#7a4a24"/><ellipse cx="95" cy="129.2" rx="11" ry="1.6" fill="#ffcf7a" opacity=".55"/></g>
   <g class="dleaf"><path d="M80,130 L80,88 A15,15 0 0 1 110,88 L110,130 Z" fill="url(#nyice)" stroke="#9fb3cb" stroke-width=".8"/>
    <path d="M80.5,97 H109.5 M80.5,106.5 H109.5 M80.5,116 H109.5 M80.5,124 H109.5 M95,88 V97 M88,97 V106.5 M102,97 V106.5 M95,106.5 V116 M88,116 V124 M102,116 V124 M95,124 V130" stroke="#a9bdd4" stroke-width=".7" fill="none" opacity=".85"/>
    <circle cx="85" cy="112" r="1.7" fill="#d6b06a" stroke="#8d5a35" stroke-width=".5"/></g>
   <path d="M77.5,130 L77.5,88 A17.5,17.5 0 0 1 112.5,88 L112.5,130" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
   <path d="M77.5,130 L77.5,88 A17.5,17.5 0 0 1 112.5,88 L112.5,130" fill="none" stroke="#b9c9dc" stroke-width=".7" opacity=".7" transform="translate(.9,.9)"/>
   <g class="sign"><line x1="78" y1="70.5" x2="78" y2="74" stroke="#6b3f22" stroke-width="1.2"/><line x1="112" y1="70.5" x2="112" y2="74" stroke="#6b3f22" stroke-width="1.2"/>
    <rect x="68" y="57.5" width="54" height="14" rx="2.4" fill="#9a5f36" stroke="#6b3f22" stroke-width="1"/>
    <path d="M68.6,59.6 Q70,55.4 78,56.2 Q86,54.2 95,56 Q104,54 113,56.2 Q120,55 121.4,59.6 Q112,58.4 95,58.8 Q78,58.4 68.6,59.6 Z" fill="#fff"/>
    <text transform="translate(190,0) scale(-1,1)" x="95" y="68.4" text-anchor="middle" font-size="8.2" font-weight="700" fill="#fbecc9" style="font-family:'PT Sans','Segoe UI',sans-serif;letter-spacing:.2px">Дом Гнома</text></g>
   <rect class="dhit" x="76" y="70" width="38" height="61" fill="transparent"/></g>
   <path id="nyp" d="${SURF}" fill="none" stroke="none"/>
   <g class="actor"><line class="rope" stroke="#c9a46a" stroke-width=".9" stroke-linecap="round"/>
   <g class="sled"><path d="M-13,-1.2 L9,-1.2 Q15,-1.2 15,-6" fill="none" stroke="#d6b06a" stroke-width="1.6" stroke-linecap="round"/>
    <line x1="-8" y1="-1.5" x2="-8" y2="-4.5" stroke="#8d5a35" stroke-width="1.4"/><line x1="5" y1="-1.5" x2="5" y2="-4.5" stroke="#8d5a35" stroke-width="1.4"/>
    <rect x="-13" y="-7.5" width="23" height="3.4" rx="1.4" fill="#a0522d"/></g>
   <g class="gn"><g class="legs"><line class="l1" x1="-2.5" y1="-6" x2="-3" y2="-1" stroke="#3a4a5c" stroke-width="2.6" stroke-linecap="round"/><line class="l2" x1="2.5" y1="-6" x2="3" y2="-1" stroke="#3a4a5c" stroke-width="2.6" stroke-linecap="round"/>
     <ellipse class="b1" cx="-3" cy="-.8" rx="2.6" ry="1.5" fill="#3b2a20"/><ellipse class="b2" cx="3" cy="-.8" rx="2.6" ry="1.5" fill="#3b2a20"/></g>
    <g class="legsF"><path d="M-1,-9 L8,-9" stroke="#3a4a5c" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="9.5" cy="-9.6" rx="1.6" ry="2.4" fill="#3b2a20"/></g>
    <g class="up"><path d="M-7.5,-4.5 Q-8.5,-16 0,-19 Q8.5,-16 7.5,-4.5 Z" fill="#2f6b4a"/><rect x="-7.8" y="-9.2" width="15.6" height="2" fill="#3b2a20"/><rect x="-1.4" y="-9.6" width="2.8" height="2.8" rx=".5" fill="none" stroke="#e0b866" stroke-width=".8"/>
     <path class="arm" d="M2,-15 L7,-11" stroke="#2f6b4a" stroke-width="2.4" stroke-linecap="round"/><circle class="hand" cx="7.3" cy="-10.8" r="1.4" fill="#f2c9a5"/>
     <path d="M-6,-19 Q-7,-9.5 0,-7.5 Q7,-9.5 6,-19 Z" fill="#f4f1eb"/><circle class="fc" cx=".5" cy="-21" r="4.4" fill="#f2c9a5"/><circle cx="2.2" cy="-20.2" r="1.6" fill="#e3907f"/>
     <path d="M-6.4,-21.5 Q-5,-33 4,-39 Q2.4,-31 6.4,-21.5 Z" fill="#c8372d"/><rect x="-6.8" y="-23.2" width="13.6" height="2.6" rx="1.3" fill="#f4f1eb"/><circle cx="4" cy="-39" r="1.9" fill="#f4f1eb"/></g></g></g><g class="fx"></g><circle class="ball" r="3.4" fill="#fff" stroke="#c9d6e4" stroke-width=".6" style="display:none"/><circle class="hit" r="19" fill="transparent"/></svg><div class="ny-say" hidden></div>`;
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
    const g=at(u),s=at(Math.min(1,u+sledOff));G={g,face,ride,bob};SL={x:s.x,y:s.y,ang:s.ang,fl:sledOff>0&&!ride?-1:1};
    sled.setAttribute('transform',`translate(${s.x},${s.y}) rotate(${s.ang}) scale(${sledOff>0&&!ride?-1:1},1)`);
    if(ride){gn.setAttribute('transform',`translate(${g.x},${g.y}) rotate(${g.ang}) translate(-2,-4.2) scale(.92)`);legs.style.display='none';legsF.style.display='';up.setAttribute('transform','rotate(-6)');rope.style.display='none'}
    else{gn.setAttribute('transform',`translate(${g.x},${g.y+bob}) scale(${face},1) rotate(${face<0?lean:0})`);legs.style.display='';legsF.style.display='none';up.removeAttribute('transform');leg(sw);
      if(sledOff>.01){rope.style.display='';const hx=g.x+face*7.3,hy=g.y+bob-10.8;rope.setAttribute('x1',hx);rope.setAttribute('y1',hy);const a=s.ang*Math.PI/180,fx=s.x-13*Math.cos(a)+6*Math.sin(a),fy=s.y-13*Math.sin(a)-6*Math.cos(a);rope.setAttribute('x2',fx);rope.setAttribute('y2',fy)}else rope.style.display='none'}}
  let G={g:at(U1),face:-1,ride:false,bob:0},SL=null,A=null;
  const actor=$('.actor'),fx=$('.fx'),ball=$('.ball'),hit=$('.hit'),say=$('.ny-say'),arm=$('.arm'),hand=$('.hand'),hill=$('.hill'),NS='http://www.w3.org/2000/svg';
  let clk=RM?9.9:0,last=0,hover=false,jump=null,flip=null,throwB=null,P2=[],sayT=0,tipI=0,clicks=[];
  hit.style.cssText='pointer-events:all;cursor:pointer';
  const burst=(x,y,n,col)=>{for(let i=0;i<n;i++){const c=document.createElementNS(NS,'circle'),a=-Math.PI/2+(Math.random()-.5)*2.4,v=70+Math.random()*90;c.setAttribute('r',(1.3+Math.random()*2.2).toFixed(2));c.setAttribute('fill',col||(Math.random()<.6?'#f2d898':'#ffffff'));fx.appendChild(c);P2.push({c,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.9+Math.random()*.6})}};
  const toScr=(x,y)=>({x:(260-x)/260*W.offsetWidth,y:y/130*W.offsetHeight});
  function tick(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!hover&&!RM&&!A)clk+=dt;if(A)angry(now);else pose(clk%PER);
    const g=G.g;let tr='';
    if(jump!==null){const k=(now-jump)/600;if(k>=1)jump=null;else tr=`translate(0 ${-Math.sin(Math.PI*k)*16})`}
    if(flip!==null){const k=(now-flip)/1000;if(k>=1)flip=null;else{const cy=g.y-16;tr=`translate(0 ${-Math.sin(Math.PI*k)*26}) rotate(${-360*io(k)} ${g.x} ${cy})`}}
    actor.setAttribute('transform',tr);
    if(hover){const a=-125+Math.sin(now/120)*28;arm.setAttribute('transform',`rotate(${a} 2 -15)`);hand.setAttribute('transform',`rotate(${a} 2 -15)`)}else{arm.removeAttribute('transform');hand.removeAttribute('transform')}
    if(A&&A.arm){arm.setAttribute('transform',`rotate(${A.arm} 2 -15)`);hand.setAttribute('transform',`rotate(${A.arm} 2 -15)`)}
    hit.setAttribute('cx',g.x);hit.setAttribute('cy',g.y-16);
    if(throwB){const k=(now-throwB.t0)/550;if(k>=1){ball.style.display='none';burst(throwB.x1,throwB.y1,14,'#ffffff');throwB=null}else{ball.style.display='';ball.setAttribute('cx',throwB.x0+(throwB.x1-throwB.x0)*k);ball.setAttribute('cy',throwB.y0+(throwB.y1-throwB.y0)*k-Math.sin(Math.PI*k)*22)}}
    if(P2.length){P2=P2.filter(q=>{q.t+=dt;if(q.t>=q.life){q.c.remove();return false}q.vy+=90*dt;q.x+=q.vx*dt*.35;q.y+=q.vy*dt*.35;q.c.setAttribute('cx',q.x);q.c.setAttribute('cy',q.y);q.c.setAttribute('opacity',(1-q.t/q.life).toFixed(2));return true})}
    if(!say.hidden){if(now>sayT){say.classList.remove('on');if(now>sayT+300)say.hidden=true}const p=toScr(g.x,g.y-(G.ride?40:44)+(jump||flip?-12:0));let sx=p.x;const par=W.offsetParent;if(par){const pr=par.getBoundingClientRect(),wr=W.getBoundingClientRect(),sw=say.offsetWidth;sx=Math.max(pr.left-wr.left+sw*.72+4,Math.min(pr.right-wr.left-sw*.28-4,sx))}say.style.left=sx+'px';say.style.top=p.y+'px'}}
  let raf=0;const fr=now=>{if(document.hidden){raf=0;last=0;return}tick(now);raf=requestAnimationFrame(fr)};const vis=()=>{if(!document.hidden&&!raf&&W.isConnected)raf=requestAnimationFrame(fr)};document.addEventListener('visibilitychange',vis);
  const speak=t=>{say.textContent=t;say.hidden=false;requestAnimationFrame(()=>say.classList.add('on'));sayT=performance.now()+4200};
  W._cheer=()=>{jump=performance.now();burst(G.g.x,G.g.y-6,26);speak('Новый студент! 🎉')};
  // сальто по щелчку
  hit.addEventListener('click',()=>{const n=performance.now();
    if(flip===null){flip=n;burst(G.g.x,G.g.y-14,22);speak('Оп-ля! 🎉');const gr=document.querySelector('.ny-gar');if(gr){gr.classList.add('allon');setTimeout(()=>gr.classList.remove('allon'),2600)}}});

  // дверь в домик: открыли — гномик сердится, спускается, захлопывает и идёт кататься дальше
  const dhit=$('.dhit');let dOpen=false;dhit.style.cssText='pointer-events:all;cursor:pointer';
  const setDoor=v=>{dOpen=v;W.classList.toggle('dopen',v)};
  const stand=(x,y,face,bob,sw)=>{G={g:{x,y,ang:0},face,ride:false,bob};gn.setAttribute('transform',`translate(${x},${y+(bob||0)}) scale(${face},1)`);legs.style.display='';legsF.style.display='none';up.removeAttribute('transform');rope.style.display='none';leg(sw||0)};
  const DX=121,GY=130;
  function angry(now){const t=(now-A.t0)/1000,s0=A.s0;A.arm=0;
    if(now-A.steam>260&&A.mad){A.steam=now;burst(G.g.x+(Math.random()-.5)*8,G.g.y-36,2,'#e3e9f0')}
    const gx=Math.max(DX+8,Math.min(245,s0.x+12)),walk1=Math.max(.5,(gx-DX)/42);
    const T1=.8,T2=1.45,T3=T2+walk1,T4=T3+.6,T5=T4+.9;
    if(t<T1){const k=t/T1;stand(s0.x,s0.y,-1,-Math.abs(Math.sin(k*Math.PI*3))*5)}
    else if(t<T2){const k=(t-T1)/(T2-T1);stand(s0.x+(gx-s0.x)*k,s0.y+(GY-s0.y)*k-Math.sin(Math.PI*k)*14,-1,0,0)}
    else if(t<T3){const k=(t-T2)/(T3-T2);stand(gx+(DX-gx)*k,GY,-1,-Math.abs(Math.sin(t*14))*1.6,Math.sin(t*14)*2.6)}
    else if(t<T4){stand(DX,GY,-1,0,0);A.arm=-70*Math.sin(Math.PI*Math.min(1,(t-T3)/.4));
      if(!A.shut&&t>T3+.16){A.shut=1;if(dOpen){setDoor(false);W.classList.add('shake');setTimeout(()=>W.classList.remove('shake'),350);for(let i=0;i<3;i++)burst(84+i*11,128,6,'#ffffff');speak('Не входить! 😤')}else speak('Не входить! 😤')}}
    else if(t<T5){stand(DX,GY,1,0,0);if(A.mad&&t>T4+.5){A.mad=0;W.classList.remove('mad')}}
    else{if(!A.back){A.back={t:t,to:at(U1),s1:at(Math.min(1,U1+.075)),sl:SL||{x:200,y:120,ang:30,fl:-1}};speak('Работал(а) бы лучше, чем гнома злить..')}
      const B=A.back,d=Math.hypot(B.to.x-DX,B.to.y-GY),dur=Math.max(1.2,d/40),k=Math.min(1,(t-B.t)/dur);
      stand(DX+(B.to.x-DX)*k,GY+(B.to.y-GY)*k,1,-Math.abs(Math.sin(t*9))*.9,Math.sin(t*9)*2.2);
      if(B.sl){const e=io(k),sx=B.sl.x+(B.s1.x-B.sl.x)*e,sy=B.sl.y+(B.s1.y-B.sl.y)*e;sled.setAttribute('transform',`translate(${sx},${sy}) rotate(${B.sl.ang+(B.s1.ang-B.sl.ang)*e}) scale(${k>.5?-1:B.sl.fl},1)`)}
      if(k>=1){A=null;clk=0;W.classList.remove('mad')}}}
  dhit.addEventListener('click',e=>{e.stopPropagation();if(dOpen){setDoor(false);return}setDoor(true);
    if(A||RM)return;flip=null;jump=null;A={t0:performance.now(),s0:{x:G.g.x,y:G.g.y},steam:0,mad:1,arm:0};W.classList.add('mad');speak('Эй! Это мой дом! 😠')});
  W._where=()=>{const p=toScr(G.g.x,G.g.y),b=W.getBoundingClientRect();return{x:b.left+p.x,y:b.top+p.y,k:W.offsetWidth/260}};
  W._away=v=>{actor.style.transition='opacity .3s';actor.style.opacity=v?'0':'1'};
  if(RM)pose(9.9);raf=requestAnimationFrame(fr);W._corner=R=>{const h=$('.hill');R=Math.max(0,R);if(!R){h.setAttribute('d','M0,130 C26,129 50,60 82,42 C96,34 111,40 130,58 C165,92 215,117 260,129.6 L260,130 Z');return}const o=1.6;$('.hsh').setAttribute('d',`M${R+2},128.2 C${R+22},126 50,60 82,42 C88,39 92,38 96,38 C80,60 70,100 66,130 L${R},130 Z`);h.setAttribute('d',`M${-o},${130+R} C${-o},${130+R*.35} ${R*.35},${128.4-o*.4} ${R+2},${128.2} C${R+22},126 50,60 82,42 C96,34 111,40 130,58 C165,92 215,117 260,129.6 L260,130 L${R},130 A${R},${R} 0 0 0 0,${130+R} Z`)};W._stop=()=>{cancelAnimationFrame(raf);raf=-1;document.removeEventListener('visibilitychange',vis)};W._pose=pose;return W}


// гномик прибегает к новому студенту и радуется
const GNOME_FIG=`<g class="legs"><line x1="-2.5" y1="-6" x2="-3.6" y2="-1" stroke="#6a83a3" stroke-width="2.8" stroke-linecap="round"/><line x1="2.5" y1="-6" x2="3.6" y2="-1" stroke="#5a7090" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="-3.6" cy="-.8" rx="2.8" ry="1.6" fill="#8a5432" stroke="#c08a5a" stroke-width=".5"/><ellipse cx="3.6" cy="-.8" rx="2.8" ry="1.6" fill="#7a4a2c" stroke="#c08a5a" stroke-width=".5"/></g>
 <path d="M-7.5,-4.5 Q-8.5,-16 0,-19 Q8.5,-16 7.5,-4.5 Z" fill="#2f6b4a"/><rect x="-7.8" y="-9.2" width="15.6" height="2" fill="#3b2a20"/><rect x="-1.4" y="-9.6" width="2.8" height="2.8" rx=".5" fill="none" stroke="#e0b866" stroke-width=".8"/>
 <g class="aL"><path d="M-2,-15 L-9,-22" stroke="#2f6b4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="-9.4" cy="-22.6" r="1.5" fill="#f2c9a5"/></g><g class="aR"><path d="M2,-15 L9,-22" stroke="#2f6b4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="9.4" cy="-22.6" r="1.5" fill="#f2c9a5"/></g>
 <path d="M-6,-19 Q-7,-9.5 0,-7.5 Q7,-9.5 6,-19 Z" fill="#f4f1eb"/><circle cx="0" cy="-21" r="4.4" fill="#f2c9a5"/><circle cx="0" cy="-20.2" r="1.6" fill="#e3907f"/>
 <path d="M-6.4,-21.5 Q-5,-33 4,-39 Q2.4,-31 6.4,-21.5 Z" fill="#c8372d"/><rect x="-6.8" y="-23.2" width="13.6" height="2.6" rx="1.3" fill="#f4f1eb"/><circle cx="4" cy="-39" r="1.9" fill="#f4f1eb"/>`;
function welcome(id){if(!NY.on)return;const q=`[data-id="${window.CSS.escape(String(id))}"]`,row=document.querySelector('#box tr'+q)||document.querySelector(q),home=document.querySelector('.ny-gn');
  if(!row||!row.offsetParent){home&&home._cheer&&home._cheer();return}
  const old=document.querySelector('.ny-visit');old&&old.remove();
  const tgt=()=>{const nm=row.querySelector('.nm')||row,rr=row.getBoundingClientRect();const x=Math.min(rr.right-70,Math.max(rr.left+60,(nm.querySelector('.sup')||nm).getBoundingClientRect().right+28));return{x:x+scrollX,y:rr.top+scrollY+rr.height/2}};
  const V=document.createElement('div');V.className='ny-visit';V.setAttribute('aria-hidden','true');
  V.innerHTML=`<svg viewBox="-30 -60 60 66"><g class="fx"></g><g class="vb"><g class="body">${GNOME_FIG}</g></g></svg><div class="ny-say"></div>`;
  const sayE=V.querySelector('.ny-say'),fx=V.querySelector('.fx'),body=V.querySelector('.body'),NS='http://www.w3.org/2000/svg';
  const say=t=>{if(!t){sayE.classList.remove('on');return}sayE.textContent=t;sayE.classList.add('on')};
  const mode=m=>{V.className='ny-visit'+(m?' '+m:'')};
  let X=0,Y=0,F=-1;
  const place=(x,y,o)=>{o=o||{};X=x;Y=y;V.style.left=x+'px';V.style.top=y+'px';V.style.transform=`scale(${o.sx||1},${o.sy||1})`;body.setAttribute('transform',`scale(${F},1) rotate(${o.r||0})`)};
  const LG=[...V.querySelectorAll('.legs > *')],AL=V.querySelector('.aL'),AR=V.querySelector('.aR');
  // шаг вприпрыжку: ножки по очереди вперёд-назад, руки навстречу, на каждом шаге подскок
  const gait=(d,amp,hop)=>{const ph=d/30*Math.PI,sn=Math.sin(ph),up=Math.abs(sn)*hop;
    [[-1,sn],[1,-sn]].forEach(([sd,v],i)=>{const th=v*amp*Math.PI/180,lift=Math.max(0,Math.cos(ph)*(i?-1:1))*2.6,L=6.8-lift,hx=sd*2.3,hy=-6,fx=hx+Math.sin(th)*L*-1,fy=hy+Math.cos(th)*L;
      LG[i].setAttribute('x1',hx);LG[i].setAttribute('y1',hy);LG[i].setAttribute('x2',fx.toFixed(2));LG[i].setAttribute('y2',fy.toFixed(2));LG[i+2].setAttribute('cx',(fx-1).toFixed(2));LG[i+2].setAttribute('cy',(fy+.3).toFixed(2));LG[i+2].setAttribute('transform',`rotate(${(-v*amp*.5).toFixed(1)} ${(fx-1).toFixed(2)} ${(fy+.3).toFixed(2)})`)});
    const a=sn*amp;AL.setAttribute('transform',`rotate(${-a*1.2-20} -2 -15)`);AR.setAttribute('transform',`rotate(${-a*1.2+20} 2 -15)`);return up};
  const L0=LG.map(e=>['x1','y1','x2','y2','cx','cy'].map(k=>[k,e.getAttribute(k)]).filter(x=>x[1]!=null));const still=()=>{LG.forEach((e,i)=>L0[i].forEach(([k,v])=>e.setAttribute(k,v)));LG.concat([AL,AR]).forEach(e=>e.removeAttribute('transform'))};
  const puff=(x,y,n)=>{for(let i=0;i<(n||1);i++){const d=document.createElement('i');d.className='ny-puff';d.style.left=(x+(n?(Math.random()-.5)*30:0))+'px';d.style.top=(y-(n?Math.random()*6:0))+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),700)}};
  const pop=()=>{for(let i=0;i<18;i++){const c=document.createElementNS(NS,'circle'),a=-Math.PI/2+(Math.random()-.5)*2.6,v=18+Math.random()*26;c.setAttribute('r',(.8+Math.random()*1.4).toFixed(2));c.setAttribute('fill',Math.random()<.6?'#f2d898':'#fff');c.style.setProperty('--x',(Math.cos(a)*v).toFixed(1)+'px');c.style.setProperty('--y',(Math.sin(a)*v).toFixed(1)+'px');c.setAttribute('cy','-12');fx.appendChild(c);setTimeout(()=>c.remove(),1200)}};
  // фаза: d мс, f(k, now) каждый кадр
  const phase=(d,f)=>new Promise(res=>{let t0=0;const st=now=>{if(!V.isConnected)return;if(!t0)t0=now;const k=Math.min(1,(now-t0)/d);f(k,now);k<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});
  const wait=d=>new Promise(r=>setTimeout(r,d));
  const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  const follow=y=>{const vy=y-scrollY;if(vy<110||vy>innerHeight-50)scrollTo({top:y-innerHeight*.5,behavior:'auto'})};
  const party=async()=>{mode('joy');F=1;say('Новый студент! 🎉');row.classList.add('ny-new');place(X,Y);pop();setTimeout(pop,750);setTimeout(pop,1500);await wait(3000);row.classList.remove('ny-new')};
  const bye=async()=>{mode('joy');say('Пока! 👋');await wait(1100);say('');mode('');await phase(320,k=>place(X,Y,{sx:1-k,sy:1-k}));puff(X,Y-20,6);V.remove();home&&home._away&&home._away(false)};
  const w=home&&home.offsetParent&&home._where?home._where():null,mob=innerWidth<760;
  const ledgeE=mob?document.querySelector('.kpi.pay'):document.querySelector('.srch input'),tbl=document.querySelector('.tbl')||row.closest('table');
  if(RM||!w||w.y<0||w.y>innerHeight||!ledgeE||!tbl){row.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});document.body.appendChild(V);home&&home._away&&home._away(true);
    setTimeout(async()=>{const p=tgt();mode('drop');place(p.x,p.y);await party();await bye()},RM?50:500);return}
  const hb=home.getBoundingClientRect(),lb=ledgeE.getBoundingClientRect();
  const ground=hb.bottom+scrollY,ledgeBot=Math.max(ground,lb.bottom+scrollY),x0=Math.max(lb.left+scrollX+30,hb.left+scrollX+(mob?14:-34));
  const S=V.style;document.body.appendChild(V);home._away(true);
  (async()=>{
    // 1. спускается с горки
    F=-1;mode('walk');say('Ой! Новенький! 👀');const sx=w.x+scrollX,sy=w.y+scrollY;place(sx,sy);
    mode('jsrun');const wd=Math.hypot(x0-sx,ground-sy);
    await phase(Math.max(1100,wd*9),k=>{const up=gait(wd*k,30,5);place(sx+(x0-sx)*k,sy+(ground-sy)*k-up,{r:-F*6})});still();
    // 2. оступается с края и повисает на руках за верхний край
    mode('flail');say('Ой!');await phase(260,k=>place(x0-F*6*k,ground-Math.sin(Math.PI*k)*8,{r:-F*15*k}));
    mode('grip');place(x0,ground);const hr=V.querySelector('.aL circle').getBoundingClientRect(),hang=(mob?ledgeBot:ground)+(ground-scrollY-(hr.top+hr.height/2))-1;
    await phase(380,k=>{const e=1-Math.pow(1-k,3);place(x0,ground+(hang-ground)*e+Math.sin(k*Math.PI)*4,{r:Math.sin(k*9)*6})});
    // 3. висит и болтает ногами
    mode('grip kick');say('Ой-ой-ой! 😱');
    await phase(1500,k=>place(x0,hang,{r:Math.sin(k*Math.PI*6)*7}));
    // 4. отпускает руки и падает на таблицу
    mode('flail');say('Аааа!');const land=tbl.getBoundingClientRect().top+scrollY+30,fd=Math.max(380,Math.sqrt(Math.max(0,land-hang)/1.4)*55),p1=tgt(),dx=Math.sign(p1.x-x0)*30;
    await phase(fd,k=>{place(x0+dx*k,hang+(land-hang)*k*k,{r:k*25*Math.sign(dx||1)});follow(Y)});
    // 5. плюх!
    mode('');say('Бух! 💫');puff(X,Y,7);
    await phase(260,k=>place(X,Y,{sx:1+.3*Math.sin(Math.PI*k),sy:1-.35*Math.sin(Math.PI*k)}));
    mode('dizzy');await phase(700,k=>place(X,Y,{r:Math.sin(k*Math.PI*4)*12}));
    // 6. бежит по таблице
    const a={x:X,y:Y};let lp=1;F=tgt().x<a.x?-1:1;mode('jsrun');say('Бегу-бегу! 🏃');
    const dist=Math.hypot(tgt().x-a.x,tgt().y-a.y),dur=Math.max(1600,Math.min(3600,dist*6.5));
    await phase(dur,k=>{const p=tgt(),kk=(k<.1?5*k*k:k>.9?.9-5*(1-k)*(1-k):k-.05)/.9,dd=dist*kk,
        up=gait(dd,38,11),land=Math.abs(Math.sin(dd/30*Math.PI));
        place(a.x+(p.x-a.x)*kk,a.y+(p.y-a.y)*kk-up,{r:F*(6+4*land),sy:land<.18?.9:1,sx:land<.18?1.07:1});
        const st=Math.floor(dd/30);if(st>lp&&k<.97){lp=st;puff(X-F*4,Y+up)}follow(Y)});still();
    await party();await bye()})()}

try{localStorage.removeItem('nyGnPos');localStorage.removeItem('nyGnPosM')}catch(e){}

// «Срочные»: горки нет — гномик падает с угла карточки, жалуется и сидит на краю поиска, болтая ножками
let SIT=null;
function sitter(on){if(!on||!NY.on){if(SIT){SIT.stop=1;SIT.V.remove();SIT=null}return}
  const inp=document.querySelector('#pg-urgent .srch input');if(!inp||!inp.offsetParent)return;
  const edge=()=>{const r=inp.getBoundingClientRect(),rad=parseFloat(getComputedStyle(inp).borderTopRightRadius)||0;return{x:r.right-rad-22+scrollX,y:r.top+scrollY}};
  if(SIT){if(SIT.sat){const e=edge();SIT.place(e.x,e.y+7.5)}return}
  const V=document.createElement('div');V.className='ny-visit';V.setAttribute('aria-hidden','true');
  V.innerHTML=`<svg viewBox="-30 -60 60 66"><g class="fx"></g><g class="vb"><g class="body">${GNOME_FIG}</g></g></svg><div class="ny-say"></div>`;
  const S=SIT={V,stop:0,sat:0},sayE=V.querySelector('.ny-say'),body=V.querySelector('.body'),LG=[...V.querySelectorAll('.legs > *')],AL=V.querySelector('.aL'),AR=V.querySelector('.aR');
  const L0=LG.map(e=>['x1','y1','x2','y2','cx','cy'].map(k=>[k,e.getAttribute(k)]).filter(x=>x[1]!=null));
  const still=()=>{LG.forEach((e,i)=>L0[i].forEach(([k,v])=>e.setAttribute(k,v)));LG.concat([AL,AR]).forEach(e=>e.removeAttribute('transform'))};
  const say=t=>{if(!t){sayE.classList.remove('on');return}sayE.textContent=t;sayE.classList.add('on');sayE.style.marginLeft='0px';requestAnimationFrame(()=>{const r=sayE.getBoundingClientRect(),dx=Math.min(0,innerWidth-8-r.right)+Math.max(0,8-r.left);sayE.style.marginLeft=dx+'px'})};
  const mode=m=>{V.className='ny-visit'+(m?' '+m:'')};
  let X=0,Y=0,F=1;
  const place=S.place=(x,y,o)=>{o=o||{};X=x;Y=y;V.style.left=x+'px';V.style.top=y+'px';V.style.transform=`scale(${o.sx||1},${o.sy||1})`;body.setAttribute('transform',`scale(${F},1) rotate(${o.r||0})`)};
  const puff=(x,y,n)=>{for(let i=0;i<n;i++){const d=document.createElement('i');d.className='ny-puff';d.style.left=(x+(Math.random()-.5)*30)+'px';d.style.top=(y-Math.random()*6)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),700)}};
  const phase=(d,f)=>new Promise(res=>{let t0=0;const st=now=>{if(S.stop||!V.isConnected)return;if(!t0)t0=now;const k=Math.min(1,(now-t0)/d);f(k,now);k<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});
  const wait=d=>new Promise(r=>setTimeout(r,d));
  const leg=(i,hx,hy,fx,fy,rot)=>{LG[i].setAttribute('x1',hx);LG[i].setAttribute('y1',hy);LG[i].setAttribute('x2',fx.toFixed(2));LG[i].setAttribute('y2',fy.toFixed(2));LG[i+2].setAttribute('cx',(fx-1).toFixed(2));LG[i+2].setAttribute('cy',(fy+.3).toFixed(2));LG[i+2].setAttribute('transform',`rotate(${rot.toFixed(1)} ${(fx-1).toFixed(2)} ${(fy+.3).toFixed(2)})`)};
  const gait=(d,amp,hop)=>{const ph=d/30*Math.PI,sn=Math.sin(ph);[[-1,sn],[1,-sn]].forEach(([sd,v],i)=>{const th=v*amp*Math.PI/180,lift=Math.max(0,Math.cos(ph)*(i?-1:1))*2.6,Ln=6.8-lift,hx=sd*2.3;leg(i,hx,-6,hx-Math.sin(th)*Ln,-6+Math.cos(th)*Ln,-v*amp*.5)});
    const a=sn*amp;AL.setAttribute('transform',`rotate(${-a*1.2-20} -2 -15)`);AR.setAttribute('transform',`rotate(${-a*1.2+20} 2 -15)`);return Math.abs(sn)*hop};
  // сидит на краю: ножки свисают и по очереди болтаются, ручки упираются в край
  const dangle=now=>{const t=now/1000,w=Math.sin(t*2*Math.PI/.95);[[-1,w],[1,-w]].forEach(([sd,v],i)=>{const th=v*26*Math.PI/180,kick=Math.max(0,v)*2.4,Ln=9-kick,hx=sd*2.4;leg(i,hx,-5,hx+sd*.6-Math.sin(th)*Ln*.35,-5+Math.cos(th)*Ln,v*18)});
    AL.setAttribute('transform','rotate(-88 -2 -15)');AR.setAttribute('transform','rotate(88 2 -15)');place(X,Y,{r:Math.sin(t*1.3)*2.5})};
  const sit=()=>{const e=edge();F=1;mode('');still();S.sat=1;place(e.x,e.y+7.5);const loop=now=>{if(S.stop||!V.isConnected)return;dangle(now);requestAnimationFrame(loop)};requestAnimationFrame(loop)};
  document.body.appendChild(V);
  const card=document.querySelector('.kpi[data-page="urgent"]');
  if(RM||!card){sit();return}
  (async()=>{
    const cr=card.getBoundingClientRect(),ir=inp.getBoundingClientRect(),cx=Math.min(cr.right-26,ir.right-60)+scrollX,cb=cr.bottom+scrollY,top=ir.top+scrollY;
    // висит на углу карточки
    mode('grip');F=1;place(cx,cb);const hr=V.querySelector('.aL circle').getBoundingClientRect(),hang=cb+(cb-scrollY-(hr.top+hr.height/2))-1;
    await phase(420,k=>place(cx,cb+(hang-cb)*k,{sx:.3+.7*k,sy:.3+.7*k}));
    mode('grip kick');await phase(700,k=>place(cx,hang,{r:Math.sin(k*Math.PI*4)*8}));
    // срывается и падает на поиск
    mode('flail');const fd=Math.max(320,Math.sqrt(Math.max(0,top-hang)/1.4)*55);
    await phase(fd,k=>place(cx-8*k,hang+(top-hang)*k*k,{r:-k*20}));
    mode('');puff(X,Y,7);await phase(260,k=>place(X,Y,{sx:1+.3*Math.sin(Math.PI*k),sy:1-.35*Math.sin(Math.PI*k)}));
    // жалуется
    say('А я.. меня забыли');mode('sad');await phase(1700,k=>place(X,Y,{r:-8+Math.sin(k*Math.PI*2)*2}));
    // бежит к краю строки
    const e=edge(),a={x:X,y:Y},dist=Math.abs(e.x-a.x);F=e.x<a.x?-1:1;mode('jsrun');let lp=0;
    if(dist>4)await phase(Math.max(700,dist*6),k=>{const dd=dist*k,up=gait(dd,38,10);place(a.x+(e.x-a.x)*k,e.y-up,{r:F*7});const st=Math.floor(dd/30);if(st>lp){lp=st;puff(X-F*4,Y)}});
    // садится
    still();F=1;mode('');await phase(300,k=>place(e.x,e.y+7.5*k,{sy:1-.1*Math.sin(Math.PI*k)}));
    sit();setTimeout(()=>{if(SIT===S)say('')},2600)})()}
function gpos(){const g=L&&document.querySelector('.ny-gn');if(!g||!GAT)return;const off=()=>{g.style.display='none'};g.style.display='';
  {const U=document.getElementById('pg-urgent');const u=!!(U&&!U.hidden&&U.offsetParent);sitter(u);if(u)return off()}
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
function destroy(){NY.on=false;H.classList.remove('ny');icons(0);{const T=document.getElementById('ny-top');if(T){const g=T.querySelector('.ny-gar');g&&clearInterval(g._t);T.remove()}}if(L){const g=L.querySelector('.ny-gar');g&&clearInterval(g._t);const gm=document.querySelector('.ny-gn');if(gm){gm._stop&&gm._stop();gm.remove()}sitter(false);L.remove();L=null}snowStop&&snowStop();snowStop=null;ro&&ro.disconnect();mo&&mo.disconnect();NY._rs&&removeEventListener('resize',NY._rs);
  document.querySelectorAll('ny-cap.ny-cap').forEach(c=>c.remove());document.querySelectorAll('.ny-capped').forEach(e=>{e.classList.remove('ny-capped');e.style.removeProperty('overflow');if(e._nyCap){e.style.zIndex='';e._nyCap=null}})}
NY.update();
})();
