let currentTab=-1
let registration
let dismissed=false
let applying=false
let changed=false

export function showUpdate(tab){
  currentTab=tab
  const main=document.querySelector('main')
  if(!main||tab<0||(!changed&&!registration?.waiting)||!navigator.serviceWorker.controller)return
  if((dismissed&&tab!==2)||main.querySelector('.update-note'))return
  const note=document.createElement('aside')
  note.className='update-note'
  note.setAttribute('role','status')
  note.innerHTML='<strong>Nova versão disponível</strong><button type="button">Atualizar</button><button type="button" aria-label="Lembrar depois">×</button>'
  const [apply,later]=note.querySelectorAll('button')
  later.onclick=()=>{dismissed=true;note.remove()}
  apply.onclick=()=>{
    if(changed||!registration.waiting)return location.reload()
    applying=true
    apply.disabled=true
    apply.textContent='Atualizando…'
    registration.waiting.postMessage({type:'SKIP_WAITING'})
    setTimeout(()=>{if(applying)location.reload()},5000)
  }
  main.prepend(note)
}

async function register(){
  const sw=navigator.serviceWorker
  let controlled=Boolean(sw.controller)
  sw.addEventListener('controllerchange',()=>{
    if(!controlled){controlled=true;return}
    if(applying)return location.reload()
    changed=true
    showUpdate(currentTab)
  })
  registration=await sw.register('/sw.js',{updateViaCache:'none'})
  function watch(){
    const worker=registration.installing
    worker?.addEventListener('statechange',()=>{
      if(worker.state==='installed')showUpdate(currentTab)
    })
    showUpdate(currentTab)
  }
  registration.addEventListener('updatefound',watch)
  watch()
  const check=()=>{
    if(!document.hidden&&navigator.onLine&&!registration.installing&&!registration.waiting)
      registration.update().catch(()=>{})
  }
  document.addEventListener('visibilitychange',check)
  window.addEventListener('online',check)
  setInterval(check,30*60*1000)
}
if(import.meta.env.PROD&&'serviceWorker' in navigator)
  register().catch(error=>console.warn('Não foi possível registrar o PWA',error))
