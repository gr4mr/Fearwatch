export function layout(w,h,gm,pos,dx=0,dy=0){
  const width=Math.min(w,gm?350:304), height=Math.min(h,gm?96:84)
  const x=w-width,y=h-height
  const clamp=(n,max)=>Math.round(Math.min(max,Math.max(0,n)))
  const left=clamp((pos?pos.x*x:x/2)+dx,x)
  const top=clamp((pos?pos.y*y:64)+dy,y)
  return {width,height,anchorPosition:{left,top},pos:{x:x?left/x:.5,y:y?top/y:0}}
}
export async function show(api,id,url,box,replace){
  if(replace) await api.close(id).catch(()=>{})
  const {width,height,anchorPosition}=box
  await api.open({id,url,width,height,anchorPosition,anchorReference:'POSITION',
    transformOrigin:{vertical:'TOP',horizontal:'LEFT'},disableClickAway:true,hidePaper:true,marginThreshold:0})
}
export async function retry(operation, wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
  for(const delay of [0,200,500,1000,2000,4000]){
    if(delay)await wait(delay)
    try{return await operation()}
    catch(error){if(delay===4000)throw error}
  }
}

// A resize never resurrects a closed HUD. Startup and explicit moves can
// replace a stale popover left behind by a previous background frame.
export async function present(api,id,url,makeBox,last,resize,wait){
  return retry(async()=>{
    const [w,h]=await Promise.all([api.viewport.getWidth(),api.viewport.getHeight()])
    if(!(w>0&&h>0))throw Error('Viewport not ready')
    const size=w+','+h
    if(resize&&(size===last||!last||!(await api.popover.getWidth(id))))return
    const box=makeBox(w,h)
    await show(api.popover,id,url,box,true)
    return {size,box}
  },wait)
}
