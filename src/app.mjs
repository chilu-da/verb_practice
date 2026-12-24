import {VERBS} from './verbs.mjs';
import {FIELDS,LABELS,MODES,KEYS,zeroStats,forms,accepts,makeQueue,matches} from './quiz.mjs';
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{ try {return JSON.parse(localStorage.getItem(KEYS[key])) ?? fallback;} catch {return fallback;} };
const save=(key,value)=>{try{localStorage.setItem(KEYS[key], JSON.stringify(value));}catch{/* Private browser sessions may not persist progress. */}};
let stats={...zeroStats(),...read('stats',{})},stars=read('stars',{}),mistakes=read('mistakes',{}),settings=read('settings',{theme:'dark'});
let mode='random',queue=[],current=null,fieldIndex=0,screen='quiz',nextTimer=0,started=0,listDirty=false,modalFocus=null;
const input=k=>$('in-'+k),submit=k=>$('submit-'+k);
function icon(name){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');svg.setAttribute('viewBox','0 0 256 256');svg.setAttribute('class','icon');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#i-'+name);svg.append(use);return svg;}
function node(tag,txt,cls){let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;}
function theme(name){
  const light=name==='light',label= light?'ダークモードに切り替え':'ライトモードに切り替え';
  document.documentElement.dataset.theme=light?'light':'dark';settings.theme=light?'light':'dark';
  $('theme').replaceChildren(icon(light?'moon':'sun'));$('theme').setAttribute('aria-label',label);$('theme').title=label;
}
$('theme').addEventListener('click',()=>{theme(settings.theme==='dark'?'light':'dark');save('settings',settings);});
theme(settings.theme);
function time(){if(!started)return;const elapsed=Date.now()-started;if(elapsed>0&&elapsed<60000){stats.time+=elapsed;save('stats',stats);}started=0;}
function feedback(txt,error=false){$('feedback').textContent=txt;$('feedback').dataset.error=String(error);}
function syncFields(){FIELDS.forEach((k,i)=>{const inactive=!current||i!==fieldIndex;input(k).disabled=inactive;submit(k).disabled=inactive;});}
function nextQuestion(focus=false){
  clearTimeout(nextTimer);nextTimer=0;
  if(!queue.length)queue=makeQueue(VERBS,mode,stars,mistakes);
  current=queue.pop()||null;fieldIndex=0;
  $('meaning').textContent=current?.meaning??(mode==='checked'?'スター付きの単語はありません':'この範囲に単語はありません');
  feedback(!current&&mode==='checked'?'単語帳でスターを付けると出題されます。':'');
  for(const k of FIELDS){input(k).value='';input(k).classList.remove('is-correct');input(k).removeAttribute('aria-invalid');}
  syncFields();if(focus&&screen==='quiz'&&current&&matchMedia('(pointer:fine)').matches)input('base').focus();
}
function grade(key){
  if(!current||FIELDS[fieldIndex]!==key||input(key).disabled)return;
  const el=input(key),val=el.value.trim();if(!val){el.focus();feedback(LABELS[key]+'を入力してください。',true);return;}
  time();stats.total++;
  if(accepts(val,current[key])){
    stats.correct++;el.removeAttribute('aria-invalid');el.classList.add('is-correct');fieldIndex++;syncFields();
    const next=FIELDS[fieldIndex];
    if(next){feedback(LABELS[key]+'は正解です。');input(next).focus();}
    else {feedback('3つとも正解です。');nextTimer=setTimeout(()=>nextQuestion(true),800);}
  }else{
    stats.miss++;mistakes[current.base]=(mistakes[current.base]||0)+1;save('mistakes',mistakes);
    el.setAttribute('aria-invalid','true');feedback(LABELS[key]+'が違います。もう一度入力してください。',true);
    el.focus();el.select();started=Date.now();
  }
  save('stats',stats);
}
for(const k of FIELDS){
  input(k).addEventListener('focus',()=>{started=Date.now();});
  input(k).addEventListener('blur',time);
  input(k).addEventListener('input',()=>{if(input(k).getAttribute('aria-invalid')==='true'){input(k).removeAttribute('aria-invalid');feedback('');}if(!started)started=Date.now();});
  input(k).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!e.repeat){e.preventDefault();grade(k);}});
  submit(k).addEventListener('click',()=>grade(k));
}
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
  if(mode===b.dataset.mode)return;
  time();mode=MODES.includes(b.dataset.mode)?b.dataset.mode:'random';queue=[];listDirty=false;
  document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===mode)));nextQuestion();
}));
function paintStar(b,v){const active=Boolean(stars[v.base]);b.setAttribute('aria-label',v.base+'のスター');b.setAttribute('aria-pressed',String(active));b.replaceChildren(icon(active?'star-fill':'star'));}
function showDetail(v,trigger){
  modalFocus=trigger;$('detail-title').textContent=v.meaning;
  for(const k of FIELDS)$('d-'+k).textContent=forms(v[k]).join(' / ');
  $('detail').showModal();$('close').focus();
}
$('close').onclick=()=>$('detail').close();
for(const id of ['detail','confirm']){
  $(id).addEventListener('click',e=>{if(e.target!==$(id))return;const r=$(id).getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$(id).close();});
  $(id).addEventListener('close',()=>{if(modalFocus?.isConnected)modalFocus.focus();modalFocus=null;});
}
function renderList(){
  const parent=$('results');parent.replaceChildren();let count=0;
  for(const code of MODES.slice(2)){
    const vs=VERBS.filter(v=>v.type===code&&matches(v,$('search').value));if(!vs.length)continue;count+=vs.length;
    parent.append(node('h3',code+'型'));
    for(const v of vs){
      const row=node('div',null,'verb-item'),star=node('button',null,'star inline-flex items-center justify-center size-11 shrink-0 rounded-control hover:bg-muted'),word=node('button',null,'word'),group=node('span'),eng=node('strong',v.base),others=node('small',forms(v.past).join(' / ')+' · '+forms(v.pp).join(' / '));
      star.type=word.type='button';paintStar(star,v);
      star.onclick=()=>{stars[v.base]=!stars[v.base];save('stars',stars);paintStar(star,v);if(mode==='checked'){listDirty=true;queue=[];}};
      group.lang='en';group.append(eng,others);word.append(group,node('span',v.meaning,'translation'),icon('caret-right'));word.onclick=()=>showDetail(v,word);
      row.append(star,word);parent.append(row);
    }
  }
  if(!count)parent.append(node('p','「'+$('search').value+'」に一致する単語はありません。','empty'));
}
$('search').addEventListener('input',renderList);
function renderStats(){
  $('stat-total').textContent=stats.total;$('stat-correct').textContent=stats.correct;$('stat-miss').textContent=stats.miss;
  $('stat-accuracy').textContent=(stats.total?Math.round(100*stats.correct/stats.total):0)+'%';
  $('stat-average').textContent=(stats.total?stats.time/1000/stats.total:0).toFixed(1)+'秒';
  const box=$('mistakes');box.replaceChildren();const ranked=VERBS.filter(v=>Number(mistakes[v.base])>0).sort((a,b)=>mistakes[b.base]-mistakes[a.base]);
  for(const v of ranked){const row=node('div',null,'mistake');row.append(node('strong',v.base),node('small',v.meaning),node('span',mistakes[v.base]+'回'));box.append(row);}
  if(!ranked.length)box.append(node('p','まだ間違いはありません。','empty'));
}
$('reset').onclick=()=>{modalFocus=$('reset');$('confirm').showModal();$('keep').focus();};
$('keep').onclick=()=>$('confirm').close();
$('clear').onclick=()=>{stats=zeroStats();mistakes={};save('stats',stats);save('mistakes',mistakes);queue=[];renderStats();$('confirm').close();};
function screenTo(id){
  if(!['quiz','list','stats'].includes(id))id='quiz';
  time();screen=id;
  document.querySelectorAll('main > section').forEach(s=>s.hidden=s.id!==id);
  document.querySelectorAll('[data-screen]').forEach(b=>{if(b.dataset.screen===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  if(id==='list')renderList();if(id==='stats')renderStats();if(id==='quiz'&&listDirty){listDirty=false;nextQuestion();}
}
for(const b of document.querySelectorAll('[data-screen]'))b.onclick=()=>{location.hash=b.dataset.screen;};
window.addEventListener('hashchange',()=>screenTo(location.hash.slice(1)));
nextQuestion();screenTo(location.hash.slice(1));
