// Кабинет студента: что видит студент по статусу. Общий код для кабинета (app/) и страницы moya.html.
(function(){
const DAY=864e5;
const DEF_S={
  work:{lb:'Работа по теме',see:'Идёт работа по вашей теме',todo:'Пока ничего — работа идёт. Если появятся вопросы, я напишу сама.',steps:['Подбор теоретической базы','Поиск источников','Анализ судебной практики','Завершающая проверка']},
  wait:{lb:'У руководителя',see:'Работа у научного руководителя',todo:'Отправьте работу руководителю и перешлите мне его замечания.',steps:[]},
  fix:{lb:'Правки',see:'Вносятся исправления по замечаниям',todo:'Пока ничего. Как будет готово — напишу.',steps:[]},
  done:{lb:'Завершено',see:'Работа завершена',todo:'Удачи на защите!',steps:[]}
};
const DEF_DUR={vkr:30,mag:30,kurs:14,prak:7,other:14};
// настройки «Для студентов» с подстановкой значений по умолчанию
function studCfg(stud,statuses){
  const s0=(stud&&stud.s)||{},out={};
  for(const st of statuses){const id=st.id,d=DEF_S[id]||{lb:st.name||'',see:st.name||'',todo:'',steps:[]},x=s0[id]||{};
    out[id]={lb:typeof x.lb==='string'?x.lb:d.lb,see:typeof x.see==='string'?x.see:d.see,todo:typeof x.todo==='string'?x.todo:d.todo,steps:Array.isArray(x.steps)?x.steps.map(String):d.steps.slice()}}
  return {s:out,dur:{...DEF_DUR,...((stud&&stud.dur)||{})}};
}
const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
// statuses: [{id,name}] в порядке настроек; st: {status,since(ms),kind}
function studView(cfg,statuses,st,now){
  now=now||Date.now();const c=cfg.s[st.status]||{lb:'',see:'Работа в процессе',todo:'',steps:[]};
  const road=statuses.filter(x=>(cfg.s[x.id]||{}).lb).map(x=>({id:x.id,lb:cfg.s[x.id].lb}));
  let cur=road.findIndex(x=>x.id===st.status);
  const res={road,cur,see:c.see||'Работа в процессе',todo:c.todo||'',steps:[],step:-1,end:null,done:st.status==='done'};
  const n=c.steps.filter(Boolean).length;
  if(n){const days=Math.max(1,+cfg.dur[st.kind]||+cfg.dur.other||30),since=sod(st.since||now),len=days*DAY/n;
    const idx=Math.min(n-1,Math.max(0,Math.floor((now-since)/len)));
    res.steps=c.steps.filter(Boolean).map((t,i)=>({t,end:since+Math.round(len*(i+1))-DAY}));
    res.step=idx;res.end=res.steps[n-1].end;res.cur_t=res.steps[idx].t}
  return res;
}
const RUM=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const dmy=t=>{const d=new Date(t);return d.getDate()+' '+RUM[d.getMonth()]};
// код: 8 знаков без похожих букв (0/O, 1/I/L)
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode(){const a=new Uint32Array(8);crypto.getRandomValues(a);return [...a].map(x=>ABC[x%ABC.length]).join('')}
const fmtCode=c=>String(c||'').replace(/^(.{4})(.+)$/,'$1-$2');
const DEF_ST=[{id:'work',name:'В работе'},{id:'fix',name:'Правки'},{id:'wait',name:'Ждём ответ'},{id:'done',name:'Сдано'}];
window.STUD={DEF_S,DEF_DUR,DEF_ST,studCfg,studView,dmy,newCode,fmtCode};
})();
