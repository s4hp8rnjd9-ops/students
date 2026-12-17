// Кабинет студента: что видит студент по статусу. Общий код для кабинета (app/) и страницы moya.html.
(function(){
const DEF_S={
  work:{lb:'Работа по теме',see:'Идёт работа по вашей теме',need:['Прислать методичку и требования кафедры','Согласовать тему с руководителем','Ответить на мои вопросы по теме'],steps:['Подбор теоретической базы','Поиск источников','Анализ судебной практики','Завершающая проверка']},
  wait:{lb:'У руководителя',see:'Работа у научного руководителя',need:['Отправить работу руководителю','Переслать мне замечания руководителя'],steps:[]},
  fix:{lb:'Правки',see:'Вносятся исправления по замечаниям',need:['Прислать замечания руководителя','Уточнить срок сдачи'],steps:[]},
  done:{lb:'Завершено',see:'Работа завершена',need:['Подготовиться к защите'],steps:[]}
};
const NONE='На данном этапе ничего не требуется.';
// настройки «Для студентов» с подстановкой значений по умолчанию
function studCfg(stud,statuses){
  const s0=(stud&&stud.s)||{},out={};
  for(const st of statuses){const id=st.id,d=DEF_S[id]||{lb:st.name||'',see:st.name||'',need:[],steps:[]},x=s0[id]||{};
    out[id]={lb:typeof x.lb==='string'?x.lb:d.lb,see:typeof x.see==='string'?x.see:d.see,need:Array.isArray(x.need)?x.need.map(String):d.need.slice(),steps:Array.isArray(x.steps)?x.steps.map(String):d.steps.slice()}}
  return {s:out,none:String((stud&&stud.none)||'').trim()||NONE,who:String((stud&&stud.who)||''),contact:String((stud&&stud.contact)||''),dates:!!(stud&&stud.dates)};
}
// statuses: [{id,name}] в порядке настроек; st: {status,need}; need — отмеченные пункты «Что нужно от студента», показываются только пункты текущего статуса. steps — из чего состоит этап (просто список, без смены по дням)
function studView(cfg,statuses,st,now){
  now=now||Date.now();const c=cfg.s[st.status]||{lb:'',see:'Работа в процессе',need:[],steps:[]};
  const road=statuses.filter(x=>(cfg.s[x.id]||{}).lb).map(x=>({id:x.id,lb:cfg.s[x.id].lb}));
  let cur=road.findIndex(x=>x.id===st.status);
  const res={road,cur,see:c.see||'Работа в процессе',need:(Array.isArray(st.need)?st.need:[]).filter(t=>c.need.includes(t)),steps:[],done:st.status==='done'};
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
const DEF_ST=[{id:'work',name:'В работе'},{id:'fix',name:'Правки'},{id:'wait',name:'Ждём ответ'},{id:'done',name:'Сдано'}];
window.STUD={NONE,contactLink,DEF_S,DEF_ST,studCfg,studView,dmy,newCode,fmtCode};
})();
