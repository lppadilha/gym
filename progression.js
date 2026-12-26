export const identity = x => JSON.stringify([x.group,x.name.trim().toLowerCase(),x.variant.trim().toLowerCase(),x.gear])
export function historyMatcher(x){
  const ids=new Set([identity(x)])
  if(['Costas','Ombros'].includes(x.group) && ['Crucifixo inverso','Voador inverso'].includes(x.name)){
    for(const group of ['Costas','Ombros'])ids.add(identity({...x,group}))
  }
  if(x.group==='Costas' && ['serrote','remada unilateral'].includes(x.name.trim().toLowerCase())){
    for(const name of ['Serrote','Remada unilateral'])ids.add(identity({...x,name}))
  }
  return row=>ids.has(row.id)
}
export const kg = n => n.toLocaleString('pt-BR')+' kg'

// Histórico em ordem cronológica. Cada posição tem uma sequência independente.
export const limited=r=>r.failure||r.fatigue==='Alta'||['muscle','breath','form'].includes(r.reason)
export function suggest(history,x,index,current=[]){
  const matches=historyMatcher(x)
  const rows=history.flatMap(s=>s.rows.filter(r=>matches(r)&&r.index===index))
  const last=rows.at(-1)
  if(!last) return {rows,reason:'Primeiro registro. Escolha uma carga confortável para calibrar esta série.'}
  const base=last.weight
  const hold=reason=>({rows,weight:base,reason})
  if(!base) return hold('Peso corporal. Progrida em repetições dentro da faixa.')
  if(Date.now()-last.time>28*86400000) return {rows,reason:'Pausa longa. Reavalie a carga antes de retomar.'}
  if(current.some(r=>limited(r)||r.reps<r.min))
    return {rows,reason:'Esforço elevado nesta sessão. Reavalie a carga e descanse antes de continuar.'}
  if(limited(last)||last.reps<x.min)
    return {rows,reason:'A última série ficou abaixo da meta ou teve esforço alto. Reavalie a carga.'}
  const streak=rows.reduce((n,r)=>r.weight===base && r.max===x.max && r.min===x.min &&
    r.reps>=x.max && r.rir>=1 && !limited(r) ? n+1 : 0,0)
  if(streak<2) return hold(streak?'Topo da faixa com reserva uma vez. Confirme em outra sessão.':'Mantenha a carga e busque o topo da faixa com reserva.')
  if(x.step>base*.1) return hold('O incremento disponível supera 10%. Revise o passo antes de subir.')
  const weight=Math.round((base+x.step)*100)/100
  const attempt=rows.findLast(r=>r.weight===weight && r.min===x.min && r.max===x.max)
  if(streak<3 && attempt && (limited(attempt) || attempt.reps<x.min))
    return hold(`Na tentativa anterior com ${kg(weight)} houve dificuldade. Confirme uma terceira sessão antes de subir.`)
  return {rows,weight,reason:`${streak} sessões seguidas no topo com reserva. Sugestão de +${kg(x.step)}.`}
}

