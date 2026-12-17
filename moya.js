// Страница «Моя работа»: студент вводит код и видит свой этап.
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=window.STUDENTS_CONFIG||{},S=window.STUD;
const KEY='myCode';
const clean=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const rub=n=>(Math.round(+n||0)).toLocaleString('ru-RU')+' ₽';
let fails=0,lockUntil=0;

async function fetchCard(code){
  const r=await fetch(`${C.url}/rest/v1/rpc/student_card`,{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify({p_code:code})});
  if(!r.ok)throw new Error('net');
  return await r.json();
}
function showIn(msg){$('s-card').hidden=true;$('s-ld').hidden=true;$('s-in').hidden=false;$('se').hidden=!msg;$('se').textContent=msg||''}
async function open(code,fromForm){
  code=clean(code);
  if(code.length<8){showIn(fromForm?'В коде 8 знаков — проверьте, пожалуйста.':'');return}
  if(Date.now()<lockUntil){showIn('Слишком много попыток. Подождите минуту и попробуйте снова.');return}
  $('s-in').hidden=true;$('s-ld').hidden=false;
  let d;try{d=await fetchCard(code)}catch(e){showIn('Не удалось связаться с сервером. Проверьте интернет и попробуйте ещё раз.');return}
  if(!d){fails++;if(fails>=5){lockUntil=Date.now()+60e3;fails=0}try{localStorage.removeItem(KEY)}catch{}showIn(fromForm?'Код не найден. Проверьте его или напишите мне в VK.':'');return}
  fails=0;try{localStorage.setItem(KEY,code)}catch{}
  render(d,code);
}
function render(d,code){
  const statuses=Array.isArray(d.statuses)&&d.statuses.length?d.statuses:S.DEF_ST;
  const cfg=S.studCfg(d.stud,statuses);
  const v=S.studView(cfg,statuses,{status:d.status,since:Date.parse(d.since)||Date.now(),kind:d.kind});
  const road=v.road.map((x,i)=>`<div class="${v.done||i<v.cur?'d':i===v.cur?'on':''}"><i></i>${esc(x.lb)}</div>`).join('');
  const big=v.steps.length?v.cur_t:v.see;
  const sub=v.steps.length?`${esc(v.see)}${v.end?' — ориентировочно до '+esc(S.dmy(v.end)):''}`:'';
  const steps=v.steps.length?`<div class="ssteps">${v.steps.map((s,i)=>{const c=i<v.step?'d':i===v.step?'on':i===v.steps.length-1?'f':'';
    const t=i<v.step?'Завершено':i===v.step?'Сейчас · до '+S.dmy(s.end):i===v.step+1?'Следующий шаг':'Ориентировочно до '+S.dmy(s.end);
    return `<div class="sst ${c}"><i>${i<v.step?'✓':i+1}</i><div><b>${esc(s.t)}</b><span>${esc(t)}</span></div></div>`}).join('')}</div>`:'';
  let pay='';
  if(d.pay){const pr=+d.pay.price||0,pd=+d.pay.paid||0,left=Math.max(0,pr-pd),pc=pr?Math.min(100,Math.round(pd/pr*100)):0;
    const nx=d.pay.next&&left>0?`<div class="srow"><span>Следующий платёж</span><b>до ${esc(S.dmy(Date.parse(d.pay.next)))}</b></div>`:'';
    pay=`<div class="scard"><div class="slbl">Оплата</div><div class="ssum">${esc(rub(pd))} <small>из ${esc(rub(pr))}</small></div><div class="sbar"><i style="width:${pc}%"></i></div>
    <div class="srow"><span>${left?'Осталось':'Статус'}</span><b>${left?esc(rub(left)):'оплачено полностью'}</b></div>${nx}</div>`}
  $('s-card').innerHTML=`<div class="shello"><div><div class="ey">Ваш кабинет</div><h1>${esc(d.name)}</h1>${d.kind_name?`<div class="mut" style="color:var(--mut)">${esc(d.kind_name)}</div>`:''}</div>
  <div class="scode"><span>Код: <b>${esc(S.fmtCode(code))}</b></span><button type="button" id="sout">Ввести другой код</button></div></div>
  <div class="sgrid"><div class="scard">${v.road.length?`<div class="road">${road}</div>`:''}<div class="slbl">Сейчас</div><div class="snow">${esc(big)}</div>${sub?`<div style="color:var(--mut)">${sub}</div>`:''}${steps}</div>
  <div class="sside"><div class="scard stodo"><div class="slbl">Что нужно от вас</div><p>${esc(v.todo||'Пока ничего. Если что-то понадобится — я напишу.')}</p><a class="b" href="https://vk.ru/write423265216" target="_blank" rel="noopener">Написать в VK</a></div>${pay}</div></div>
  <div class="sfoot">Этапы обновляются автоматически. Сроки ориентировочные.</div>`;
  $('s-ld').hidden=true;$('s-in').hidden=true;$('s-card').hidden=false;
  $('sout').onclick=()=>{try{localStorage.removeItem(KEY)}catch{}$('sc').value='';showIn('');$('sc').focus()};
}
$('sc').addEventListener('input',e=>{const c=clean(e.target.value).slice(0,8);e.target.value=c.length>4?c.slice(0,4)+'-'+c.slice(4):c});
$('sf').addEventListener('submit',e=>{e.preventDefault();open($('sc').value,true)});
// код из ссылки (?c=...) — запоминаем и убираем из адресной строки
const q=new URLSearchParams(location.search).get('c');
if(q){history.replaceState(null,'',location.pathname);open(q,true)}
else{let k='';try{k=localStorage.getItem(KEY)||''}catch{}if(k)open(k,false)}
})();
