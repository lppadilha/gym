import {examples,title} from './workouts'
import {identity} from './progression'

const random=(min,max)=>min+Math.floor(Math.random()*(max-min+1))

export function generateDemo(now=new Date()){
  const today=(now.getDay()+6)%7
  const plans=structuredClone(examples)
  const schedule=[0,1,2,null,0,1,2]
  const shift=random(0,2)
  plans.forEach((plan,i)=>{
    plan.id='demo-'+i
    plan.days=schedule.flatMap((n,d)=>n===i?[(today+d)%7]:[]).sort()
    plan.groups=[...new Set(plan.items.map(x=>x.group))]
    plan.items.forEach(x=>{
      if(x.variant==='Aberta'||x.variant==='Neutra')x.variant='Padrão'
    })
  })
  const history=[]
  const bases=[[40,14,20,15,10],[35,30,12],[45,80,25]]
  for(let ago=28;ago>0;ago--){
    const date=new Date(now)
    date.setDate(date.getDate()-ago)
    date.setHours(random(7,20),random(0,59),0,0)
    const plan=plans.find(p=>p.days.includes((date.getDay()+6)%7))
    if(!plan||(ago>7&&Math.random()<.13))continue
    const time=date.getTime()
    const rows=[]
    const count=plan.items.length*3
    const durationMs=(count*random(110,155)+random(120,480))*1000
    const partial=ago>4&&Math.random()<.25
    plan.items.forEach((x,j)=>{
      const base=bases[plans.indexOf(plan)][j]+shift*2.5+Math.floor((28-ago)/14)*2.5
      for(let index=0;index<3;index++){
        if(partial&&j===plan.items.length-1&&index===2)break
        const ready=j===0&&index===0&&ago<=7
        const failure=!ready&&index===2&&Math.random()<.18
        rows.push({id:identity(x),label:title(x)+' · '+x.gear,index,min:x.min,max:x.max,
          time:time-Math.round(durationMs*(1-(rows.length+1)/count)),
          weight:base+index*(x.gear==='Halteres'?2.5:5),
          reps:ready?12:random(8,12),rir:failure?0:random(1,3),failure,
          fatigue:failure?'Alta':ready?'Baixa':['Baixa','Moderada','Alta'][random(0,2)]})
      }
    })
    history.push({name:plan.name,heading:plan.name,time,rows,planId:plan.id,
      exerciseCount:plan.items.length,setCount:count,durationMs})
  }
  return {plans,history,session:null}
}
