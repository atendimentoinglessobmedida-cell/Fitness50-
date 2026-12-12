import type {WeekRecord,WorkoutPlan} from './model';

export interface RecordedPlanUpdate {
  plan: WorkoutPlan;
  loads: {name:string;load:string;day:number}[];
  extras: {name:string;reps:string;load:string;day:number}[];
}

const key = (value:string) => value.trim().toLocaleLowerCase('pt-BR')
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/\s+/g,' ');

const completedLoad = (record:WeekRecord,index:number) => {
  if (!record['done'+index]) return '';
  const sets=record['individualSets'+index] as {load?:string}[]|undefined;
  return String(sets?.filter(set=>String(set.load??'').trim()).at(-1)?.load ?? record['load'+index] ?? '').trim();
};

/**
 * Carries the evidence recorded in one week into a future, still-unsaved plan.
 * Loads follow exercise names across gym days; extras are copied only from the
 * personal-training days so incidental activities do not become prescriptions.
 */
export function applyRecordedWeekToPlan(
 sourcePlan:WorkoutPlan,
 sourceRecords:Record<number,WeekRecord>,
 targetPlan:WorkoutPlan,
 personalDays=[1,3],
):RecordedPlanUpdate {
 const loadsByExercise=new Map<string,{name:string;load:string;day:number}>();
 const extras:RecordedPlanUpdate['extras']=[];

 for(const [dayText,record] of Object.entries(sourceRecords)){
  if(!record?.savedAt||/corrida/i.test(record.activityType??''))continue;
  const day=Number(dayText),rows=sourcePlan[day]??[];
  rows.forEach(([name],index)=>{
   const load=completedLoad(record,index);
   if(name&&load)loadsByExercise.set(key(name),{name,load,day});
  });
  if(personalDays.includes(day))for(const extra of record.extras??[]){
   const name=String(extra.name??'').trim();
   if(!name)continue;
   extras.push({name,reps:String(extra.reps??'').trim()||'Ajustar',load:String(extra.load??'').trim(),day});
  }
 }

 const plan=targetPlan.map(rows=>rows.map(row=>{
  const evidence=loadsByExercise.get(key(row[0]??''));
  return evidence?[row[0],row[1],evidence.load]:[...row];
 }));

 for(const extra of extras){
  const rows=plan[extra.day]??(plan[extra.day]=[]);
  const index=rows.findIndex(row=>key(row[0]??'')===key(extra.name));
  const next=[extra.name,extra.reps,extra.load];
  if(index>=0)rows[index]=next;else rows.push(next);
 }

 return {plan,loads:[...loadsByExercise.values()],extras};
}

export const recordedLoadNumber=(value:string) => {
 const match=value.replace(',','.').match(/\d+(?:\.\d+)?/);
 return match?Number(match[0]):null;
};
