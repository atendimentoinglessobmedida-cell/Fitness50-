import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exerciseHistory,shapeContext,shapeDay,weeklySummary} from '../src/shape3d.ts';
import type {FitnessState} from '../src/model.ts';

const data = () => ({weeks:{},weekPlans:{},extraActivities:[],healthTracking:[]} as unknown as FitnessState);

test('calendário especial mantém a data e o ambiente e ignora os dias já salvos',()=>{
  assert.equal(shapeDay('2026-12-23',2)?.rows.length,0);
  assert.equal(shapeDay('2026-12-25',4)?.location,'Casa');
  assert.equal(shapeDay('2026-12-24',3)?.location,'Academia');
  assert.equal(shapeDay('2026-12-20',6)?.rows.length,0);
  for(let i=0;i<2;i++){
    const day=shapeDay('2026-12-'+(21+i),i);
    assert.equal(day?.location,'Litoral');
    assert.ok(day?.rows.some(([name])=>/Prancha|Dead bug/.test(name)));
  }
  assert.equal(shapeDay('2026-12-20',6)?.location,'Litoral');
  assert.equal(shapeDay('2027-01-05',1)?.location,'Personal');
  assert.equal(shapeDay('2026-11-29',6),undefined);
  const state=data();
  state.weeks['2026-11-30']={0:{savedAt:'2026-11-30'}};
  assert.equal(shapeContext(state,'2026-11-30',0),undefined);
  assert.equal(shapeContext(state,'2026-11-30',1)?.title,'Superiores com personal');
});

test('só recomenda aumento após duas sessões equivalentes com RIR suficiente',()=>{
  const state=data();
  const sets=Array.from({length:2},()=>({reps:'12',load:'20 kg',rir:'2'}));
  for(const week of ['2026-11-16','2026-11-23']){
    state.weekPlans[week]=[[['Remada unilateral','2×12','']]];
    state.weeks[week]={0:{savedAt:week,done0:true,individualSets0:sets}};
  }
  assert.match(exerciseHistory(state,'Remada unilateral','2026-12-01',12,2),/^Aumentar/);
  assert.match(exerciseHistory(state,'Remada unilateral','2026-12-01',12,3),/^Manter/);
  assert.match(exerciseHistory(state,'Remada baixa','2026-12-01',12,2),/^Calibrar/);
  assert.deepEqual(weeklySummary(state,'2026-11-23').series,[['Superiores',2]]);
});
