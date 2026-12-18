// Кабинет студента: что видит студент по статусу. Общий код для кабинета (app/) и страницы moya.html.
(function(){
const DEF_S={
  start:{lb:'Начало',see:'Работа принята — скоро начнём',need:[{t:'Прислать методичку и требования кафедры',auto:true},{t:'Прислать тему работы',auto:false}],steps:[]},
  agree:{lb:'Согласование',see:'Согласуем тему и план с руководителем',need:[{t:'Согласовать план с руководителем',auto:true},{t:'Переслать мне замечания руководителя',auto:false}],steps:[]},
  work:{lb:'Работа по теме',see:'Идёт работа по вашей теме',need:[{t:'Прислать методичку и требования кафедры',auto:false},{t:'Согласовать тему с руководителем',auto:false},{t:'Ответить на мои вопросы по теме',auto:false}],steps:['Подбор теоретической базы','Поиск источников','Анализ судебной практики','Завершающая проверка']},
  wait:{lb:'У руководителя',see:'Работа у научного руководителя',need:[{t:'Отправить работу руководителю',auto:false},{t:'Переслать мне замечания руководителя',auto:true}],steps:[]},
  fix:{lb:'Правки',see:'Вносятся исправления по замечаниям',need:[{t:'Прислать замечания руководителя',auto:false},{t:'Уточнить срок сдачи',auto:false}],steps:[]},
  drop:{lb:'',see:'Сопровождение завершено',need:[],steps:[]},
  done:{lb:'Завершено',see:'Работа завершена',need:[{t:'Подготовиться к защите',auto:true}],steps:[]}
};
const NONE='На данном этапе ничего не требуется.';
// настройки «Для студентов» с подстановкой значений по умолчанию
const one=(x,d)=>({lb:typeof x.lb==='string'?x.lb:d.lb,see:typeof x.see==='string'?x.see:d.see,need:(Array.isArray(x.need)?x.need:d.need).map(n=>typeof n==='string'?{t:n,auto:false}:{t:String((n&&n.t)||''),auto:!!(n&&n.auto)}),steps:Array.isArray(x.steps)?x.steps.map(String):d.steps.slice()});
// kinds — если передан, у каждого типа работы появятся свои настройки (по умолчанию — копия общих)
function studCfg(stud,statuses,kinds){
  const s0=(stud&&stud.s)||{},out={};
  for(const st of statuses){const id=st.id,d=DEF_S[id]||{lb:st.name||'',see:st.name||'',need:[],steps:[]};out[id]=one(s0[id]||{},d)}
  const k0=(stud&&stud.k&&typeof stud.k==='object')?stud.k:{},K={},ids=kinds?kinds.map(k=>k.id):Object.keys(k0);
  for(const kid of ids){const kk=k0[kid]||{},ks=kk.s||{},o={order:kOrder(kk.order,statuses),off:(Array.isArray(kk.off)?kk.off:[]).filter(id=>id!=='work'&&id!=='done'&&id!=='drop'&&statuses.some(x=>x.id===id)),s:{}};
    for(const st of statuses)o.s[st.id]=one(ks[st.id]||{},out[st.id]);K[kid]=o}
  return {s:out,k:K,none:String((stud&&stud.none)||'').trim()||NONE,who:String((stud&&stud.who)||''),contact:String((stud&&stud.contact)||''),dates:!!(stud&&stud.dates)};
}
// порядок статусов у типа работы: сохранённый, новые статусы — на своё место из общего списка
function kOrder(ord,statuses){const all=statuses.map(x=>x.id);let o=(Array.isArray(ord)?ord:[]).filter((id,i,a)=>all.includes(id)&&a.indexOf(id)===i);
  for(const id of all)if(!o.includes(id)){const gi=all.indexOf(id);let at=o.length;for(let j=gi+1;j<all.length;j++){const p=o.indexOf(all[j]);if(p>-1){at=p;break}}o.splice(at,0,id)}return o}
const sortKind=(stud,kind,list,id=x=>x.id)=>{const k=kind&&stud&&stud.k&&stud.k[kind];if(!k||!Array.isArray(k.order))return list;const o=k.order;return list.slice().sort((a,b)=>{const x=o.indexOf(id(a)),y=o.indexOf(id(b));return (x<0?1e3:x)-(y<0?1e3:y)})};
// какие статусы выключены у типа работы
const kindOff=(stud,kind)=>{const k=kind&&stud&&stud.k&&stud.k[kind];return k&&Array.isArray(k.off)?k.off:[]};
// что нужно от студента сейчас: если вы меняли галочки в этом статусе — ваши, иначе пункты «автоматически»
function needOn(s,status,sneed){const c=s[status];if(!c)return [];const T=c.need.map(n=>n.t).filter(Boolean);
  // пункты задаются только в настройках (тумблеры по статусам); ручные галочки из карточки больше не используются
  return c.need.filter(n=>n.auto&&n.t).map(n=>n.t)}
// statuses: [{id,name}] в порядке настроек; st: {status,sneed}; sneed — {st,on}: ручные галочки «Что нужно от студента» для статуса st. steps — из чего состоит этап (просто список, без смены по дням)
function studView(cfg,statuses,st,now){
  now=now||Date.now();const K=st.kind&&cfg.k&&cfg.k[st.kind],S=K?K.s:cfg.s;
  if(K)statuses=K.order.map(id=>statuses.find(x=>x.id===id)).filter(x=>x&&(!K.off.includes(x.id)||x.id===st.status));
  const c=S[st.status]||{lb:'',see:'Работа в процессе',need:[],steps:[]};
  const road=statuses.filter(x=>x.id!=='drop'&&(S[x.id]||{}).lb).map(x=>({id:x.id,lb:S[x.id].lb}));
  let cur=road.findIndex(x=>x.id===st.status);
  const res={road,cur,see:c.see||'Работа в процессе',need:needOn(S,st.status,st.sneed),steps:[],done:st.status==='done',drop:st.status==='drop'};
  res.steps=c.steps.map(t=>String(t).trim()).filter(Boolean);
  // общий прогресс: этапы до текущего + половина текущего (без отсчёта по дням)
  const rd=road.filter(x=>x.id!=='done'),ci=rd.findIndex(x=>x.id===st.status);
  res.pct=res.done?100:ci<0||!rd.length?null:Math.min(99,Math.round((ci+.5)/rd.length*100));res.stage=ci;res.stages=rd.length
  return res;
}
const RUM=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const dmy=t=>{const d=new Date(t);return d.getDate()+' '+RUM[d.getMonth()]};
// код: 8 знаков без похожих букв (0/O, 1/I/L)
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode(){const a=new Uint32Array(8);crypto.getRandomValues(a);return [...a].map(x=>ABC[x%ABC.length]).join('')}
const fmtCode=c=>String(c||'').replace(/^(.{4})(.+)$/,'$1-$2');
// ссылка для связи: VK, Telegram, WhatsApp, сайт или телефон
function contactLink(v){v=String(v||'').trim();if(!v)return null;
  const d=v.replace(/[^\d+]/g,'');if(/^\+?\d{10,15}$/.test(d)&&!/[a-zа-я]/i.test(v)){let n=d.replace(/^\+/,'');if(n.length===11&&n[0]==='8')n='7'+n.slice(1);if(n.length===10)n='7'+n;return{href:'tel:+'+n,label:'Позвонить',ext:false}}
  if(/^@\w{4,}$/.test(v))v='https://t.me/'+v.slice(1);
  if(!/^https?:\/\//i.test(v))v='https://'+v;
  let u;try{u=new URL(v)}catch{return null}if(!/^https?:$/.test(u.protocol))return null;
  const h=u.hostname.replace(/^www\.|^m\./,'');
  const label=/(^|\.)vk\.(com|ru)$/.test(h)?'Написать в VK':/^(t\.me|telegram\.me)$/.test(h)?'Написать в Telegram':/^(wa\.me|api\.whatsapp\.com)$/.test(h)?'Написать в WhatsApp':/max\.ru$/.test(h)?'Написать в MAX':'Написать';
  return{href:u.href,label,ext:true}}
const DEF_ST=[{id:'start',name:'Начало'},{id:'agree',name:'Согласование'},{id:'work',name:'В работе'},{id:'fix',name:'Правки'},{id:'wait',name:'Ждём ответ'},{id:'done',name:'Сдано'}];
window.STUD={NONE,kindOff,sortKind,needOn,contactLink,DEF_S,DEF_ST,studCfg,studView,dmy,newCode,fmtCode};
})();
