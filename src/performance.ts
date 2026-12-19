import type { FitnessState } from './model';
import { normalizeExercise } from './productWeek.ts';

const DAY=86_400_000;
const runName=/corrida|trote|running/i;
const strengthGroup=(name:string)=>{
 const n=normalizeExercise(name);
 if(/agachamento|leg press|flexora|extensora|stiff|afundo|panturrilha|hip thrust|gluteo|terra romeno|abdutora|adutora/.test(n))return 'Pernas e glúteos';
 if(/abdomen|abdominal|prancha|dead bug|pallof/.test(n))return 'Abdômen';
 if(/rosca|triceps|biceps/.test(n))return 'Braços';
 if(/remada|puxada|pulldown|pullover|barra fixa|crucifixo inverso/.test(n))return 'Costas';
 if(/supino|peck deck|crucifixo|flexao de braco/.test(n))return 'Peito';
 if(/ombro|elevacao lateral|elevacao frontal|desenvolvimento|face pull/.test(n))return 'Ombros';
 return 'Outros';
};
const cleanNum=(raw:unknown)=>{
 if(typeof raw!=='number'&&typeof raw!=='string')return null;
 if(!/^\d+(?:[.,]\d+)?$/.test(String(raw).trim()))return null;
 const n=Number(String(raw).trim().replace(',','.'));
 return Number.isFinite(n)&&n>=0?n:null;
};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)).toISOString().slice(0,10)===s;
const plus=(s:string,d:number)=>validDate(s)&&Number.isInteger(d)&&Math.abs(d)<10000?new Date(Date.parse(s)+d*DAY).toISOString().slice(0,10):'';
const dayOf=(w:string,d:number)=>Number.isInteger(d)&&d>=0&&d<=6?plus(w,d):'';
const usedName=(value:unknown)=>typeof value==='string'?value.trim().slice(0,120):'';
const effort=(x:unknown,min:number,max:number)=>{
 const n=cleanNum(x);return n!==null&&n>=min&&n<=max?n:null;
};
type Workout={date:string;type:string;minutes:number|null;effort:number|null;checkedExercises:number; legacyRows:{exerciseFromSavedPlan:string|null;reps:string|null;kg:number|null}[]};
type Run={date:string;minutes:number|null;km:number|null;source:'Treino salvo'|'Atividade extra'|'Desafio antigo';effort?:number};
type SetRow={date:string;name:string;reps:number|null;kg:number|null;rir:number|null;rpe:number|null};

export function buildTrainingHistory(data:Partial<FitnessState>,today:string) {
 const workouts:Workout[]=[],runs:Run[]=[],sets:SetRow[]=[];
 const isPast=(d:string)=>validDate(d)&&d<=today;
 const validRuns=new Set<string>();
 const addRun=(r:Run)=>{
  const key=[r.date,r.minutes,r.km].join(':');
  if(r.minutes&&r.km&&validRuns.has(key))return;
  if(r.minutes&&r.km)validRuns.add(key);
  runs.push(r);
 };
 const activityLabel=(s:unknown)=>{
  const n=usedName(s);
  if(runName.test(n))return 'Corrida';
  if(/muscula/i.test(n))return 'Musculação';
  if(/caminh/i.test(n))return 'Caminhada';
  if(/bike|ciclismo/i.test(n))return 'Bike';
  if(/funcional/i.test(n))return 'Funcional';
  if(/mobilidade/i.test(n))return 'Mobilidade';
  return 'Atividade';
 };
 for(const [week,days] of Object.entries(data.weeks??{})) {
  for(const [index,r] of Object.entries(days??{})) {
   const date=dayOf(week,Number(index));
   if(!isPast(date)||!r?.savedAt)continue;
   const type=activityLabel(r.activityType);
   const doneRows=Object.entries(r).filter(([key,value])=>/^done\d+$/.test(key)&&value===true);
   const load=(x:unknown)=>typeof x==='string'?cleanNum(x.replace(/\s*kg$/i,'')):cleanNum(x);
   const reps=(x:unknown)=>typeof x==='string'&&/^\d+(?:\s*[×x]\s*\d+)?$/i.test(x.trim())?x.trim():null;
   const legacyRows=runName.test(type)?[]:doneRows.map(([key])=>{
    const i=Number(key.slice(4));
    return {exerciseFromSavedPlan:usedName(data.weekPlans?.[week]?.[Number(index)]?.[i]?.[0])||null,reps:reps(r['reps'+i]),kg:load(r['load'+i])};
   });
   workouts.push({date,type,minutes:cleanNum(r.duration),effort:effort(r.effort,1,10),checkedExercises:doneRows.length,legacyRows});
   if(type==='Corrida')addRun({date,minutes:cleanNum(r.duration),km:cleanNum(r.distance),source:'Treino salvo',...(effort(r.effort,1,10)!==null?{effort:effort(r.effort,1,10)!}:{})});
  }
 }
 const extras=(data.extraActivities??[]).filter(x=>x&&isPast(x.date)).map(x=>{
  const type=activityLabel(x.type),minutes=cleanNum(x.minutes);
  if(type==='Corrida')addRun({date:x.date,minutes,km:cleanNum(typeof x.notes==='string'?x.notes.match(/^Distância \(km\):\s*(\d+(?:[.,]\d+)?)\s*$/mi)?.[1]:null),source:'Atividade extra'});
  return {date:x.date,type,minutes};
 });
 const challenge=data.challenge10k;
 for(const [key,r] of Object.entries(challenge?.logs??{})){
  const [week,kind]=key.split(':');
  if(!/^\d{1,3}$/.test(week)||!['easy','interval','long'].includes(kind)||(!r?.savedAt&&!r?.completed))continue;
  const date=plus('2026-11-18',Number(week)*7+(kind==='easy'?0:kind==='interval'?(challenge?.moveToFriday?.[Number(week)]?2:3):4));
  if(isPast(date))addRun({date,minutes:cleanNum(r.duration),km:cleanNum(r.distance),source:'Desafio antigo'});
 }
 const seen=new Set<string>();
 for(const [id,s] of Object.entries(data.productV2?.series??{})){
  if(!s)continue;
  const date=dayOf(s.week,s.day),name=usedName(s.name),key=s.id||id;
  if(!isPast(date)||!name||seen.has(key))continue;
  seen.add(key);
  sets.push({date,name,reps:effort(s.reps,1,200),kg:cleanNum(s.load),rir:effort(s.rir,0,20),rpe:effort(s.rpe,1,10)});
 }
 const asc=<T extends {date:string}>(r:T[])=>r.sort((a,b)=>a.date.localeCompare(b.date));
 return {format:'fitness50-training-history-v1',through:today,workouts:asc(workouts),extraActivities:asc(extras),runs:asc(runs),strengthSets:asc(sets)};
}

export function summarizePerformance(history:ReturnType<typeof buildTrainingHistory>) {
 const days=[...new Set([...history.workouts,...history.extraActivities,...history.runs,...history.strengthSets].map(x=>x.date))].sort();
 const recentStart=plus(history.through,-27),previousStart=plus(history.through,-55);
 const groupCounts=new Map<string,number>();
 const likeForLike=new Map<string,{name:string;reps:number;points:Map<string,number>}>();
 for(const row of history.strengthSets) {
  if(row.date>=recentStart){
   const group=strengthGroup(row.name);
   groupCounts.set(group,(groupCounts.get(group)??0)+1);
  }
  if(!row.kg||!row.reps||row.reps>30)continue;
  const key=normalizeExercise(row.name)+':'+row.reps;
  const entry=likeForLike.get(key)??{name:row.name,reps:row.reps,points:new Map<string,number>()};
  entry.points.set(row.date,Math.max(entry.points.get(row.date)??0,row.kg));
  likeForLike.set(key,entry);
 }
 const best=new Map<string,{name:string;reps:number;before:number;after:number;start:string;end:string;n:number}>();
 for(const {name,reps,points} of likeForLike.values()){
  const dates=[...points.keys()].sort(); if(dates.length<2)continue;
  const start=dates.at(-2)!,end=dates.at(-1)!,n=dates.length;
  const key=normalizeExercise(name),prev=best.get(key);
  if(!prev||end>prev.end||(end===prev.end&&start>prev.start))best.set(key,{name,reps,before:points.get(start)!,after:points.get(end)!,start,end,n});
 }
 const comparisons=[...best.values()].sort((a,b)=>b.end.localeCompare(a.end)||a.name.localeCompare(b.name));
 const measuredRuns=history.runs.filter(r=>r.minutes&&r.km);
 return {
  start:days[0]??null,end:days.at(-1)??null,days:days.length,
  recentDays:days.filter(x=>x>=recentStart).length,
  previousDays:days.filter(x=>x>=previousStart&&x<recentStart).length,
  completePeriods:days.length>0&&days[0]<=previousStart,
  setCount:history.strengthSets.length,withEffort:history.strengthSets.filter(x=>x.rir!==null||x.rpe!==null).length,
  totalRuns:history.runs.length,measuredRuns,comparisons,
  groups:[...groupCounts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
 };
}
