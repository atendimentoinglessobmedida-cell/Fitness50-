import test from 'node:test';
import assert from 'node:assert/strict';
import {FITNESS50_DEC14_LABELS,FITNESS50_DEC14_PLAN} from '../src/planDec14.ts';
import {shapeContext} from '../src/shape3d.ts';

test('semana de 14/12 segue a nova divisão solicitada',()=>{
 assert.equal(FITNESS50_DEC14_PLAN.length,7);
 assert.match(FITNESS50_DEC14_LABELS[0],/Inferiores/);
 assert.match(FITNESS50_DEC14_LABELS[1],/Superiores/);
 assert.match(FITNESS50_DEC14_PLAN[2][0][0],/Descanso/);
 assert.match(FITNESS50_DEC14_LABELS[3],/Superiores/);
 assert.match(FITNESS50_DEC14_LABELS[4],/Inferiores/);
 assert.ok(FITNESS50_DEC14_PLAN[4].some(row=>/cardio/i.test(row[0])));
 assert.match(FITNESS50_DEC14_LABELS[5],/Full body/);
 assert.ok(FITNESS50_DEC14_PLAN[5].some(row=>/cardio/i.test(row[0])));
 assert.ok(FITNESS50_DEC14_PLAN[6].every(row=>/opcional/i.test(row.join(' '))));
});

test('plano personalizado pode impedir a sobreposição automática do Shape 3D',()=>{
 const state:any={weeks:{},weekPlans:{},shape3dCustomDays:{'2026-12-14:0':true}};
 assert.equal(shapeContext(state,'2026-12-14',0),undefined);
});

test('sexta evita tiros antes do full body de sábado',()=>{
 assert.equal(FITNESS50_DEC14_PLAN[4].some(row=>/tiro|hiit|intervalad/i.test(row[0])),false);
 assert.match(FITNESS50_DEC14_PLAN[4].find(row=>/cardio/i.test(row[0]))?.[2]??'',/RPE 4–5/);
});
