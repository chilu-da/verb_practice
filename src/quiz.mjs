export const FIELDS = ['base','past','pp'];
export const LABELS = {base:'原形',past:'過去形',pp:'過去分詞'};
export const MODES = ['random','checked','AAA','ABA','ABB','ABC'];
export const KEYS = {stats:'verbStats_v9',mistakes:'verbMistakes_v9',stars:'checkedVerbs_v9',settings:'verbSettings_v9'};
export const zeroStats = () => ({total:0,correct:0,miss:0,time:0});
export const forms = v => (Array.isArray(v)?v:[v]);
export const accepts = (answer,expected) => forms(expected).some(v=>v.toLowerCase()===answer.trim().toLowerCase());
export function makeQueue(verbs,mode,stars,mistakes,random=Math.random){
  const filtered=verbs.filter(v=>mode==='random'||(mode==='checked'?stars[v.base]:v.type===mode));
  const items=filtered.flatMap(v=>Array(1+Math.min(4,Math.max(0,Number(mistakes[v.base])||0))).fill(v));
  for(let i=items.length-1;i>0;i--){ const j=Math.floor(random()*(i+1)); [items[i],items[j]]=[items[j],items[i]]; }
  return items;
}
export const matches = (v,term) => [v.base,...forms(v.past),...forms(v.pp),v.meaning].some(s=>s.toLowerCase().includes(term.trim().toLowerCase()));
