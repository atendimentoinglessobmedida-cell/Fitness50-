import test from 'node:test'
import assert from 'node:assert/strict'
import {prior,plates,advice} from '../src/trainingKit.ts'
test('anilhas descontam a barra e rejeitam totais menores',()=>{
 assert.match(plates(70,20),/1 × 25 kg/)
 assert.match(plates(15,20),/Revise/)
})
test('sugestão exige duas sessões completas, mesmo exercício e reserva',()=>{
 const log=['2026-12-01','2026-12-08'].flatMap(at=>[1,2].map(number=>({at,number,name:'Supino',load:40,reps:12,rir:2})))
 assert.equal(prior(log,'Supino',1,'2026-12-08')?.at,'2026-12-01')
 assert.equal(prior(log,'Flexora',1,'2026-12-15'),undefined)
 assert.match(advice(log,'Supino',2,12),/41 kg/)
 assert.doesNotMatch(advice(log,'Supino',3,12),/41 kg/)
 assert.doesNotMatch(advice(log.map(x=>({...x,kind:'Drop set'})),'Supino',2,12),/41 kg/)
})
