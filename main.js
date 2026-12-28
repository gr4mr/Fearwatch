import OBR from '@owlbear-rodeo/sdk'
import {controller,key} from './state.js'
import {layout,show} from './placement.js'
import {hud} from './ui.js'
import {sound} from './audio.js'
import './style.css'

const page=document.body.dataset.page, root=document.querySelector('main')
function load(k,fallback){
 try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}
}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const settings=load(key+'.sound',{on:true,volume:.25})
const report=()=>OBR.notification.show('Fearwatch unavailable. Try Reopen from the action menu.','ERROR').catch(()=>{})
OBR.onReady(()=>init().catch(report))

async function init(){
 const channel=key+'.display'
 const send=data=>OBR.broadcast.sendMessage(channel,data,{destination:'LOCAL'}).catch(report)
 const connection=await OBR.player.getConnectionId()
 const listen=fn=>OBR.broadcast.onMessage(channel,e=>{
   if(e.connectionId===connection&&e.data)fn(e.data)
 })
 if(page==='index'){
   root.style.cssText='padding:14px;display:grid;gap:12px;background:#231e26'
   root.innerHTML='<strong>FEARWATCH</strong><div><button>Reopen</button> <button>Reset position</button></div><label><input type="checkbox"> Sound on this browser</label><label>Volume <input type="range" min="0" max="100"><output></output></label><button>Test metallic cue</button>'
   const [open,reset,test]=root.querySelectorAll('button')
   const [on,volume]=root.querySelectorAll('input')
   const audio=sound(settings)
   open.onclick=()=>send({open:true})
   reset.onclick=()=>send({reset:true})
   on.checked=settings.on;volume.value=settings.volume*100
   function update(){
     settings.on=on.checked;settings.volume=volume.value/100
     root.querySelector('output').textContent=volume.value+'%'
     test.disabled=!settings.on||!settings.volume
   }
   update()
   on.onchange=volume.oninput=()=>{update();save(key+'.sound',settings);send({settings})}
   test.onclick=()=>audio.unlock().then(()=>audio.play(true)).catch(report)
   return
 }
 let gm=(await OBR.player.getRole())==='GM'
 let state
 if(page==='background'){
   const id=key+'.hud',locationKey=key+'.position.'+JSON.stringify([OBR.room.id,await OBR.player.getId()])
   let pos=load(locationKey,null),last,tail=Promise.resolve()
   function display(request={}){
     tail=tail.then(async()=>{
       const [w,h]=await Promise.all([OBR.viewport.getWidth(),OBR.viewport.getHeight()])
       if(!w||!h)return
       if(request.resize&&last===w+','+h)return
       if(request.resize&&!(await OBR.popover.getWidth(id)))return
       if(request.reset)pos=null
       const box=layout(w,h,gm,pos,request.x,request.y)
       const url=new URL('hud.html',location.href)
       if(request.keyboard)url.searchParams.set('focus','1')
       await show(OBR.popover,id,url.href,box,!!last||request.open||request.reset)
       last=w+','+h
       if(request.reset||request.x||request.y){pos=request.reset?null:box.pos;save(locationKey,pos)}
     }).catch(report)
   }
   listen(m=>{if(m.open||m.reset||(Number.isFinite(m.x)&&Number.isFinite(m.y)))display(m)})
   OBR.player.onChange(p=>{if(gm!==(p.role==='GM')){gm=p.role==='GM';display()}})
   state=controller(OBR,n=>OBR.action.setBadgeText(String(n)).catch(report),report)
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
