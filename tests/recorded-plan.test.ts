import test from 'node:test';
import assert from 'node:assert/strict';
import {applyRecordedWeekToPlan,recordedLoadNumber} from '../src/recordedPlan.ts';

test('leva cargas concluídas e extras do personal para a semana futura',()=>{
 const source=[[],[
  ['Supino halteres','3×10',''],['Remada unilateral','3×12',''],
 ],[],[
  ['Agachamento','3×10',''],
 ],[],[
  ['Rosca Scott','3×12','27 kg'],
 ],[]];
 const records={
  1:{savedAt:'2026-12-08T12:00:00Z',done0:true,load0:'18 kg',done1:true,individualSets1:[{load:'20 kg'},{load:'22 kg'}],extras:[{name:'Pullover na polia',reps:'3×12',load:'25 kg'}]},
  3:{savedAt:'2026-12-10T12:00:00Z',done0:true,load0:'24 kg',extras:[{name:'Abdominal canivete',reps:'3×15',load:'peso corporal'}]},
  5:{savedAt:'2026-12-12T12:00:00Z',done0:true,load0:'29 kg',extras:[{name:'Extra fora do personal',reps:'2×10',load:'10 kg'}]},
 };
 const target=source.map(rows=>rows.map(row=>[...row]));
 const result=applyRecordedWeekToPlan(source,records,target);
 assert.deepEqual(result.plan[1],[
  ['Supino halteres','3×10','18 kg'],['Remada unilateral','3×12','22 kg'],['Pullover na polia','3×12','25 kg'],
 ]);
 assert.deepEqual(result.plan[3],[['Agachamento','3×10','24 kg'],['Abdominal canivete','3×15','peso corporal']]);
 assert.equal(result.plan[5].some(row=>row[0]==='Extra fora do personal'),false);
 assert.equal(result.loads.length,4);
 assert.equal(result.extras.length,2);
});

test('ignora exercícios não concluídos e registros de corrida',()=>{
 const plan=[[['Supino','3×10','ajustar']],[],[],[],[],[],[]];
 const result=applyRecordedWeekToPlan(plan,{0:{savedAt:'2026-12-07',done0:false,load0:'50 kg'}},plan);
 assert.equal(result.plan[0][0][2],'ajustar');
 const run=applyRecordedWeekToPlan(plan,{0:{savedAt:'2026-12-07',activityType:'Corrida',done0:true,load0:'12 km/h'}},plan);
 assert.equal(run.loads.length,0);
});

test('converte a primeira carga numérica para o plano aprovado',()=>{
 assert.equal(recordedLoadNumber('12,5 kg por lado'),12.5);
 assert.equal(recordedLoadNumber('peso corporal'),null);
});
