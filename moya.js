// Страница «Моя работа»: студент вводит код и видит свои работы и этапы.
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=window.STUDENTS_CONFIG||{},S=window.STUD;
const KEY='myCode';
const clean=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const rub=n=>(Math.round(+n||0)).toLocaleString('ru-RU')+' ₽';
const DAY=864e5,today=()=>{const d=new Date();d.setHours(0,0,0,0);return +d};
const pd=s=>{if(!s)return null;const m=String(s).match(/^(\d{4})-(\d\d)-(\d\d)/);return m?+new Date(+m[1],m[2]-1,+m[3]):null};
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IC={
  vkr:'<svg viewBox="0 0 24 24"><path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/></svg>',
  book:'<svg viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
  ok:'<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
  msg:'<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>'};
let fails=0,lockUntil=0,D=null,code='',cur=0;

async function fetchCard(c){
  const r=await fetch(`${C.url}/rest/v1/rpc/student_card`,{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify({p_code:c})});
  if(!r.ok)throw new Error('net');
  return await r.json();
}
// реферальная программа: свои функции в базе (update6.sql). Нет функций — блок скидки просто не показывается
async function rpc(n,body){const r=await fetch(`${C.url}/rest/v1/rpc/${n}`,{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw new Error('net');return await r.json()}
async function loadRef(){try{D.ref=await rpc('student_ref',{p_code:code})}catch{D.ref=null}}
function showIn(msg){document.body.classList.remove('inn');$('s-card').hidden=true;$('s-ld').hidden=true;$('s-in').hidden=false;$('se').hidden=!msg;$('se').textContent=msg||''}
async function open(c,fromForm){
  c=clean(c);
  if(c.length<8){showIn(fromForm?'В коде 8 знаков — проверьте, пожалуйста.':'');return}
  if(Date.now()<lockUntil){showIn('Слишком много попыток. Подождите минуту и попробуйте снова.');return}
  $('s-in').hidden=true;$('s-ld').hidden=false;
  let d;try{d=await fetchCard(c)}catch(e){showIn('Не удалось связаться с сервером. Проверьте интернет и попробуйте ещё раз.');return}
  if(!d||!Array.isArray(d.works)||!d.works.length){fails++;if(fails>=5){lockUntil=Date.now()+60e3;fails=0}try{localStorage.removeItem(KEY)}catch{}showIn(fromForm?'Код не найден. Проверьте его или напишите своему консультанту.':'');return}
  fails=0;try{localStorage.setItem(KEY,c)}catch{}
  D=d;code=c;cur=0;await loadRef();render();discCheck();
}
function greet(){const h=new Date().getHours();return h<5?'Доброй ночи':h<12?'Доброе утро':h<18?'Добрый день':'Добрый вечер'}
function ring(p,txt){const C2=2*Math.PI*80;return `<div class="ring"><svg viewBox="0 0 190 190" aria-hidden="true"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e2a6"/><stop offset="1" stop-color="#c99a45"/></linearGradient></defs><circle class="tr" cx="95" cy="95" r="80" fill="none" stroke-width="12"/><circle class="pr" cx="95" cy="95" r="80" fill="none" stroke-width="12" stroke-dasharray="${reduce?(C2*p/100).toFixed(1):0} ${C2.toFixed(1)}" data-to="${(C2*p/100).toFixed(1)}"/></svg><div class="c"><b>${p}%</b><span>путь пройден</span></div></div>`}
function contactBtn(cfg){const l=S.contactLink(cfg.contact);
  const who=cfg.who?`<div class="who">Ваш консультант: <b>${esc(cfg.who)}</b></div>`:'';
  return who+(l?`<a class="b" href="${esc(l.href)}"${l.ext?' target="_blank" rel="noopener"':''}>${IC.msg}${esc(l.label)}</a>`:'')}
function work(w,cfg,statuses){
  const v=S.studView(cfg,statuses,{status:w.status,sneed:w.need,kind:w.kind});
  const dt=cfg.dates,name=w.kind_name||'Работа';
  const pay=w.pay?(()=>{const pr=+w.pay.price||0,pdd=+w.pay.paid||0,left=Math.max(0,pr-pdd),pc=pr?Math.min(100,Math.round(pdd/pr*100)):0;return{pr,pdd,left,pc}})():null;
  const todoCard=t=>`<div class="cd"><div class="lbl">${t}</div><div class="todo2${v.need.length?' has':''}"><span class="ic">${v.need.length?'!':IC.ok}</span><div class="tx">${v.need.length?`<ul class="need">${v.need.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:`<p>${esc(cfg.none)}</p>`}</div>${(c=>c?`<div class="ctc">${c}</div>`:'')(contactBtn(cfg))}</div></div>`;
  const payCard=()=>pay?`<div class="cd pay2"><div class="lbl">Оплата</div><div class="sum">${esc(rub(pay.pdd))} <small>${pay.left?'из '+esc(rub(pay.pr)):'оплачено полностью'}</small></div><div class="mini"><i style="width:${pay.pc}%"></i></div>${pay.left?`<div class="row2"><span>Осталось</span><b>${esc(rub(pay.left))}</b></div>`:''}${dt&&pay.left&&w.pay.next?`<div class="row2"><span>Следующий платёж</span><b>до ${esc(S.dmy(pd(w.pay.next)))}</b></div>`:''}</div>`:'';
  const msgCard=w.msg?`<div class="cd cmt"><div class="lbl">Комментарий консультанта</div><p>${esc(w.msg)}</p></div>`:'';
  if(v.drop){
    return `<div class="hero2 one"><div class="done-h"><h2>${esc(name)} — сопровождение завершено</h2><p>${pay&&pay.left?'Осталось оплатить '+esc(rub(pay.left)):''}</p></div></div>${msgCard}<div class="g2${pay?'':' one'}">${(c=>c?`<div class="cd"><div class="lbl">Связь с консультантом</div><div class="ctc solo">${c}</div></div>`:'')(contactBtn(cfg))}${payCard()}</div>`;
  }
  if(v.done){
    const tl=v.road.map(x=>`<div class="d"><b>${esc(x.lb)}</b>готово</div>`).join('');
    return `<div class="hero2 one"><div class="done-h"><div class="big">${IC.ok}</div><h2>${esc(name)} — работа завершена</h2><p>${dt&&w.since?'Завершена '+esc(S.dmy(Date.parse(w.since))):''}${dt&&w.since&&pay?' · ':''}${pay?(pay.left?'осталось оплатить '+esc(rub(pay.left)):'оплачено полностью'):''}</p></div>${tl?`<div class="tl n${v.road.length}">${tl}</div>`:''}</div>
    ${msgCard}<div class="g2${pay?'':' one'}">${todoCard('Что дальше')}${payCard()}</div>`;
  }
  const big=v.see;
  const stage=v.cur>=0?v.road[v.cur].lb:'';
  const sub=stage&&stage!==big?stage:'';
  const items=v.road.filter(x=>x.id!=='done').map((x,i)=>({t:x.lb,c:i<v.cur?'d':i===v.cur?'on':'',sub:i<v.cur?'готово':i===v.cur?'сейчас':''}));
  const tl=items.length>1?`<div class="tl n${items.length}${items.length>5?' sm':''}" style="--n:${items.length}">${items.map(x=>`<div class="${x.c}"><b>${esc(x.t)}</b>${esc(x.sub)}</div>`).join('')}</div>`:'';
  const inc=v.steps.length?`<details class="inc"><summary><span>Что входит в этот этап</span><small>${v.steps.length} ${plural(v.steps.length,'пункт','пункта','пунктов')}</small><i class="chv" aria-hidden="true"></i></summary><ul>${v.steps.map(t=>`<li><i></i>${esc(t)}</li>`).join('')}</ul></details>`:'';
  const rd=v.road.filter(x=>x.id!=='done');
  const stats=[];
  const dl=pd(w.deadline);
  if(dt&&dl){const n=Math.round((dl-today())/DAY);stats.push(`<div class="st"><small>До сдачи работы</small><b>${n>0?`<em>${n}</em> ${plural(n,'день','дня','дней')}`:n===0?'<em>сегодня</em>':'<em>скоро</em>'}</b><span>срок — ${esc(S.dmy(dl))}</span></div>`)}
  // путь работы уже показан шкалой в верхнем блоке
  if(pay)stats.push(`<div class="st"><small>Оплачено</small><b><em>${esc(rub(pay.pdd))}</em></b><span>${pay.left?'из '+esc(rub(pay.pr))+(dt&&w.pay.next?' · платёж до '+esc(S.dmy(pd(w.pay.next))):''):'оплачено полностью'}</span><div class="mini"><i style="width:${pay.pc}%"></i></div></div>`);
  const near=[];
  if(dt){if(pay&&pay.left&&w.pay.next)near.push([pd(w.pay.next),`Платёж ${rub(pay.left)}`]);if(dl)near.push([dl,'Сдача работы'])}
  const nr=near.filter(x=>x[0]&&x[0]>=today()).sort((a,b)=>a[0]-b[0]).slice(0,3);
  const nearCard=nr.length?`<div class="cd"><div class="lbl">Ближайшее</div>${nr.map((x,i)=>`<div class="row2${i?'':' f'}"><span>${esc(S.dmy(x[0]))}</span><b>${esc(x[1])}</b></div>`).join('')}</div>`:'';
  return `<div class="hero2${v.pct==null?' one':''}">${v.pct!=null?ring(v.pct):''}<div class="now2"><div class="lbl">Сейчас</div><h2>${esc(big)}</h2>${sub?`<p>${esc(sub)}</p>`:''}${tl}${inc}</div></div>
  ${stats.length?`<div class="stats n${stats.length}">${stats.join('')}</div>`:''}
  ${msgCard}<div class="g2${nearCard?'':' one'}">${todoCard('Что нужно от вас')}${nearCard}</div>`;
}
const RST={wait:'ждёт подтверждения',ok:'засчитан',okw:'подтвердил(а) · засчитается после первой оплаты',no:'отклонил(а)',exp:'не ответил(а) за 14 дней',del:'отменено консультантом'};
function refBody(){const r=D.ref||{},it=Array.isArray(r.items)?r.items:[],inv=r.in,out=Array.isArray(r.out)?r.out:[];
  $('dsBody').innerHTML=(inv&&inv.status==='wait'?`<div class="rfin"><p><b>${esc(inv.name)}</b> указал(а), что пригласил(а) вас. Это так?</p><div class="rfb"><button type="button" class="b g" data-ra="1">Подтвердить</button><button type="button" class="b" data-ra="0">Нет, это не так</button></div></div>`:'')+
  `<div class="dsnow">${it.length?`<div class="lbl2">Из чего складывается ваша скидка</div>${it.map(x=>`<div class="dsr"><b>+${+x.p}%</b><span>${esc(x.t||'')}</span></div>`).join('')}`:''}<div class="dsr${it.length?' dst':''}"><b>${+r.disc||0}%</b><span>ваша скидка сейчас${r.max!=null&&+r.sum>+r.disc?` — это максимум`:''}</span></div></div>
  <div class="rfinv"><button type="button" class="b g" id="rfOpen">Пригласить друга</button><div class="rfmy"><span>Ваш код для друзей</span><b>${esc(r.code||'')}</b><small>Назовите его другу, если он пригласил вас</small></div></div>
  <p class="rfnote">Пригласить можно только того, кто уже начал работу с консультантом: личный кабинет открывается вместе с началом работы, зарегистрироваться в нём самостоятельно нельзя. Если друг только собирается обратиться, расскажите ему о консультанте — пригласить его здесь получится, как только у него появится кабинет.</p>
  ${out.length?`<div class="lbl2">Ваши приглашения</div><div class="rfl">${out.map(x=>`<div class="rfr ${esc(x.status)}"><span>${esc(x.name||'Друг')}</span><small>${RST[x.status]||''}</small></div>`).join('')}</div>`:''}
  <div class="lbl2">Как это работает</div>
  <ol class="dso"><li><b>Пригласите друга</b> — нажмите «Пригласить друга» и введите его код для друзей (он есть у друга в кабинете, в «Реферальной программе»). Пригласить можно того, кто начал заниматься позже вас — в течение 30 дней.</li><li><b>Друг подтверждает</b> приглашение у себя в кабинете в течение 14 дней. Засчитывается друг, который подтвердил и внёс первую оплату.</li><li><b>Каждые 3 таких друга — +5%</b> к вашей скидке. Скидка действует на ваши следующие оплаты.</li>${r.max!=null?`<li><b>Максимальная скидка — ${+r.max}%.</b> Больше неё скидка не вырастет, сколько бы друзей вы ни пригласили.</li>`:''}</ol>`;
  if(inv&&inv.status==='ok')$('dsBody').insertAdjacentHTML('afterbegin',`<p class="rfok">✓ Вы подтвердили приглашение от <b>${esc(inv.name)}</b></p>`)}
async function refReload(){await loadRef();const y=scrollY;render();scrollTo(0,y);if($('dsd').open)refBody();discCheck()}
// разовое поздравление, когда скидка выросла
function discCheck(){const r=D&&D.ref;if(!r)return;const k='discSeen:'+code,now=+r.disc||0;let was=null;try{was=localStorage.getItem(k)}catch{}
  const save=()=>{try{localStorage.setItem(k,String(now))}catch{}};
  if(was===null?now<=0:now<=+was){save();return}
  const show=(n=0)=>{if(document.querySelector('dialog[open]:not(#cgd)')&&n<120)return setTimeout(()=>show(n+1),500);if($('cgd').open)return;
    $('cgP').textContent=now+'%';$('cgTx').innerHTML=`Ваша персональная скидка ${was!==null&&+was>0?'выросла до':'теперь'} <b>${now} %</b>. Она действует на ваши следующие оплаты.`;
    $('cgIt').innerHTML=(r.items||[]).length?`<div class="dsnow">${r.items.map(x=>`<div class="dsr"><b>+${+x.p}%</b><span>${esc(x.t||'')}</span></div>`).join('')}</div>`:'';
    const fx=document.querySelector('#cgd .cgfx');fx.innerHTML=Array.from({length:34},()=>`<i style="left:${Math.random()*100}%;animation-delay:${(Math.random()*.9).toFixed(2)}s;background:${['#f2d898','#d2a957','#fff3d0','#e8b86a','#86d9a0'][Math.random()*5|0]}"></i>`).join('');
    $('cgd').showModal();save()};
  setTimeout(show,700)}
function render(){
  const d=D,statuses=Array.isArray(d.statuses)&&d.statuses.length?d.statuses:S.DEF_ST,cfg=S.studCfg(d.stud,statuses);
  const ws=d.works;if(cur>=ws.length)cur=0;
  const tabs=ws.length?`<div class="tabs" role="tablist">${ws.map((w,i)=>`<button type="button" class="tab${i===cur?' on':''}" role="tab" aria-selected="${i===cur}" data-w="${i}"><span class="ti">${w.kind==='vkr'||w.kind==='mag'?IC.vkr:IC.book}</span><span><b>${esc(w.kind_name||'Работа '+(i+1))}</b><small${w.status==='done'?' class="ok"':''}>${w.status==='done'?'✓ завершена':w.status==='drop'?'завершена':'<span class="dot"></span>в работе'}</small></span></button>`).join('')}</div>`:'';
  $('s-card').innerHTML=`<div class="hi"><div><div class="ey">Ваш кабинет<span class="chip ecode">Код: <b>${esc(S.fmtCode(code))}</b></span></div><h1>${esc(greet())}, ${esc(d.first||d.name)}!</h1><p>${ws.length>1?'Вот как продвигаются ваши работы':'Вот как продвигается ваша работа'}</p></div>
  </div>
  <div class="trow">${tabs||'<div></div>'}${d.ref?`<div class="disc"><div class="dv"><b>${+d.ref.disc||0}<small>%</small></b></div><div class="dt"><p>На данный момент <b>${+d.ref.disc||0} %</b> составляет ваша персональная скидка</p><button type="button" id="discMore"${d.ref.in&&d.ref.in.status==='wait'?' class="ping"':''}>Реферальная программа</button></div></div>`:''}</div><div id="wb">${work(ws[cur],cfg,statuses)}</div>
  <div class="foot2">Этапы обновляются автоматически</div>`;
  $('s-ld').hidden=true;$('s-in').hidden=true;$('s-card').hidden=false;
  document.body.classList.add('inn');if($('discMore'))$('discMore').onclick=()=>{refBody();$('dsd').showModal()};
  if(!reduce)requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.ring .pr').forEach(c=>{const t=c.getAttribute('stroke-dasharray').split(' ')[1];c.setAttribute('stroke-dasharray',c.dataset.to+' '+t)})));
}
$('s-card').addEventListener('click',e=>{const t=e.target.closest('[data-w]');if(!t||+t.dataset.w===cur)return;cur=+t.dataset.w;render()});
$('sc').addEventListener('input',e=>{const c=clean(e.target.value).slice(0,8);e.target.value=c.length>4?c.slice(0,4)+'-'+c.slice(4):c});
$('sf').addEventListener('submit',e=>{e.preventDefault();open($('sc').value,true)});
// код из ссылки (?c=...) — запоминаем и убираем из адресной строки
const q=new URLSearchParams(location.search).get('c');
if(q){history.replaceState(null,'',location.pathname);open(q,true)}
else{let k='';try{k=localStorage.getItem(KEY)||''}catch{}if(k)open(k,false)}
// «Выход» в шапке: забыть код и вернуться ко входу
document.getElementById('nout').addEventListener('click',()=>{try{localStorage.removeItem(KEY)}catch{}$('sc').value='';showIn('');scrollTo(0,0);$('sc').focus()});
// окно программы: подтверждение и приглашение
$('dsBody').addEventListener('click',async e=>{const a=e.target.closest('[data-ra]');if(a){const inv=D.ref&&D.ref.in;if(!inv)return;a.disabled=true;
    try{const r=await rpc('ref_answer',{p_code:code,p_id:inv.id,p_ok:a.dataset.ra==='1'});if(r&&r.err)alert(r.err)}catch{alert('Не удалось связаться с сервером')}await refReload();return}
  if(e.target.closest('#rfOpen')){$('rfc').value='';$('rfe').hidden=true;$('rfd').showModal();$('rfc').focus()}});
$('rfc').addEventListener('input',e=>{e.target.value=clean(e.target.value).slice(0,6);$('rfe').hidden=true});
$('rff').addEventListener('submit',async e=>{e.preventDefault();const f=clean($('rfc').value),er=$('rfe');
  if(f.length!==6){er.hidden=false;er.className='rfe';er.textContent='В коде друга 6 знаков';return}
  $('rfgo').disabled=true;let r;try{r=await rpc('ref_invite',{p_code:code,p_friend:f})}catch{r={err:'Не удалось связаться с сервером'}}$('rfgo').disabled=false;
  er.hidden=false;if(r&&r.ok){er.className='rfe ok';er.textContent=`Готово! ${r.name||'Друг'} увидит приглашение у себя в кабинете. Как только подтвердит — оно засчитается.`;$('rfc').value='';await refReload()}else{er.className='rfe';er.textContent=(r&&r.err)||'Не получилось'}});
$('rfx').onclick=()=>$('rfd').close();$('rfd').addEventListener('click',e=>{if(e.target===$('rfd'))$('rfd').close()});
})();
