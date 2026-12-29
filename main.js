import OBR from '@owlbear-rodeo/sdk'
import {controller,key} from './state.js'
import {layout,present,retry} from './placement.js'
import {hud} from './ui.js'
import './style.css'

const page=document.body.dataset.page, root=document.querySelector('main')
function load(k,fallback){
 try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}
}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const settings=load(key+'.sound',{on:true,volume:.25})
const report=(error,message='Fearwatch could not send the command.')=>{
 console.warn('Fearwatch',page,error)
 return OBR.notification.show(message,'ERROR').catch(()=>{})
}
OBR.onReady(()=>init().catch(e=>report(e,'Fearwatch could not start. Reload the room.')))

async function init(){
 const channel=key+'.display'
 const send=data=>OBR.broadcast.sendMessage(channel,data,{destination:'LOCAL'}).catch(report)
 if(page==='index'){
   root.style.cssText='padding:14px;display:grid;gap:12px;background:#231e26'
   root.innerHTML='<strong>FEARWATCH</strong><div><button>Reopen</button> <button>Reset position</button></div><label><input type="checkbox"> Sound on this browser</label><label>Volume <input type="range" min="0" max="100"><output></output></label>'
   const [open,reset]=root.querySelectorAll('button')
   const [on,volume]=root.querySelectorAll('input')
   open.onclick=()=>send({open:true})
   reset.onclick=()=>send({reset:true})
   on.checked=settings.on;volume.value=settings.volume*100
   function update(){
     settings.on=on.checked;settings.volume=volume.value/100
     root.querySelector('output').textContent=volume.value+'%'
   }
   update()
   on.onchange=volume.oninput=()=>{update();save(key+'.sound',settings);send({settings})}
   return
 }
 const [connection,role,playerId]=await retry(()=>Promise.all([
   OBR.player.getConnectionId(),OBR.player.getRole(),OBR.player.getId()
 ]))
 const listen=fn=>OBR.broadcast.onMessage(channel,e=>{
   if(e.connectionId===connection&&e.data)fn(e.data)
 })
 let gm=role==='GM'
 let state
 if(page==='background'){
   const id=key+'.hud',locationKey=key+'.position.'+JSON.stringify([OBR.room.id,playerId])
   let pos=load(locationKey,null),last,tail=Promise.resolve(),pending=0
   function display(request={}){
     if(request.resize&&(pending||!last))return
     pending++
     tail=tail.then(async()=>{
       const url=new URL('hud.html',location.href)
       if(request.keyboard)url.searchParams.set('focus','1')
       const result=await present(OBR,id,url.href,
         (w,h)=>layout(w,h,gm,request.reset?null:pos,request.x,request.y),
         last,request.resize)
       if(!result)return
       last=result.size
       if(request.reset||request.x||request.y){
         pos=request.reset?null:result.box.pos
         save(locationKey,pos)
       }
     }).catch(e=>{
       if(request.resize)console.warn('Fearwatch resize',e)
       else return report(e,'Fearwatch could not open the bar. Choose Reopen.')
     }).finally(()=>pending--)
   }
   OBR.scene.onReadyChange(ready=>{if(ready&&!last&&!pending)display()})
   listen(m=>{if(m.open||m.reset||(Number.isFinite(m.x)&&Number.isFinite(m.y)))display(m)})
   OBR.player.onChange(p=>{if(gm!==(p.role==='GM')){gm=p.role==='GM';display()}})
   state=controller(OBR,n=>OBR.action.setBadgeText(String(n)).catch(e=>console.warn('Fearwatch badge',e)),e=>console.warn('Fearwatch room sync',e))
   display()
   setInterval(()=>display({resize:true}),1500)
 }else{
   const ui=hud(root,gm,settings,d=>state.change(d),send)
   listen(m=>{if(m.settings){Object.assign(settings,m.settings);ui.refresh()}})
   if(new URLSearchParams(location.search).has('focus'))ui.grip.focus()
   state=controller(OBR,ui.render,()=>ui.message('Sync error · retrying'))
 }
 addEventListener('offline',state.offline)
 addEventListener('online',state.sync)
 await state.start()
 setInterval(state.sync,15000)
}

