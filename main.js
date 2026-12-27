import {generateDemo} from './demo'
import {showUpdate} from './updates'
import Framework7 from 'framework7'
import Dialog from 'framework7/components/dialog'
import 'framework7/css'
import 'framework7/components/dialog/css'
import '@fontsource-variable/inter/index.css'
import './style.css'
import {createIcons,House,Dumbbell,CalendarDays,Search,Play,ChevronRight,ChevronLeft,Plus,Check,Minus,Timer,Layers,GripVertical,Settings,Shuffle,Trash2,Wind,BicepsFlexed,Activity,CircleCheck,Pause} from 'lucide'
import {catalog,sections,movementIcon,aliases,fixedGear,recommended,variants,equipment,icon,title,defaults} from './workouts'
import {suggest,identity,kg,historyMatcher,limited} from './progression'

Framework7.use([Dialog])
const app = new Framework7({el:'#app',name:'Ritmo',theme:'ios',dialog:{buttonCancel:'Cancelar'},darkMode:false,colors:{primary:'#476318'}})
app.views.create('.view-main')
const el=id=>document.getElementById(id)
const main=document.querySelector('main')
const nav=document.querySelector('nav')
const days=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']
const today=()=> (new Date().getDay()+6)%7
const personalKey='ritmo.v1',demoKey='ritmo.demo.v1'
let key=localStorage.getItem(demoKey)&&localStorage.getItem('ritmo.mode')==='demo'?demoKey:personalKey
let db=JSON.parse(localStorage.getItem(key)||'null')??{plans:[],history:[],session:null}
const dateKey=date=>[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-')
function updateSchedule(){
  const monday=new Date()
  monday.setDate(monday.getDate()-today())
  const week=dateKey(monday)
  const scheduled=db.plans.flatMap(plan=>plan.days)
  if(db.week?.key!==week)db.week={key:week,scheduled}
  else db.week.scheduled=[...db.week.scheduled.filter(d=>d<today()),...scheduled.filter(d=>d>=today())]
}
function save(){
  updateSchedule()
  localStorage.setItem(key,JSON.stringify(db))
}
save()
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(label,fn,cls='chipbtn')=>`<button type="button" class="${cls}" data-action="${actions.push(fn)-1}">${label}</button>`
const primary=(label,fn)=>btn(label,fn,'cta')
const sub=x=>[x.group,x.gear].filter(Boolean).map(esc).join(' · ')
const list=(items,edit=false)=>{
  const movable=edit&&items.length>1
  return `<ol class="${movable?'sortable-exercises':''}">${items.map(x=>`<li>
    ${movable?`<button type="button" class="grip no-swipeback" aria-label="Mover ${esc(title(x))}" title="Arraste ou use as setas para cima e para baixo"><i data-lucide="grip-vertical"></i></button>`:''}
    ${icon(x.gear)}<div>${esc(title(x))}<div class="detail">${sub(x)}</div></div>
    ${edit?btn('Editar',()=>pick(items.indexOf(x))):''}</li>`).join('')}</ol>`
}

function bindExerciseOrder(list){
  if(!list)return
  const page=list.closest('.page-content')
  const items=new Map(Array.from(list.children,(row,i)=>[row,draft.items[i]]))
  const sync=()=>{draft.items.splice(0,draft.items.length,...Array.from(list.children,row=>items.get(row)))}
  let drag,frame
  list.onkeydown=e=>{
    const grip=e.target.closest('.grip')
    if(!grip||drag||!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    const row=grip.parentElement
    if(e.key==='ArrowUp')row.previousElementSibling?.before(row)
    else row.nextElementSibling?.after(row)
    sync()
    grip.focus({preventScroll:true})
    row.scrollIntoView({block:'nearest'})
  }
  function move(){
    const {row,y,offset}=drag
    const bounds=page.getBoundingClientRect()
    const speed=Math.max(0,y-bounds.bottom+64)-Math.max(0,bounds.top+64-y)
    if(speed)page.scrollTop+=Math.max(-14,Math.min(14,speed/4))
    row.style.transform=''
    const center=y-offset+row.offsetHeight/2
    const before=Array.from(list.children).find(sibling=>{
      if(sibling===row)return false
      const box=sibling.getBoundingClientRect()
      return center<box.top+box.height/2
    })||null
    if(before!==row.nextElementSibling)list.insertBefore(row,before)
    const rect=list.getBoundingClientRect()
    const top=Math.max(rect.top,Math.min(y-offset,rect.bottom-row.offsetHeight))
    row.style.transform=`translateY(${top-row.getBoundingClientRect().top}px)`
  }
  function scroll(){
    if(!list.isConnected||!drag)return
    move()
    frame=requestAnimationFrame(scroll)
  }
  list.onpointerdown=e=>{
    const grip=e.target.closest('.grip')
    if(!grip||drag||!e.isPrimary||e.button!==0)return
    e.preventDefault()
    const row=grip.parentElement
    drag={row,id:e.pointerId,y:e.clientY,offset:e.clientY-row.getBoundingClientRect().top}
    list.setPointerCapture(e.pointerId)
    row.classList.add('moving')
    frame=requestAnimationFrame(scroll)
  }
  list.onpointermove=e=>{if(drag?.id===e.pointerId)drag.y=e.clientY}
  list.onpointerup=list.onpointercancel=list.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return
    cancelAnimationFrame(frame)
    if(e.type==='pointerup'){
      drag.y=e.clientY
      move()
      sync()
    }else{
      list.append(...Array.from(items.keys()).sort((a,b)=>draft.items.indexOf(items.get(a))-draft.items.indexOf(items.get(b))))
    }
    drag.row.classList.remove('moving')
    drag.row.style.transform=''
    drag=null
  }
}
let actions=[],day=today(),draft,exercise
main.onclick=e=>{
  const b=e.target.closest('[data-action]')
  if(b) actions[b.dataset.action]()
}
function show(tab,body){
  main.innerHTML=body
  document.querySelector('.page-content').scrollTop=0
  nav.hidden=tab<0
  showUpdate(tab)
  Array.from(nav.children).forEach((b,i)=>i===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))
  createIcons({icons:{House,Dumbbell,CalendarDays,Search,Play,ChevronRight,ChevronLeft,Plus,Check,Minus,Timer,Layers,GripVertical,Settings,Shuffle,Trash2,Wind,BicepsFlexed,Activity,CircleCheck,Pause}})
}
nav.children[0].onclick=()=>{day=today();home()}
el('plans').onclick=()=>plans()
el('settings').onclick=settings
function switchData(target){
  key=target
  db=JSON.parse(localStorage.getItem(key))??{plans:[],history:[],session:null}
  localStorage.setItem('ritmo.mode',key===demoKey?'demo':'personal')
  day=today()
  home()
}
function settings(){
  actions=[]
  const active=key===demoKey
  const demo=JSON.parse(localStorage.getItem(demoKey))
  function generate(){
    localStorage.setItem(demoKey,JSON.stringify(generateDemo()))
    switchData(demoKey)
  }
  function confirmChange(label,message,action){
    app.dialog.create({title:label+'?',text:message,buttons:[
      {text:'Cancelar'},{text:label,color:'red',onClick:action}
    ]}).open()
  }
  show(2,`<header><h1>Configurações</h1></header>
    <section class="demo-card">
      <small>${active?'Modo de exemplo ativo':'Meus dados'}</small>
      <h2>Dados de exemplo</h2>
      <p>Teste a agenda, o histórico e a progressão de carga com quatro semanas de treinos simulados.</p>
      <p>Os exemplos ficam separados dos seus dados pessoais neste aparelho.</p>
      ${demo?`<div class="demo-count">${demo.plans.length} treinos · ${demo.history.length} sessões registradas</div>
        ${primary(active?'Voltar aos meus dados':'Usar dados de exemplo',()=>switchData(active?personalKey:demoKey))}`:''}
      ${btn('<i data-lucide="shuffle"></i>'+(demo?'Gerar novos exemplos':'Gerar dados de exemplo'),()=>demo?
        confirmChange('Gerar novos exemplos','Os exemplos atuais e as alterações feitas no modo de exemplo serão substituídos.',generate):generate(),demo?'wide':'cta')}
      ${demo?btn('<i data-lucide="trash-2"></i>Excluir dados de exemplo',()=>confirmChange('Excluir exemplos','Isso apaga apenas os treinos e registros do modo de exemplo, incluindo suas alterações.',()=>{
        localStorage.removeItem(demoKey)
        if(active)switchData(personalKey)
        settings()
      }),'danger'):''}
    </section>`)
}
function plannedSets(x){
  const matches=historyMatcher(x)
  const previous=db.history.findLast(session=>session.rows.some(matches))
  return previous?.rows.filter(matches).length||x.sets||defaults.sets
}
function formatDuration(minutes){
  if(minutes<60)return minutes+' min'
  const remainder=minutes%60
  return Math.floor(minutes/60)+'h'+(remainder?String(remainder).padStart(2,'0'):'')
}
const stat=(icon,value,label)=>`<div><i data-lucide="${icon}"></i><strong>${value}</strong><span>${label}</span></div>`
function pastOverview(records){
  if(!records.length)return db.week.scheduled.includes(day)
    ?'<h2>Treino não realizado</h2><p>Nenhuma sessão concluída neste dia.</p>'
    :'<h2>Dia de descanso</h2><p>Sem treino registrado nesta data.</p>'
  return records.map(s=>{
    const exercises=new Set(s.rows.map(r=>r.id)).size
    const sets=s.rows.length
    const duration=s.durationMs>0?formatDuration(Math.max(1,Math.round(s.durationMs/60000))):'—'
    const ratio=(done,total)=>total?done+'/'+total:done
    return `<article class="past-session"><h2>${esc(s.heading||s.name)}</h2>
      <div class="overview">
        ${stat('dumbbell',ratio(exercises,s.exerciseCount),'Exercícios')}
        ${stat('layers',ratio(sets,s.setCount),'Séries')}
        ${stat('timer',duration,'Feito em')}
      </div></article>`
  }).join('')
}
function workoutOverview(p){
  const {heading,custom}=planTitle(p)
  const count=p.items.length
  const sets=p.items.reduce((sum,x)=>sum+plannedSets(x),0)
  const sessions=db.history.filter(s=>p.id&&s.planId===p.id&&s.durationMs>0&&s.exerciseCount===count)
  // 45 s por série, 90 s entre séries do mesmo exercício e 2 min por troca.
  const estimate=(45*sets+90*(sets-count)+120*Math.max(0,count-1))/60
  const minutes=sessions.length
    ?Math.max(1,Math.round(sessions.reduce((sum,s)=>sum+s.durationMs,0)/sessions.length/60000))
    :Math.max(1,Math.round(estimate/5)*5)

  return `<h2>${esc(heading)}</h2>${custom?`<p>${esc(p.name)}</p>`:''}
    <div class="overview">
      ${stat('dumbbell',count,count===1?'Exercício':'Exercícios')}
      ${stat('layers',sets,sets===1?'Série':'Séries')}
      ${stat('timer',formatDuration(minutes),'Estimativa')}
    </div>
    ${primary('<i data-lucide="play"></i>Iniciar treino',()=>start(p))}`
}
function home(){
  actions=[]
  if(db.session) return train()
  const date=new Date()
  date.setDate(date.getDate()+day-today())
  const p=db.plans.find(x=>x.days.includes(day))
  updateSchedule()
  const past=day<today()
  const records=past?db.history.filter(s=>dateKey(new Date(s.time))===dateKey(date)):[]
  const completed=new Set(db.history.map(s=>dateKey(new Date(s.time))))
  const week=days.map((d,i)=>{
    const n=new Date()
    n.setDate(n.getDate()+i-today())
    const done=completed.has(dateKey(n))
    const missed=i<today()&&!done&&db.week.scheduled.includes(i)
    const status=done?'Treino concluído':missed?'Treino não realizado':''
    const dot=status?`<span class="attendance ${done?'trained':'missed'}" role="img" aria-label="${status}" title="${status}"></span>`:''
    const current=i===today()
    const label=current?'<span class="today-label">Hoje</span>':d
    const control=btn(`${label}<strong>${n.getDate()}</strong>${dot}`,()=>{day=i;home()},i===day?'chosen':'')
    return control.replace('<button ',`<button aria-pressed="${i===day}" ${current?'aria-current="date"':''} `)
  }).join('')
  show(0,`<header><h1><img src="/icon-180.png" alt="">Ritmo</h1><span id="month"><i data-lucide="calendar-days"></i>${date.toLocaleString('pt-BR',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase())}</span></header>
    <div id="week">${week}</div>
    <section id="hero"><small>${day===today()?'Treino de hoje':days[day]}</small>
    ${past?pastOverview(records):p?workoutOverview(p):db.plans.length?'<h2>Dia de descanso</h2>'+primary('Escolher treino',()=>plans(day)):'<h2>Monte seu primeiro treino</h2><p>Escolha os músculos e monte sua sequência de exercícios.</p>'+primary('+ Criar treino',()=>edit())}</section>`)
}
function weekPicker(open){
  const names=['Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado','Domingo']
  const assigned=i=>db.plans.find(p=>p.days.includes(i))
  function assign(plan){
    for(const p of db.plans)p.days=p.days.filter(d=>d!==open)
    if(plan)plan.days=[...plan.days,open].sort()
    save()
    plans()
  }
  const strip=days.map((label,i)=>{
    const plan=assigned(i)
    const control=btn(`${label}<span aria-hidden="true">${plan?'<i data-lucide="check"></i>':'+'}</span>`,()=>plans(open===i?null:i),plan?'booked':'free')
    return control.replace('<button ',`<button aria-expanded="${open===i}" aria-label="${names[i]} · ${esc(plan?.name??'Descanso')}" `)
  }).join('')
  const option=p=>btn(`<span>${esc(p?.name??'Descanso')}</span>${assigned(open)===p?'<i data-lucide="check"></i>':''}`,()=>assign(p),'option')
  return `<section class="planner"><div class="week-strip">${strip}</div>
    ${open==null?'':`<div class="day-menu"><small>${names[open]}</small>
      ${db.plans.length?db.plans.map(option).join('')+option(undefined):'<p>Crie seu primeiro treino para atribuí-lo a este dia.</p>'}
    </div>`}</section>`
}
const groupList=new Intl.ListFormat('pt-BR',{type:'conjunction'})
function planTitle(p){
  const groups=[...new Set([...(p.groups||[]),...p.items.map(x=>x.group)].filter(Boolean))]
  const heading=groupList.format(groups)||p.name
  const custom=p.name!==heading && !p.name.split(' + ').every(g=>groups.includes(g))
  return {heading,custom}
}
function planCard(p){
  const {heading,custom}=planTitle(p)
  return `<details class="workout-card">
    <summary class="plan-head">
      <span class="plan-symbol"><i data-lucide="dumbbell"></i></span>
      <span class="plan-copy">
        <strong>${esc(heading)}</strong>
        ${custom?'<span class="plan-name">'+esc(p.name)+'</span>':''}
        <span class="plan-meta"><span>${p.days.map(d=>days[d]).join(' e ')||'Sem dia fixo'}</span>
          <span>${p.items.length} exercício${p.items.length===1?'':'s'}</span></span>
      </span>
      <i data-lucide="chevron-right"></i>
      <span class="plan-preview">${p.items.map(item=>esc(title(item).replace(' · ',' '))).join(', ')}</span>
    </summary>
    ${list(p.items)}
    <div class="action-row">${btn('Editar',()=>edit(p))}${btn('<i data-lucide="play"></i>Iniciar treino',()=>start(p),'chosen')}</div></details>`
}
function plans(open=null){
  actions=[]
  show(1,`<header><h1>Treinos</h1>${btn('+ Novo treino',()=>edit(),'chosen')}</header>${weekPicker(open)}
    ${db.plans.map(planCard).join('')||'<p>Monte seu primeiro treino. Depois, toque nos dias acima para escolher quando treinar.</p>'}`)
}
function edit(p){
  draft=p?structuredClone(p):{id:crypto.randomUUID?.() ?? String(Date.now()),name:'Treino '+(db.plans.length+1),items:[],days:[]}
  draft.groups??=[...new Set(draft.items.map(x=>x.group))]
  if(p) editor()
  else groups()
}
function removeGroup(g,render){
  const count=draft.items.filter(x=>x.group===g).length
  const message=count===0?'O grupo sairá deste treino.':count===1?'Um exercício sairá deste treino.':`${count} exercícios sairão deste treino.`
  app.dialog.create({
    title:`Remover ${esc(g)}?`,
    text:message+' O histórico será mantido.',
    buttons:[{text:'Cancelar'},{text:'Remover',color:'red',onClick:()=>{
      const autoName=draft.name===draft.groups.join(' + ')||draft.groups.includes(draft.name)
      draft.groups=draft.groups.filter(group=>group!==g)
      draft.items=draft.items.filter(x=>x.group!==g)
      if(autoName)draft.name=draft.groups.join(' + ')||'Meu treino'
      render()
    }}]
  }).open()
}
function groups(original=null){
  actions=[]
  const active=draft.groups
  const refresh=()=>groups(original)
  show(-1,`<header>${btn('Cancelar',()=>{if(!original)return plans();draft=original;editor()})}<small>Grupos musculares</small></header>
    <h2>O que você vai treinar?</h2><p>Selecione um ou mais grupos.</p>
    <div class="muscles">${[...Object.keys(catalog),'Outros'].map(g=>btn(esc(g)+'<i data-lucide="'+(active.includes(g)?'check':'plus')+'"></i>',()=>{
      if(active.includes(g)){
        if(original)return removeGroup(g,refresh)
        active.splice(active.indexOf(g),1)
      }else active.push(g)
      refresh()
    },active.includes(g)?'chosen':'chipbtn')).join('')}</div>
    ${primary('Continuar',()=>{
      if(!active.length)return app.dialog.alert('Escolha pelo menos um grupo.')
      if(!draft.items.length&&!db.plans.some(p=>p.id===draft.id))draft.name=active.join(' + ')
      editor()
    })}`)
}
function editor(){
  actions=[]
  show(-1,`<header>${btn('Cancelar',plans)}<h1>Meu treino</h1></header>
    <label>Nome<input id="name" maxlength="60" value="${esc(draft.name)}"></label>
    <div class="action-row"><h3>Grupos musculares</h3>${btn('Alterar',()=>groups(structuredClone(draft)))}</div>
    <div class="chips">${draft.groups.map(g=>`<div class="group-chip">${btn('+ '+esc(g),()=>pick(draft.items.length,g))}
      <button type="button" aria-label="Remover ${esc(g)}" data-action="${actions.push(()=>removeGroup(g,editor))-1}">×</button></div>`).join('')}</div>
    <h3>Exercícios</h3>${list(draft.items,true)}
    ${draft.items.length?'':draft.groups.length?'<p>Toque em um grupo acima para adicionar o primeiro exercício.</p>':'<p>Toque em Alterar para escolher outro grupo muscular.</p>'}
    ${primary('Salvar treino',()=>{
      if(!draft.name.trim()||!draft.items.length)return app.dialog.alert('Informe o nome e adicione um exercício.')
      const pos=db.plans.findIndex(p=>p.id===draft.id)
      db.plans[pos<0?db.plans.length:pos]=draft
      save();plans()
    })}
    ${db.plans.some(p=>p.id===draft.id)?btn('Excluir treino',()=>app.dialog.confirm('Excluir treino e manter o histórico?',()=>{db.plans=db.plans.filter(p=>p.id!==draft.id);save();plans()}),'wide'):''}`)
  bindExerciseOrder(main.querySelector('.sortable-exercises'))
  const saveButton=main.querySelector('.cta')
  saveButton.onpointerup=e=>{
    if(e.isPrimary&&e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===saveButton){
      saveButton.click()
    }
  }
  el('name').oninput=e=>draft.name=e.target.value
}
let position
function pick(i,group){
  position=i
  exercise={group,...draft.items[i]}
  picker()
}
const normalize=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
function picker(stage=0){
  actions=[]
  const x=exercise
  const saved=[...db.plans.flatMap(p=>p.items),...draft.items].filter(y=>y.group===x.group)
  const names=[...new Set([...(catalog[x.group]||[]),...saved.map(y=>y.name)])]
  const angles=variants(x.name)
  const key=['name','variant','gear'][stage]
  const opts=stage===0?names:stage===1?angles:Object.keys(equipment)
  const back=()=>stage?picker(stage===2&&angles.length?1:0):editor()
  function finish(gear){
    const item={...x,gear}
    if(item.name==='Crucifixo'&&item.variant==='Na máquina'){item.name='Voador';item.variant='Padrão'}
    if(draft.items.some((y,i)=>i!==position&&historyMatcher(item)({id:identity(y)}))){
      el('notice').textContent='Esse exercício já está no treino.'
      return
    }
    draft.items[position]=item
    editor()
  }
  function choose(v){
    if(stage===2)return finish(v)
    if(stage===0){
      if(x.name!==v){delete x.gear;delete x.variant}
      x.name=v
      if(variants(v).length)return picker(1)
      x.variant??='Padrão'
    }else x.variant=v
    if(x.name==='Crucifixo'&&x.variant==='Na máquina')return finish('Máquina')
    const gear=fixedGear(x.name)
    if(gear)return finish(gear)
    picker(2)
  }
  const row=v=>{
    const name=stage===0?v:x.name
    const fixed=stage===1&&v==='Na máquina'?'Máquina':fixedGear(name)
    const count=stage===0?variants(v).length:0
    const immediate=stage===2||(!count&&fixed)
    const glyph=stage===2?icon(v):fixed?icon(fixed):movementIcon(name,x.group)
    const alias=stage===0&&Object.hasOwn(aliases,v)?aliases[v].split(' · ')[0]:''
    const hint=count?count+' variações':fixed||alias
    const action=x[key]===v?'check':immediate?'plus':'chevron-right'
    return btn(`${glyph}<span><span>${esc(v)}</span>${stage!==2&&hint?`<em>${esc(hint)}</em>`:''}</span><i data-lucide="${action}"></i>`,()=>choose(v),'option')
  }
  const custom=names.filter(n=>!catalog[x.group]?.includes(n))
  const parts=Object.entries(sections[x.group]||{})
  if(custom.length)parts.push(['Personalizados',custom])
  const grouped=stage?'':parts.map(([label,items])=>`<section class="family"><h3>${label}</h3><div class="options">${items.map(row).join('')}</div></section>`).join('')
  const preferred=stage===2?recommended(x.name):[]
  const crumbs=[x.group,x.name,x.variant].slice(0,stage+1).filter(v=>v&&v!=='Padrão')
  show(-1,`<header>${btn('<i data-lucide="chevron-left"></i>Voltar',back)}${btn('Cancelar',editor)}</header>
    <section class="picker"><small>${crumbs.map(esc).join(' / ')}</small><h2>${['Escolha o exercício','Qual variação?','Qual equipamento?'][stage]}</h2>
    ${!stage?`<form class="searchbox"><i data-lucide="search"></i><input type="search" aria-label="Buscar ou criar exercício" placeholder="Buscar ou criar exercício" maxlength="60" autocomplete="off"></form>`:''}
    <p id="notice" role="status"></p>
    ${stage?`<div class="options">${(preferred.length?preferred:opts).map(row).join('')}</div>`:grouped}
    ${preferred.length?`<details><summary>Mais equipamentos</summary><div class="options">${opts.filter(v=>!preferred.includes(v)).map(row).join('')}</div></details>`:''}
    ${!stage?`<button id="create" hidden type="button" class="wide"></button>`:''}
    ${draft.items[position]?btn('Remover exercício',()=>{draft.items.splice(position,1);editor()},'danger'):''}</section>`)
  if(stage)return
  const input=main.querySelector('input')
  const rows=main.querySelectorAll('.option')
  function filter(){
    const query=normalize(input.value)
    rows.forEach((b,i)=>b.hidden=!normalize(names[i]+' '+(Object.hasOwn(aliases,names[i])?aliases[names[i]]:'')).includes(query))
    main.querySelectorAll('.family').forEach(group=>group.hidden=!group.querySelector('.option:not([hidden])'))
    el('create').hidden=!input.value.trim()||names.some(n=>normalize(n)===query)
    el('create').textContent='＋ Criar “'+input.value.trim()+'”'
    el('notice').textContent=''
  }
  input.oninput=filter
  el('create').onclick=()=>choose(input.value.trim())
  input.form.onsubmit=e=>{
    e.preventDefault()
    const first=main.querySelector('.option:not([hidden])')
    if(first)first.click()
    else if(!el('create').hidden)el('create').click()
  }
}
function start(p){
  db.session={plan:p,targets:p.items.map(plannedSets),cursor:0,start:Date.now(),rows:[]}
  save()
  train()
}
const idleLimit=15*60*1000
const pauseBox=el('pause-box')
function elapsed(s,time=Date.now()){
  return Math.max(0,(s.pausedAt??time)-s.start-(s.pausedMs??0))
}
function clockText(ms){
  const t=Math.floor(ms/1000)
  return [Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
}
function pauseWorkout(automatic=false){
  const s=db.session
  if(!s||s.pausedAt)return
  s.pausedAt=automatic?s.lastActivity+idleLimit:Date.now()
  s.autoPaused=automatic
  save()
  tick()
}
function tick(){
  const s=db.session
  if(!s||!el('clock'))return
  s.lastActivity??=s.rows.at(-1)?.time??s.start
  const now=Date.now()
  if(!s.pausedAt&&now-s.lastActivity>=idleLimit)return pauseWorkout(true)
  el('clock').textContent=clockText(elapsed(s,now))
  if(!s.pausedAt||document.hidden)return
  const last=s.rows.at(-1)
  el('pause-title').textContent=s.autoPaused?'Você ainda está treinando?':'Treino pausado'
  el('pause-time').textContent=el('clock').textContent
  const minutes=Math.max(0,Math.floor((now-(last?.time??s.start))/60000))
  const ago=minutes<1?'há menos de um minuto':minutes<60?'há '+minutes+' min':'há '+formatDuration(minutes)
  el('pause-info').textContent=(s.autoPaused?'Pausa automática após 15 min sem interação. ':'')+
    (last?'Última série salva '+ago+'. Ao finalizar, o treino termina no horário dessa série.':'Nenhuma série salva até agora.')
  el('pause-finish').hidden=!last
  if(!pauseBox.open)pauseBox.showModal()
}
function activity(e){
  const s=db.session
  if(!s||!el('clock'))return
  tick()
  if(s.pausedAt){
    e.preventDefault()
    e.stopImmediatePropagation()
    return
  }
  s.lastActivity=Date.now()
  save()
}
for(const event of ['pointerdown','keydown','input','submit','click'])main.addEventListener(event,activity,true)
document.addEventListener('visibilitychange',tick)
window.addEventListener('pageshow',tick)
pauseBox.oncancel=e=>e.preventDefault()
el('pause-resume').onclick=()=>{
  const s=db.session
  const now=Date.now()
  s.pausedMs=(s.pausedMs??0)+Math.max(0,now-s.pausedAt)
  s.lastActivity=now
  delete s.pausedAt
  delete s.autoPaused
  pauseBox.close()
  save()
  tick()
}
el('pause-finish').onclick=()=>{
  const s=db.session
  const last=s.rows.at(-1)
  if(!last)return
  pauseBox.close()
  finishWorkout(s,last.time,last.elapsedMs??Math.max(0,last.time-s.start))
}
el('pause-discard').onclick=()=>{
  if(!window.confirm('Descartar esta sessão e todas as séries registradas nela?'))return
  pauseBox.close()
  db.session=null
  save()
  home()
}
function finishWorkout(s,time,durationMs){
  db.history.push({
    name:s.plan.name,heading:planTitle(s.plan).heading,time,rows:s.rows,planId:s.plan.id,
    exerciseCount:s.plan.items.length,setCount:s.targets.reduce((a,b)=>a+b,0),durationMs
  })
  db.session=null
  save()
  day=today()
  home()
  app.dialog.alert('As séries registradas foram salvas neste aparelho.','Treino concluído')
}
const reasons=[
  ['planned','circle-check','Sem falha','Parei como planejei'],
  ['muscle','biceps-flexed','Falha muscular','Não completei a repetição'],
  ['breath','wind','Falta de fôlego','O fôlego me limitou'],
  ['form','activity','Perda de técnica','A execução piorou']
]
function feedback(){
  return `<fieldset class="reasons"><legend>Por que você parou?</legend>
    ${reasons.map(([id,icon,name,hint])=>`<label><input type="radio" name="reason" value="${id}" required>
      <span><i data-lucide="${icon}"></i><b>${name}</b><em>${hint}</em></span></label>`).join('')}
    </fieldset>
    <fieldset class="reserve"><legend>Quantas reps ainda conseguiria fazer? · RIR</legend>
    ${['0','1','2','3','4','5+'].map(v=>`<label><input type="radio" name="rir" value="${v}" required><span>${v}</span></label>`).join('')}
    </fieldset>
    <p id="rir-hint" aria-live="polite">Conte apenas repetições com boa execução.</p>`
}
function bindFeedback(){
  const form=main.querySelector('.log')
  const hint=el('rir-hint')
  const reserve=form.querySelector('.reserve')
  form.onchange=()=>{
    const reason=form.elements.reason.value
    const failed=reason==='muscle'
    const optional=reason==='form'||reason==='breath'
    reserve.disabled=failed
    reserve.hidden=failed
    for(const input of reserve.querySelectorAll('input'))input.required=!optional
    const rir=form.elements.rir.value
    hint.textContent=failed?'RIR 0 · Registrado automaticamente por falha muscular.':
      rir==='0'?'RIR 0 · Nenhuma repetição a mais com boa execução.':
      rir?'RIR '+rir+' · Restava'+(rir==='1'?' 1 repetição.':'m '+rir+' repetições.'):
      optional?'RIR opcional se não conseguiu estimar.':'Conte apenas repetições com boa execução.'
  }
}
function effort(row){
  const label=reasons.find(([id])=>id===row.reason)?.[2]||(row.failure?'Falha muscular':'')
  return [label,row.rir==null?'':'RIR '+(row.rir>=5?'5+':row.rir)].filter(Boolean).join(' · ')
}
function bindLoadControls(){
  const weight=main.querySelector('[name=weight]')
  const reps=main.querySelector('[name=reps]')
  const reel=el('reel')
  const scale=el('scale')
  const spacing=12
  const clamp=n=>Math.max(0,Math.min(2000,Math.round(n*100)/100))
  const value=()=>clamp(Number(weight.value))
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const readout=document.createElement('span')
  readout.className='readout'
  readout.setAttribute('aria-hidden','true')
  weight.after(readout)
  const fmt=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2})
  let shown=value(), target=shown, frame=0, lastFrame=0, lastChange=0, displayed
  const marks=new Map()
  function paint(){
    const center=shown*2
    const first=Math.max(0,Math.floor(center)-26)
    const end=Math.min(4000,Math.ceil(center)+26)
    for(const [i,node] of marks){
      if(i<first||i>end){node.remove();marks.delete(i)}
    }
    for(let i=first;i<=end;i++){
      if(marks.has(i))continue
      const tick=document.createElement('i')
      tick.style.left=i*spacing+'px'
      if(i%10===0){
        tick.className='major'
        const label=document.createElement('b')
        label.textContent=i/2
        tick.append(label)
      }else if(i%2===0)tick.className='whole'
      scale.append(tick)
      marks.set(i,tick)
    }
    scale.style.transform='translate3d('+(-center*spacing)+'px,0,0)'
  }
  function showNumber(now){
    const n=value()
    if(displayed===n)return
    if(displayed!=null&&!reduced.matches&&document.activeElement!==weight){
      const y=n>displayed?5:-5
      readout.animate([{transform:'translateY('+y+'px)',opacity:.72},{transform:'translateY(0)',opacity:1}],{duration:85,easing:'ease-out'})
    }
    readout.textContent=fmt.format(n)
    displayed=n
    lastChange=now
  }
  function update(now){
    frame=0
    if(!reel.isConnected)return
    const dt=Math.max(1,Math.min(40,now-lastFrame))
    lastFrame=now
    shown+=(target-shown)*(1-Math.exp(-dt/34))
    if(Math.abs(target-shown)<.008||reduced.matches)shown=target
    paint()
    if(!drag||now-lastChange>=90||reduced.matches)showNumber(now)
    if(shown!==target||displayed!==value())frame=requestAnimationFrame(update)
  }
  function draw(position=value()){
    target=clamp(position)
    reel.setAttribute('aria-valuenow',value())
    reel.setAttribute('aria-valuetext',kg(value()))
    if(!frame)frame=requestAnimationFrame(update)
  }
  function set(n){
    weight.value=clamp(n)
    draw()
  }
  weight.oninput=()=>draw()
  weight.onfocus=()=>weight.select()
  // Some touch browsers suppress the click immediately after a drag.
  function stepButton(id,action){
    const button=el(id)
    let lastTouch=-Infinity
    button.onpointerup=e=>{
      if(e.pointerType!=='touch'||!e.isPrimary)return
      const box=button.getBoundingClientRect()
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return
      lastTouch=performance.now()
      action()
    }
    button.onclick=e=>{
      if(e.detail===0||performance.now()-lastTouch>600)action()
    }
  }
  stepButton('lighter',()=>set(value()-5))
  stepButton('heavier',()=>set(value()+5))
  reel.onkeydown=e=>{
    const deltas={ArrowRight:.5,ArrowLeft:-.5,ArrowUp:.5,ArrowDown:-.5,PageUp:5,PageDown:-5}
    if(!Object.hasOwn(deltas,e.key))return
    e.preventDefault()
    set(value()+deltas[e.key])
  }
  let drag
  reel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    reel.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,start:e.clientX,base:value()}
  }
  reel.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const offset=(drag.start-e.clientX)/spacing
    const steps=Math.sign(offset)*Math.round(Math.abs(offset))
    const position=drag.base+offset*.5
    const target=drag.base+steps*.5
    if(target<0||target>2000)drag={id:e.pointerId,start:e.clientX,base:clamp(target)}
    if(clamp(target)!==value())weight.value=clamp(target)
    draw(position)
  }
  reel.onlostpointercapture=()=>{drag=null;draw()}
  let repDrag, repMotion
  function setReps(n){
    const count=Math.min(500,Math.max(0,n))
    const delta=count-Number(reps.value)
    if(!delta && reps.value!=='')return
    reps.value=count
    if(reduced.matches)return
    repMotion?.cancel()
    repMotion=reps.animate([
      {transform:'translateX('+Math.sign(delta)*5+'px)',opacity:.7},
      {transform:'translateX(0)',opacity:1}
    ],{duration:110,easing:'ease-out'})
  }
  stepButton('less',()=>setReps(Number(reps.value)-1))
  stepButton('more',()=>setReps(Number(reps.value)+1))
  reps.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    e.preventDefault()
    reps.setPointerCapture(e.pointerId)
    repDrag={id:e.pointerId,x:e.clientX,moved:false}
  }
  reps.onpointermove=e=>{
    if(repDrag?.id!==e.pointerId)return
    const steps=Math.trunc((repDrag.x-e.clientX)/12)
    if(!steps)return
    repDrag.moved=true
    repDrag.x-=steps*12
    setReps(Number(reps.value)+steps)
  }
  reps.onpointerup=e=>{
    if(repDrag?.id===e.pointerId&&!repDrag.moved){
      reps.focus()
      reps.select()
    }
  }
  reps.onlostpointercapture=()=>{repDrag=null}
  reps.onclick=e=>e.preventDefault()
  paint()
  showNumber(performance.now())
  draw()
}
function train(logging=false){
  actions=[]
  const s=db.session
  // Recupera também sessões iniciadas antes da mudança para séries livres.
  if(s.cursor==null){
    const last=s.rows.at(-1)
    s.cursor=last?s.plan.items.findIndex(item=>identity(item)===last.id):0
    if(last && last.index+1===s.plan.items[s.cursor].sets && s.plan.items[s.cursor+1])s.cursor++
  }
  const i=s.cursor
  const x={...defaults,...s.plan.items[i]}
  const current=s.rows.filter(r=>r.id===identity(x))
  const index=current.length
  const rec=suggest(db.history,x,index,current)
  const last=rec.rows.at(-1)
  const unit=x.gear==='Halteres'?'kg por halter':x.gear==='Peso corporal'?'kg adicionais':'kg totais'
  const next=s.plan.items[i+1]
  s.targets??=s.plan.items.map(plannedSets)
  const target=s.targets[i]
  const finalSet=index+1>=target
  const prior=current.at(-1)
  const highEffort=current.some(r=>limited(r)||r.reps<r.min||r.rir===0)
  const repeat=!last && prior && !highEffort
  const initial=highEffort?undefined:rec.weight??(repeat?prior.weight:undefined)
  const note=highEffort?'Esforço alto nesta sessão. Descanse e reavalie a carga.':
    repeat?'Use a série anterior como referência e ajuste se precisar.':
    !last?'Sem histórico desta série. Escolha uma carga que permita terminar com reserva.':rec.reason
  const forward=next?'Salvar e ir ao próximo exercício':'Salvar e concluir treino'
  const another=finalSet?'Salvar e fazer série extra':'Salvar e ir à próxima série'
  const progress=(i+1)/s.plan.items.length*100
  const heading=`<header class="live">${btn('<i data-lucide="pause"></i><strong id="clock"></strong>',()=>pauseWorkout(),'pause-trigger').replace('<button ','<button aria-label="Pausar treino" ')}
    <small>Exercício ${i+1} de ${s.plan.items.length}</small>
    ${btn('Descartar',()=>app.dialog.confirm('Descartar esta sessão e todas as séries?',()=>{db.session=null;save();home()}))}</header>
    <div class="track"><div style="width:${progress}%"></div></div>
    <section class="movement">
      <div class="current-gear">${icon(x.gear)}<strong>${esc(x.gear)}</strong></div>
      <div><small>${esc(x.group)}</small><h2>${esc(title(x))}</h2></div>
    </section>
    `
  if(!logging){
    show(-1,`${heading}
      <section class="load guide">
        <div class="load-top"><strong>${index<target?'Série '+(index+1)+' de '+target:'Série extra '+(index+1-target)}</strong><span>${initial==null?'Carga livre':'Carga sugerida'}</span></div>
        <div class="guide-weight">${initial==null?(x.gear==='Peso corporal'?'Peso corporal':'A definir'):kg(initial)}</div>
        <div class="hint">${unit}</div>
        <div class="targets"><span><b>${target}</b>Séries</span><span><b>${x.min}–${x.max}</b>Repetições</span><span><b>2</b>RIR alvo</span></div>
      </section>
      <p class="cue">${note}</p>
      <p class="cue">RIR 2 · Termine a série sentindo que ainda conseguiria fazer mais duas repetições.</p>
      ${primary('Registrar série',()=>train(true))}
      ${current.length?btn(next?'Avançar para o próximo exercício':'Concluir treino',()=>app.dialog.confirm('Continuar somente com as séries já registradas?',advance),'text-action'):''}
      ${current.length?`<h3>Séries de hoje</h3><ol>${current.map(r=>`<li>${r.index+1}ª · ${kg(r.weight)} × ${r.reps} reps <span>${effort(r)}</span></li>`).join('')}</ol>`:''}
      ${last?`<p>Última sessão · ${kg(last.weight)} × ${last.reps} reps · ${effort(last)}</p>`:''}
      ${s.rows.length?btn('Desfazer última série',()=>{
        const removed=s.rows.pop()
        s.cursor=s.plan.items.findIndex(item=>identity(item)===removed.id)
        save();train()
      },'text-action'):''}`)
    tick()
    return
  }
  show(-1,`${heading}
    <form class="log">
      <section class="load">
        <div class="load-top"><strong>Série ${index+1}</strong><span>${initial!=null?'Sugestão · '+kg(initial):'Carga livre'} </span></div>
        <div class="dial">
          <button type="button" id="lighter" aria-label="Diminuir 5 kg"><i data-lucide="minus"></i></button>
          <label><input type="number" name="weight" inputmode="decimal" aria-label="Peso em ${unit}" value="${initial??(x.gear==='Peso corporal'?0:'')}" placeholder="0" min="${x.gear==='Peso corporal'?0:.01}" max="2000" step=".01" required>${unit}</label>
          <button type="button" id="heavier" aria-label="Aumentar 5 kg"><i data-lucide="plus"></i></button>
        </div>
        <div id="reel" class="no-swipeback" role="slider" aria-label="Ajuste fino da carga em kg" aria-valuemin="0" aria-valuemax="2000" tabindex="0"><div id="scale" aria-hidden="true"></div></div>
        <div class="hint">Arraste para ajustar de 0,5 em 0,5 kg</div>
      </section>
      <div class="repbar"><label for="reps">Repetições</label>
        <button type="button" id="less" aria-label="Diminuir repetição"><i data-lucide="minus"></i></button>
        <input id="reps" name="reps" type="number" inputmode="numeric" min="0" max="500" placeholder="0" title="Arraste para ajustar ou toque para digitar" required>
        <button type="button" id="more" aria-label="Aumentar repetição"><i data-lucide="plus"></i></button>
      </div>
      ${current.length?'<p class="done">Hoje · '+current.map(r=>kg(r.weight)+' × '+r.reps).join(' → ')+'</p>':''}
    ${feedback()}
    <button class="cta" value="${finalSet?'advance':'another'}">${finalSet?forward:another} <i data-lucide="chevron-right"></i></button>
    <button class="text-action" value="${finalSet?'another':'advance'}">${finalSet?another:forward}</button>
    </form>
    ${btn('Voltar à orientação',()=>train(),'text-action')}`)
  tick()
  bindLoadControls()
  bindFeedback()
  main.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    const f=Object.fromEntries(new FormData(e.target))
    const failure=f.reason==='muscle'
    s.rows.push({id:identity(x),label:title(x)+' · '+x.gear,index,min:x.min,max:x.max,time:Date.now(),elapsedMs:elapsed(s),
      weight:Number(f.weight),reps:Number(f.reps),failure,reason:f.reason,rir:failure?0:f.rir?parseInt(f.rir):null})
    if(e.submitter?.value==='advance')return advance()
    save();train()
  }
  function advance(){
    if(next){s.cursor++;save();train();return}
    finishWorkout(s,Date.now(),elapsed(s))
  }
}
home()
setInterval(tick,1000)
