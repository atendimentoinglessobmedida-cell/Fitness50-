import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collectHistory,mergeHistory,type HistoryRule} from '../src/historySync.ts';

const rules:Record<string,HistoryRule>={
 treinos:{path:['weeks'],shape:'nested'}, corridas:{path:['challenge10k','logs'],shape:'map'},
 saúde:{path:['measurements'],shape:'list'},
};
test('mescla registros de aparelhos distintos e mantém a sessão histórica inteira',async()=>{
 const a={weeks:{'2026-11-23':{0:{savedAt:'2026-11-23T13:00:00Z',load0:'20'}}},measurements:[]};
 const b={weeks:{'2026-11-23':{5:{savedAt:'2026-11-28T13:00:00Z',load0:'24',notes:'Treino fictício'}}},measurements:[{date:'2026-11-27',weight:'75'}]};
 const events=await collectHistory(b,rules,'device-b');
 const result=await mergeHistory(a,rules,events);
 assert.deepEqual(result.conflicts,[]);
 assert.deepEqual(result.state.weeks,{'2026-11-23':{...a.weeks['2026-11-23'],...b.weeks['2026-11-23']}});
 assert.deepEqual(result.state.measurements,b.measurements);
 assert.equal((await mergeHistory(result.state,rules,events)).state,result.state);
 assert.equal(a.measurements.length,0);
});
test('duas edições incompatíveis mantêm a versão local e a alternativa',async()=>{
 const a={weeks:{'2026-11-23':{5:{savedAt:'2026-11-28T13:00:00Z',load0:'20'}}}};
 const b={weeks:{'2026-11-23':{5:{savedAt:'2026-11-28T13:05:00Z',load0:'22'}}}};
 const events=await collectHistory(b,rules,'device-b');
 const result=await mergeHistory(a,rules,events);
 assert.equal(result.state,a);
 assert.deepEqual(result.conflicts,events);
 assert.equal(result.conflicts[0].payload.at,'2026-11-28T13:05:00Z');
});
test('registro forjado ou caminho perigoso não altera o estado', async()=>{
 const original={weeks:{}};
 const [event]=await collectHistory({weeks:{'2026-11-23':{5:{load0:'20'}}}},rules,'device-b');
 await assert.rejects(mergeHistory(original,rules,[{...event,payload:{...event.payload,path:['__proto__','polluted']}}]));
 assert.deepEqual(original,{weeks:{}});
});
