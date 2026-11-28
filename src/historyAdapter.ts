import {data,save} from './main';
import type {FitnessState} from './model';
import {mergeHistoryConflicts,type HistoryAdapter} from './historyTransport';
import {historyFields,isHistoryRecord,type HistoryEvent} from './historySync';

const dateKey=(key:string)=>/^\d{4}-\d{2}-\d{2}$/.test(key);
export const historyAdapter:HistoryAdapter={
 rules:{
  treinos:{path:['weeks'],shape:'nested',accept:(v,[week,day])=>dateKey(week)&&/^[0-6]$/.test(day)&&isHistoryRecord(v)},
  plano:{path:['weekPlans'],shape:'map',accept:(v,[week])=>dateKey(week)&&Array.isArray(v)&&v.length===7&&
    v.every(day=>Array.isArray(day)&&day.every(item=>Array.isArray(item)&&item.length>=3&&item.every(field=>typeof field==='string')))},
  desafio:{path:['challenge10k','logs'],shape:'map',accept:(v,[key])=>/^\d+:(easy|interval|long)$/.test(key)&&isHistoryRecord(v)},
  mudanças:{path:['challenge10k','moveToFriday'],shape:'map',accept:(v,[key])=>/^\d+$/.test(key)&&typeof v==='boolean'},
  atividades:{path:['extraActivities'],shape:'list',accept:v=>historyFields(v,'date','type')&&isHistoryRecord(v)&&typeof v.minutes==='number'},
  medidas:{path:['healthTracking'],shape:'list',accept:v=>historyFields(v,'date','name','value')},
  exames:{path:['labs'],shape:'list',accept:v=>historyFields(v,'date','name','value')},
  aulas:{path:['bluefitClasses'],shape:'list',accept:v=>historyFields(v,'name','day','time')},
  alimentação:{path:['nutrition'],shape:'value',accept:v=>historyFields(v,'date','notes')},
  peso:{path:['weight'],shape:'value',accept:v=>typeof v==='string'||typeof v==='number'},
  cintura:{path:['waist'],shape:'value',accept:v=>typeof v==='string'||typeof v==='number'},
 },
 get:()=>data,
 commit:(next,conflicts)=>{
  const prior=Array.isArray(data.historyConflicts)?data.historyConflicts as HistoryEvent[]:[];
  const copy={...data,...next,historyConflicts:mergeHistoryConflicts(prior,conflicts)};
  if(!save(copy as FitnessState))return false;
  Object.assign(data,copy);
  return true;
 },
};
