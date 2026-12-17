/* Новогоднее оформление: ветки ели по углам, живая гирлянда, снежинки, снег на карточках и кнопке.
   Картинки — в папке ny/. Включается: на всём сайте — владельцем (таблица site_flags, k='ny');
   в своём кабинете — тумблером «Новогодняя тема». */
(function(){
const H=document.documentElement,me=document.currentScript,CAB=me&&me.hasAttribute('data-cab'),CAPS=(me&&me.dataset.caps)||'';const FRONT=(me&&me.dataset.front)||'';const SNOWIN=(me&&me.dataset.snowin)||'';
const BASE=new URL('ny/',me&&me.src?me.src:location.href).href,IMG=n=>BASE+n+'.webp';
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
#ny-layer img{position:absolute;display:block;height:auto;max-width:none;user-select:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.ny-tl{left:-10px;top:-8px;width:var(--nys)}.ny-tr{right:-10px;top:-8px;width:var(--nys)}
.ny-bl{left:-8px;bottom:calc(100vw * 260 / 3840 * .45);width:calc(var(--nys) * 1.15)}.ny-br{right:-8px;bottom:calc(100vw * 260 / 3840 * .45);width:calc(var(--nys) * 1.15)}
#ny-layer .ny-drift{position:absolute;left:0;right:0;bottom:0;aspect-ratio:3840/260;background:url(${IMG('drift')}) 0 100%/100% 100% no-repeat}) 0 30 fill / 0 30px round}
#ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:29}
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
  function frame(){T+=.016;x.clearRect(0,0,W,Hh);const Lg=light();
    for(const f of F){if(!RM&&f.t!==3){const sp=f.t===0?.22:f.t===1?.34:.5;f.y+=sp*(1+f.R*.02)/innerHeight;f.w+=.01;f.a+=f.va;if(f.y>1.05){f.y=-.05;f.x=Math.random()}}
      const px=(f.x+Math.sin(f.w)*.01*(1+f.t))*W,py=f.y*Hh,R=f.R*d;
      if(f.t===0){x.globalAlpha=f.al*(Lg?.8:.85);x.fillStyle=Lg?'rgb(130,160,195)':'#fff';x.beginPath();x.arc(px,py,R,0,6.29);x.fill();continue}
      if(f.t===3){const s=im.star;if(!s.complete||!s.naturalWidth)continue;x.globalAlpha=Math.max(0,Math.sin(T*1.3+f.ph))**3*(Lg?.8:.9);const z=R*3.2;x.drawImage(s,px-z/2,py-z/2,z,z*s.naturalHeight/s.naturalWidth);if(x.globalAlpha<.01&&Math.random()<.02){f.x=Math.random();f.y=Math.random()}continue}
      x.globalAlpha=f.al*(f.t===2?.75:.9);x.save();x.translate(px,py);x.rotate(f.a);
      if(Lg){const s=drawn(Math.round(R),'rgb(120,150,185)');x.drawImage(s,-s.width/2,-s.height/2)}
      else{const s=im[f.img];if(s.complete&&s.naturalWidth){const z=R*2.4;x.drawImage(s,-z/2,-z/2,z,z*s.naturalHeight/s.naturalWidth)}}
      x.restore()}
    x.globalAlpha=1;if(!RM)raf=requestAnimationFrame(frame)}
  frame();return()=>{cancelAnimationFrame(raf);removeEventListener('resize',rs);c.remove()}}

function size(){if(!L)return;const h=Math.max(document.body.offsetHeight,innerHeight);if(Math.abs(L.offsetHeight-h)>2)L.style.height=h+'px'}
function relayout(){if(!L)return;L.style.setProperty('--nys',Math.round(Math.max(130,Math.min(270,innerWidth*.16)))+'px');const og=L.querySelector('.ny-gar');if(og){clearInterval(og._t);og.replaceWith(garland())}}
function build(){NY.on=true;H.classList.add('ny');if(!document.getElementById('ny-css')){const s=document.createElement('style');s.id='ny-css';s.textContent=CSS+(FRONT?`html.ny :is(${FRONT}){position:relative;z-index:31}`:'');document.head.appendChild(s)}
  const go=()=>{if(!NY.on||L)return;L=document.createElement('div');L.id='ny-layer';L.setAttribute('aria-hidden','true');
    L.innerHTML=['tl','tr','bl','br'].map(n=>`<img class="ny-${n}" src="${IMG(n)}" alt="" decoding="async">`).join('')+'<div class="ny-drift"></div>';
    L.appendChild(garland());document.body.appendChild(L);relayout();size();snowStop=snow();caps();
    ro=new ResizeObserver(size);ro.observe(document.body);let rt;const onRs=()=>{clearTimeout(rt);rt=setTimeout(()=>{relayout();size();caps()},200)};addEventListener('resize',onRs);NY._rs=onRs;
    mo=new MutationObserver(()=>{clearTimeout(capT);capT=setTimeout(()=>{caps();size()},150)});mo.observe(document.body,{childList:true,subtree:true})};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go)}
function destroy(){NY.on=false;H.classList.remove('ny');if(L){const g=L.querySelector('.ny-gar');g&&clearInterval(g._t);L.remove();L=null}snowStop&&snowStop();snowStop=null;ro&&ro.disconnect();mo&&mo.disconnect();NY._rs&&removeEventListener('resize',NY._rs);
  document.querySelectorAll('ny-cap.ny-cap').forEach(c=>c.remove());document.querySelectorAll('.ny-capped').forEach(e=>{e.classList.remove('ny-capped');e.style.removeProperty('overflow');if(e._nyCap){e.style.zIndex='';e._nyCap=null}})}
NY.update();
})();
