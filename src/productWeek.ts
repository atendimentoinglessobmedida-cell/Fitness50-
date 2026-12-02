import {needsRecovery, supportsProgression, type EffortEvidence} from './fitnessEngine.ts';

export interface CatalogExercise { name:string; muscle:string; equipment:string; video?:string }
export interface PlannedExercise extends CatalogExercise {
 id:string; sets:number|null; reps:number|null; load:number|null; original:string[]; reason?:string;
}
export type WeekPlan = PlannedExercise[][];
export interface DoneSet {
 rpe?:number; rir?:number;
 id:string; week:string; day:number; exerciseId:string; name:string; reps:number|null; load:number|null;
 number:number; at:string;
}
export interface ProductData {
 version:1; plans:Record<string,WeekPlan>; planHistory?:Record<string,WeekPlan[]>; series:Record<string,DoneSet>; custom:CatalogExercise[];
 favorites:string[]; recent:string[]; gamification:boolean; restWeeks:string[]; workoutGoal?:number; volumeGoal?:number;
}
export type Evidence = EffortEvidence;

export function emptyProduct(): ProductData {
 return {version:1,plans:{},series:{},custom:[],favorites:[],recent:[],gamification:true,restWeeks:[]};
}
export function normalizeExercise(name:string) {
 return name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
export function shiftWeekDate(value:string,days=7) {
 const date = new Date(value+'T12:00:00Z');
 date.setUTCDate(date.getUTCDate()+days);
 return date.toISOString().slice(0,10);
}
export function numberInput(raw:unknown) {
 if(typeof raw==='number')return Number.isFinite(raw)&&raw>=0?raw:null;
 if(typeof raw!=='string'||!/^\d+(?:[.,]\d+)?$/.test(raw.trim()))return null;
 const value=Number(raw.replace(',','.'));
 return Number.isFinite(value)?value:null;
}
export function makeRow(name:string,original:string[],catalog:CatalogExercise[],id:string,load:number|null=null) {
 const known=catalog.find(entry=>normalizeExercise(entry.name)===normalizeExercise(name));
 const matches=original[1]?.match(/^\s*(\d+)\s*[×x]\s*(\d+)\s*$/i);
 return {...(known??{name,muscle:'Sem grupo',equipment:'Sem equipamento'}),name,id,original,
  sets:matches ? Number(matches[1]) : null,reps:matches ? Number(matches[2]) : null,load} satisfies PlannedExercise;
}
export function proposeWeek(plan:WeekPlan,evidence:Record<string,Evidence>,catalog:CatalogExercise[],_number:number,scheduledRecovery=false):WeekPlan {
 const recovery=needsRecovery(Object.values(evidence), scheduledRecovery);
 let varied=0;
 const used=new Set(plan.flat().map(x=>normalizeExercise(x.name)));
 return plan.map(day=>day.map(exercise=>{
  const row={...exercise,original:[...exercise.original],reason:'Mantido sem evidência de progresso confortável.'};
  if(!row.sets||!row.reps)return row;
  const result=evidence[row.id];
  if(result?.feeling==='dor'){
   row.load=null;
   row.reason='Dor ou inchaço relatado. Pause este movimento e revise com orientação profissional.';
   return row;
  }
  if(recovery){
   row.sets=Math.max(1,Math.floor(row.sets*.75));
   row.reason='Semana de recuperação: menos séries, sem aumento de carga.';
   return row;
  }
  const comfortable=supportsProgression(result, row.sets, row.reps);
  if(comfortable&&result){
   if(result.load>0&&row.load!==null&&row.load===result.load){
    const next=Math.floor(result.load*1.04*100+1e-8)/100;
    if(next>result.load&&next<=result.load*1.05){
     row.load=next;
     row.reason='Séries concluídas com esforço tolerável: aumento de carga limitado a 5%.';
     return row;
    }
   } else if(result.load===0&&row.load===0){
    row.reps++;
    row.reason='Séries com peso corporal concluídas com conforto: mais uma repetição.';
    return row;
   }
  }
  if(result&&result.completed>0&&result.completed<row.sets)return {...row,reason:'Conclusão parcial: mantenha a prescrição.'};
  if(varied<2&&comfortable&&row.muscle!=='Sem grupo'&&
     !/agachamento|leg press|supino|remada|hip thrust|abdutor|puxada|corrida|hiit/i.test(row.name)){
   const alternative=catalog.find(entry=>entry.muscle===row.muscle&&entry.equipment===row.equipment&&
    !/corrida|hiit|salto|pliometria/i.test(entry.name)&&!used.has(normalizeExercise(entry.name)));
   if(alternative){
    used.add(normalizeExercise(alternative.name));
    varied++;
    return {...row,...alternative,id:crypto.randomUUID(),original:[alternative.name,row.sets+'×'+row.reps],load:null,
     reason:'Variação do mesmo grupo e equipamento, sem reaproveitar a carga anterior.'};
   }
  }
  return row;
 }));
}
export function exerciseStats(series:DoneSet[],catalog:CatalogExercise[]) {
 const groups=new Map<string,{name:string; group:string; points:Map<string,{week:string;load:number;volume:number}>; max:number; oneRM:number}>();
 for(const set of series){
  if(set.load===null||set.reps===null||set.load<0||set.reps<1)continue;
  const key=normalizeExercise(set.name);
  const group=groups.get(key)??{name:set.name,group:catalog.find(item=>normalizeExercise(item.name)===key)?.muscle??'Sem grupo',points:new Map(),max:0,oneRM:0};
  const point=group.points.get(set.week)??{week:set.week,load:0,volume:0};
  point.load=Math.max(point.load,set.load);
  point.volume+=set.load*set.reps;
  group.max=Math.max(group.max,set.load);
  if(set.reps<=10)group.oneRM=Math.max(group.oneRM,set.load*(1+set.reps/30));
  group.points.set(set.week,point);
  groups.set(key,group);
 }
 return [...groups.values()].map(group=>{
  const points=[...group.points.values()].sort((a,b)=>a.week.localeCompare(b.week));
  const difference=(points.at(-1)?.load??0)-(points.at(-2)?.load??points.at(-1)?.load??0);
  return {...group,points,trend:difference>0?'Subindo':difference<0?'Caindo':'Estável'};
 });
}
export function weeklyStreak(series:DoneSet[],start:string,goal:number,rest:string[]) {
 const totals=new Map<string,Set<number>>();
 for(const set of series){const days=totals.get(set.week)??new Set();days.add(set.day);totals.set(set.week,days);}
 let count=0;
 let key=(totals.get(start)?.size??0)>=goal||rest.includes(start)?start:shiftWeekDate(start,-7);
 for(let i=0;i<520;i++,key=shiftWeekDate(key,-7)){
  if(rest.includes(key))continue;
  if((totals.get(key)?.size??0)<goal)break;
  count++;
 }
 return count;
}

export function isPersonalRecord(series:DoneSet[],entry:DoneSet) {
 if(entry.load===null||entry.reps===null||entry.reps<1)return false;
 const comparable=series.filter(set=>normalizeExercise(set.name)===normalizeExercise(entry.name)&&
  set.load!==null&&set.reps!==null&&set.reps>0);
 return comparable.length>0&&entry.load>Math.max(...comparable.map(set=>set.load!));
}


export function historyByExercise(sets: DoneSet[]) {
 const groups = new Map<string, DoneSet[]>();
 for (const set of sets) {
  const key = normalizeExercise(set.name);
  const group = groups.get(key) ?? [];
  group.push(set);
  groups.set(key, group);
 }
 return [...groups.values()].map(group => group.sort((a,b) => b.at.localeCompare(a.at)));
}

export function draftAlternatives(exercise: PlannedExercise, day: PlannedExercise[], catalog: CatalogExercise[], equipment: string) {
 const names = new Set(day.map(row => normalizeExercise(row.name)));
 if (!equipment || exercise.muscle === 'Sem grupo' || !exercise.sets || !exercise.reps) return [];
 return catalog.filter(item => item.muscle === exercise.muscle && item.equipment === equipment &&
  !names.has(normalizeExercise(item.name)) && !/corrida|hiit|salto|pliometria/i.test(item.name));
}
