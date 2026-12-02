import test from 'node:test';
import assert from 'node:assert/strict';
import {draftAlternatives, historyByExercise, makeRow, type DoneSet} from '../src/productWeek.ts';

test('histórico agrupa nomes equivalentes, ordena sem mutar e aceita dados legados',()=>{
 const old:DoneSet={name:'Flexão',id:'a',exerciseId:'flexao',week:'2026-11-30',day:0,number:1,reps:10,load:null,at:'2026-12-01T12:00:00Z'};
 const recent={...old,name:'Flexao',id:'b',rpe:8,rir:2,at:'2026-12-02T12:00:00Z'};
 const entries=[old,recent];
 assert.deepEqual(historyByExercise(entries),[[recent,old]]);
 assert.deepEqual(entries,[old,recent]);
});

test('alternativa requer equipamento e grupo compatíveis e exclui exercícios já no dia',()=>{
 const original={name:'Supino',equipment:'Barra',muscle:'Peito'};
 const alt={name:'Flexão',equipment:'Sem equipamento',muscle:'Peito'};
 const wrong={...alt,name:'Agachamento',muscle:'Pernas'};
 const row=makeRow('Supino',['Supino','3×12'],[original],'x',30);
 assert.deepEqual(draftAlternatives(row,[row],[original,alt,wrong],'Sem equipamento'),[alt]);
 assert.deepEqual(draftAlternatives(row,[row],[alt],''),[]);
});
