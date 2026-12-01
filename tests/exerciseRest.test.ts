import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exerciseRest,formatRest} from '../src/exerciseRest.ts';

test('preserva o descanso explícito e usa uma referência por movimento sem instrução',()=>{
  assert.equal(exerciseRest('Leg press','Descanso de 150 s'),150);
  assert.equal(exerciseRest('Agachamento','descanso de 2–3 min'),180);
  assert.equal(exerciseRest('Supino',''),120);
  assert.equal(exerciseRest('Remada',''),90);
  assert.equal(exerciseRest('Rosca',''),60);
  assert.equal(formatRest(150),'2 min 30 s');
});
