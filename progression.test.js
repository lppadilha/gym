import test from 'node:test'
import assert from 'node:assert/strict'
import {identity,suggest} from './progression.js'
import {examples} from './workouts.js'

const x=examples[0].items[0]
const row={id:identity(x),index:0,time:Date.now(),min:8,max:12,reps:12,weight:45,rir:1,failure:false,fatigue:'Baixa'}
const history=(...changes)=>changes.map(change=>({rows:[{...row,...change}]}))
test('primeira sessão e troca de equipamento',()=>{
  assert.equal(suggest([],x,0).weight,undefined)
  assert.equal(suggest(history({},{}),{...x,gear:'Smith'},0).weight,undefined)
})
test('pirâmide independente por posição',()=>{
  const session={rows:[45,50,55].map((weight,index)=>({...row,index,weight,reps:index===1?10:12}))}
  assert.deepEqual([0,1,2].map(i=>suggest([session,session],x,i).weight),[47.5,50,57.5])
})
test('falha, fadiga e reserva',()=>{
  for(const change of [{reason:'form'},{reason:'breath'},{failure:true},{fatigue:'Alta'},{reps:7}]){
    assert.equal(suggest(history({},change),x,0).weight,undefined)
    assert.equal(suggest(history({},{}),x,0,[{...row,...change}]).weight,undefined)
  }
  assert.equal(suggest(history({},{rir:0}),x,0).weight,45)
})
test('tentativa anterior frustrada exige confirmação extra',()=>{
  const fail={weight:47.5,reps:6}
  assert.equal(suggest(history(fail,{},{}),x,0).weight,45)
  assert.equal(suggest(history(fail,{},{},{}),x,0).weight,47.5)
})
test('pausa longa e incremento acima do limite',()=>{
  assert.equal(suggest(history({time:0}),x,0).weight,undefined)
  assert.equal(suggest(history({},{}),{...x,step:5},0).weight,45)
})
test('Costas compartilha o histórico sem misturar equipamentos',()=>{
  for(const [name,group,original] of [['Crucifixo inverso','Ombros','Crucifixo inverso'],['Voador inverso','Ombros','Voador inverso'],['Remada unilateral','Costas','Serrote']]){
    const item={...x,name,group:'Costas',gear:'Máquina'}
    const h=history({id:identity({...item,group,name:original})})
    assert.equal(suggest(h,item,0).weight,45)
    assert.equal(suggest(h,{...item,gear:'Halteres'},0).weight,undefined)
  }
})
