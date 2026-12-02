import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeCloudRecords,type CloudEvent} from '../src/productCloud.ts';
import {emptyProduct,type DoneSet} from '../src/productWeek.ts';

const one:DoneSet={id:'a',week:'2026-11-23',day:5,exerciseId:'flexora',name:'Flexora',reps:12,load:30,number:1,at:'2026-11-28T14:00:00Z'};
const event=(item:DoneSet):CloudEvent=>({kind:'series',key:item.id,device:'outro',payload:item});
test('duas edições offline diferentes são acrescentadas sem sobrescrever',()=>{
 const local={...emptyProduct(),series:{a:one}};
 const other={...one,id:'b',number:2};
 const merged=mergeCloudRecords(local,[event(other),event(other)],()=>true);
 assert.deepEqual(Object.keys(merged.series),['a','b']);
 assert.deepEqual(local.series,{a:one});
 assert.deepEqual(merged.cloudConflicts,[]);
});
test('duas edições da mesma série são preservadas para conferência',()=>{
 const local={...emptyProduct(),series:{a:one}};
 const alternate=event({...one,load:31});
 const result=mergeCloudRecords(local,[alternate,alternate],()=>true);
 assert.deepEqual(result.series.a,one);
 assert.deepEqual(result.cloudConflicts,[alternate]);
});
test('plano remoto é guardado como conflito para dia já histórico',()=>{
 const plan:CloudEvent={kind:'plan',key:'2026-11-23',device:'outro',payload:[[],[],[],[],[],[],[]]};
 const result=mergeCloudRecords(emptyProduct(),[plan],()=>false);
 assert.deepEqual(result.plans,{});
 assert.deepEqual(result.cloudConflicts,[plan]);
});

test('mantém RPE e RIR de dois aparelhos e preserva conflitos de esforço', () => {
 const recorded = {...one,rpe:8,rir:2};
 const second = {...one,id:'b',number:2,rpe:9,rir:1};
 const changed = event({...recorded,rpe:7});
 const merged = mergeCloudRecords({...emptyProduct(),series:{a:recorded}},[event(second),changed],()=>true);
 assert.deepEqual(merged.series,{a:recorded,b:second});
 assert.deepEqual(merged.cloudConflicts,[changed]);
});
