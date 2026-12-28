import {hud} from './ui.js'
import './style.css'
document.body.style.cssText='background:#14151b;padding:4vw'
const main=document.querySelector('main')
main.style.cssText='max-width:820px;margin:auto'
main.innerHTML='<strong>FEARWATCH &nbsp; / &nbsp; OFFLINE SIMULATION</strong><h1>One shared Fear pool</h1><p>Use the GM buttons to update both displays. Drag each grip independently. Enable sound on one display to audition the cue.</p>'
const views=[]
let total=7
for(const gm of [true,false]){
 const panel=document.createElement('section')
 panel.style.cssText='position:relative;height:220px;margin:20px auto;background:radial-gradient(#39303b 1px, transparent 1px) 0 0/18px 18px;border:1px solid #443640;border-radius:16px'
 panel.innerHTML='<h3 style="margin:15px">'+(gm?'GM':'Player')+'</h3><div style="position:absolute"></div>'
 main.append(panel)
 const bar=panel.lastChild
 function move({x,y,reset}){
   const w=panel.clientWidth-bar.offsetWidth,h=panel.clientHeight-bar.offsetHeight
   bar.style.left=Math.max(0,Math.min(w,reset?w*(gm?.3:.7):bar.offsetLeft+x))+'px'
   bar.style.top=Math.max(0,Math.min(h,reset?68:bar.offsetTop+y))+'px'
 }
 const ui=hud(bar,gm,{on:true,volume:.25},d=>{
   if(total+d<0||total+d>12)return
   total+=d
   views.forEach(v=>v.render(total,d))
 },move)
 views.push(ui);ui.render(total,0);move({reset:true})
 addEventListener('resize',()=>move({x:0,y:0}))
}
