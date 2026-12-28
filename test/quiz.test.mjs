import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('const VERBS ='))[1];
function setup(){
 const context=vm.createContext({localStorage:{getItem:()=>null,setItem(){}},window:{},document:{getElementById:()=>({}),querySelector:()=>({})},_:{shuffle:x=>x}});
 return vm.runInContext(script+'\n({checkAnswer,buildWeightedQueue,VERBS,setMode:(m)=>quizMode=m,setMistakes:(v)=>verbMistakes=v,setChecked:(v)=>checkedVerbs=v})',context);
}
test('answers ignore case and surrounding spaces, accept variants',()=>{const a=setup();assert.equal(a.checkAnswer(' WENT ','went'),true);assert.equal(a.checkAnswer('learnt',['learned','learnt']),true);assert.equal(a.checkAnswer('go','went'),false);});
test('mode filters, stars and capped mistake weighting',()=>{const a=setup();a.setMode('AAA');const aaa=a.buildWeightedQueue();assert.ok(aaa.length>0);assert.ok(aaa.every(v=>v.type==='AAA'));a.setMode('checked');a.setChecked({});assert.equal(a.buildWeightedQueue().length,0);const v=a.VERBS[0];a.setChecked({[v.base]:true});a.setMistakes({[v.base]:100});assert.equal(a.buildWeightedQueue().length,5);});

test('fixed dark UI, three Japanese tabs, keyboard controls and meaningful motion',()=>{
 assert.match(html,/<title>不規則動詞活用アプリ<\/title>/);
 assert.match(html,/color-scheme:dark/);assert.match(html,/<label for="inputBase"/);
 assert.match(html,/role="tablist" aria-label="画面"/);
 for(const [id,label] of [['quiz','練習'],['list','単語一覧'],['stats','成績']]){
  assert.match(html,new RegExp('id="nav-'+id+'"[^>]*role="tab" aria-controls="'+id+'Screen" aria-selected="'+(id==='quiz')+'"[^>]*>'+label+'<'));
  assert.match(html,new RegExp('id="'+id+'Screen" role="tabpanel" aria-labelledby="nav-'+id+'"'));
 }
 assert.match(html,/ArrowLeft:[\s\S]*?ArrowRight:[\s\S]*?Home:0,End:2/);
 assert.match(html,/aria-pressed="true">すべて/);
 assert.match(html,/class="check-toggle \$\{isChecked\}" aria-label=/);
 assert.doesNotMatch(html,/id="menuButton"|toggleMenu\(|font-awesome|gradient\(/);
 assert.match(html,/canvas-confetti@1\.6\.0\/dist\/confetti\.browser\.min\.js/);
 assert.match(html,/celebrate\(60,70\)/);assert.match(html,/celebrate\(100,100\)/);
 for(const effect of ['screenFadeIn','meaningPop','bounceInput','shakeEffect','cellSlideUp','pulseCount','celebrateBounce'])assert.match(html,new RegExp('@keyframes '+effect+'\\b'));
 assert.match(html,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(html,/animation:[^;{}]*\binfinite\b/);
});
