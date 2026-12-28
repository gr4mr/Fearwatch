export const key='com.fearwatch.v1'
export function read(meta){
 const s=meta[key]===undefined?{value:0,revision:0,changedAt:0}:meta[key]
 if(!s||!Number.isInteger(s.value)||s.value<0||s.value>12||!Number.isSafeInteger(s.revision)||s.revision<0) throw Error('Invalid Fear data')
 return s
}
export function controller(api,render,error){
 let current, queue=Promise.resolve(), recovering=true
 function accept(meta,silent=false){
   const next=read(meta)
   if(current && next.revision<current.revision)return
   if(current && next.revision===current.revision && next.value===current.value)return
   const live=!silent&&!recovering&&current&&next.revision===current.revision+1&&Math.abs(Date.now()-next.changedAt)<10000
   const delta=live?next.value-current.value:0
   current=next
   render(next.value,delta)
 }
 function fail(e){recovering=true;error(e)}
 async function sync(){
   try{accept(await api.room.getMetadata(),true); recovering=false}
   catch(e){fail(e)}
 }
 function start(){
   api.room.onMetadataChange(m=>{try{accept(m)}catch(e){fail(e)}})
   return sync()
 }
 function change(step){
   queue=queue.then(async()=>{
     if(step!==1&&step!==-1)return
     const m=await api.room.getMetadata()
     accept(m,true)
     const s=read(m)
     if(s.revision<current.revision)throw Error('Stale room')
     const value=Math.min(12,Math.max(0,s.value+step))
     if(value===s.value)return
     if(await api.player.getRole()!=='GM')throw Error('GM only')
     const update={[key]:{value,revision:s.revision+1,changedAt:Date.now()}}
     await api.room.setMetadata(update)
     accept(update)
   }).catch(async e=>{fail(e);await sync()})
   return queue
 }
 return {start,sync,change,offline:()=>{recovering=true}}
}
