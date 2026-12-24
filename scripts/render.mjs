import fs from 'node:fs';
import {createElement as h} from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {Button,Input} from '../src/ui.mjs';
const names=['sun','moon','star','arrow-right','check','magnifying-glass','x','chart-bar','list-bullets','graduation-cap','arrow-counter-clockwise','caret-right','warning-circle'];
const symbols = names.concat('star-fill').map(id=>{
  const [n,variant='regular']=id.split(/-(?=fill$)/);
  const file='node_modules/@phosphor-icons/core/assets/'+variant+'/'+n+(variant==='fill'?'-fill':'')+'.svg';
  const svg=fs.readFileSync(file,'utf8').replace(/<\?xml[^>]*\?>/g,'');
  return '<symbol id="i-'+id+'" viewBox="0 0 256 256">'+svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'))+'</symbol>';
}).join('');
const ic = id=>h('svg',{'aria-hidden':'true',className:'icon',viewBox:'0 0 256 256'},h('use',{href:'#i-'+id}));
const b=(label,id,variant='ghost',size='icon',more={})=>render(h(Button,{'aria-label':label,title:label,variant,size,...more},ic(id)));
const input=props=>render(h(Input,props));
const nav=[['quiz','練習','graduation-cap'],['list','単語帳','list-bullets'],['stats','成績','chart-bar']].map(([id,label,icon])=>render(h(Button,{id:'nav-'+id,'data-screen':id,'aria-current':id==='quiz'?'page':undefined,variant:'ghost',className:'nav-btn'},ic(icon),label))).join('');
const modes=[['random','ランダム'],['checked','スター付き'],...['AAA','ABA','ABB','ABC'].map(s=>[s,s])].map(([id,label])=>render(h(Button,{'data-mode':id,variant:'ghost',className:'mode-btn','aria-pressed':id==='random'},id==='checked'?ic('star'):null,label))).join('');
const rows=[['base','原形'],['past','過去形'],['pp','過去分詞']].map(([id,label])=>'<div class="field-group"><label for="in-'+id+'">'+label+'</label><div class="field-pair">'+input({id:'in-'+id,autoComplete:'off',autoCapitalize:'none',autoCorrect:'off',spellCheck:false,lang:'en',enterKeyHint:id==='pp'?'done':'next',disabled:id!=='base','aria-describedby':'feedback'})+b(label+'を採点',id==='pp'?'check':'arrow-right','default','icon',{id:'submit-'+id,'data-check':id,disabled:id!=='base'})+'</div></div>').join('');
const num=(key,label)=>'<div><dt>'+label+'</dt><dd id="stat-'+key+'">0</dd></div>';
// Keep the original site's analytics configuration unchanged.
const analytics = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-FEQNPVE62W"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-FEQNPVE62W');</script>`;
const html='<!doctype html><html lang="ja" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Irregular Verbs Master</title><meta name="color-scheme" content="light dark"><link rel="icon" href="./assets/logo.svg" type="image/svg+xml"><link rel="stylesheet" href="./assets/style.css"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600&display=swap" rel="stylesheet"><script>try{document.documentElement.dataset.theme=JSON.parse(localStorage.getItem("verbSettings_v9"))?.theme==="light"?"light":"dark"}catch{}</script>'+analytics+'</head><body>'+
'<svg style="display:none" aria-hidden="true">'+symbols+'</svg><header class="app-header"><div class="header-inner"><div class="wordmark"><img class="mark mark-light" src="./assets/logo-light.svg" width="40" height="40" alt=""><img class="mark mark-dark" src="./assets/logo-dark.svg" width="40" height="40" alt=""><div><h1>Irregular Verbs Master</h1><a class="credit" href="https://github.com/chilu-da" target="_blank" rel="noopener">by chiluda</a></div></div><nav aria-label="主要メニュー">'+nav+'</nav>'+b('ライトモードに切り替え','sun','ghost','icon',{id:'theme'})+'</div></header>'+
'<main><section id="quiz" aria-label="練習"><div class="modes" role="group" aria-label="出題範囲">'+modes+'</div><article class="exercise"><h2 id="meaning" aria-live="polite"></h2><div class="fields">'+rows+'</div><p id="feedback" role="status" aria-live="polite"></p></article></section>'+
'<section id="list" aria-labelledby="list-title" hidden><h2 class="page-title" id="list-title">単語帳</h2><label class="search-label" for="search">単語を検索</label><div class="search-box">'+render(ic('magnifying-glass'))+input({type:'search',id:'search',placeholder:'英語・日本語',autoComplete:'off'})+'</div><div id="results"></div></section>'+
'<section id="stats" aria-labelledby="stats-title" hidden><h2 class="page-title" id="stats-title">成績</h2><dl class="stats">'+num('total','総回答数')+num('accuracy','正答率')+num('correct','正解数')+num('miss','ミス数')+num('average','平均解答時間')+'</dl><h3>間違えやすい単語</h3><div id="mistakes"></div>'+render(h(Button,{id:'reset',variant:'secondary'},ic('arrow-counter-clockwise'),'成績をリセット'))+'</section></main>'+
'<dialog id="detail" aria-labelledby="detail-title"><div class="dialog-title"><h2 id="detail-title"></h2>'+b('閉じる','x','ghost','icon',{id:'close'})+'</div><dl class="details">'+['base','past','pp'].map((k,i)=>'<div><dt>'+['原形','過去形','過去分詞'][i]+'</dt><dd id="d-'+k+'" lang="en"></dd></div>').join('')+'</dl></dialog>'+
'<dialog id="confirm" aria-labelledby="confirm-title"><h2 id="confirm-title">成績をリセットしますか？</h2><p>回答数・正答率・ミスの記録は元に戻せません。スターは残ります。</p><div class="confirm-actions">'+render(h(Button,{id:'keep',variant:'secondary'},'キャンセル'))+render(h(Button,{id:'clear'},'リセットする'))+'</div></dialog><script type="module" src="./src/app.mjs"></script></body></html>\n';
fs.writeFileSync('index.html',html);
fs.copyFileSync('node_modules/@phosphor-icons/core/LICENSE','LICENSES/phosphor.txt');
