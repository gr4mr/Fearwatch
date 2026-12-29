import {slash} from './slash.js'
// Trial effect. Set false to disable synthesis for this build.
const trial=true
export function sound(settings){
 let ctx,buffer,last=-Infinity
 function play(test=false){
   if(!trial||!settings.on||!settings.volume||ctx?.state!=='running')return
   const t=ctx.currentTime
   if(!test&&t-last<.15)return
   last=t
   if(!buffer){
     const samples=slash(ctx.sampleRate)
     buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate)
     buffer.copyToChannel(samples,0)
   }
   const source=ctx.createBufferSource(), gain=ctx.createGain()
   source.buffer=buffer
   gain.gain.value=settings.volume
   source.connect(gain).connect(ctx.destination)
   source.start(t)
 }
 async function unlock(){
   if(!trial||!settings.on)return
   ctx??=new AudioContext()
   if(ctx.state!=='running')await ctx.resume()
 }
 return {unlock,play,blocked:()=>trial&&settings.on&&settings.volume>0&&ctx?.state!=='running'}
}

