import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyProduct,exerciseStats,isPersonalRecord,makeRow,proposeWeek,weeklyStreak,type DoneSet,type WeekPlan} from '../src/productWeek.ts';

const catalog=[{name:'Flexora',muscle:'Pernas',equipment:'Máquina'},{name:'Flexora sentada',muscle:'Pernas',equipment:'Máquina'}];
const plan=(load:number|null=20):WeekPlan=>[[makeRow('Flexora',['Flexora','3×12'],catalog,'a',load)],[],[],[],[],[],[]];
test('só progride com séries completas e sensação confortável; carga e repetições não sobem juntas',()=>{
 const source=plan();
 const result=proposeWeek(source,{a:{completed:3,reps:12,load:20,feeling:'ok'}},catalog,2)[0][0];
 assert.equal(result.load,20.8);
 assert.equal(result.reps,12);
 assert.equal(source[0][0].load,20);
 assert.equal(proposeWeek(source,{a:{completed:2,reps:12,load:20,feeling:'ok'}},catalog,2)[0][0].load,20);
 const body=proposeWeek(plan(0),{a:{completed:3,reps:12,load:0,feeling:'facil'}},catalog,2)[0][0];
 assert.deepEqual([body.load,body.reps],[0,13]);
});
test('recuperação e dor bloqueiam progressão; variação troca somente por equipamento e grupo iguais',()=>{
 const evidence={a:{completed:3,reps:12,load:20,feeling:'ok' as const}};
 const recovery=proposeWeek(plan(),evidence,catalog,4,true)[0][0];
 assert.deepEqual([recovery.sets,recovery.load],[2,20]);
 const pain=proposeWeek(plan(),{a:{...evidence.a,feeling:'dor'}},catalog,2)[0][0];
 assert.equal(pain.load,null);
 assert.match(pain.reason!,/Pause/);
 const variation=proposeWeek(plan(null),evidence,catalog,2)[0][0];
 assert.equal(variation.name,'Flexora sentada');
 assert.equal(variation.load,null);
});
test('volume considera somente séries completas com métricas; descanso preserva sequência',()=>{
 const set:DoneSet={id:'1',week:'2026-11-23',day:1,exerciseId:'a',name:'Flexora',reps:10,load:20,number:1,at:'2026-11-24'};
 assert.equal(exerciseStats([set,{...set,id:'2',reps:null}],catalog)[0].points[0].volume,200);
 assert.equal(exerciseStats([set],catalog)[0].max,20);
 assert.equal(weeklyStreak([set],'2026-11-30',1,['2026-11-30']),1);
 assert.equal(weeklyStreak([],'2026-11-30',1,[]),0);
});
test('bloco versionado inicia sem modificar chaves ou dados existentes',()=>{
 const old={profile:{name:'Fictício'},weekChecks:{'2026-11-23:1:a':true}};
 const proposed={...old,productV2:emptyProduct()};
 assert.deepEqual(proposed.weekChecks,old.weekChecks);
 assert.equal(proposed.productV2.version,1);
 assert.equal(Object.hasOwn(old,'productV2'),false);
});

test('merge acrescenta séries de outro aparelho e sinaliza edição divergente',async()=>{
 const {mergeProductSeries}=await import('../src/productMerge.ts');
 const set:DoneSet={id:'a',week:'2026-11-23',day:1,exerciseId:'a',name:'Flexora',reps:10,load:20,number:1,at:'2026-11-24'};
 const local={...emptyProduct(),series:{a:set}};
 const remote={...emptyProduct(),series:{a:{...set,load:22},b:{...set,id:'b',number:2}}};
 const result=mergeProductSeries(local,remote);
 assert.deepEqual(result.conflicts,['a']);
 assert.deepEqual(result.series.a,set);
 assert.equal(result.series.b.number,2);
 assert.equal(Object.keys(local.series).length,1);
});

test('recorde exige carga registrada que supere a referência anterior',()=>{
 const set:DoneSet={id:'1',week:'2026-11-23',day:1,exerciseId:'a',name:'Flexora',reps:10,load:20,number:1,at:'2026-11-24'};
 assert.equal(isPersonalRecord([],set),false);
 assert.equal(isPersonalRecord([set],{...set,id:'2',load:21}),true);
 assert.equal(isPersonalRecord([set],{...set,id:'2',load:21,reps:null}),false);
});

test('recuperação requer justificativa e esforço alto impede aumentar carga', () => {
 const comfortable={completed:3,reps:12,load:20,feeling:'ok' as const};
 const unchanged=proposeWeek(plan(),{},catalog,4)[0][0];
 assert.equal(unchanged.sets,3);
 assert.equal(proposeWeek(plan(),{a:{...comfortable,declining:true}},catalog,2)[0][0].sets,2);
 assert.equal(proposeWeek(plan(),{a:{...comfortable,rpe:9}},catalog,2)[0][0].load,20);
 assert.equal(proposeWeek(plan(),{a:{...comfortable,rir:1}},catalog,2)[0][0].load,20);
});
