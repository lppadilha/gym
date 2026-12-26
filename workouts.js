export const sections = {
  Peito:{
    'Supinos e empurradas':['Supino','Chest press','Flexão','Paralelas'],
    'Aberturas e cabos':['Crucifixo','Voador','Crossover','Pullover']
  },
  Costas:{
    Puxadas:['Puxada alta','Barra fixa','Pulldown','Pullover'],
    Remadas:['Remada sentada','Remada curvada','Remada unilateral','Remada cavalinho','Remada articulada'],
    'Parte superior':['Crucifixo inverso','Voador inverso','Encolhimento'],
    'Extensão e levantamento':['Hiperextensão lombar','Levantamento terra']
  },
  Pernas:{
    'Agachamentos e pressão':['Agachamento','Leg press','Hack squat'],
    'Extensão e flexão':['Cadeira extensora','Cadeira flexora','Mesa flexora','Flexora em pé'],
    'Quadril e posteriores':['Cadeira adutora','Cadeira abdutora','Stiff','Levantamento terra'],
    'Unilaterais e panturrilha':['Afundo','Passada','Agachamento búlgaro','Panturrilha']
  },
  Glúteos:{
    'Extensão de quadril':['Elevação pélvica','Ponte','Coice','Stiff'],
    Abdução:['Cadeira abdutora','Abdução'],
    'Agachamentos e subidas':['Agachamento búlgaro','Step-up','Agachamento sumô']
  },
  Ombros:{
    'Desenvolvimentos e elevações':['Desenvolvimento','Desenvolvimento Arnold','Elevação lateral','Elevação frontal'],
    'Posterior de ombro':['Crucifixo inverso','Voador inverso','Face pull'],
    Trapézio:['Remada alta','Encolhimento']
  },
  Bíceps:{
    Roscas:['Rosca direta','Rosca martelo','Rosca alternada','Rosca 21'],
    'Banco e polia':['Rosca Scott','Rosca concentrada','Rosca inclinada','Rosca Bayesian']
  },
  Tríceps:{
    Extensões:['Extensão de tríceps','Tríceps francês','Tríceps testa','Tríceps coice','Tríceps na corda'],
    Empurradas:['Paralelas','Tríceps banco','Supino fechado']
  },
  Abdômen:{
    'Flexão e rotação':['Abdominal','Abdominal oblíquo','Abdominal bicicleta','Abdominal na polia','Abdominal na máquina'],
    'Elevação e estabilidade':['Elevação de pernas','Abdominal infra','Roda abdominal']
  },
  Antebraços:{'Punho e antebraço':['Flexão de punho','Extensão de punho','Rosca inversa']}
}
export const catalog=Object.fromEntries(Object.entries(sections).map(([group,parts])=>[group,Object.values(parts).flat()]))
export const aliases={
  'Remada unilateral':'Serrote',
  Voador:'Peck deck · Crucifixo na máquina',
  'Voador inverso':'Peck deck inverso · Crucifixo inverso na máquina',
  'Remada sentada':'Remada baixa · Remada sentado',
  'Chest press':'Supino na máquina',
  'Cadeira extensora':'Extensão de joelho',
  'Mesa flexora':'Flexão de joelho deitado',
  'Cadeira flexora':'Flexão de joelho sentado',
  'Puxada alta':'Puxador · Lat pulldown',
  'Elevação pélvica':'Hip thrust',
  'Tríceps na corda':'Tríceps corda',
  'Remada cavalinho':'Remada T'
}
const angles=['Reto','Inclinado','Declinado']
const variations={
  Supino:angles, Crucifixo:[...angles,'Na máquina'], 'Chest press':['Horizontal','Inclinado'],
  Crossover:['Polia alta','Polia média','Polia baixa'],
  Flexão:['Tradicional','Inclinada','Declinada','Diamante'],
  Agachamento:['Tradicional','Frontal','Sumô','Goblet'],
  'Leg press':['45°','Horizontal','Vertical'],
  Panturrilha:['Em pé','Sentado','No leg press'],
  'Levantamento terra':['Convencional','Sumô','Romeno'],
  Afundo:['Estático','Reverso','Lateral'],
  Desenvolvimento:['Sentado','Em pé'],
  Abdominal:['Tradicional','Declinado','Canivete'],
  'Elevação de pernas':['Deitado','Suspenso','Na paralela']
}
export const variants=name=>Object.hasOwn(variations,name)?variations[name]:[]
const machine=['Voador','Voador inverso','Leg press','Hack squat','Cadeira extensora','Cadeira flexora','Mesa flexora','Flexora em pé','Cadeira adutora','Cadeira abdutora','Remada articulada','Chest press','Abdominal na máquina']
const cable=['Crossover','Face pull','Abdominal na polia','Tríceps na corda','Rosca Bayesian']
const body=['Flexão','Abdominal bicicleta','Tríceps banco','Roda abdominal']
export function fixedGear(name){
  if(machine.includes(name))return 'Máquina'
  if(cable.includes(name))return 'Polia'
  if(body.includes(name))return 'Peso corporal'
}
export function recommended(name){
  if(name==='Remada unilateral')return ['Halteres','Máquina','Polia']
  if(['Supino','Supino fechado','Desenvolvimento','Agachamento'].includes(name))return ['Barra livre','Halteres','Smith','Máquina']
  if(['Puxada alta','Remada sentada','Pulldown','Extensão de tríceps'].includes(name))return ['Polia','Máquina']
  if(['Crucifixo','Elevação lateral','Elevação frontal','Crucifixo inverso'].includes(name))return ['Halteres','Polia','Máquina']
  if(['Barra fixa','Paralelas','Abdominal','Elevação de pernas'].includes(name))return ['Peso corporal','Máquina']
  return []
}
export const equipment = {
  'Barra livre':'M1 12h22M4 8v8m3-11v14M20 8v8m-3-11v14',
  Halteres:'M7 17 17 7M2 14l8 8m4-20 8 8M1 17l6 6M17 1l6 6',
  Máquina:'M2 21h20M4 20V3h6v18M5 15h4m-4-3h4m-4 6h4m1-14h8l3 6h-3M13 10l2 6h6m-4 0v5',
  Polia:'M3 21h12M6 21V4h10M6 9h4v10H6m0-6h4m-4 3h4M18 6v7m-4 3 4-3 4 3M18 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  Smith:'M4 21V3h16v18M1 11h22M7 8v6m10-6v6M2 21h4m12 0h4',
  'Peso corporal':'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M3 7l9 3 9-3m-9 3v5l-5 7m5-7 5 7',
  Kettlebell:'M8 10C1 0 23 0 16 10M9 9h6a6 6 0 0 1 2 12H7A6 6 0 0 1 9 9Z',
  Outro:'M2 12h20M6 7v10M18 7v10'
}
export const icon = gear => svgIcon(equipment[gear])
const svgIcon = path => `<svg class="gear" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
export const title = x => x.name + (x.variant==='Padrão'?'':' · '+x.variant)
export const defaults = {sets:3,min:8,max:12,step:2.5}
export const examples = [
  [['Peito','Supino','Reto','Barra livre'],['Peito','Supino','Inclinado','Halteres'],['Peito','Crucifixo','Padrão','Máquina'],['Tríceps','Extensão de tríceps','Padrão','Polia'],['Tríceps','Tríceps francês','Padrão','Halteres']],
  [['Costas','Puxada alta','Aberta','Polia'],['Costas','Remada sentada','Neutra','Máquina'],['Bíceps','Rosca direta','Padrão','Barra livre']],
  [['Pernas','Agachamento','Padrão','Barra livre'],['Pernas','Leg press','45°','Máquina'],['Pernas','Panturrilha','Em pé','Máquina']]
].map((rows,i)=>({name:['Peito e tríceps','Costas e bíceps','Pernas'][i],days:[i,i+3],items:rows.map(([group,name,variant,gear])=>({group,name,variant,gear,...defaults}))}))



const motionPaths={
  pull:'M3 6l4-2h10l4 2M7 4v6l5 4 5-4V4M12 14v7M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  row:'M5 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 9l2 8h7l4 4M7 10l4 3 4-2h7M5 20h7M18 8v6',
  fly:'M14 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M2 7l4 3h12l4-3M12 10v10M8 10l1 8m7-8-1 8',
  squat:'M12 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 8l-4 6 9 1-2 6h5M10 8h10M4 8h6M5 6v4m14-4v4',
  press:'M4 18h14m-12 0v3m10-3v3M5 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 15h7l4 5M12 15V5M4 5h16M6 3v4m12-4v4',
  curl:'M5 4l-2 4 4 12 10-2 3-8-4-1-3 5-4-1-1-6ZM14 6l7 2M15 4l-1 4m8-2-1 4',
  core:'M3 20h18M4 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 11l5 6 5-7 5 7M7 12l5-2'
}
export function movementIcon(name,group){
  let motion
  if(/Remada/.test(name))motion='row'
  else if(/Puxada|Pulldown|Barra fixa|Pullover/.test(name))motion='pull'
  else if(/Crucifixo|Elevação lateral|Elevação frontal|Encolhimento/.test(name))motion='fly'
  else if(/Supino/.test(name))motion='press'
  else if(/Agachamento|Afundo|Passada/.test(name))motion='squat'
  else if(/Rosca|Tríceps|punho|Extensão de tríceps/.test(name))motion='curl'
  else if(group==='Abdômen'||name==='Hiperextensão lombar')motion='core'
  if(!motion)return icon(recommended(name)[0]||'Halteres')
  return svgIcon(motionPaths[motion])
}

