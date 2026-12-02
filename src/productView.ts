import {summarizeEffort} from './effortInput';
import {historyAdapter} from './historyAdapter';
import {createProductCloud} from './productCloud';
import {iso} from './main';
import {LIBRARY} from './views/biblioteca';
import {data,escapeHTML,week,plan} from './main';
import {productPanel} from './productPanel';
import {commitProduct,productData} from './productStorage';
import {makeRow,normalizeExercise,numberInput,type Evidence} from './productWeek';

export function canEditProductWeek(date:string) {
 return !Object.keys(data.weeks[date]??{}).length&&!Object.values(productData().series).some(set=>set.week===date);
}

let cloud:ReturnType<typeof createProductCloud>|undefined;
export function initProductCloud(){
 cloud??=createProductCloud({namespace:'fitness50',history:historyAdapter,key:'fitness50-v1',get:productData,write:commitProduct,
  canApplyPlan:week=>week>iso(new Date())&&canEditProductWeek(week),
 });
 return cloud;
}
export function renderProduct(root:HTMLElement,close:()=>void) {
 const catalog=()=>LIBRARY.map(([name,muscle,equipment])=>({name,muscle,equipment}));
 root.innerHTML='<div id="product-local"></div><section class="panel" id="product-cloud"></section>';
 initProductCloud().mount(root.querySelector<HTMLElement>('#product-cloud')!);
 productPanel(root.querySelector<HTMLElement>('#product-local')!,{
  get:productData,commit:commitProduct,catalog,close,esc:escapeHTML,
  healthCount:()=>data.healthTracking.length+(data.labs?.length??0),
  source:()=>({week,index:Math.max(0,Math.round((Date.parse(week)-Date.UTC(2026,10,2))/604800000)),
    plan:productData().plans[week]??plan().map(day=>day.map((row,index)=>
     makeRow(row[0],row,[...catalog(),...productData().custom],normalizeExercise(row[0])+':'+index,numberInput(row[2]?.replace(/\s*kg$/i,'')))
    ))}),
  evidence:date=>{
   const evidence:Record<string,Evidence>={};
   const series=Object.values(productData().series).filter(item=>item.week===date);
   for(const item of series){
    const sets=series.filter(set=>set.day===item.day&&set.exerciseId===item.exerciseId);
    if(sets.some(s=>s.reps===null||s.load!==item.load)||item.load===null)continue;
    const record=data.weeks[date]?.[item.day];
    const notes=record?.notes??'';
    const feeling=/\b(dor|inchaço)\b/i.test(notes)?'dor':record?.effort && record.effort<=6?'ok':'pesado';
    const current={completed:sets.length,reps:Math.min(...sets.map(s=>s.reps!)),load:item.load,feeling,...summarizeEffort(sets)} as Evidence;
    const previous=evidence[item.exerciseId];
    if(previous?.feeling==='dor')continue;
    evidence[item.exerciseId]=previous&&current.feeling!=='dor'?{...current,feeling:'pesado'}:current;
   }
   return evidence;
  },
  canApprove:canEditProductWeek,
  recovery:()=>false,
 });
}

export function customProductExercise(name:string,muscle:string,equipment:string,video:string){
 const p=productData();
 if([...LIBRARY.map(x=>x[0]),...p.custom.map(x=>x.name)].some(x=>normalizeExercise(x)===normalizeExercise(name)))return 'Esse exercício já está na biblioteca.';
 if(video){try{if(new URL(video).protocol!=='https:')return 'Use um endereço HTTPS.';}catch{return 'Informe um endereço HTTPS válido.';}}
 return commitProduct({...p,custom:[...p.custom,{name,muscle,equipment,video}]})?'Exercício criado.':'Não foi possível salvar.';
}
