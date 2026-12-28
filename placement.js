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
