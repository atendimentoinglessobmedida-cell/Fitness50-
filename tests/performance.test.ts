import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTrainingHistory,summarizePerformance} from '../src/performance.ts';

function fixture() {
 const set=(id:string,week:string,load:number,reps:number)=>({id,week,day:0,exerciseId:'f',name:'Supino máquina',number:1,at:'',load,reps,rir:2});
 return {
  weeks:{'2026-12-07':{0:{savedAt:'yes',activityType:'Corrida',duration:'30',distance:'5',notes:'Private free text'},1:{done0:true},2:{savedAt:'yes',activityType:'Musculação',done0:true,done1:false,reps0:'3×12',load0:'12 kg'}},'2026-12-21':{0:{savedAt:'future'}}},
  weekPlans:{'2026-12-07':[[],[],[['Remada','3×12','99 kg'],['Supino','3×12','planned only']]]},
  extraActivities:[{date:'2026-12-07',type:'Corrida',minutes:30,notes:'private\nDistância (km): 5,0'},{date:'2026-12-08',type:'Corrida',minutes:24,notes:'Distância (km): 4,5'}],
  productV2:{series:{a:set('a','2026-12-07',25,12),b:set('b','2026-12-14',30,12),c:set('c','2026-12-14',40,6),d:set('b','2026-12-14',30,12)}},
  healthTracking:[{name:'exame privado'}],profile:{name:'user private'},labs:[{value:'private lab'}]
 } as any;
}

test('lê somente treinos salvos, agrega dias sem duplicar e não exporta perfil, exames ou texto livre',()=>{
 const h=buildTrainingHistory(fixture(),'2026-12-19'),p=summarizePerformance(h),json=JSON.stringify(h);
 assert.deepEqual(h.workouts.map(x=>x.date),['2026-12-07','2026-12-09']);
 assert.deepEqual(h.workouts[1].legacyRows,[{exerciseFromSavedPlan:'Remada',reps:'3×12',kg:12,basis:'kg indicados',source:'ficha'}]);
 assert.equal(h.runs.length,2);
 assert.equal(h.runs[1].km,4.5);
 assert.equal(p.days,4);
 assert.equal(p.recentDays,4);
 assert.equal(p.completePeriods,false);
 assert.doesNotMatch(json,/private|privado|99 kg|planned only/);
});

test('compara carga apenas no mesmo exercício e reps em dias distintos; ignora duplicatas',()=>{
 const h=buildTrainingHistory(fixture(),'2026-12-19'),p=summarizePerformance(h);
 assert.equal(p.setCount,3);
 assert.equal(p.withEffort,3);
 assert.deepEqual(p.groups,[['Peito',3]]);
 assert.deepEqual(p.comparisons,[{name:'Supino máquina',reps:12,before:25,after:30,start:'2026-12-07',end:'2026-12-14',n:2}]);
});

test('mostra histórico vazio sem inferir perda de desempenho',()=>{
 const p=summarizePerformance(buildTrainingHistory({},'2026-12-19'));
 assert.equal(p.days,0);
 assert.equal(p.start,null);
 assert.equal(p.comparisons.length,0);
 assert.equal(p.completePeriods,false);
});


test('histórico antigo distingue carga por lado, total e sem unidade; não usa campos vazios nem projeções',()=>{
 const weeks={};
 const rows=[['2026-11-02','3×12','40 kg/lado + máquina'],['2026-11-09','12','50 kg/lado + máquina; editável'],['2026-11-16','12','100 kg total'],['2026-11-23','3×','60 kg/lado + máquina'],['2026-11-30','12','60 kg/lado + máquina; ajustar com personal']];
 const weekPlans={};
 for(const [w,reps,load] of rows) {
  (weeks as any)[w]={0:{savedAt:'yes',activityType:'Musculação',done0:true,reps0:reps,load0:load}};
  (weekPlans as any)[w]=[[['Leg press','3×12','101 kg']]];
 }
 const p=summarizePerformance(buildTrainingHistory({weeks,weekPlans},'2026-12-19'));
 assert.deepEqual(p.legacyComparisons,[{name:'Leg press',reps:12,basis:'kg por lado + máquina',before:40,after:50,start:'2026-11-02',end:'2026-11-09',n:2}]);
 assert.equal(p.comparisons.length,0);
});
