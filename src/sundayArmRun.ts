import type {WeekRecord,WorkoutPlan} from './model';

type Candidate={name:string;reps:string;load:string;match:RegExp;priority:number};

const clean=(value:string)=>value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const lastLoad=(record:WeekRecord,index:number)=>{
 const sets=record['individualSets'+index] as {load?:string}[]|undefined;
 return String(sets?.filter(set=>String(set.load??'').trim()).at(-1)?.load??record['load'+index]??'').trim();
};

const biceps:Candidate[]=[
 {name:'Rosca Scott na máquina',reps:'3×10–12',load:'27 kg; RIR 2–3; descanso 75 s',match:/rosca scott/,priority:0},
 {name:'Rosca martelo com halteres',reps:'2×10–12',load:'carga moderada; RIR 2–3; descanso 60 s',match:/rosca martelo/,priority:1},
 {name:'Rosca unilateral na polia baixa',reps:'2×10–12 por lado',load:'5–7,5 kg; cotovelo fixo; descanso 60 s',match:/rosca unilateral.*polia|rosca.*polia baixa/,priority:2},
 {name:'Rosca direta',reps:'2×10–12',load:'até 12 kg; RIR 2–3; descanso 60 s',match:/rosca direta|rosca biceps/,priority:3},
];
const triceps:Candidate[]=[
 {name:'Tríceps na polia',reps:'3×10–12',load:'31 kg; sem balanço; descanso 75 s',match:/triceps.*polia/,priority:0},
 {name:'Tríceps francês unilateral',reps:'2×10–12 por lado',load:'carga moderada; RIR 2–3; descanso 60 s',match:/triceps frances/,priority:1},
 {name:'Coice de tríceps na polia',reps:'2×12 por lado',load:'até 20 kg; cotovelo fixo; descanso 60 s',match:/coice.*triceps/,priority:2},
];

export interface SundayArmRunResult {rows:WorkoutPlan[number];selected:string[];weeklyCounts:Record<string,number>}

/** Chooses the least repeated familiar isolations and reuses their latest saved loads. */
export function buildSundayArmRun(sourcePlan:WorkoutPlan,records:Record<number,WeekRecord>):SundayArmRunResult{
 const completed:{name:string;load:string;order:number}[]=[];
 for(const [dayText,record] of Object.entries(records)){
  const day=Number(dayText);
  if(day>=6||!record?.savedAt||/corrida/i.test(record.activityType??''))continue;
  (sourcePlan[day]??[]).forEach(([name],index)=>{
   if(record['done'+index])completed.push({name,load:lastLoad(record,index),order:day*100+index});
  });
  for(const [index,extra] of (record.extras??[]).entries())if(extra.name)
   completed.push({name:extra.name,load:String(extra.load??'').trim(),order:day*100+90+index});
 }
 const all=[...biceps,...triceps],counts:Record<string,number>={};
 const prepared=all.map(candidate=>{
  const matches=completed.filter(item=>candidate.match.test(clean(item.name)));
  counts[candidate.name]=matches.length;
  const load=matches.sort((a,b)=>b.order-a.order).find(item=>item.load)?.load;
  return {...candidate,count:matches.length,load:load?load+'; repetir somente com RIR 2–3':candidate.load};
 });
 const select=(pool:Candidate[])=>prepared.filter(item=>pool.includes(all.find(candidate=>candidate.name===item.name)!))
  .sort((a,b)=>a.count-b.count||a.priority-b.priority).slice(0,2);
 const chosen=[...select(biceps),...select(triceps)];
 const rows:WorkoutPlan[number]=[
  ['Mobilidade de ombros e cotovelos','4–5 min','movimentos leves + 1 série de aquecimento do primeiro bíceps e tríceps'],
  ...chosen.map(item=>[item.name,item.reps,item.load]),
  ['Corrida WeFlow leve · 5 min a 5–6 + 20 min a 8,5–9,5 + 5 min a 5–6 km/h','30 min · inclinação 1% · RPE 5–6','https://www.youtube.com/watch?v=b-OECuAqzhY'],
 ];
 return {rows,selected:chosen.map(item=>item.name),weeklyCounts:counts};
}

