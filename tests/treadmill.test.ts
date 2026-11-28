import {test} from 'node:test';
import assert from 'node:assert/strict';
import {durationMinutes,lessonURL,readTreadmillText,savedLesson} from '../src/treadmill.ts';

test('lê painel rotulado, preservando tempo e decimal em português',()=>{
  assert.deepEqual(readTreadmillText('TEMPO 29:59\nDISTÂNCIA 4,55 km\nSPEED 9.1 km/h\nPACE 6:35 /km\nCALORIAS 283'), {
    time:'29:59', distance:'4,55', speed:'9.1', pace:'6:35', calories:'283',
  });
  assert.equal(durationMinutes('29:59'),29+59/60);
  assert.equal(durationMinutes('1:05:09'),65+9/60);
});
test('omite leituras sem unidade explícita, ambíguas ou inválidas',()=>{
  assert.deepEqual(readTreadmillText('TEMPO 29:99\nDIST 5 mi\nDIST 4.1 km\nDIST 3.2 km\nSPEED 7 mph\n123'),{});
  assert.equal(durationMinutes('29:99'),null);
});
test('guarda somente links de aula HTTP ou HTTPS',()=>{
  assert.equal(lessonURL('javascript:alert(1)'),null);
  assert.equal(lessonURL('https://nome:senha@example.com/'),null);
  assert.equal(savedLesson('Treino fictício\nAula: https://example.com/aula'),'https://example.com/aula');
});
