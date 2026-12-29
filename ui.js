import {feedback} from './feedback.js'
import {sound} from './audio.js'
export function hud(root,gm,settings,change,move){
 root.className=gm?'hud gm':'hud'
 root.innerHTML='<button class="grip" aria-label="Move Fear bar with arrows. Home resets" title="Drag or use arrows · Home resets"></button><div class="row"><svg viewBox="0 0 24 20" aria-hidden="true"><path d="M1 10Q12 -6 23 10Q12 26 1 10Z" fill="none" stroke="currentColor"/><path d="M12 3L15.5 10 12 17 8.5 10Z" fill="currentColor"/></svg><strong>FEAR</strong><b>–</b><span>/ 12</span>'+(gm?'<button aria-label="Spend Fear">−</button><button aria-label="Gain Fear">+</button>':'')+'</div><div class="slots">'+ '<i></i>'.repeat(12)+'</div><footer><button>Enable sound</button><output aria-live="polite"></output></footer>'
 const [grip,...buttons]=root.querySelectorAll('button'), enable=buttons.pop()
 const eye=root.querySelector('svg'), out=root.querySelector('output')
 const audio=sound(settings),label=feedback()
 function refresh(){enable.hidden=!audio.blocked()}
 function unlock(){audio.unlock().then(refresh).catch(refresh)}
 root.addEventListener('pointerdown',unlock)
 enable.onclick=()=>audio.unlock().then(()=>{refresh();audio.play(true)}).catch(()=>message('Audio blocked'))
 refresh()
 setInterval(refresh,1000)
 if(gm)buttons.forEach((button,i)=>{button.disabled=true;button.onclick=()=>change(i?1:-1)})
 let start,timer
 grip.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   grip.setPointerCapture(e.pointerId)
   start=[e.screenX,e.screenY]
 }
 grip.onpointercancel=()=>start=null
 grip.onpointerup=e=>{
   if(!start||!e.isPrimary)return
   const x=e.screenX-start[0],y=e.screenY-start[1]
   start=null
   if(Math.hypot(x,y)>3)move({x,y})
 }
 grip.onkeydown=e=>{
   const d={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24],Home:[0,0]}[e.key]
   if(d){e.preventDefault();move({x:d[0],y:d[1],reset:e.key==='Home',keyboard:true})}
 }
 function message(text){
   clearTimeout(timer);out.textContent=text;out.style.opacity=1
   timer=setTimeout(()=>out.style.opacity=0,1400)
 }
 function render(n,d){
   root.querySelector('b').textContent=n
   if(gm){buttons[0].disabled=n===0;buttons[1].disabled=n===12}
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   root.querySelectorAll('i').forEach((pip,i)=>{
     pip.classList.toggle('filled',i<n)
     pip.getAnimations().forEach(a=>a.cancel())
     if(!reduced&&(i<n)!==(i<n-d))pip.animate(d>0?[{filter:'brightness(1.9)'},{filter:'brightness(1)'}]:[{background:'#75454a',borderColor:'#eab9a6',transform:'scale(.91)'},{}],380)
   })
   if(!d){label(0);out.textContent='';return}
   message(label(d))
   eye.getAnimations().forEach(a=>a.cancel())
   const red={color:'#ff394b',filter:'drop-shadow(0 0 5px #ff193d)'}
   eye.animate(reduced?[red,red]:[{}, {...red,offset:.17},{}],reduced?320:600)
   audio.play()
 }
 return {render,message,refresh,grip}
}
